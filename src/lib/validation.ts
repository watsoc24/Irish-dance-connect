import { z } from "zod";
import { COUNTRIES, MAX_SHIPPING_CENTS, MIN_PRICE_CENTS, MAX_PRICE_CENTS, parseMoneyToCents } from "@/lib/money";
import { DANCES, LEVELS } from "@/lib/practice-music";
import { QUESTION_CATEGORIES } from "@/lib/parent-questions";

// Strips control characters (keeps newlines/tabs) and trims.
const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
const text = (label: string, min: number, max: number) =>
  z
    .string({ error: `${label} is required.` })
    .transform(clean)
    .pipe(
      z
        .string()
        .min(min, { error: min <= 1 ? `${label} is required.` : `${label} must be at least ${min} characters.` })
        .max(max, { error: `${label} must be at most ${max} characters.` }),
    );
const optionalText = (label: string, max: number) =>
  z
    .string()
    .optional()
    .transform((s) => (s ? clean(s) : ""))
    .pipe(z.string().max(max, { error: `${label} must be at most ${max} characters.` }))
    .transform((s) => (s === "" ? null : s));
const httpsUrl = (label: string) =>
  z
    .string()
    .transform(clean)
    .pipe(
      z
        .url({ protocol: /^https$/, error: `${label} must be a full https:// link.` })
        .max(300, { error: `${label} is too long.` }),
    );
const optionalHttpsUrl = (label: string) =>
  z
    .string()
    .optional()
    .transform((s) => (s ? clean(s) : ""))
    .pipe(z.union([z.literal(""), httpsUrl(label)]))
    .transform((s) => (s === "" ? null : s));
const email = z
  .string()
  .transform(clean)
  .pipe(z.email({ error: "Enter a valid email address." }).max(254));
const uuid = z.uuid({ error: "Invalid reference." });
const optionalUuid = z
  .string()
  .optional()
  .transform((s) => (s ? s : null))
  .pipe(z.uuid().nullable());
const countryCode = z.enum(COUNTRIES.map((c) => c.code) as [string, ...string[]], { error: "Choose a country." });

export const password = z
  .string()
  .min(10, { error: "Password must be at least 10 characters." })
  .max(128, { error: "Password is too long." });

export const signUpSchema = z.object({
  displayName: text("Display name", 1, 60),
  email,
  password,
  role: z.enum(["parent", "school_admin"], { error: "Choose an account type." }),
  adult: z.literal("yes", { error: "You must confirm you are 18 or older." }),
  terms: z.literal("yes", { error: "You must agree to the terms and privacy notice." }),
});

export const loginSchema = z.object({ email, password: z.string().min(1).max(128) });
export const emailOnlySchema = z.object({ email });
export const newPasswordSchema = z.object({ password });
export const displayNameSchema = z.object({ displayName: text("Display name", 1, 60) });

const currentYear = new Date().getFullYear();
export const DANCE_LEVELS = [
  ["beginner", "Beginner"],
  ["advanced_beginner", "Advanced beginner"],
  ["novice", "Novice"],
  ["prizewinner", "Prizewinner"],
  ["preliminary_championship", "Preliminary championship"],
  ["open_championship", "Open championship"],
  ["adult", "Adult"],
  ["other", "Other"],
] as const;

export const childSchema = z.object({
  nickname: text("Nickname", 1, 40),
  birthYear: z
    .string()
    .optional()
    .transform((s) => (s ? Number(s) : null))
    .pipe(z.number().int().min(currentYear - 30).max(currentYear).nullable()),
  danceLevel: z
    .string()
    .optional()
    .transform((s) => (s ? s : null))
    .pipe(z.enum(DANCE_LEVELS.map(([v]) => v) as [string, ...string[]]).nullable()),
  schoolId: optionalUuid,
});

export const CATEGORIES = [
  ["solo_dress", "Solo dress"],
  ["school_costume", "School costume"],
  ["hard_shoes", "Hard shoes"],
  ["soft_shoes", "Soft shoes (ghillies / reels)"],
  ["wig", "Wig / hairpiece"],
  ["accessories", "Accessories"],
  ["other", "Other"],
] as const;
export const CONDITIONS = [
  ["new", "New"],
  ["like_new", "Like new"],
  ["good", "Good"],
  ["fair", "Fair"],
] as const;
export const categoryLabel = (v: string) => CATEGORIES.find(([k]) => k === v)?.[1] ?? v;
export const conditionLabel = (v: string) => CONDITIONS.find(([k]) => k === v)?.[1] ?? v;
export const levelLabel = (v: string | null) => DANCE_LEVELS.find(([k]) => k === v)?.[1] ?? "Not set";

/**
 * Practice-music dance/level pairs (spec §1 Part D), derived from the
 * single source of truth in src/lib/practice-music.ts (DANCES / LEVELS).
 */
export const CHOREOGRAPHY_DANCES = DANCES.map((d) => [d.slug, d.name] as const);
export const CHOREOGRAPHY_LEVELS = LEVELS.map((l) => [l.slug, l.name] as const);
export const choreographyDanceLabel = (v: string) => CHOREOGRAPHY_DANCES.find(([k]) => k === v)?.[1] ?? v;
export const choreographyLevelLabel = (v: string) => CHOREOGRAPHY_LEVELS.find(([k]) => k === v)?.[1] ?? v;

const money = (label: string, min: number, max: number) =>
  z
    .string()
    .transform((s, ctx) => {
      const cents = parseMoneyToCents(s || "0");
      if (cents === null) {
        ctx.addIssue({ code: "custom", message: `${label} must be a number like 120 or 120.50.` });
        return z.NEVER;
      }
      return cents;
    })
    .pipe(
      z
        .number()
        .min(min, { error: `${label} must be at least ${(min / 100).toFixed(2)}.` })
        .max(max, { error: `${label} must be at most ${(max / 100).toFixed(2)}.` }),
    );

export const listingSchema = z.object({
  title: text("Title", 3, 100),
  description: optionalText("Description", 2000).transform((s) => s ?? ""),
  category: z.enum(CATEGORIES.map(([v]) => v) as [string, ...string[]], { error: "Choose a category." }),
  size_label: text("Size", 1, 40),
  price: money("Price", MIN_PRICE_CENTS, MAX_PRICE_CENTS),
  shipping: money("Shipping", 0, MAX_SHIPPING_CENTS),
  condition: z.enum(CONDITIONS.map(([v]) => v) as [string, ...string[]], { error: "Choose a condition." }),
  city: text("City", 1, 80),
  region: text("State / region", 1, 80),
  country: countryCode,
});

export const listingStatusSchema = z.object({ status: z.enum(["active", "sold", "removed"]) });

export const messageSchema = z.object({ body: text("Message", 1, 2000) });

export const claimSchema = z
  .object({
    schoolId: optionalUuid,
    proposedName: optionalText("School name", 120),
    proposedCity: optionalText("City", 80),
    proposedRegion: optionalText("State / region", 80),
    proposedCountry: optionalText("Country", 56),
    proposedWebsite: optionalHttpsUrl("Website"),
    claimantTitle: text("Your role at the school", 2, 80),
    contactEmail: email,
    evidence: text("How we can verify you", 10, 1000),
  })
  .refine((v) => v.schoolId || (v.proposedName && v.proposedName.length >= 2), {
    error: "Enter the school's name.",
  });

/** Vendor profile claim. The slug is checked against the directory in the action. */
export const vendorClaimSchema = z.object({
  vendorSlug: text("Business", 1, 140),
  contactName: text("Contact name", 2, 120),
  contactEmail: email,
  relationship: text("Your relationship to the business", 2, 80),
  note: optionalText("Note", 1000),
});

/** "Email this school" inquiry from a claimed profile. Bounds mirror migration 20261207000000_school_inquiries. */
export const inquirySchema = z.object({
  senderName: text("Your name", 2, 80),
  senderEmail: email,
  message: text("Your message", 10, 2000),
});

export const schoolEditSchema = z.object({
  streetAddress: optionalText("Street address", 200),
  city: optionalText("City", 80),
  region: optionalText("State / region", 80),
  country: optionalText("Country", 56),
  websiteUrl: optionalHttpsUrl("Website"),
  publicEmail: z
    .string()
    .optional()
    .transform((s) => (s ? clean(s) : ""))
    .pipe(z.union([z.literal(""), z.email({ error: "Enter a valid public email." }).max(254)]))
    .transform((s) => (s === "" ? null : s)),
  description: optionalText("Description", 2000),
});

export const adminSchoolSchema = schoolEditSchema.extend({ name: text("Name", 2, 120) });

/** How a claimed school runs a first class for a new dancer. */
export const TRIAL_TYPES = [
  ["free_class", "Free trial class"],
  ["paid_trial", "Paid trial"],
  ["observe_only", "Observe only"],
] as const;
export const trialTypeLabel = (v: string | null) => TRIAL_TYPES.find(([k]) => k === v)?.[1] ?? null;

const optionalAge = (label: string, min: number, max: number) =>
  z
    .string()
    .optional()
    .transform((s) => (s ? clean(s) : ""))
    .transform((s) => (s === "" ? null : Number(s)))
    .pipe(
      z
        .number({ error: `${label} must be a number.` })
        .int({ error: `${label} must be a whole number.` })
        .min(min, { error: `${label} must be at least ${min}.` })
        .max(max, { error: `${label} must be at most ${max}.` })
        .nullable(),
    );

const yesNoUnset = z
  .string()
  .optional()
  .transform((s) => (s === "yes" ? true : s === "no" ? false : null));

/**
 * The claim build fields a claimed school controls (Layer 2): basics the
 * first edit form predates (phone, hours), beginner and trial details,
 * levels, ages, schedule, pricing, and the reviews link.
 * Bounds mirror the checks in migration 20261204000000_school_claim_build.
 */
export const schoolProfileSchema = z.object({
  phone: z
    .string()
    .optional()
    .transform((s) => (s ? clean(s) : ""))
    .pipe(z.string().max(40, { error: "Phone must be at most 40 characters." }).regex(/^[\d\s()+.\-]*$/, { error: "Enter a phone number." }))
    .transform((s) => (s === "" ? null : s)),
  hoursNote: optionalText("Hours or term note", 300),
  acceptsBeginners: yesNoUnset,
  beginnerMinAge: optionalAge("Minimum age", 1, 21),
  trialType: z
    .string()
    .optional()
    .transform((s) => (s ? s : null))
    .pipe(z.enum(TRIAL_TYPES.map(([v]) => v) as [string, ...string[]]).nullable()),
  trialBookingUrl: optionalHttpsUrl("Trial booking link"),
  agesNote: optionalText("Ages you take", 120),
  schedulePattern: optionalText("Weekly schedule pattern", 500),
  pricingNote: optionalText("Pricing line", 200),
  pricingUrl: optionalHttpsUrl("Fees page link"),
  reviewsUrl: z
    .string()
    .optional()
    .transform((s) => (s ? clean(s) : ""))
    .pipe(z.union([z.literal(""), httpsUrl("Google reviews link")]))
    .refine(
      (s) => {
        if (s === "") return true;
        try {
          const host = new URL(s).hostname.toLowerCase();
          return (
            host === "g.page" ||
            host === "maps.app.goo.gl" ||
            host === "google.com" ||
            host.endsWith(".google.com") ||
            host === "goo.gl"
          );
        } catch {
          return false;
        }
      },
      { error: "Paste your Google reviews link (it should be a Google address)." },
    )
    .transform((s) => (s === "" ? null : s)),
});

/** Levels taught, read from the form's checkbox group (one value per ticked box). */
export const levelsTaughtSchema = z
  .array(z.enum(DANCE_LEVELS.map(([v]) => v) as [string, ...string[]]))
  .max(DANCE_LEVELS.length)
  .transform((values) => [...new Set(values)]);

/**
 * Credentials a claimed school states for team verification. They are
 * displayed as verified only after the team checks them; editing them
 * clears the verification (database trigger).
 */
export const credentialsSchema = z.object({
  leadTeachers: optionalText("Lead teachers", 300),
  tcrg: z
    .string()
    .optional()
    .transform((s) => s === "yes"),
  adcrg: z
    .string()
    .optional()
    .transform((s) => s === "yes"),
  tmrf: z
    .string()
    .optional()
    .transform((s) => s === "yes"),
  clrgRegistered: z
    .string()
    .optional()
    .transform((s) => s === "yes"),
  regionalBody: optionalText("Regional body", 80),
  yearsTeaching: optionalAge("Years teaching", 0, 80),
});

/** Staff-only school choreography item. isPublished comes from a checkbox ("yes" when ticked). */
export const choreographySchema = z.object({
  title: text("Title", 2, 120),
  dance: z.enum(CHOREOGRAPHY_DANCES.map(([v]) => v) as [string, ...string[]], { error: "Choose a dance." }),
  level: z.enum(CHOREOGRAPHY_LEVELS.map(([v]) => v) as [string, ...string[]], { error: "Choose a level." }),
  notes: optionalText("Notes", 2000),
  videoUrl: optionalHttpsUrl("Video link"),
  isPublished: z
    .string()
    .optional()
    .transform((s) => s === "yes"),
});

const isoDate = z.iso.date({ error: "Enter a valid date." });
export const feisSchema = z
  .object({
    name: text("Event name", 3, 150),
    startsOn: isoDate,
    endsOn: isoDate,
    venueName: optionalText("Venue", 150),
    city: text("City", 1, 80),
    region: optionalText("State / region", 80),
    country: text("Country", 2, 56),
    registrationUrl: httpsUrl("Registration link"),
    hostSchoolId: optionalUuid,
  })
  .refine((v) => v.endsOn >= v.startsOn, { error: "End date must be on or after the start date." })
  .refine((v) => (Date.parse(v.endsOn) - Date.parse(v.startsOn)) / 86_400_000 <= 14, {
    error: "Events can be at most 14 days long.",
  });

export const reportSchema = z.object({
  targetType: z.enum(["listing", "message", "school", "feis_event"]),
  targetId: uuid,
  reason: text("Reason", 5, 1000),
});

/** Parents' Q&A board ("Ask a Parent"): bounds mirror the DB checks. */
export const questionSchema = z.object({
  title: text("Title", 5, 140),
  body: text("Question", 10, 4000),
  category: z.enum(QUESTION_CATEGORIES.map(([v]) => v) as [string, ...string[]], {
    error: "Choose a category.",
  }),
});

export const replySchema = z.object({
  body: text("Reply", 1, 4000),
});

export const reviewNoteSchema = optionalText("Note", 500);

export { uuid as uuidSchema };

/** Reads a FormData into a plain object of strings (files are ignored). */
export function formObject(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of formData.entries()) if (typeof v === "string" && !k.startsWith("$")) out[k] = v;
  return out;
}

/** Search text is limited to letters, digits, spaces, hyphens and apostrophes so it can't alter query filters. */
export function searchTerm(input: unknown, max = 60): string {
  if (typeof input !== "string") return "";
  return input.normalize("NFKC").replace(/[^\p{L}\p{N} '\-]/gu, "").replace(/\s+/g, " ").trim().slice(0, max);
}
