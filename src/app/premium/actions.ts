"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { rateLimit, RATE_LIMITED } from "@/lib/rate-limit";
import type { FormState } from "@/lib/form";
import { env } from "@/lib/env";
import { stripe } from "@/lib/stripe";

/**
 * Starts Stripe Checkout for the Premium subscription. The price always
 * comes from the STRIPE_PREMIUM_PRICE_ID env var (a Stripe Price), never
 * from the browser and never from code. One Stripe customer per account,
 * recorded in public.subscriptions through the admin client (checkout
 * bookkeeping, the same approved use as the marketplace flow). The
 * subscription itself is only marked active by the webhook once Stripe
 * confirms it.
 */
export async function startPremiumCheckout(): Promise<FormState> {
  const account = await requireUser("/premium");
  if (!env.premiumConfigured || !env.stripePremiumPriceId) return { error: "Premium isn't available yet." };
  if (!(await rateLimit("premium-checkout", 10, 3600, account.id))) return RATE_LIMITED;

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("subscriptions")
    .select("stripe_customer_id, status")
    .eq("user_id", account.id)
    .maybeSingle();
  if (existing?.status === "active" || existing?.status === "trialing") {
    return { error: "You already have Premium. Use Manage billing to change or cancel it." };
  }

  let url: string | null = null;
  try {
    let customerId = existing?.stripe_customer_id ?? null;
    if (!customerId) {
      const customer = await stripe().customers.create({
        email: account.email ?? undefined,
        metadata: { user_id: account.id },
      });
      customerId = customer.id;
      await admin.from("subscriptions").upsert(
        { user_id: account.id, stripe_customer_id: customerId },
        { onConflict: "user_id" },
      );
    }

    const session = await stripe().checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: env.stripePremiumPriceId, quantity: 1 }],
      metadata: { purpose: "premium", user_id: account.id },
      subscription_data: { metadata: { purpose: "premium", user_id: account.id } },
      success_url: `${env.siteUrl}/premium?checkout=success`,
      cancel_url: `${env.siteUrl}/premium?checkout=cancelled`,
    });
    url = session.url;
  } catch (e) {
    const err = e as { code?: string; message?: string };
    console.error("premium checkout create failed", err.code, err.message);
  }
  if (!url) return { error: "Couldn't start checkout. Please try again." };
  redirect(url);
}

/** Opens the Stripe billing portal so a subscriber can change or cancel. */
export async function openBillingPortal(): Promise<FormState> {
  const account = await requireUser("/premium");
  if (!env.stripeConfigured) return { error: "Billing isn't available yet." };
  if (!(await rateLimit("premium-portal", 10, 3600, account.id))) return RATE_LIMITED;

  const admin = createAdminClient();
  const { data: row } = await admin
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", account.id)
    .maybeSingle();
  if (!row?.stripe_customer_id) return { error: "No billing account found yet." };

  let url: string | null = null;
  try {
    const session = await stripe().billingPortal.sessions.create({
      customer: row.stripe_customer_id,
      return_url: `${env.siteUrl}/premium`,
    });
    url = session.url;
  } catch (e) {
    const err = e as { code?: string; message?: string };
    console.error("billing portal create failed", err.code, err.message);
  }
  if (!url) return { error: "Couldn't open billing. Please try again." };
  redirect(url);
}
