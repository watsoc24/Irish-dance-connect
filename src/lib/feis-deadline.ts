import type { createClient } from "@/lib/supabase/server";

/**
 * Registration deadline state for a feis (migration
 * 20261209000000_feis_registration_deadline.sql). Every feis carries
 * one: "verified" (a closing date confirmed in an official source is
 * held), "not_published" (the sources were checked and the organizer
 * publishes no closing date), or "not_verified" (not yet checked).
 *
 * The state column is read in a separate best-effort query, never in
 * the pages' main selects, so the calendar keeps working before the
 * migration is applied: where the column cannot be read, the display
 * state is derived from the data already held (a closing date on file
 * means verified; no date means not yet verified). The derived form
 * can never produce "not_published", which exists only once the
 * migration is applied and a verification pass records it.
 */

export type DeadlineState = "verified" | "not_published" | "not_verified";

type DeadlineFields = {
  registration_deadline_state?: string | null;
  registration_closes_on?: string | null;
};

export function deriveDeadlineState(row: DeadlineFields): DeadlineState {
  const held = row.registration_deadline_state;
  if (held === "verified" || held === "not_published" || held === "not_verified") return held;
  return row.registration_closes_on ? "verified" : "not_verified";
}

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

/**
 * Attach each row's deadline state, read from the state column where
 * it exists. A failed read (the migration not applied yet, or any
 * other error) leaves every row to the derived state; this never
 * throws, so it cannot break the page it feeds.
 */
export async function attachDeadlineStates<T extends { id: string } & DeadlineFields>(
  supabase: SupabaseServerClient,
  rows: T[],
): Promise<(T & { registration_deadline_state: DeadlineState })[]> {
  if (!rows.length) return [];
  let held = new Map<string, string | null>();
  try {
    const { data } = await supabase
      .from("feis_events")
      .select("id, registration_deadline_state")
      .in(
        "id",
        rows.map((r) => r.id),
      );
    held = new Map(
      ((data ?? []) as { id: string; registration_deadline_state: string | null }[]).map((d) => [
        d.id,
        d.registration_deadline_state,
      ]),
    );
  } catch {
    // The state column is not readable yet; derived states apply.
  }
  return rows.map((r) => ({
    ...r,
    registration_deadline_state: deriveDeadlineState({
      registration_deadline_state: held.get(r.id) ?? r.registration_deadline_state ?? null,
      registration_closes_on: r.registration_closes_on ?? null,
    }),
  }));
}
