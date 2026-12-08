import "server-only";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * First-party counting for the parent search report (migration
 * 20261208000000). The site records two aggregate totals per school per
 * day: profile views, and appearances in the school directory and state
 * listings. Nothing about the visitor is read or stored: no identity,
 * no IP address, no user agent.
 *
 * Writes go through the service role (the same platform-bookkeeping use
 * as the rate limiter: the counting functions are executable only by
 * the service role) and are best-effort by design. A counting failure,
 * including the stats migration not being applied yet, is swallowed so
 * counting never blocks or breaks the page being counted.
 */

/** True when the request is a Next.js prefetch, which is not a parent viewing the page. */
export async function isPrefetchRequest(): Promise<boolean> {
  const h = await headers();
  return h.get("next-router-prefetch") != null;
}

export async function recordProfileView(schoolId: string): Promise<void> {
  try {
    await createAdminClient().rpc("record_school_profile_view", { p_school: schoolId });
  } catch {
    // Counting is best-effort by design; see the note above.
  }
}

export async function recordSearchAppearances(schoolIds: string[]): Promise<void> {
  const ids = [...new Set(schoolIds)].slice(0, 200);
  if (!ids.length) return;
  try {
    await createAdminClient().rpc("record_school_search_appearances", { p_school_ids: ids });
  } catch {
    // Counting is best-effort by design; see the note above.
  }
}
