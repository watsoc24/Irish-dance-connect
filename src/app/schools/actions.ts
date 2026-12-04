"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSchoolAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { rateLimit, RATE_LIMITED } from "@/lib/rate-limit";
import { dbError, validationError, type FormState } from "@/lib/form";
import {
  choreographySchema,
  claimSchema,
  credentialsSchema,
  formObject,
  levelsTaughtSchema,
  schoolEditSchema,
  schoolProfileSchema,
  uuidSchema,
} from "@/lib/validation";

export async function submitClaim(_: FormState, formData: FormData): Promise<FormState> {
  const account = await requireSchoolAdmin("/schools/claim");
  const parsed = claimSchema.safeParse(formObject(formData));
  if (!parsed.success) return validationError(parsed.error);
  if (!(await rateLimit("school-claim", 5, 86400, account.id))) return RATE_LIMITED;
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from("school_claims").insert({
    school_id: d.schoolId,
    proposed_name: d.schoolId ? null : d.proposedName,
    proposed_city: d.schoolId ? null : d.proposedCity,
    proposed_region: d.schoolId ? null : d.proposedRegion,
    proposed_country: d.schoolId ? null : d.proposedCountry,
    proposed_website: d.schoolId ? null : d.proposedWebsite,
    claimant_title: d.claimantTitle,
    contact_email: d.contactEmail,
    evidence: d.evidence,
  });
  if (error) {
    if (error.code === "23505") return { error: "You already have a pending claim for this school." };
    return dbError(error);
  }
  redirect("/schools/manage?claimed=1");
}

export async function updateSchool(schoolId: string, _: FormState, formData: FormData): Promise<FormState> {
  await requireSchoolAdmin("/schools/manage");
  if (!uuidSchema.safeParse(schoolId).success) return { error: "Not found." };
  const parsed = schoolEditSchema.safeParse(formObject(formData));
  if (!parsed.success) return validationError(parsed.error);
  const d = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schools")
    .update({
      street_address: d.streetAddress,
      city: d.city,
      region: d.region,
      country: d.country,
      website_url: d.websiteUrl,
      public_email: d.publicEmail,
      description: d.description,
    })
    .eq("id", schoolId)
    .select("slug");
  if (error) return dbError(error);
  if (!data?.length) return { error: "You don't manage this school." };
  revalidatePath(`/schools/${data[0].slug}`);
  return { ok: true, message: "Saved." };
}

/** True when the database does not have the claim build columns yet. */
function claimBuildPending(error: { message?: string; code?: string } | null): boolean {
  const msg = error?.message ?? "";
  return error?.code === "PGRST204" || error?.code === "42703" || msg.includes("schema cache") || msg.includes("does not exist");
}

const CLAIM_BUILD_PENDING: FormState = {
  error: "These profile fields are being switched on and cannot be saved just yet. Please try again soon.",
};

/**
 * The claim build fields (migration 20261204000000): beginner and trial
 * details, levels, ages, schedule, pricing, and the reviews link. Kept as
 * its own save so the basics above keep working before the migration is
 * applied, and so a school can complete these at its own pace.
 */
export async function updateSchoolProfile(schoolId: string, _: FormState, formData: FormData): Promise<FormState> {
  await requireSchoolAdmin("/schools/manage");
  if (!uuidSchema.safeParse(schoolId).success) return { error: "Not found." };
  const parsed = schoolProfileSchema.safeParse(formObject(formData));
  if (!parsed.success) return validationError(parsed.error);
  const levels = levelsTaughtSchema.safeParse(formData.getAll("levelsTaught").map(String));
  if (!levels.success) return validationError(levels.error);
  const d = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schools")
    .update({
      phone: d.phone,
      hours_note: d.hoursNote,
      accepts_beginners: d.acceptsBeginners,
      beginner_min_age: d.beginnerMinAge,
      trial_type: d.trialType,
      trial_booking_url: d.trialBookingUrl,
      levels_taught: levels.data.length ? levels.data : null,
      ages_note: d.agesNote,
      schedule_pattern: d.schedulePattern,
      pricing_note: d.pricingNote,
      pricing_url: d.pricingUrl,
      reviews_url: d.reviewsUrl,
    })
    .eq("id", schoolId)
    .select("slug");
  if (error) return claimBuildPending(error) ? CLAIM_BUILD_PENDING : dbError(error);
  if (!data?.length) return { error: "You don't manage this school." };
  revalidatePath(`/schools/${data[0].slug}`);
  revalidatePath("/schools/manage");
  return { ok: true, message: "Saved." };
}

/**
 * The credentials a school states for team verification. They appear on
 * the public profile only once the team verifies them; the database
 * clears the verification whenever these details change.
 */
export async function updateSchoolCredentials(schoolId: string, _: FormState, formData: FormData): Promise<FormState> {
  await requireSchoolAdmin("/schools/manage");
  if (!uuidSchema.safeParse(schoolId).success) return { error: "Not found." };
  const parsed = credentialsSchema.safeParse(formObject(formData));
  if (!parsed.success) return validationError(parsed.error);
  const d = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("school_credentials")
    .upsert(
      {
        school_id: schoolId,
        lead_teachers: d.leadTeachers,
        tcrg: d.tcrg,
        adcrg: d.adcrg,
        tmrf: d.tmrf,
        clrg_registered: d.clrgRegistered,
        regional_body: d.regionalBody,
        years_teaching: d.yearsTeaching,
      },
      { onConflict: "school_id" },
    )
    .select("school_id");
  if (error) return claimBuildPending(error) ? CLAIM_BUILD_PENDING : dbError(error);
  if (!data?.length) return { error: "You don't manage this school." };
  const { data: school } = await supabase.from("schools").select("slug").eq("id", schoolId).maybeSingle();
  if (school?.slug) revalidatePath(`/schools/${school.slug}`);
  revalidatePath("/schools/manage");
  return { ok: true, message: "Saved. Our team verifies credentials before they show on your profile." };
}

export async function addChoreography(schoolId: string, _: FormState, formData: FormData): Promise<FormState> {
  const account = await requireSchoolAdmin("/schools/manage");
  if (!uuidSchema.safeParse(schoolId).success) return { error: "Not found." };
  const parsed = choreographySchema.safeParse(formObject(formData));
  if (!parsed.success) return validationError(parsed.error);
  if (!(await rateLimit("school-choreography", 10, 3600, account.id))) return RATE_LIMITED;
  const d = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("school_choreography")
    .insert({
      school_id: schoolId,
      created_by: account.id,
      title: d.title,
      dance: d.dance,
      level: d.level,
      notes: d.notes,
      video_url: d.videoUrl,
      is_published: d.isPublished,
    })
    .select("id");
  if (error) return dbError(error);
  if (!data?.length) return { error: "You don't manage this school." };
  revalidatePath("/schools/manage");
  return { ok: true, message: "Choreography added." };
}

export async function updateChoreography(
  schoolId: string,
  itemId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const account = await requireSchoolAdmin("/schools/manage");
  if (!uuidSchema.safeParse(schoolId).success || !uuidSchema.safeParse(itemId).success)
    return { error: "Not found." };
  const parsed = choreographySchema.safeParse(formObject(formData));
  if (!parsed.success) return validationError(parsed.error);
  if (!(await rateLimit("school-choreography", 10, 3600, account.id))) return RATE_LIMITED;
  const d = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("school_choreography")
    .update({
      title: d.title,
      dance: d.dance,
      level: d.level,
      notes: d.notes,
      video_url: d.videoUrl,
      is_published: d.isPublished,
    })
    .eq("id", itemId)
    .eq("school_id", schoolId)
    .select("id");
  if (error) return dbError(error);
  if (!data?.length) return { error: "You don't manage this school." };
  revalidatePath("/schools/manage");
  return { ok: true, message: "Saved." };
}

export async function deleteChoreography(schoolId: string, itemId: string): Promise<FormState> {
  await requireSchoolAdmin("/schools/manage");
  if (!uuidSchema.safeParse(schoolId).success || !uuidSchema.safeParse(itemId).success)
    return { error: "Not found." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("school_choreography")
    .delete()
    .eq("id", itemId)
    .eq("school_id", schoolId)
    .select("id");
  if (error) return dbError(error);
  if (!data?.length) return { error: "You don't manage this school." };
  revalidatePath("/schools/manage");
  return { ok: true, message: "Deleted." };
}
