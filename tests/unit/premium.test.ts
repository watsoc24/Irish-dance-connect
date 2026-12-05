import { describe, expect, it } from "vitest";
import { canAccess, isPremiumActive, subscriptionStatusLabel, type SubscriptionRow } from "@/lib/premium";
import { badgeSnippet, badgeTextLink, badgeImageUrl, schoolProfileUrl } from "@/lib/badge";

function row(status: SubscriptionRow["status"]): SubscriptionRow {
  return {
    user_id: "00000000-0000-0000-0000-000000000001",
    stripe_customer_id: "cus_test",
    stripe_subscription_id: "sub_test",
    stripe_price_id: "price_test",
    status,
    current_period_end: null,
    cancel_at_period_end: false,
  };
}

describe("premium access", () => {
  it("is active only for active or trialing subscriptions", () => {
    expect(isPremiumActive(row("active"))).toBe(true);
    expect(isPremiumActive(row("trialing"))).toBe(true);
    for (const s of ["past_due", "canceled", "incomplete", "unpaid", "paused"] as const) {
      expect(isPremiumActive(row(s))).toBe(false);
    }
    expect(isPremiumActive(null)).toBe(false);
    expect(isPremiumActive(undefined)).toBe(false);
  });

  it("gates premium content on an active subscription, never free content", () => {
    expect(canAccess("free", false)).toBe(true);
    expect(canAccess("free", true)).toBe(true);
    expect(canAccess("premium", false)).toBe(false);
    expect(canAccess("premium", true)).toBe(true);
  });

  it("labels statuses for account screens", () => {
    expect(subscriptionStatusLabel(null)).toBe("No subscription");
    expect(subscriptionStatusLabel(row("active"))).toBe("Premium");
    expect(subscriptionStatusLabel({ ...row("active"), cancel_at_period_end: true })).toContain("ending");
    expect(subscriptionStatusLabel(row("canceled"))).toBe("Subscription ended");
  });
});

describe("school badge snippets", () => {
  it("links the badge image to the school's profile", () => {
    const html = badgeSnippet("riverdance-academy", "Riverdance Academy");
    expect(html).toContain(`href="${schoolProfileUrl("riverdance-academy")}"`);
    expect(html).toContain(`src="${badgeImageUrl()}"`);
    expect(html).toContain('alt="Riverdance Academy is listed on Irish Dance Connect"');
    expect(badgeImageUrl()).toBe("https://www.irishdanceconnect.com/badge.svg");
  });

  it("offers a plain text link with the same target", () => {
    const html = badgeTextLink("riverdance-academy", "Riverdance Academy");
    expect(html).toContain(`href="${schoolProfileUrl("riverdance-academy")}"`);
    expect(html).toContain(">Riverdance Academy on Irish Dance Connect</a>");
  });
});
