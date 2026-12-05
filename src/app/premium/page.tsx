import type { Metadata } from "next";
import Link from "next/link";
import { getAccount } from "@/lib/auth";
import { env } from "@/lib/env";
import { stripe } from "@/lib/stripe";
import { PREMIUM_FEATURES, isPremiumActive, subscriptionStatusLabel } from "@/lib/premium";
import { getOwnSubscription } from "@/lib/premium-server";
import { ActionForm } from "@/components/action-form";
import { openBillingPortal, startPremiumCheckout } from "./actions";

export const metadata: Metadata = {
  title: "Premium",
  description:
    "Irish Dance Connect Premium: premium practice tracks at exact feis tempos, longer metronome sessions, and choreography sharing for schools. The calendar, directory and free practice tools stay free.",
  alternates: { canonical: "/premium" },
};

/** The plan price, read from Stripe (the env var names a Price, never an amount). */
async function planPriceLabel(): Promise<string | null> {
  if (!env.premiumConfigured || !env.stripePremiumPriceId) return null;
  try {
    const price = await stripe().prices.retrieve(env.stripePremiumPriceId);
    if (price.unit_amount == null || !price.recurring) return null;
    const amount = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: price.currency.toUpperCase(),
    }).format(price.unit_amount / 100);
    return `${amount} / ${price.recurring.interval}`;
  } catch {
    return null;
  }
}

export default async function PremiumPage({ searchParams }: PageProps<"/premium">) {
  const { checkout } = await searchParams;
  const account = await getAccount();
  const subscription = account ? await getOwnSubscription(account.id) : null;
  const premium = isPremiumActive(subscription);
  const priceLabel = premium ? null : await planPriceLabel();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Premium</h1>
        <p className="text-gray-600">
          The paid tier of Irish Dance Connect. Everything free stays free: the feis calendar, the school directory,
          Ask a Parent, and the practice tools every family uses today. Premium adds the extras below, for families
          and schools who want them.
        </p>
      </div>

      {checkout === "success" ? (
        <p role="status" className="rounded-xl bg-brand-50 p-3 text-sm text-brand-900">
          Thank you. Your subscription is being confirmed, and your Premium status will show here in a moment.
        </p>
      ) : null}
      {checkout === "cancelled" ? (
        <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          Checkout was cancelled. Nothing was charged.
        </p>
      ) : null}

      <section className="card space-y-2">
        <h2 className="font-semibold">What Premium includes</h2>
        <ul className="list-inside list-disc space-y-1 text-gray-700">
          {PREMIUM_FEATURES.map((f) => (
            <li key={f.slice(0, 32)}>{f}</li>
          ))}
        </ul>
      </section>

      {premium ? (
        <section className="card space-y-3">
          <h2 className="font-semibold">{subscriptionStatusLabel(subscription)}</h2>
          <p className="text-sm text-gray-600">
            {subscription?.current_period_end
              ? `Current period runs to ${new Date(subscription.current_period_end).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}.`
              : "Your subscription is active."}{" "}
            Premium practice content appears on the{" "}
            <Link href="/practice" className="link">
              practice page
            </Link>{" "}
            as it is released.
          </p>
          <ActionForm action={openBillingPortal} submitLabel="Manage billing" buttonClassName="btn-secondary w-full" />
        </section>
      ) : env.premiumConfigured ? (
        <section className="card space-y-3">
          <h2 className="font-semibold">Join Premium{priceLabel ? `: ${priceLabel}` : ""}</h2>
          <p className="text-sm text-gray-600">
            Checkout is handled by Stripe. You can cancel any time from the billing page, and cancelling keeps
            Premium until the end of the period you have paid for.
          </p>
          {account ? (
            <ActionForm action={startPremiumCheckout} submitLabel="Subscribe with Stripe" />
          ) : (
            <Link href="/login?next=/premium" className="btn w-full">
              Sign in to subscribe
            </Link>
          )}
          {subscription ? (
            <p className="text-sm text-gray-600">
              Current status: {subscriptionStatusLabel(subscription)}.{" "}
              {subscription.stripe_customer_id ? "Use Manage billing after subscribing to change or cancel." : null}
            </p>
          ) : null}
        </section>
      ) : (
        <section className="rounded-xl border border-line bg-brand-50 p-4" aria-label="Premium coming soon">
          <p className="mb-1 flex items-center gap-2 font-semibold text-brand-900">
            Premium is coming soon
            <span className="badge bg-brand-100 text-brand-900">Coming soon</span>
          </p>
          <p className="text-sm text-brand-900">
            We are finishing the premium practice library before we sell a single subscription. While we do, every
            tool on the site stays free, including the full{" "}
            <Link href="/practice" className="link">
              practice page
            </Link>
            .
          </p>
        </section>
      )}
    </div>
  );
}
