import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { JsonLd } from "@/components/json-ld";
import { stateOf } from "@/lib/states";
import { profileTitle } from "@/lib/school-profile";
import { DANCE_LEVELS, trialTypeLabel } from "@/lib/validation";

function placeOf(school: { city: string | null; region: string | null; country: string | null }): string {
  return [school.city, school.region, school.country].filter(Boolean).join(", ");
}

export async function generateMetadata({ params }: PageProps<"/schools/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,140}$/.test(slug)) return { title: "School" };
  const supabase = await createClient();
  const { data: school } = await supabase
    .from("schools")
    .select("name, city, region, country, description")
    .eq("slug", slug)
    .maybeSingle();
  if (!school) return { title: "School" };
  const place = placeOf(school);
  const fallback = `${school.name} is an Irish dance school${place ? ` in ${place}` : ""}. See its location, website, contact details and hosted feiseanna on Irish Dance Connect.`;
  return {
    title: profileTitle(school),
    description: school.description ? school.description.slice(0, 300) : fallback,
    alternates: { canonical: `/schools/${slug}` },
  };
}

export default async function SchoolPage({ params }: PageProps<"/schools/[slug]">) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,140}$/.test(slug)) notFound();
  const supabase = await createClient();
  const { data: school } = await supabase.from("schools").select("*").eq("slug", slug).maybeSingle();
  if (!school) notFound();
  // Verified teacher credentials live in their own table (migration
  // 20261204000000). RLS shows anonymous readers only verified rows; the
  // explicit filter keeps that true whatever the policy does, and a
  // missing table (migration not yet applied) simply means no section.
  const { data: credentials } = await supabase
    .from("school_credentials")
    .select("lead_teachers, tcrg, adcrg, tmrf, clrg_registered, regional_body, years_teaching, verified_at")
    .eq("school_id", school.id)
    .not("verified_at", "is", null)
    .maybeSingle();
  const today = new Date().toISOString().slice(0, 10);
  const { data: events } = await supabase
    .from("feis_events")
    .select("id, name, starts_on, registration_url")
    .eq("host_school_id", school.id)
    .eq("status", "published")
    .gte("ends_on", today)
    .order("starts_on")
    .limit(20);

  // Internal linking for discovery: the state landing page this school
  // belongs to, and that state's feiseanna page.
  const state = stateOf(school.region);

  // Claim build fields (migration 20261204000000): present only when the
  // school has claimed and supplied them; before the migration the row
  // simply has no such keys, and every section below stays hidden.
  const trialLabel = trialTypeLabel(school.trial_type ?? null);
  const levelLabels = Array.isArray(school.levels_taught)
    ? DANCE_LEVELS.filter(([v]) => school.levels_taught.includes(v)).map(([, label]) => label)
    : [];
  const credentialBadges = credentials
    ? [
        credentials.tcrg ? "TCRG" : null,
        credentials.adcrg ? "ADCRG" : null,
        credentials.tmrf ? "TMRF" : null,
        credentials.clrg_registered ? "CLRG registered" : null,
      ].filter(Boolean)
    : [];
  const hasBeginnerInfo =
    school.accepts_beginners != null || trialLabel != null || school.beginner_min_age != null || school.trial_booking_url;
  const hasLevelsInfo = levelLabels.length > 0 || school.ages_note || school.schedule_pattern;

  // Structured data from the school's own stored fields only. A street
  // address is included only when it is a real address, not a city-level
  // approximation (geo_precision "city").
  const schoolJsonLd = {
    "@context": "https://schema.org",
    "@type": "DanceSchool",
    name: school.name,
    ...(school.description ? { description: school.description } : {}),
    ...(school.website_url ? { url: school.website_url } : {}),
    ...(school.public_email ? { email: school.public_email } : {}),
    ...(school.phone ? { telephone: school.phone } : {}),
    address: {
      "@type": "PostalAddress",
      ...(school.street_address && school.geo_precision !== "city"
        ? { streetAddress: school.street_address }
        : {}),
      ...(school.city ? { addressLocality: school.city } : {}),
      ...(school.region ? { addressRegion: school.region } : {}),
      ...(school.postal_code ? { postalCode: school.postal_code } : {}),
      ...(school.country ? { addressCountry: school.country } : {}),
    },
    ...(school.latitude != null && school.longitude != null
      ? { geo: { "@type": "GeoCoordinates", latitude: school.latitude, longitude: school.longitude } }
      : {}),
  };

  return (
    <div className="space-y-4">
      <JsonLd data={schoolJsonLd} />
      <div>
        <h1 className="text-2xl font-bold">{school.name}</h1>
        <p className="text-gray-600">{[school.city, school.region, school.country].filter(Boolean).join(", ")}</p>
        {school.street_address ? (
          <p className="text-gray-600">
            {[school.street_address, school.postal_code].filter(Boolean).join(" ")}
            {school.geo_precision === "city" ? " (approximate location)" : ""}
          </p>
        ) : school.geo_precision === "city" ? (
          <p className="text-gray-600">Location is approximate (city-level only).</p>
        ) : null}
        {school.status === "verified" ? (
          <span className="badge mt-2 bg-brand-50 text-brand-700">Verified by the school</span>
        ) : (
          <span className="badge mt-2">Not yet claimed</span>
        )}
      </div>
      {school.description ? <p className="whitespace-pre-line">{school.description}</p> : null}
      <div className="card space-y-2 text-sm">
        {school.website_url ? (
          <p>
            Website:{" "}
            <a href={school.website_url} target="_blank" rel="noopener noreferrer nofollow" className="link break-all">
              {school.website_url}
            </a>
          </p>
        ) : null}
        {school.public_email ? (
          <p>
            Email:{" "}
            <a href={`mailto:${school.public_email}`} className="link break-all">
              {school.public_email}
            </a>
          </p>
        ) : null}
        {school.phone ? (
          <p>
            Phone:{" "}
            <a href={`tel:${school.phone.replace(/[^+\d]/g, "")}`} className="link">
              {school.phone}
            </a>
          </p>
        ) : null}
        {school.hours_note ? <p>Hours: {school.hours_note}</p> : null}
        {!school.website_url && !school.public_email && !school.phone ? (
          <p className="text-gray-500">No contact details added yet.</p>
        ) : null}
      </div>
      {hasBeginnerInfo ? (
        <section className="card space-y-2 text-sm">
          <h2 className="text-base font-semibold">Beginners and trial classes</h2>
          {school.accepts_beginners === true ? (
            <p>This school welcomes beginners.</p>
          ) : school.accepts_beginners === false ? (
            <p>This school is not taking beginners at the moment.</p>
          ) : null}
          {school.beginner_min_age != null ? <p>Minimum age: {school.beginner_min_age}</p> : null}
          {trialLabel ? <p>Trial: {trialLabel}</p> : null}
          {school.trial_booking_url ? (
            <p>
              <a href={school.trial_booking_url} target="_blank" rel="noopener noreferrer nofollow" className="link">
                Book a trial class ↗
              </a>
            </p>
          ) : null}
        </section>
      ) : null}
      {hasLevelsInfo ? (
        <section className="card space-y-2 text-sm">
          <h2 className="text-base font-semibold">Levels, ages and schedule</h2>
          {levelLabels.length ? <p>Levels taught: {levelLabels.join(", ")}</p> : null}
          {school.ages_note ? <p>Ages: {school.ages_note}</p> : null}
          {school.schedule_pattern ? <p className="whitespace-pre-line">Schedule: {school.schedule_pattern}</p> : null}
        </section>
      ) : null}
      {school.pricing_note || school.pricing_url ? (
        <section className="card space-y-2 text-sm">
          <h2 className="text-base font-semibold">Pricing</h2>
          {school.pricing_note ? <p>{school.pricing_note}</p> : null}
          {school.pricing_url ? (
            <p>
              <a href={school.pricing_url} target="_blank" rel="noopener noreferrer nofollow" className="link">
                See fees on the school&apos;s website ↗
              </a>
            </p>
          ) : null}
        </section>
      ) : null}
      {credentials ? (
        <section className="card space-y-2 text-sm">
          <h2 className="text-base font-semibold">Teacher credentials</h2>
          {credentials.lead_teachers ? <p>Lead teachers: {credentials.lead_teachers}</p> : null}
          {credentialBadges.length ? (
            <p className="flex flex-wrap gap-2">
              {credentialBadges.map((b) => (
                <span key={b as string} className="badge bg-brand-50 text-brand-700">
                  {b}
                </span>
              ))}
            </p>
          ) : null}
          {credentials.regional_body ? <p>Regional body: {credentials.regional_body}</p> : null}
          {credentials.years_teaching != null ? <p>Years teaching: {credentials.years_teaching}</p> : null}
          <p className="text-gray-600">Verified by the Irish Dance Connect team with the school.</p>
        </section>
      ) : null}
      {school.reviews_url ? (
        <p className="text-sm">
          <a href={school.reviews_url} target="_blank" rel="noopener noreferrer nofollow" className="link">
            Read this school&apos;s reviews on Google ↗
          </a>
        </p>
      ) : null}
      {events?.length ? (
        <section>
          <h2 className="mb-2 font-semibold">Upcoming feiseanna hosted</h2>
          <ul className="space-y-2">
            {events.map((e) => (
              <li key={e.id} className="card text-sm">
                <Link href={`/feis/${e.id}`} className="link font-medium">
                  {e.name}
                </Link>{" "}
                · {e.starts_on}{" "}
                <a href={e.registration_url} target="_blank" rel="noopener noreferrer nofollow" className="link">
                  Register ↗
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {school.status !== "verified" ? (
        <div className="space-y-2">
          <Link href={`/schools/claim?school=${school.id}`} className="btn-secondary w-full">
            Is this your school? Claim it
          </Link>
          <p className="text-sm text-gray-600">
            Not sure yet?{" "}
            <Link href="/schools/why-claim" className="link">
              See what claiming gives you
            </Link>
            , including the{" "}
            <Link href="/schools/badge" className="link">
              Listed on Irish Dance Connect badge
            </Link>{" "}
            for your own website.
          </p>
        </div>
      ) : null}
      {state ? (
        <p className="text-sm">
          <Link href={`/schools/state/${state.slug}`} className="link">
            See all Irish dance schools in {state.name}
          </Link>
          {" · "}
          <Link href={`/feis/state/${state.slug}`} className="link">
            See upcoming feiseanna in {state.name}
          </Link>
        </p>
      ) : null}
    </div>
  );
}
