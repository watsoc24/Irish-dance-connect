import { describe, expect, it } from "vitest";
import { profileCompleteness, profileTitle, type CompletenessInput } from "@/lib/school-profile";
import {
  credentialsSchema,
  levelsTaughtSchema,
  schoolProfileSchema,
  trialTypeLabel,
} from "@/lib/validation";

describe("profileTitle (Layer 1 title pattern, Step 3 pack C1)", () => {
  it("uses the pipe form with city and region", () => {
    expect(profileTitle({ name: "Keane O'Brien Academy", city: "Braintree", region: "Massachusetts", country: "US" })).toBe(
      "Keane O'Brien Academy | Irish Dance School in Braintree, Massachusetts",
    );
  });

  it("renders region as stored, even when city and region are the same text", () => {
    expect(profileTitle({ name: "City School", city: "New York", region: "New York", country: "US" })).toBe(
      "City School | Irish Dance School in New York, New York",
    );
  });

  it("falls back to whichever place is held, then the name alone", () => {
    expect(profileTitle({ name: "A", city: "Austin", region: null, country: "US" })).toBe("A | Irish Dance School in Austin");
    expect(profileTitle({ name: "A", city: null, region: "Ohio", country: "US" })).toBe("A | Irish Dance School in Ohio");
    expect(profileTitle({ name: "A", city: null, region: null, country: "Canada" })).toBe("A");
    expect(profileTitle({ name: "A", city: null, region: null, country: null })).toBe("A");
  });

  it("never renders an empty segment for blank strings", () => {
    expect(profileTitle({ name: "A", city: "  ", region: "", country: null })).toBe("A");
  });
});

const emptySchool: CompletenessInput = {
  description: null,
  website_url: null,
  public_email: null,
  street_address: null,
  phone: null,
  hours_note: null,
  accepts_beginners: null,
  beginner_min_age: null,
  trial_type: null,
  levels_taught: null,
  ages_note: null,
  schedule_pattern: null,
  pricing_note: null,
  pricing_url: null,
  reviews_url: null,
};

describe("profileCompleteness", () => {
  it("an untouched profile is 0 percent with every item missing", () => {
    const c = profileCompleteness(emptySchool, false);
    expect(c.percent).toBe(0);
    expect(c.done).toBe(0);
    expect(c.total).toBe(15);
    expect(c.missing).toHaveLength(15);
  });

  it("a complete profile with verified credentials is 100 percent", () => {
    const full: CompletenessInput = {
      description: "A school.",
      website_url: "https://example.com",
      public_email: "hello@example.com",
      street_address: "1 Main Street",
      phone: "555 010 2030",
      hours_note: "September to June",
      accepts_beginners: true,
      beginner_min_age: 4,
      trial_type: "free_class",
      levels_taught: ["beginner", "novice"],
      ages_note: "Ages 4 to adult",
      schedule_pattern: "Beginners on Tuesdays",
      pricing_note: "Contact us for tuition",
      pricing_url: null,
      reviews_url: "https://www.google.com/maps",
    };
    const c = profileCompleteness(full, true);
    expect(c.percent).toBe(100);
    expect(c.missing).toEqual([]);
  });

  it("a school that takes no beginners is not missing trial or age items", () => {
    const c = profileCompleteness({ ...emptySchool, accepts_beginners: false }, false);
    expect(c.missing).not.toContain("What a trial looks like");
    expect(c.missing).not.toContain("Minimum age for beginners");
    expect(c.missing).not.toContain("Whether you accept beginners");
    expect(c.done).toBe(3);
  });

  it("unverified credentials never count toward completeness", () => {
    const c = profileCompleteness(emptySchool, false);
    expect(c.missing).toContain("Teacher credentials, verified by our team");
  });

  it("missing items come back in the order parents look for them", () => {
    const c = profileCompleteness({ ...emptySchool, description: "Written." }, false);
    expect(c.missing[0]).toBe("Website");
    expect(c.missing[c.missing.length - 1]).toBe("Teacher credentials, verified by our team");
  });
});

describe("trialTypeLabel", () => {
  it("labels the three trial types and nothing else", () => {
    expect(trialTypeLabel("free_class")).toBe("Free trial class");
    expect(trialTypeLabel("paid_trial")).toBe("Paid trial");
    expect(trialTypeLabel("observe_only")).toBe("Observe only");
    expect(trialTypeLabel("surprise")).toBeNull();
    expect(trialTypeLabel(null)).toBeNull();
  });
});

describe("schoolProfileSchema", () => {
  it("parses the beginner fields into stored shapes", () => {
    const parsed = schoolProfileSchema.parse({
      acceptsBeginners: "yes",
      beginnerMinAge: "4",
      trialType: "free_class",
      trialBookingUrl: "https://example.com/book",
    });
    expect(parsed.acceptsBeginners).toBe(true);
    expect(parsed.beginnerMinAge).toBe(4);
    expect(parsed.trialType).toBe("free_class");
    expect(parsed.trialBookingUrl).toBe("https://example.com/book");
  });

  it("treats blank fields as not stated (null)", () => {
    const parsed = schoolProfileSchema.parse({});
    expect(parsed.acceptsBeginners).toBeNull();
    expect(parsed.beginnerMinAge).toBeNull();
    expect(parsed.trialType).toBeNull();
    expect(parsed.phone).toBeNull();
    expect(parsed.reviewsUrl).toBeNull();
  });

  it("rejects an out of range minimum age and a non-https trial link", () => {
    expect(schoolProfileSchema.safeParse({ beginnerMinAge: "30" }).success).toBe(false);
    expect(schoolProfileSchema.safeParse({ trialBookingUrl: "http://example.com" }).success).toBe(false);
  });

  it("accepts Google review links and rejects other hosts", () => {
    expect(schoolProfileSchema.safeParse({ reviewsUrl: "https://g.page/example" }).success).toBe(true);
    expect(schoolProfileSchema.safeParse({ reviewsUrl: "https://www.google.com/maps/place/example" }).success).toBe(true);
    expect(schoolProfileSchema.safeParse({ reviewsUrl: "https://maps.app.goo.gl/abc" }).success).toBe(true);
    expect(schoolProfileSchema.safeParse({ reviewsUrl: "https://yelp.com/biz/example" }).success).toBe(false);
    expect(schoolProfileSchema.safeParse({ reviewsUrl: "https://google.com.evil.example/phish" }).success).toBe(false);
  });

  it("rejects letters in a phone number", () => {
    expect(schoolProfileSchema.safeParse({ phone: "call me" }).success).toBe(false);
    expect(schoolProfileSchema.safeParse({ phone: "+1 (513) 555-0100" }).success).toBe(true);
  });
});

describe("levelsTaughtSchema", () => {
  it("dedupes and keeps canonical level values", () => {
    expect(levelsTaughtSchema.parse(["beginner", "beginner", "novice"])).toEqual(["beginner", "novice"]);
    expect(levelsTaughtSchema.parse([])).toEqual([]);
  });

  it("rejects unknown levels", () => {
    expect(levelsTaughtSchema.safeParse(["world_champion"]).success).toBe(false);
  });
});

describe("credentialsSchema", () => {
  it("turns ticked boxes into booleans and blank years into null", () => {
    const parsed = credentialsSchema.parse({ tcrg: "yes", clrgRegistered: "yes", yearsTeaching: "" });
    expect(parsed.tcrg).toBe(true);
    expect(parsed.adcrg).toBe(false);
    expect(parsed.clrgRegistered).toBe(true);
    expect(parsed.yearsTeaching).toBeNull();
  });
});
