// Listing fee: a flat $8 charge at listing time, paid through Stripe
// Checkout on the platform account (TEST mode until the owner flips live
// keys). A listing stays in 'pending_payment' and invisible to buyers
// until the platform confirms this payment through the service role
// (the return route or the webhook). No share of the later sale price is
// taken as a listing fee. This module is pure so unit tests can import it.

export const LISTING_FEE_CENTS = 800;
export const LISTING_FEE_CURRENCY = "usd";

/** The Stripe Checkout line_items for the flat listing fee. */
export function listingFeeLineItems() {
  return [
    {
      price_data: {
        currency: LISTING_FEE_CURRENCY,
        unit_amount: LISTING_FEE_CENTS,
        product_data: { name: "Listing fee" },
      },
      quantity: 1,
    },
  ];
}

/** The minimal shape of a Stripe Checkout Session this module reads. */
export type ListingFeeSessionLike = {
  payment_status?: string | null;
  amount_total?: number | null;
  metadata?: Record<string, string> | null;
};

/** True only for a fully paid Checkout Session created for the listing fee, at the exact fee amount. */
export function isPaidListingFeeSession(s: ListingFeeSessionLike | null | undefined): boolean {
  return s?.metadata?.purpose === "listing_fee" && s.payment_status === "paid" && s.amount_total === LISTING_FEE_CENTS;
}
