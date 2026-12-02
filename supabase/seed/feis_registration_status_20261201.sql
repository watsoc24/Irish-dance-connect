-- Feis registration status: initial capture, verified 2026-12-01
-- ===========================================================================
-- Run this in Supabase Dashboard -> SQL Editor against the live project,
-- AFTER the migration 20261201000000_feis_registration_status.sql.
--
-- Every value below was read off a public page on 2026-12-01:
--   * FeisWeb homepage competition list (feisweb.com): per-feis close
--     dates, "Entries closed", and "Entries closed - at capacity".
--   * QuickFeis homepage cards (quickfeis.com): "ONLINE REGISTRATION
--     CLOSES: <date>" per feis.
--   * Planxti detail pages (planxti.com/feiseanna/<slug>/<year>): the
--     published Registration Window; the close date is its end date.
--   * FeisWorx homepage banner (feisworx.com): the Christmas Feis /
--     Feile na Nollaig close notice.
--   * Queen City Mini-Feis's own site (ericksonirishdance.com): the
--     published competitor cap of 200 dancers.
-- No platform publishes entry counts, so nothing here estimates how
-- full a feis is. Feiseanna with no public close date, status, or cap
-- are left out entirely (19 of the 42 upcoming). Updates are keyed by
-- name + starts_on and simply re-set the same values, so this file is
-- safe to run more than once.
-- ===========================================================================

-- --- Statuses (FeisWeb homepage, 2026-12-01) -------------------------------

update public.feis_events
set registration_status = 'at_capacity', registration_checked_at = now()
where name = 'Chocolatetown Feis 2027' and starts_on = '2027-01-30';
-- FeisWeb: "Entries closed - at capacity".

update public.feis_events
set registration_status = 'at_capacity', registration_checked_at = now()
where name = 'Sweetest Feis on Earth 2027' and starts_on = '2027-01-31';
-- FeisWeb: "Entries closed - at capacity".

update public.feis_events
set registration_status = 'closed', registration_checked_at = now()
where name = 'Christmas Star Feis 2026' and starts_on = '2026-12-06';
-- FeisWeb: "Entries closed" (no close date published there).

-- --- Close dates: FeisWeb homepage, 2026-12-01 -----------------------------
-- Each reads "Entries close <date> at 6:00 PM unless cap is reached first."

update public.feis_events
set registration_closes_on = '2027-01-18', registration_checked_at = now()
where name = 'Fairfield County Championships 2027' and starts_on = '2027-01-23';

update public.feis_events
set registration_closes_on = '2027-01-29', registration_checked_at = now()
where name = 'Murray Academy Winter Feis 2027' and starts_on = '2027-02-06';

update public.feis_events
set registration_closes_on = '2027-01-29', registration_checked_at = now()
where name = 'Murray Academy Feis 2027' and starts_on = '2027-02-07';

update public.feis_events
set registration_closes_on = '2027-01-31', registration_checked_at = now()
where name = 'O''Rourke Winter Feis 2027' and starts_on = '2027-02-06';

update public.feis_events
set registration_closes_on = '2027-02-22', registration_checked_at = now()
where name = 'Newport Feis 2027' and starts_on = '2027-02-27';

update public.feis_events
set registration_closes_on = '2027-02-22', registration_checked_at = now()
where name = 'Inishfree Feis 2027' and starts_on = '2027-02-28';

update public.feis_events
set registration_closes_on = '2027-02-22', registration_checked_at = now()
where name = 'Ocean State Feis 2027' and starts_on = '2027-02-28';

-- --- Close dates: QuickFeis homepage cards, 2026-12-01 --------------------

update public.feis_events
set registration_closes_on = '2026-12-14', registration_checked_at = now()
where name = 'Pittsburgh Winter Feis 2026' and starts_on = '2026-12-26';

update public.feis_events
set registration_closes_on = '2026-12-14', registration_checked_at = now()
where name = 'Pittsburgh Snow Feis 2026' and starts_on = '2026-12-27';

update public.feis_events
set registration_closes_on = '2027-01-04', registration_checked_at = now()
where name = 'Wisconsin WinterFeis 2027' and starts_on = '2027-01-16';

update public.feis_events
set registration_closes_on = '2027-01-04', registration_checked_at = now()
where name = 'St. Brigid''s Feis 2027' and starts_on = '2027-01-17';
-- Listed on QuickFeis with this close date even though the calendar's
-- registration link points at FeisWorx.

update public.feis_events
set registration_closes_on = '2027-01-25', registration_checked_at = now()
where name = 'Raleigh Feis 2027' and starts_on = '2027-02-06';

update public.feis_events
set registration_closes_on = '2027-01-25', registration_checked_at = now()
where name = 'City of Oaks Feis 2027' and starts_on = '2027-02-07';

update public.feis_events
set registration_closes_on = '2027-02-01', registration_checked_at = now()
where name = 'For The Love of Ireland Feis 2027' and starts_on = '2027-02-13';

update public.feis_events
set registration_closes_on = '2027-02-01', registration_checked_at = now()
where name = 'Black and White Feis 2027' and starts_on = '2027-02-14';

-- --- Close date + cap: Queen City Mini-Feis ---------------------------------

update public.feis_events
set registration_closes_on = '2027-01-18', dancer_cap = 200,
    registration_checked_at = now()
where name = 'Queen City Mini-Feis 2027' and starts_on = '2027-01-30';
-- Close date: QuickFeis card ("ONLINE REGISTRATION CLOSES: 18-Jan-2027").
-- Cap: the feis's own site, "competitor cap of 200 dancers".

-- --- Close dates: Planxti registration windows, 2026-12-01 ------------------

update public.feis_events
set registration_closes_on = '2026-12-15', registration_checked_at = now()
where name = 'Hawaii State Feis 2027' and starts_on = '2027-01-23';
-- Planxti window: Registration 11/16/2026 - 12/15/2026 (via Feis
-- Productions / feisinfo.com). Its double-feis partner, Aloha
-- Championships, shows no window on its own Planxti page, so it is not
-- given this date.

update public.feis_events
set registration_closes_on = '2027-01-15', registration_checked_at = now()
where name = 'Florida State Championships 2027' and starts_on = '2027-01-24';
-- Planxti window: Registration 11/4/2026 - 1/15/2027 (via FeisWorx).
-- The syllabus's regular entry deadline is Jan 8, 2027 with late
-- entries to Jan 15; the window end (last day entries are taken) is
-- what is recorded here.

-- --- Close dates: FeisWorx homepage banner, crawled 2026-12-01 --------------
-- "Christmas Feis and Feile na Nollaig - registration, payments and
-- changes close at noon on Tuesday, December 1." (Tuesday Dec 1, 2026.)
-- For Feile na Nollaig this supersedes the earlier Planxti window end
-- of 2026-11-13; FeisWorx is the platform taking the registrations.

update public.feis_events
set registration_closes_on = '2026-12-01', registration_checked_at = now()
where name = 'Christmas Feis 2026' and starts_on = '2026-12-06';

update public.feis_events
set registration_closes_on = '2026-12-01', registration_checked_at = now()
where name = 'Feile na Nollaig 2026' and starts_on = '2026-12-05';

-- --- Deliberately NOT recorded ----------------------------------------------
-- IDTANA Southern Region Mini Feis 2026: QuickFeis says online
-- registration closed 2026-11-03, but the same card says new
-- registrations are accepted AT THE FEIS on the morning of Dec 6.
-- Recording the online close date would render an "Entries closed"
-- badge that contradicts the organizer, so it is left out.
