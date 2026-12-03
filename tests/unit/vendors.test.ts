import { describe, expect, it } from "vitest";
import {
  VENDORS,
  getFeaturedVendors,
  isFeaturedVendor,
  orderFeaturedFirst,
  rotatingFeaturedVendor,
  type Vendor,
} from "@/lib/vendors";

// The Featured gate: a vendor may only appear as featured once its profile
// has been claimed AND it has been assigned Featured. These tests pin that
// rule so no surface can ever highlight an unclaimed profile.
function fixture(partial: Partial<Vendor>): Vendor {
  return {
    name: "Fixture Vendor",
    slug: "fixture-vendor",
    category: "dress-makers",
    location: "Testville",
    blurb: "A fixture vendor used only in these tests.",
    offers: ["Testing"],
    website: "https://example.com",
    ...partial,
  };
}

describe("vendor Featured gate", () => {
  it("excludes a vendor flagged featured that has not claimed its profile", () => {
    const unclaimed = fixture({ slug: "unclaimed", featured: true });
    const plain = fixture({ slug: "plain" });
    expect(isFeaturedVendor(unclaimed)).toBe(false);
    expect(getFeaturedVendors([plain, unclaimed])).toEqual([]);
    expect(rotatingFeaturedVendor([plain, unclaimed])).toBeNull();
    expect(orderFeaturedFirst([plain, unclaimed]).map((v) => v.slug)).toEqual(["plain", "unclaimed"]);
  });

  it("includes a vendor that has claimed its profile and been assigned Featured", () => {
    const featured = fixture({ slug: "featured", claimed: true, featured: true });
    expect(isFeaturedVendor(featured)).toBe(true);
    expect(getFeaturedVendors([fixture({ slug: "plain" }), featured])).toEqual([featured]);
  });

  it("excludes a claimed vendor that has not been assigned Featured", () => {
    const claimed = fixture({ slug: "claimed", claimed: true });
    expect(isFeaturedVendor(claimed)).toBe(false);
    expect(getFeaturedVendors([claimed])).toEqual([]);
    expect(rotatingFeaturedVendor([claimed])).toBeNull();
  });

  it("launches with an empty featured set: no real vendor carries either flag", () => {
    for (const v of VENDORS) {
      expect(v.claimed, v.slug).toBeUndefined();
      expect(v.featured, v.slug).toBeUndefined();
    }
    expect(getFeaturedVendors()).toEqual([]);
    expect(getFeaturedVendors(VENDORS)).toEqual([]);
    expect(rotatingFeaturedVendor()).toBeNull();
  });

  it("orders gated featured vendors first and keeps everyone else in order", () => {
    const a = fixture({ slug: "a" });
    const b = fixture({ slug: "b", claimed: true, featured: true });
    const c = fixture({ slug: "c" });
    const d = fixture({ slug: "d", claimed: true, featured: true });
    expect(orderFeaturedFirst([a, b, c, d]).map((v) => v.slug)).toEqual(["b", "d", "a", "c"]);
    expect(orderFeaturedFirst([a, c]).map((v) => v.slug)).toEqual(["a", "c"]);
    expect(orderFeaturedFirst([])).toEqual([]);
  });

  it("rotates deterministically through the featured set, one place per day", () => {
    const a = fixture({ slug: "a", claimed: true, featured: true });
    const b = fixture({ slug: "b", claimed: true, featured: true });
    const day0 = new Date("2026-12-03T12:00:00Z");
    const day1 = new Date("2026-12-04T12:00:00Z");
    const first = rotatingFeaturedVendor([a, b], day0);
    expect(first).not.toBeNull();
    expect(rotatingFeaturedVendor([a, b], day0)).toBe(first);
    expect(rotatingFeaturedVendor([a, b], day1)).toBe(first === a ? b : a);
    expect(rotatingFeaturedVendor([a], day0)).toBe(a);
    expect(rotatingFeaturedVendor([], day0)).toBeNull();
  });
});
