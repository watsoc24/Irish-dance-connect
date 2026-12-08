import Link from "next/link";
import { requireSchoolAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { summarizeMonthlyStats, type SchoolStatDay } from "@/lib/profile-stats-summary";

export const metadata = { title: "Parent search report" };

type School = {
  id: string;
  name: string;
  slug: string;
};

/** "December 8, 2026" from a "YYYY-MM-DD" day string. */
function formatDay(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default async function ParentSearchReportPage() {
  const account = await requireSchoolAdmin("/schools/manage/report");
  const supabase = await createClient();
  const { data: memberships } = await supabase
    .from("school_admins")
    .select("schools(id, name, slug)")
    .eq("user_id", account.id);
  const schools = (memberships ?? []).map((m) => m.schools as unknown as School).filter(Boolean);

  // Daily counts for this admin's schools (migration 20261208000000).
  // Before that migration is applied the query errors and every school
  // simply shows no counts yet.
  const statsBySchool = new Map<string, SchoolStatDay[]>();
  if (schools.length) {
    const { data } = await supabase
      .from("school_profile_stats")
      .select("school_id, day, profile_views, search_appearances")
      .in(
        "school_id",
        schools.map((s) => s.id),
      )
      .order("day", { ascending: false });
    for (const row of (data ?? []) as (SchoolStatDay & { school_id: string })[]) {
      const list = statsBySchool.get(row.school_id) ?? [];
      list.push({ day: row.day, profile_views: row.profile_views, search_appearances: row.search_appearances });
      statsBySchool.set(row.school_id, list);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link href="/schools/manage" className="link text-sm">
          &larr; Back to My school
        </Link>
        <h1 className="page-title">Parent search report</h1>
        <p className="text-gray-600">
          How many parents found and viewed your profile on Irish Dance Connect, month by month. The counts are
          recorded by this site itself, from the day counting was switched on.
        </p>
      </div>

      {schools.map((s) => {
        const summary = summarizeMonthlyStats(statsBySchool.get(s.id) ?? []);
        return (
          <section key={s.id} className="card space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{s.name}</h2>
              <Link href={`/schools/${s.slug}`} className="link text-sm">
                View public page
              </Link>
            </div>
            {summary.months.length ? (
              <>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="py-2 pr-2 font-medium">Month</th>
                      <th className="py-2 pr-2 font-medium">Profile views</th>
                      <th className="py-2 font-medium">Appearances in directory listings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.months.map((m) => (
                      <tr key={m.month} className="border-b last:border-0">
                        <td className="py-2 pr-2">{m.label}</td>
                        <td className="py-2 pr-2">{m.profileViews}</td>
                        <td className="py-2">{m.searchAppearances}</td>
                      </tr>
                    ))}
                    <tr className="font-medium">
                      <td className="py-2 pr-2">All recorded months</td>
                      <td className="py-2 pr-2">{summary.totalViews}</td>
                      <td className="py-2">{summary.totalAppearances}</td>
                    </tr>
                  </tbody>
                </table>
                <p className="text-xs text-gray-500">
                  The current month is still in progress. Counting for your school began on{" "}
                  {summary.firstRecordedDay ? formatDay(summary.firstRecordedDay) : "the day counting was switched on"}.
                </p>
              </>
            ) : (
              <p className="text-sm text-gray-500">
                No counts recorded for your school yet. Counts start from the day counting is switched on for the
                site; nothing from before that day is counted. When parents view your profile, or it appears in
                the directory, the counts will show here.
              </p>
            )}
          </section>
        );
      })}

      {!schools.length ? (
        <Link href="/schools" className="btn w-full">
          Find and claim your school
        </Link>
      ) : null}

      <section className="card space-y-2 text-sm">
        <h2 className="font-semibold">What this report does not show</h2>
        <p>
          Counts begin on the day counting was switched on. Visits before that day were not recorded, and we do
          not backfill or estimate them.
        </p>
        <p>
          This report covers Irish Dance Connect itself: views of your profile page here, and appearances in this
          site&apos;s school directory and state listings. It does not include how often your school appeared in
          Google search results. We do not have access to those figures, so they are not shown and are not
          estimated.
        </p>
        <p>
          We record daily totals per school only. Nothing about the parents who viewed your profile is stored: no
          names, no email addresses, no identities.
        </p>
      </section>
    </div>
  );
}
