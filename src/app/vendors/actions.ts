"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { rateLimit, RATE_LIMITED } from "@/lib/rate-limit";
import { dbError, validationError, type FormState } from "@/lib/form";
import { formObject, vendorClaimSchema } from "@/lib/validation";
import { getVendor } from "@/lib/vendors";

/**
 * Files a claim for a vendor directory profile. Any signed-in account can
 * claim (unlike school claims, approval grants no edit rights, so no
 * school_admin role or MFA step-up is required). The claim lands as
 * pending in vendor_claims for a platform admin to review; approval only
 * records the claim, and the profile's claimed flag is set by hand in
 * src/lib/vendors.ts afterwards.
 */
export async function submitVendorClaim(_: FormState, formData: FormData): Promise<FormState> {
  const account = await requireUser("/vendors/claim");
  const parsed = vendorClaimSchema.safeParse(formObject(formData));
  if (!parsed.success) return validationError(parsed.error);
  const vendor = getVendor(parsed.data.vendorSlug);
  if (!vendor) return { error: "That business is not in the directory." };
  if (vendor.claimed) return { error: "This profile has already been claimed." };
  if (!(await rateLimit("vendor-claim", 5, 86400, account.id))) return RATE_LIMITED;
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from("vendor_claims").insert({
    vendor_slug: vendor.slug,
    vendor_name: vendor.name,
    contact_name: d.contactName,
    contact_email: d.contactEmail,
    relationship: d.relationship,
    note: d.note,
  });
  if (error) {
    if (error.code === "23505") return { error: "You already have a pending claim for this business." };
    return dbError(error);
  }
  redirect(`/vendors/${vendor.slug}?claimed=1`);
}
