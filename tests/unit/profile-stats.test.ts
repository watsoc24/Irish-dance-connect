import { describe, expect, it } from "vitest";
import { summarizeMonthlyStats, type SchoolStatDay } from "@/lib/profile-stats-summary";

describe("summarizeMonthlyStats (parent search report)", () => {
  it("reports no months and no start day when nothing is recorded", () => {
    const summary = summarizeMonthlyStats([]);
    expect(summary.months).toEqual([]);
    expect(summary.firstRecordedDay).toBeNull();
    expect(summary.totalViews).toBe(0);
    expect(summary.totalAppearances).toBe(0);
  });

  it("rolls daily rows up by month, most recent month first", () => {
    const rows: SchoolStatDay[] = [
      { day: "2026-11-03", profile_views: 5, search_appearances: 9 },
      { day: "2026-12-02", profile_views: 3, search_appearances: 4 },
      { day: "2026-11-20", profile_views: 2, search_appearances: 1 },
      { day: "2026-12-08", profile_views: 7, search_appearances: 6 },
    ];
    const summary = summarizeMonthlyStats(rows);
    expect(summary.months).toEqual([
      { month: "2026-12", label: "December 2026", profileViews: 10, searchAppearances: 10 },
      { month: "2026-11", label: "November 2026", profileViews: 7, searchAppearances: 10 },
    ]);
    expect(summary.totalViews).toBe(17);
    expect(summary.totalAppearances).toBe(20);
  });

  it("takes the earliest recorded day as the counting start, whatever the row order", () => {
    const rows: SchoolStatDay[] = [
      { day: "2026-12-08", profile_views: 1, search_appearances: 0 },
      { day: "2026-12-01", profile_views: 1, search_appearances: 0 },
      { day: "2027-01-05", profile_views: 1, search_appearances: 0 },
    ];
    expect(summarizeMonthlyStats(rows).firstRecordedDay).toBe("2026-12-01");
  });

  it("keeps a month whose counts are zero on one side", () => {
    const summary = summarizeMonthlyStats([{ day: "2026-12-08", profile_views: 0, search_appearances: 3 }]);
    expect(summary.months).toEqual([
      { month: "2026-12", label: "December 2026", profileViews: 0, searchAppearances: 3 },
    ]);
  });
});
