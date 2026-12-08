import Link from "next/link";
import { requireSchoolAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ActionForm } from "@/components/action-form";
import { Checkbox, Select, TextArea, TextField } from "@/components/fields";
import type { FormState } from "@/lib/form";
import {
  CHOREOGRAPHY_DANCES,
  CHOREOGRAPHY_LEVELS,
  DANCE_LEVELS,
  TRIAL_TYPES,
  choreographyDanceLabel,
  choreographyLevelLabel,
} from "@/lib/validation";
import { profileCompleteness } from "@/lib/school-profile";
import { BADGE_HEIGHT, BADGE_IMAGE_PATH, BADGE_WIDTH, badgeSnippet, badgeTextLink } from "@/lib/badge";
import {
  addChoreography,
  deleteChoreography,
  updateChoreography,
  updateSchool,
  updateSchoolCredentials,
  updateSchoolProfile,
} from "../actions";

export const metadata = { title: "My school" };

type School = {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  region: string | null;
  country: string | null;
  website_url: string | null;
  public_email: string | null;
  description: string | null;
  street_address: string | null;
  // Claim build fields (migration 20261204000000): absent from the row
  // until the migration is applied, so every one is optional here.
  phone?: string | null;
  hours_note?: string | null;
  accepts_beginners?: boolean | null;
  beginner_min_age?: number | null;
  trial_type?: string | null;
  trial_booking_url?: string | null;
  levels_taught?: string[] | null;
  ages_note?: string | null;
  schedule_pattern?: string | null;
  pricing_note?: string | null;
  pricing_url?: string | null;
  reviews_url?: string | null;
};

type Credentials = {
  school_id: string;
  lead_teachers: string | null;
  tcrg: boolean;
  adcrg: boolean;
  tmrf: boolean;
  clrg_registered: boolean;
  regional_body: string | null;
  years_teaching: number | null;
  verified_at: string | null;
};

type ChoreographyItem = {
  id: string;
  school_id: string;
  title: string;
  dance: string;
  level: string;
  notes: string | null;
  video_url: string | null;
  is_published: boolean;
};

type SchoolInquiry = {
  id: string;
  school_id: string;
  sender_name: string;
  sender_email: string;
  message: string;
  emailed_at: string | null;
  created_at: string;
};

/** Add/edit fields for one choreography item (prefilled when `item` is given). */
function ChoreographyForm({
  action,
  submitLabel,
  item,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  item?: ChoreographyItem;
}) {
  return (
    <ActionForm action={action} submitLabel={submitLabel}>
      <TextField label="Title" name="title" maxLength={120} defaultValue={item?.title ?? ""} />
      <Select
        label="Dance"
        name="dance"
        options={CHOREOGRAPHY_DANCES}
        placeholder="Choose a dance"
        defaultValue={item?.dance ?? ""}
      />
      <Select
        label="Level"
        name="level"
        options={CHOREOGRAPHY_LEVELS}
        placeholder="Choose a level"
        defaultValue={item?.level ?? ""}
      />
      <TextArea label="Notes" name="notes" maxLength={2000} defaultValue={item?.notes ?? ""} />
      <TextField
        label="Video link"
        name="videoUrl"
        type="url"
        maxLength={300}
        placeholder="https://"
        defaultValue={item?.video_url ?? ""}
        hint="YouTube or Vimeo link only. The video is never uploaded here."
      />
      <Checkbox
        label="Ready to share later (not visible to dancers yet)"
        name="isPublished"
        defaultChecked={item?.is_published ?? false}
      />
    </ActionForm>
  );
}

export default async function ManageSchoolPage({ searchParams }: PageProps<"/schools/manage">) {
  const account = await requireSchoolAdmin("/schools/manage");
  const { claimed } = await searchParams;
  const supabase = await createClient();
  const [{ data: memberships }, { data: claims }] = await Promise.all([
    supabase.from("school_admins").select("schools(*)").eq("user_id", account.id),
    supabase
      .from("school_claims")
      .select("id, status, proposed_name, reviewer_note, created_at, schools(name)")
      .order("created_at", { ascending: false }),
  ]);
  const schools = (memberships ?? []).map((m) => m.schools as unknown as School).filter(Boolean);

  // Staff-only choreography for the schools this admin manages. RLS on
  // school_choreography already limits rows to the caller's schools; the
  // .in() filter below only scopes the fetch to the sections on this page.
  let choreography: ChoreographyItem[] = [];
  if (schools.length) {
    const { data } = await supabase
      .from("school_choreography")
      .select("id, school_id, title, dance, level, notes, video_url, is_published")
      .in(
        "school_id",
        schools.map((s) => s.id),
      )
      .order("created_at", { ascending: false });
    choreography = (data ?? []) as ChoreographyItem[];
  }
  const choreographyBySchool = new Map<string, ChoreographyItem[]>();
  for (const item of choreography) {
    const list = choreographyBySchool.get(item.school_id) ?? [];
    list.push(item);
    choreographyBySchool.set(item.school_id, list);
  }

  // Stated teacher credentials per school. The table arrives with
  // migration 20261204000000; before it is applied the query errors and
  // the credentials form simply starts empty.
  const credentialsBySchool = new Map<string, Credentials>();
  if (schools.length) {
    const { data } = await supabase
      .from("school_credentials")
      .select("school_id, lead_teachers, tcrg, adcrg, tmrf, clrg_registered, regional_body, years_teaching, verified_at")
      .in(
        "school_id",
        schools.map((s) => s.id),
      );
    for (const row of (data ?? []) as Credentials[]) credentialsBySchool.set(row.school_id, row);
  }

  // Inquiries parents sent from the public profile (migration
  // 20261207000000). Before that migration is applied the query errors
  // and the section simply shows none.
  const inquiriesBySchool = new Map<string, SchoolInquiry[]>();
  if (schools.length) {
    const { data } = await supabase
      .from("school_inquiries")
      .select("id, school_id, sender_name, sender_email, message, emailed_at, created_at")
      .in(
        "school_id",
        schools.map((s) => s.id),
      )
      .order("created_at", { ascending: false })
      .limit(50);
    for (const row of (data ?? []) as SchoolInquiry[]) {
      const list = inquiriesBySchool.get(row.school_id) ?? [];
      list.push(row);
      inquiriesBySchool.set(row.school_id, list);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="page-title">My school</h1>
      {claimed ? (
        <p role="status" className="rounded-xl bg-brand-50 p-3 text-sm text-brand-900">
          Claim submitted. We&apos;ll contact you at the email you gave us.
        </p>
      ) : null}

      {schools.map((s) => {
        const items = choreographyBySchool.get(s.id) ?? [];
        const cred = credentialsBySchool.get(s.id);
        const inquiries = inquiriesBySchool.get(s.id) ?? [];
        const completeness = profileCompleteness(s, Boolean(cred?.verified_at));
        return (
          <section key={s.id} className="card space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{s.name}</h2>
              <span className="flex items-center gap-3">
                <Link href="/schools/manage/report" className="link text-sm">
                  Parent search report
                </Link>
                <Link href={`/schools/${s.slug}`} className="link text-sm">
                  View public page
                </Link>
              </span>
            </div>
            <ActionForm action={updateSchool.bind(null, s.id)} submitLabel="Save school details">
              <TextField label="Street address" name="streetAddress" maxLength={200} defaultValue={s.street_address ?? ""} />
              <TextField label="City" name="city" maxLength={80} defaultValue={s.city ?? ""} />
              <TextField label="State / region" name="region" maxLength={80} defaultValue={s.region ?? ""} />
              <TextField label="Country" name="country" maxLength={56} defaultValue={s.country ?? ""} />
              <TextField label="Website" name="websiteUrl" type="url" maxLength={300} placeholder="https://" defaultValue={s.website_url ?? ""} />
              <TextField label="Public contact email" name="publicEmail" type="email" maxLength={254} defaultValue={s.public_email ?? ""} />
              <TextArea
                label="About the school"
                name="description"
                maxLength={2000}
                defaultValue={s.description ?? ""}
                hint="Public. Don't include students' names or photos."
              />
            </ActionForm>
            <p className="text-xs text-gray-500">To change the school&apos;s name, contact the platform team.</p>

            <div className="space-y-2 border-t pt-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Profile completeness</h3>
                <span className="text-sm font-medium">{completeness.percent}%</span>
              </div>
              <div className="h-2 rounded bg-brand-100" role="img" aria-label={`Profile ${completeness.percent} percent complete`}>
                <div className="h-2 rounded bg-brand-600" style={{ width: `${completeness.percent}%` }} />
              </div>
              {completeness.missing.length ? (
                <p className="text-xs text-gray-500">
                  Still to add, in the order parents look for them:{" "}
                  {completeness.missing.map((m) => m.charAt(0).toLowerCase() + m.slice(1)).join(", ")}.
                </p>
              ) : (
                <p className="text-xs text-gray-500">Your profile has everything parents look for. Thank you.</p>
              )}
            </div>

            <div className="space-y-3 border-t pt-3">
              <div>
                <h3 className="font-semibold">Beginners, schedule and pricing</h3>
                <p className="text-xs text-gray-500">
                  The details parents decide on. Fill in what applies; anything you leave blank simply does not
                  appear on your profile.
                </p>
              </div>
              <ActionForm action={updateSchoolProfile.bind(null, s.id)} submitLabel="Save profile details">
                <TextField label="Phone number" name="phone" type="tel" maxLength={40} defaultValue={s.phone ?? ""} />
                <TextField
                  label="Hours or term note"
                  name="hoursNote"
                  maxLength={300}
                  placeholder="For example: Classes September to June, Monday to Thursday"
                  defaultValue={s.hours_note ?? ""}
                />
                <Select
                  label="Do you accept beginners?"
                  name="acceptsBeginners"
                  options={[
                    ["yes", "Yes"],
                    ["no", "No"],
                  ]}
                  placeholder="Not stated"
                  defaultValue={s.accepts_beginners === true ? "yes" : s.accepts_beginners === false ? "no" : ""}
                />
                <TextField
                  label="Minimum age for beginners"
                  name="beginnerMinAge"
                  type="number"
                  min={1}
                  max={21}
                  defaultValue={s.beginner_min_age ?? ""}
                />
                <Select
                  label="What does a trial look like?"
                  name="trialType"
                  options={TRIAL_TYPES}
                  placeholder="Not stated"
                  defaultValue={s.trial_type ?? ""}
                />
                <TextField
                  label="Trial booking link"
                  name="trialBookingUrl"
                  type="url"
                  maxLength={300}
                  placeholder="https://"
                  defaultValue={s.trial_booking_url ?? ""}
                />
                <fieldset>
                  <legend className="label">Levels you teach</legend>
                  <div className="space-y-2">
                    {DANCE_LEVELS.map(([value, label]) => (
                      <Checkbox
                        key={value}
                        label={label}
                        name="levelsTaught"
                        value={value}
                        defaultChecked={s.levels_taught?.includes(value) ?? false}
                      />
                    ))}
                  </div>
                </fieldset>
                <TextField
                  label="Ages you take"
                  name="agesNote"
                  maxLength={120}
                  placeholder="For example: Ages 4 to adult"
                  defaultValue={s.ages_note ?? ""}
                />
                <TextArea
                  label="Weekly schedule pattern"
                  name="schedulePattern"
                  maxLength={500}
                  placeholder="For example: Beginner classes Tuesday and Thursday evenings"
                  defaultValue={s.schedule_pattern ?? ""}
                />
                <TextField
                  label="Pricing line (optional)"
                  name="pricingNote"
                  maxLength={200}
                  placeholder="For example: Tuition from $85 a month, or: Contact us for tuition"
                  defaultValue={s.pricing_note ?? ""}
                  hint="Your own words. We never estimate or publish a price you have not supplied."
                />
                <TextField
                  label="Fees page link (optional)"
                  name="pricingUrl"
                  type="url"
                  maxLength={300}
                  placeholder="https://"
                  defaultValue={s.pricing_url ?? ""}
                />
                <TextField
                  label="Google reviews link (optional)"
                  name="reviewsUrl"
                  type="url"
                  maxLength={300}
                  placeholder="https://"
                  defaultValue={s.reviews_url ?? ""}
                  hint="We do not host reviews; this links parents to the ones you have earned on Google."
                />
              </ActionForm>
            </div>

            <div className="space-y-3 border-t pt-3">
              <div>
                <h3 className="font-semibold">Teacher credentials</h3>
                <p className="text-xs text-gray-500">
                  State your teachers&apos; credentials here. Our team verifies them with you before they show on
                  your profile as verified; editing them clears the verification until we check them again.
                </p>
                {cred?.verified_at ? (
                  <p role="status" className="mt-2 rounded-xl bg-brand-50 p-3 text-sm text-brand-900">
                    Verified by our team on {new Date(cred.verified_at).toLocaleDateString("en", { dateStyle: "medium" })}.
                    These credentials show on your public profile.
                  </p>
                ) : cred ? (
                  <p role="status" className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                    Saved, waiting for our team to verify. They do not show on your profile yet.
                  </p>
                ) : null}
              </div>
              <ActionForm action={updateSchoolCredentials.bind(null, s.id)} submitLabel="Save credentials">
                <TextField
                  label="Lead teachers"
                  name="leadTeachers"
                  maxLength={300}
                  defaultValue={cred?.lead_teachers ?? ""}
                  hint="Names of the teachers whose credentials these are."
                />
                <Checkbox label="TCRG (CLRG certified teacher)" name="tcrg" defaultChecked={cred?.tcrg ?? false} />
                <Checkbox label="ADCRG (CLRG adjudicator)" name="adcrg" defaultChecked={cred?.adcrg ?? false} />
                <Checkbox label="TMRF (traditional music and dance teacher)" name="tmrf" defaultChecked={cred?.tmrf ?? false} />
                <Checkbox label="Registered with CLRG" name="clrgRegistered" defaultChecked={cred?.clrg_registered ?? false} />
                <TextField label="Regional body" name="regionalBody" maxLength={80} defaultValue={cred?.regional_body ?? ""} />
                <TextField
                  label="Years teaching"
                  name="yearsTeaching"
                  type="number"
                  min={0}
                  max={80}
                  defaultValue={cred?.years_teaching ?? ""}
                />
              </ActionForm>
            </div>

            <div className="space-y-3 border-t pt-3">
              <div>
                <h3 className="font-semibold">Inquiries from parents</h3>
                <p className="text-xs text-gray-500">
                  Messages parents send from the inquiry form on your public profile. Reply from your own inbox;
                  inquiries marked as emailed also went to your public email address.
                </p>
              </div>
              {inquiries.length ? (
                <ul className="space-y-3">
                  {inquiries.map((q) => (
                    <li key={q.id} className="space-y-1 rounded-xl border p-3">
                      <p className="text-sm">
                        <span className="font-medium">{q.sender_name}</span>{" "}
                        <span className="text-gray-500">
                          · {new Date(q.created_at).toLocaleDateString("en", { dateStyle: "medium" })}
                          {q.emailed_at ? " · emailed to you" : ""}
                        </span>
                      </p>
                      <p className="text-sm">
                        <a href={`mailto:${q.sender_email}`} className="link break-all">
                          {q.sender_email}
                        </a>
                      </p>
                      <p className="whitespace-pre-line text-sm">{q.message}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">No inquiries yet.</p>
              )}
            </div>

            <div className="space-y-2 border-t pt-3">
              <h3 className="font-semibold">Your listing badge</h3>
              <p className="text-xs text-gray-500">
                Put this badge on your own website. It links straight back to your directory profile here, which
                helps parents (and search engines) connect the two. Paste the code into your site where families
                will see it.
              </p>
              <p>
                <img
                  src={BADGE_IMAGE_PATH}
                  alt={`${s.name} is listed on Irish Dance Connect`}
                  width={BADGE_WIDTH}
                  height={BADGE_HEIGHT}
                />
              </p>
              <label className="label" htmlFor={`badge-snippet-${s.id}`}>
                Badge code
              </label>
              <textarea
                id={`badge-snippet-${s.id}`}
                className="input font-mono text-xs"
                rows={3}
                readOnly
                value={badgeSnippet(s.slug, s.name)}
              />
              <label className="label" htmlFor={`badge-textlink-${s.id}`}>
                Or a plain text link
              </label>
              <textarea
                id={`badge-textlink-${s.id}`}
                className="input font-mono text-xs"
                rows={2}
                readOnly
                value={badgeTextLink(s.slug, s.name)}
              />
            </div>

            <div className="space-y-3 border-t pt-3">
              <div>
                <h3 className="font-semibold">Choreography</h3>
                <p className="text-xs text-gray-500">
                  Staff-only: dancers can&apos;t see this yet. Add the steps your school teaches, with an optional
                  video link.
                </p>
              </div>
              {items.length ? (
                <ul className="space-y-3">
                  {items.map((item) => (
                    <li key={item.id} className="space-y-3 rounded-xl border p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium">{item.title}</p>
                        <span className="badge">{item.is_published ? "Ready to share later" : "Draft"}</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        {choreographyDanceLabel(item.dance)} · {choreographyLevelLabel(item.level)}
                      </p>
                      <ChoreographyForm
                        action={updateChoreography.bind(null, s.id, item.id)}
                        submitLabel="Save choreography"
                        item={item}
                      />
                      <ActionForm
                        action={deleteChoreography.bind(null, s.id, item.id)}
                        submitLabel="Delete"
                        buttonClassName="btn-secondary w-full"
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">No choreography yet.</p>
              )}
              <h4 className="font-medium">Add choreography</h4>
              <ChoreographyForm action={addChoreography.bind(null, s.id)} submitLabel="Add choreography" />
            </div>
          </section>
        );
      })}

      {claims?.length ? (
        <section>
          <h2 className="mb-2 font-semibold">Your claims</h2>
          <ul className="space-y-2">
            {claims.map((c) => (
              <li key={c.id} className="card text-sm">
                <span className="font-medium">{(c.schools as unknown as { name: string } | null)?.name ?? c.proposed_name}</span> ·{" "}
                <span className="badge">{c.status}</span>
                {c.reviewer_note ? <p className="mt-1 text-gray-600">Note: {c.reviewer_note}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {!schools.length ? (
        <Link href="/schools" className="btn w-full">
          Find and claim your school
        </Link>
      ) : (
        <Link href="/feis/submit" className="btn-secondary w-full">
          Submit a feis
        </Link>
      )}
    </div>
  );
}
