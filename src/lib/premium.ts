// Premium (the paid tier): shared types and pure helpers.
//
// The design (specs/practice-music-and-training-v1.md §4) names three
// paid features: premium practice tracks, longer metronome sessions,
// and sharing school choreography with a school's dancers. This module
// is the billing and access scaffolding for that tier: one subscription
// per account, sold through Stripe Checkout (TEST mode until the owner
// flips live keys), with status mirrored into public.subscriptions by
// the Stripe webhook. No prices live in code: the Stripe Price ID comes
// from the STRIPE_PREMIUM_PRICE_ID env var, and the amount shown to
// users is read back from Stripe.
//
// Access model: content carries an `access` flag ("free" | "premium",
// see src/lib/practice-music.ts). Free content is always available;
// premium content requires an active subscription. All current content
// is free, so today Premium is the membership that will unlock the
// premium catalogue as it is published.

export type SubscriptionStatus =
  | "incomplete"
  | "trialing"
  | "active"
  | "past_due"
  | "canceled"
  | "unpaid"
  | "paused";

export interface SubscriptionRow {
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  stripe_price_id: string | null;
  status: SubscriptionStatus;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

/** Premium is usable while a subscription is active or trialing. */
export function isPremiumActive(row: Pick<SubscriptionRow, "status"> | null | undefined): boolean {
  return row?.status === "active" || row?.status === "trialing";
}

/** Whether content with this access flag is available to this viewer. */
export function canAccess(access: "free" | "premium", premium: boolean): boolean {
  return access === "free" || premium;
}

/** Short human label for a subscription status, for account screens. */
export function subscriptionStatusLabel(row: SubscriptionRow | null | undefined): string {
  if (!row) return "No subscription";
  switch (row.status) {
    case "active":
      return row.cancel_at_period_end ? "Premium, ending at the current period close" : "Premium";
    case "trialing":
      return "Premium (trial)";
    case "past_due":
      return "Premium, payment needs attention";
    case "canceled":
      return "Subscription ended";
    case "incomplete":
      return "Checkout not finished";
    case "unpaid":
      return "Subscription unpaid";
    case "paused":
      return "Subscription paused";
  }
}

/** What Premium is for, in public copy. No prices, no promises of dates. */
export const PREMIUM_FEATURES: string[] = [
  "Premium practice tracks: full-length tracks recorded at exact feis tempos, added to the practice library as they are released.",
  "Longer metronome sessions for championship-length practice, beyond the free session lengths.",
  "For schools: share your choreography with your own dancers, using the choreography tools already in your school admin area.",
  "Support the site: the feis calendar, the school directory and the free practice tools stay free for every family.",
];
