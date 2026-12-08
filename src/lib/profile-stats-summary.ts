/**
 * Monthly rollup for the parent search report. Pure functions over the
 * daily rows in public.school_profile_stats, kept free of server
 * imports so they can be unit tested directly.
 */

export type SchoolStatDay = {
  day: string; // "YYYY-MM-DD"
  profile_views: number;
  search_appearances: number;
};

export type SchoolStatMonth = {
  month: string; // "YYYY-MM"
  label: string; // "December 2026"
  profileViews: number;
  searchAppearances: number;
};

export type SchoolStatsSummary = {
  months: SchoolStatMonth[];
  firstRecordedDay: string | null;
  totalViews: number;
  totalAppearances: number;
};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function monthLabel(month: string): string {
  const [year, m] = month.split("-").map(Number);
  return `${MONTH_NAMES[(m ?? 1) - 1] ?? ""} ${year}`;
}

export function summarizeMonthlyStats(rows: SchoolStatDay[]): SchoolStatsSummary {
  const byMonth = new Map<string, SchoolStatMonth>();
  let firstRecordedDay: string | null = null;
  let totalViews = 0;
  let totalAppearances = 0;
  for (const row of rows) {
    const month = row.day.slice(0, 7);
    const entry = byMonth.get(month) ?? {
      month,
      label: monthLabel(month),
      profileViews: 0,
      searchAppearances: 0,
    };
    entry.profileViews += row.profile_views;
    entry.searchAppearances += row.search_appearances;
    byMonth.set(month, entry);
    totalViews += row.profile_views;
    totalAppearances += row.search_appearances;
    if (firstRecordedDay === null || row.day < firstRecordedDay) firstRecordedDay = row.day;
  }
  const months = [...byMonth.values()].sort((a, b) => (a.month < b.month ? 1 : a.month > b.month ? -1 : 0));
  return { months, firstRecordedDay, totalViews, totalAppearances };
}
