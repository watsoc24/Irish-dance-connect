import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isPrefetchRequest, recordProfileView } from "@/lib/profile-stats";
import { JsonLd } from "@/components/json-ld";
import { ActionForm } from "@/components/action-form";
import { TextArea, TextField } from "@/components/fields";
import { SITE_URL } from "@/lib/site";
import { stateOf } from "@/lib/states";
import { profileTitle } from "@/lib/school-profile";
import { DANCE_LEVELS, trialTypeLabel } from "@/lib/validation";
import { submitSchoolInquiry } from "../actions";

function placeOf(school: { city: string | null; region: string | null; country: string | null }): string {
  return [school.city, school.region, school.country].filter(Boolean).join(", ");
}

/** "January 30, 2027" from an ISO date string, for the C4 hosted feis anchor. */
function formatFeisDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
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
  const title = profileTitle(school);
  const description = school.description ? school.description.slice(0, 300) : fallback;
  return {
    title,
    description,
    alternates: { canonical: `/schools/${slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/schools/${slug}`,
      siteName: "Irish Dance Connect",
    },
    twitter: { card: "summary", title, description },
  };
}

export default async function SchoolPage({ params }: PageProps<"/schools/[slug]">) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,140}$/.test(slug)) notFound();
  const supabase = await createClient();
  const { data: school } = await supabase.from("schools").select("*").eq("slug", slug).maybeSingle();
  if (!school) notFound();
  // Parent search report counting (migration 20261208000000): one
  // recorded view per real page showing, after the response, never
  // blocking it. Prefetches are not parents viewing the page.
  if (!(await isPrefetchRequest())) {
    const schoolId = school.id;
    after(async () => {
      await recordProfileView(schoolId);
    });
  }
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
  // belongs to, and other listed schools in the same region. Region is
  // free text, so "nearby" means an exact region match, nothing fuzzier.
  const state = stateOf(school.region);
  let nearby: { name: string; slug: string; city: string | null }[] = [];
  if (school.region) {
    const { data } = await supabase
      .from("schools")
      .select("name, slug, city")
      .eq("region", school.region)
      .neq("id", school.id)
      .order("name")
      .limit(6);
    nearby = data ?? [];
  }

  // Enrichment for schools that have not added their own description:
  // a short factual intro built only from stored fields (name, place,
  // claim status, hosted feiseanna). Nothing is invented; when the
  // school adds a real description, theirs replaces this.
  const place = placeOf(school);
  const enrichment = !school.description
    ? [
        `${school.name} is an Irish dance school${place ? ` based in ${place}` : ""}, listed in the Irish Dance Connect school directory.`,
        school.status === "verified"
          ? "The school has claimed this listing and verified its details with us."
          : "The school has not claimed this listing yet, so contact details may be incomplete. Details are kept as accurate as we can make them from public sources.",
        events?.length
          ? `The school hosts ${events.length} upcoming ${events.length === 1 ? "feis" : "feiseanna"} listed below.`
          : null,
      ]
        .filter(Boolean)
        .join(" ")
    : null;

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

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Schools", item: `${SITE_URL}/schools` },
      ...(state
        ? [{ "@type": "ListItem", position: 2, name: `Irish dance schools in ${state.name}`, item: `${SITE_URL}/schools/state/${state.slug}` }]
        : []),
      {
        "@type": "ListItem",
        position: state ? 3 : 2,
        name: school.name,
        item: `${SITE_URL}/schools/${school.slug}`,
      },
    ],
  };

  return (
    <div className="space-y-4">
      <JsonLd data={schoolJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <nav aria-label="Breadcrumb" className="text-sm text-gray-600">
        <Link href="/schools" className="link">
          Schools
        </Link>
        {state ? (
          <>
            {" · "}
            <Link href={`/schools/state/${state.slug}`} className="link">
              {state.name}
            </Link>
          </>
        ) : null}
        {" · "}
        <span aria-current="page">{school.name}</span>
      </nav>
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
      {school.description ? (
        <p className="whitespace-pre-line">{school.description}</p>
      ) : enrichment ? (
        <p>{enrichment}</p>
      ) : null}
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
            Public email:{" "}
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
      {school.status === "verified" ? (
        <section className="card space-y-3 text-sm">
          <h2 className="text-base font-semibold">Email this school</h2>
          <p className="text-gray-600">
            Send {school.name} a message from here: about classes, a trial, or anything else. The school replies
            to the email address you give, from its own inbox.
          </p>
          <ActionForm action={submitSchoolInquiry.bind(null, school.id)} submitLabel="Send inquiry">
            <TextField label="Your name" name="senderName" maxLength={80} autoComplete="name" />
            <TextField
              label="Your email"
              name="senderEmail"
              type="email"
              maxLength={254}
              autoComplete="email"
              hint="The school replies to this address."
            />
            <TextArea label="Your message" name="message" maxLength={2000} rows={5} />
            <div className="hidden" aria-hidden="true">
              <label>
                Website
                <input name="website" type="text" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
          </ActionForm>
        </section>
      ) : null}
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
                  {e.name}, {formatFeisDate(e.starts_on)}
                </Link>{" "}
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
          <p className="text-sm text-gray-600">
            About the Verified badge: a profile marked &quot;Verified by the school&quot; has been claimed by the
            school, and its details have been confirmed with us. The badge is Irish Dance Connect&apos;s own mark.
            It is not an endorsement by CLRG, IDTANA, or any governing body.
          </p>
          <p className="text-sm text-gray-600">
            Is this your school? Claiming is free. It gives you control of this listing, the Verified badge, an
            inquiry form so parents can reach you from this profile, fields for your beginner and trial class
            details, and a display for your teachers&apos; verified credentials.
          </p>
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
      {nearby.length || state ? (
        <section>
          <h2 className="mb-2 font-semibold">
            {state ? `More Irish dance schools in ${state.name}` : "More Irish dance schools nearby"}
          </h2>
          {nearby.length ? (
            <ul className="space-y-2">
              {nearby.map((s) => (
                <li key={s.slug} className="card text-sm">
                  <Link href={`/schools/${s.slug}`} className="link font-medium">
                    {s.name}
                  </Link>
                  {s.city ? <span className="text-gray-600"> · {s.city}</span> : null}
                </li>
              ))}
            </ul>
          ) : null}
          {state ? (
            <p className="mt-2 text-sm">
              <Link href={`/schools/state/${state.slug}`} className="link">
                See all Irish dance schools in {state.name}
              </Link>
              {" · "}
              <Link href={`/feis/state/${state.slug}`} className="link">
                See upcoming feiseanna in {state.name}
              </Link>
            </p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
