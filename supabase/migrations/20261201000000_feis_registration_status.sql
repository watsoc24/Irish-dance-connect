-- Registration status for feis_events. The owner applies migrations in
-- the Supabase SQL Editor; this file is NOT applied automatically.
--
-- No registration platform publishes entry counts, so there is no
-- percent-full figure to store. What IS public, and what these columns
-- hold, is: the registration close date (QuickFeis prints one on every
-- feis card, FeisWeb shows one per feis, Planxti shows the full
-- registration window, and FeisWorx deadlines appear in syllabus PDFs),
-- a sold-out flag (FeisWeb marks full feiseanna "Entries closed - at
-- capacity"), and, rarely, a numeric dancer cap published by the feis
-- itself (e.g. Queen City Mini-Feis: 200 dancers).
--
-- registration_status is only ever 'at_capacity' or 'closed'; NULL
-- means no special status. Whether registration is still open is
-- derived from registration_closes_on at render time, never stored.
-- registration_checked_at stamps when the public sources were last
-- checked for that row, so stale statuses are visible as stale.
--
-- Until this is applied, the feis pages degrade gracefully: the new
-- columns simply come back null/absent and no registration line is
-- rendered.

alter table public.feis_events
  add column registration_closes_on date,
  add column registration_status text
    check (registration_status is null or registration_status in ('at_capacity', 'closed')),
  add column dancer_cap integer
    check (dancer_cap is null or dancer_cap > 0),
  add column registration_checked_at timestamptz;
