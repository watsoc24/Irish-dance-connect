import { describe, expect, it } from "vitest";
import { LISTING_FEE_CENTS, LISTING_FEE_CURRENCY, isPaidListingFeeSession, listingFeeLineItems } from "@/lib/listing-fee";

describe("listing fee", () => {
  it("is a flat $8 in USD", () => {
    expect(LISTING_FEE_CENTS).toBe(800);
    expect(LISTING_FEE_CURRENCY).toBe("usd");
  });

  it("builds one Stripe line item for the fee", () => {
    const items = listingFeeLineItems();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(1);
    expect(items[0].price_data.currency).toBe("usd");
    expect(items[0].price_data.unit_amount).toBe(800);
    expect(items[0].price_data.product_data.name).toBe("Listing fee");
  });

  it("accepts only a fully paid listing fee session at the exact amount", () => {
    expect(
      isPaidListingFeeSession({ metadata: { purpose: "listing_fee" }, payment_status: "paid", amount_total: 800 }),
    ).toBe(true);
  });

  it("rejects sessions that are not listing fee payments", () => {
    expect(
      isPaidListingFeeSession({ metadata: { purpose: "premium" }, payment_status: "paid", amount_total: 800 }),
    ).toBe(false);
    expect(isPaidListingFeeSession({ metadata: {}, payment_status: "paid", amount_total: 800 })).toBe(false);
    expect(isPaidListingFeeSession({ payment_status: "paid", amount_total: 800 })).toBe(false);
    expect(isPaidListingFeeSession({ metadata: null, payment_status: "paid", amount_total: 800 })).toBe(false);
    expect(isPaidListingFeeSession(null)).toBe(false);
    expect(isPaidListingFeeSession(undefined)).toBe(false);
  });

  it("rejects unpaid sessions and wrong amounts", () => {
    expect(
      isPaidListingFeeSession({ metadata: { purpose: "listing_fee" }, payment_status: "unpaid", amount_total: 800 }),
    ).toBe(false);
    expect(
      isPaidListingFeeSession({ metadata: { purpose: "listing_fee" }, payment_status: "paid", amount_total: 799 }),
    ).toBe(false);
    expect(
      isPaidListingFeeSession({ metadata: { purpose: "listing_fee" }, payment_status: "paid", amount_total: null }),
    ).toBe(false);
  });
});
