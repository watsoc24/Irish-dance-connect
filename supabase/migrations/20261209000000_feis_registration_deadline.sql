-- Registration deadline state for feis_events (Dec 9, 2026 R&D
-- Proposal 1, approved by Chris Dec 8, 2026). The owner applies
-- migrations in the Supabase SQL Editor; this file is NOT applied
-- automatically, and it has NOT been applied yet.
--
-- Until now a feis's registration deadline was an occasional extra:
-- registration_closes_on (20261201000000) holds a date only where a
-- verification pass happened to find one, and nothing recorded whether
-- the deadline had been checked at all. This migration makes the
-- deadline a required part of every feis's data:
--
-- registration_deadline_state is always populated, one of:
--   'verified'      a closing date was confirmed in an official source
--                   (the organizer's syllabus or the platform taking
--                   the entries) and is held in registration_closes_on;
--   'not_published' the official sources were checked and the
--                   organizer publishes no closing date;
--   'not_verified'  the deadline has not been verified yet (the state
--                   every new feis starts in, and the honest state for
--                   rows no pass has covered).
--
-- The check constraint at the end makes the state and the date agree:
-- a row may hold a closing date only in the 'verified' state, and the
-- 'verified' state requires the date. A deadline therefore cannot be
-- stored without being marked verified, and cannot be marked verified
-- without the date being stored.
--
-- registration_source records where a verified date was confirmed
-- (for example 'FeisWeb', 'QuickFeis', 'organizer syllabus'), the same
-- provenance the weekly capture batches record in their file headers.
-- registration_checked_at (already on the table) remains the stamp of
-- when the sources were last checked for the row.
--
-- Backfill: a row that already holds a closing date is 'verified' by
-- definition (the date came from a checked source when it was
-- captured); every other row takes 'not_verified'. No dates are
-- invented here: rows without a verified date stay dateless, and the
-- Researcher's verification passes populate real dates from here on.
--
-- Verification-pass discipline (the requirement this schema carries):
-- every pass that checks a feis must leave its deadline addressed, in
-- one update that sets the state, and for 'verified' the date and the
-- source, and always registration_checked_at. The weekly capture
-- batches under supabase/seed/ are where those updates are written;
-- their headers record the sources read, as they already do.
--
-- Like the other registration columns, the deadline columns are NOT
-- granted to the app roles: deadlines are verified by the team from
-- official sources, never self-reported through a form, so they are
-- written only from the SQL Editor. App inserts keep working because
-- the state column carries a default.
--
-- Until this is applied, the feis pages degrade gracefully: the code
-- reads the state in a separate best-effort query, and where the
-- column does not exist yet it derives the display state from
-- registration_closes_on (a held date displays as verified; no date
-- displays as not yet verified). The 'not_published' display appears
-- only once this migration is applied and a pass records it.

alter table public.feis_events
  add column registration_deadline_state text not null default 'not_verified'
    check (registration_deadline_state in ('verified', 'not_published', 'not_verified')),
  add column registration_source text
    check (registration_source is null or char_length(registration_source) <= 200);

update public.feis_events
  set registration_deadline_state = 'verified'
  where registration_closes_on is not null;

alter table public.feis_events
  add constraint feis_events_deadline_state_matches_date
  check ((registration_deadline_state = 'verified') = (registration_closes_on is not null));
