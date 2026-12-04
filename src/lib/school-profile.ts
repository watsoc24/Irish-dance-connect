/**
 * Pure helpers for school profiles: the Layer 1 title pattern and the
 * claim build's completeness meter. Kept free of data fetching so the
 * rules are unit tested (tests/unit/school-profile.test.ts).
 */

export type SchoolPlace = {
  name: string;
  city: string | null;
  region: string | null;
  country: string | null;
};

/**
 * Layer 1 title pattern: the school's name, then city and region together
 * (the place phrasing name and near me searches match against). A part is
 * named once even when city and region are the same text, and the country
 * stands in when neither is stored.
 */
export function profileTitle(school: SchoolPlace): string {
  const parts: string[] = [];
  for (const part of [school.city, school.region]) {
    const value = part?.trim();
    if (value && !parts.some((p) => p.toLowerCase() === value.toLowerCase())) parts.push(value);
  }
  if (!parts.length && school.country?.trim()) parts.push(school.country.trim());
  return parts.length ? `${school.name}, ${parts.join(", ")}` : school.name;
}

export type CompletenessInput = {
  description: string | null;
  website_url: string | null;
  public_email: string | null;
  street_address: string | null;
  phone?: string | null;
  hours_note?: string | null;
  accepts_beginners?: boolean | null;
  beginner_min_age?: number | null;
  trial_type?: string | null;
  levels_taught?: string[] | null;
  ages_note?: string | null;
  schedule_pattern?: string | null;
  pricing_note?: string | null;
  pricing_url?: string | null;
  reviews_url?: string | null;
};

export type Completeness = {
  percent: number;
  done: number;
  total: number;
  /** Labels of the fields still missing, in the order parents look for them. */
  missing: string[];
};

const filled = (v: string | null | undefined) => Boolean(v && v.trim());

/**
 * The manage page completeness meter: what a claimed profile still lacks,
 * in the order parents look for it. Beginner detail items count as done
 * for a school that does not accept beginners (there is nothing more it
 * could state), and the credentials item counts only team-verified
 * credentials, which is the only state in which they are displayed.
 */
export function profileCompleteness(school: CompletenessInput, credentialsVerified: boolean): Completeness {
  const noBeginners = school.accepts_beginners === false;
  const items: [string, boolean][] = [
    ["Description in your own words", filled(school.description)],
    ["Website", filled(school.website_url)],
    ["Public contact email", filled(school.public_email)],
    ["Street address", filled(school.street_address)],
    ["Phone number", filled(school.phone)],
    ["Hours or term note", filled(school.hours_note)],
    ["Whether you accept beginners", school.accepts_beginners !== null && school.accepts_beginners !== undefined],
    ["What a trial looks like", noBeginners || filled(school.trial_type)],
    ["Minimum age for beginners", noBeginners || school.beginner_min_age != null],
    ["Levels you teach", Boolean(school.levels_taught?.length)],
    ["Ages you take", filled(school.ages_note)],
    ["Weekly schedule pattern", filled(school.schedule_pattern)],
    ["A pricing line or fees link", filled(school.pricing_note) || filled(school.pricing_url)],
    ["Google reviews link", filled(school.reviews_url)],
    ["Teacher credentials, verified by our team", credentialsVerified],
  ];
  const missing = items.filter(([, ok]) => !ok).map(([label]) => label);
  const done = items.length - missing.length;
  return { percent: Math.round((done / items.length) * 100), done, total: items.length, missing };
}
