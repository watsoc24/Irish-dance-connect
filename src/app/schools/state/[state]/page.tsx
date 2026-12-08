import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isPrefetchRequest, recordSearchAppearances } from "@/lib/profile-stats";
import { findState, stateMatches, statesWithCounts } from "@/lib/states";
import { trialTypeLabel } from "@/lib/validation";

type BeginnerInfo = {
  accepts_beginners: boolean | null;
  beginner_min_age: number | null;
  trial_type: string | null;
  trial_booking_url: string | null;
};

type SchoolRow = {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  region: string | null;
  country: string | null;
  status: string;
  street_address: string | null;
};

async function schoolsInState(stateSlug: string): Promise<{ state: NonNullable<ReturnType<typeof findState>>; schools: SchoolRow[]; all: SchoolRow[] } | null> {
  const state = findState(stateSlug);
  if (!state) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("schools")
    .select("id, name, slug, city, region, country, status, street_address")
    .order("name")
    .limit(1000);
  const all = (data ?? []) as SchoolRow[];
  return { state, schools: all.filter((s) => stateMatches(s.region, state)), all };
}

export async function generateMetadata({ params }: PageProps<"/schools/state/[state]">): Promise<Metadata> {
  const { state: slug } = await params;
  const result = await schoolsInState(slug);
  if (!result) return { title: "Irish Dance Schools" };
  const { state, schools } = result;
  return {
    title: `Irish Dance Schools in ${state.name}`,
    description: `${schools.length} Irish dance schools listed in ${state.name}: locations, websites and contact details, plus the feiseanna they host. Find a school near you on Irish Dance Connect.`,
    alternates: { canonical: `/schools/state/${state.slug}` },
  };
}

export default async function SchoolsByStatePage({ params }: PageProps<"/schools/state/[state]">) {
  const { state: slug } = await params;
  const result = await schoolsInState(slug);
  if (!result) notFound();
  const { state, schools, all } = result;
  const others = statesWithCounts(all.map((s) => s.region)).filter((x) => x.state.slug !== state.slug);

  // Parent search report counting (migration 20261208000000): every
  // school listed on this state page gains one directory appearance
  // for the day, recorded after the response. Prefetches do not count.
  if (schools.length && !(await isPrefetchRequest())) {
    const shownIds = schools.map((s) => s.id);
    after(async () => {
      await recordSearchAppearances(shownIds);
    });
  }

  // Does this state have upcoming feiseanna? Link across when it does.
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const { data: feisRows } = await supabase
    .from("feis_events")
    .select("region")
    .eq("status", "published")
    .gte("ends_on", today)
    .limit(200);
  const feisCount = (feisRows ?? []).filter((r) => stateMatches(r.region as string | null, state)).length;

  // Beginner details from the claim build (migration 20261204000000),
  // fetched separately so this page renders exactly as before until the
  // migration is applied. Only claimed (verified) schools that welcome
  // beginners and have stated their trial details appear in the section;
  // a state with none shows no section at all.
  const beginnersById = new Map<string, BeginnerInfo>();
  if (schools.length) {
    const { data } = await supabase
      .from("schools")
      .select("id, accepts_beginners, beginner_min_age, trial_type, trial_booking_url")
      .eq("status", "verified")
      .eq("accepts_beginners", true)
      .in(
        "id",
        schools.map((s) => s.id),
      );
    for (const row of (data ?? []) as (BeginnerInfo & { id: string })[]) beginnersById.set(row.id, row);
  }
  const beginnerSchools = schools.filter((s) => beginnersById.has(s.id));

  // City grouping (Step 4, B2): cities with at least two listed schools
  // get a "Schools in [City]" heading; a city with one school, and
  // schools with no city held, list without a heading of their own.
  const byCity = new Map<string, SchoolRow[]>();
  for (const s of schools) {
    const city = s.city?.trim();
    if (!city) continue;
    byCity.set(city, [...(byCity.get(city) ?? []), s]);
  }
  const citySections = [...byCity.entries()]
    .filter(([, list]) => list.length >= 2)
    .sort(([a], [b]) => a.localeCompare(b));
  const groupedIds = new Set(citySections.flatMap(([, list]) => list.map((s) => s.id)));
  const ungroupedSchools = schools.filter((s) => !groupedIds.has(s.id));

  const schoolCard = (s: SchoolRow) => (
    <li key={s.id}>
      <Link href={`/schools/${s.slug}`} className="card flex items-center justify-between gap-2">
        <span>
          <span className="block font-semibold">{s.name}</span>
          <span className="block text-sm text-gray-500">
            {[s.street_address, s.city, s.region, s.country].filter(Boolean).join(", ")}
          </span>
        </span>
        {s.status === "verified" ? (
          <span className="badge shrink-0 bg-brand-50 text-brand-700">Verified by the school</span>
        ) : null}
      </Link>
    </li>
  );

  return (
    <div className="space-y-4">
      <Link href="/schools" className="link">
        &larr; All Irish dance schools
      </Link>
      <div>
        <h1 className="page-title">Irish dance schools in {state.name}</h1>
        <p className="text-gray-600">
          Irish dance schools in {state.name}: {schools.length} {schools.length === 1 ? "school" : "schools"} listed.{" "}
          <Link href="/schools" className="link">
            Search by ZIP code
          </Link>{" "}
          to find the schools nearest you. Schools marked Verified by the school have claimed their profile and
          confirmed their details with us.
        </p>
        <p className="mt-1 text-gray-600">
          Schools are listed with their city. New to Irish dance? Schools that welcome beginners show it on their
          profile once they have claimed and completed their details.
        </p>
        {feisCount ? (
          <p className="mt-1 text-gray-600">
            <Link href={`/feis/state/${state.slug}`} className="link">
              See upcoming feiseanna in {state.name}
            </Link>{" "}
            ({feisCount} coming up).
          </p>
        ) : null}
      </div>
      {beginnerSchools.length ? (
        <section aria-label={`Schools in ${state.name} that welcome beginners`}>
          <h2 className="mb-2 text-lg font-semibold">Welcomes beginners in {state.name}</h2>
          <p className="mb-2 text-sm text-gray-600">
            These claimed schools have told us they take beginners, and what a first class looks like.
          </p>
          <ul className="space-y-2">
            {beginnerSchools.map((s) => {
              const info = beginnersById.get(s.id);
              const trial = trialTypeLabel(info?.trial_type ?? null);
              return (
                <li key={s.id}>
                  <Link href={`/schools/${s.slug}`} className="card flex items-center justify-between gap-2">
                    <span>
                      <span className="block font-semibold">{s.name}</span>
                      <span className="block text-sm text-gray-500">
                        {[s.city, s.region].filter(Boolean).join(", ")}
                        {trial ? ` · ${trial}` : ""}
                        {info?.beginner_min_age != null ? ` · from age ${info.beginner_min_age}` : ""}
                      </span>
                    </span>
                    <span className="badge shrink-0 bg-brand-50 text-brand-700">Verified by the school</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      {schools.length ? (
        <div className="space-y-4">
          {citySections.map(([city, list]) => (
            <section key={city} aria-label={`Schools in ${city}`}>
              <h2 className="mb-2 text-lg font-semibold">Schools in {city}</h2>
              <ul className="space-y-2">{list.map(schoolCard)}</ul>
            </section>
          ))}
          {ungroupedSchools.length ? <ul className="space-y-2">{ungroupedSchools.map(schoolCard)}</ul> : null}
        </div>
      ) : (
        <p className="card text-gray-600">
          No schools are listed in {state.name} yet.{" "}
          <Link href="/schools/claim" className="link">
            Add and verify your school
          </Link>
          .
        </p>
      )}
      {schools.length ? (
        <p className="text-gray-600">
          Not enrolled yet?{" "}
          <Link href="/parents" className="link">
            Ask a Parent
          </Link>{" "}
          is where families answer the questions every new family asks, and the{" "}
          <Link href="/practice/fundamentals" className="link">
            practice page&apos;s fundamentals
          </Link>{" "}
          show what beginners actually learn first.
        </p>
      ) : null}
      {others.length ? (
        <section aria-label="Schools in other states">
          <h2 className="mb-2 text-lg font-semibold">Schools in other states</h2>
          <ul className="flex flex-wrap gap-2">
            {others.map(({ state: s, count }) => (
              <li key={s.slug}>
                <Link
                  href={`/schools/state/${s.slug}`}
                  className="inline-flex min-h-11 items-center rounded-lg border border-line bg-cream px-3 py-2 text-sm font-semibold text-ink"
                >
                  {s.name} ({count})
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
