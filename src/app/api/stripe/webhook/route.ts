import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { env } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Stripe webhook. Two event sources post here:
 *  - the Connect endpoint ("events on connected accounts": marketplace
 *    orders and seller account updates), verified with
 *    STRIPE_WEBHOOK_SECRET;
 *  - the platform-account endpoint (Premium subscription lifecycle:
 *    subscriptions are sold on the platform account, not on connected
 *    accounts), verified with STRIPE_PLATFORM_WEBHOOK_SECRET when set.
 * Every request is signature-verified before anything is trusted.
 */
export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "missing signature" }, { status: 400 });
  const body = await request.text();
  if (body.length > 1_000_000) return NextResponse.json({ error: "too large" }, { status: 413 });

  let event: Stripe.Event | null = null;
  const secrets = [env.stripeWebhookSecret, env.stripePlatformWebhookSecret].filter(
    (s): s is string => Boolean(s),
  );
  for (const secret of secrets) {
    try {
      event = stripe().webhooks.constructEvent(body, signature, secret);
      break;
    } catch {
      // Try the next endpoint's secret.
    }
  }
  if (!event) return NextResponse.json({ error: "invalid signature" }, { status: 400 });

  const admin = createAdminClient();
  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object;
        if (session.metadata?.purpose === "listing_fee") {
          // Listing fee checkout (platform account). Activate only the
          // exact pending listing whose recorded session this is; the
          // return route does the same update, so a second run is a no-op.
          if (session.payment_status === "paid" && session.metadata.listing_id) {
            await admin
              .from("listings")
              .update({ status: "active", listing_fee_paid_at: new Date().toISOString() })
              .eq("id", session.metadata.listing_id)
              .eq("status", "pending_payment")
              .eq("listing_fee_session_id", session.id);
          }
          break;
        }
        if (session.mode === "subscription") {
          // Premium checkout (platform account). The subscription
          // lifecycle events below keep the row current; this records
          // it as soon as checkout completes.
          const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
          if (subscriptionId) {
            const sub = await stripe().subscriptions.retrieve(subscriptionId);
            await syncSubscription(admin, sub);
          }
          break;
        }
        if (session.payment_status !== "paid") break;
        const orderId = session.metadata?.order_id;
        if (!orderId) break;
        const paymentIntent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;

        // Only transition pending -> paid for the exact session we created (idempotent).
        const { data: orders } = await admin
          .from("orders")
          .update({ status: "paid", paid_at: new Date().toISOString(), stripe_payment_intent_id: paymentIntent ?? null })
          .eq("id", orderId)
          .eq("stripe_checkout_session_id", session.id)
          .eq("status", "pending")
          .select("id, listing_id");
        const order = orders?.[0];
        if (!order?.listing_id) break;

        const { data: sold } = await admin
          .from("listings")
          .update({ status: "sold" })
          .eq("id", order.listing_id)
          .eq("status", "active")
          .select("id");
        if (!sold?.length && paymentIntent && event.account) {
          // Someone else bought it first: refund this buyer in full, including our fee.
          await stripe().refunds.create(
            { payment_intent: paymentIntent, refund_application_fee: true, reason: "requested_by_customer" },
            { stripeAccount: event.account, idempotencyKey: `refund-${order.id}` },
          );
          await admin.from("orders").update({ status: "refunded" }).eq("id", order.id);
        }
        break;
      }
      case "checkout.session.expired":
      case "checkout.session.async_payment_failed": {
        const session = event.data.object;
        await admin
          .from("orders")
          .update({ status: "cancelled" })
          .eq("stripe_checkout_session_id", session.id)
          .eq("status", "pending");
        break;
      }
      case "charge.refunded": {
        const charge = event.data.object;
        if (charge.refunded && typeof charge.payment_intent === "string") {
          await admin.from("orders").update({ status: "refunded" }).eq("stripe_payment_intent_id", charge.payment_intent);
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        await syncSubscription(admin, event.data.object);
        break;
      }
      case "account.updated": {
        const acct = event.data.object;
        await admin
          .from("seller_accounts")
          .update({
            charges_enabled: acct.charges_enabled,
            payouts_enabled: acct.payouts_enabled,
            details_submitted: acct.details_submitted,
            updated_at: new Date().toISOString(),
          })
          .eq("stripe_account_id", acct.id);
        break;
      }
      default:
        break;
    }
  } catch (e) {
    console.error("webhook handling failed", event.type, (e as Error).message);
    return NextResponse.json({ error: "handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

type AdminClient = ReturnType<typeof createAdminClient>;

/** Maps Stripe's subscription status onto the subscriptions enum. */
function mapSubscriptionStatus(status: Stripe.Subscription.Status): string {
  // Stripe's "incomplete_expired" has no enum value of its own; it is a
  // checkout that never completed, so it folds into "incomplete".
  return status === "incomplete_expired" ? "incomplete" : status;
}

/** Current period end (unix seconds) wherever the API version puts it. */
function subscriptionPeriodEnd(sub: Stripe.Subscription): string | null {
  const itemEnd = sub.items?.data?.[0]?.current_period_end;
  const legacy = (sub as unknown as { current_period_end?: number }).current_period_end;
  const ts = itemEnd ?? legacy;
  return ts ? new Date(ts * 1000).toISOString() : null;
}

/**
 * Mirrors a Stripe subscription into public.subscriptions. The row is
 * found by subscription id, then by customer id, then by the user_id
 * recorded in the subscription metadata at checkout; if none exists the
 * event is not ours (or checkout bookkeeping has not landed yet) and is
 * ignored rather than creating an orphan row.
 */
async function syncSubscription(admin: AdminClient, sub: Stripe.Subscription) {
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer?.id;
  const patch = {
    stripe_subscription_id: sub.id,
    stripe_customer_id: customerId ?? null,
    stripe_price_id: sub.items?.data?.[0]?.price?.id ?? null,
    status: mapSubscriptionStatus(sub.status),
    current_period_end: subscriptionPeriodEnd(sub),
    cancel_at_period_end: sub.cancel_at_period_end,
    updated_at: new Date().toISOString(),
  };

  const bySubscription = await admin
    .from("subscriptions")
    .update(patch)
    .eq("stripe_subscription_id", sub.id)
    .select("id");
  if (bySubscription.data?.length) return;

  if (customerId) {
    const byCustomer = await admin
      .from("subscriptions")
      .update(patch)
      .eq("stripe_customer_id", customerId)
      .select("id");
    if (byCustomer.data?.length) return;
  }

  const userId = sub.metadata?.user_id;
  if (userId) {
    await admin.from("subscriptions").upsert({ user_id: userId, ...patch }, { onConflict: "user_id" });
  }
}
