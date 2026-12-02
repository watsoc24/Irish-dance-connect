-- Feis calendar weekly refresh — verified 2026-11-30
-- ===========================================================================
-- Run this in Supabase Dashboard -> SQL Editor against the live project.
-- Found by diffing the FULL listings on FeisWeb, QuickFeis (homepage plus
-- its SHOW DETAILS panels and 2027 syllabus PDFs), FeisWorx (homepage plus
-- the North Coast 2027 syllabus), Planxti (homepage cards, detail pages
-- and live list/search), IDTANA (US archive, event profiles, and the
-- regional calendars: Mid-Atlantic schedule, Southern, Western US 2027
-- PDF, NEIDT, Eastern/Western Canada), FeisInfo, USA Irish Dance
-- Alliance and IrishDancing.com against the calendar, for US feiseanna
-- from 2026-11-30 through 2027-03-30.
-- Same idempotent pattern as feis_events_seed.sql: a row is inserted only
-- when no row with the same name and starts_on already exists.
-- All four rows below were verified on QuickFeis's own detail panels on
-- 2026-11-30 (name, date, city, venue, registration close date).
-- ===========================================================================

insert into public.feis_events
  (name, starts_on, ends_on, venue_name, city, region, country, registration_url, host_school_id, status, submitted_by)
select
  'Raleigh Feis 2027', '2027-02-06', '2027-02-06',
  'Sheraton Imperial Hotel Raleigh-Durham', 'Durham', 'North Carolina', 'United States',
  'https://www.quickfeis.com/', null, 'published', null
where not exists (
  select 1 from public.feis_events
  where name = 'Raleigh Feis 2027' and starts_on = '2027-02-06'
);
-- Source: QuickFeis homepage UPCOMING FEIS list and its SHOW DETAILS
-- panel (Feb 06 Sat, Southern - US, Durham NC, Sheraton Imperial Hotel
-- Raleigh-Durham, 4700 Emperor Blvd, Durham, NC 27703; online
-- registration closes 2027-01-25) and the 2027 syllabus PDF on
-- quickfeis.com. The feis's own site (raleighfeis.com) still shows only
-- the 2026 editions; raleighfeis.org does not resolve. Note the venue is
-- in Durham, not Raleigh. First day of the Raleigh/City of Oaks weekend;
-- the Nov 20 gap audit listed this pair as "checked but not verified"
-- for 2027 — QuickFeis now publishes it.

insert into public.feis_events
  (name, starts_on, ends_on, venue_name, city, region, country, registration_url, host_school_id, status, submitted_by)
select
  'City of Oaks Feis 2027', '2027-02-07', '2027-02-07',
  'Sheraton Imperial Hotel Raleigh-Durham', 'Durham', 'North Carolina', 'United States',
  'https://www.quickfeis.com/', null, 'published', null
where not exists (
  select 1 from public.feis_events
  where name = 'City of Oaks Feis 2027' and starts_on = '2027-02-07'
);
-- Source: QuickFeis homepage and SHOW DETAILS panel (Feb 07 Sun,
-- Southern - US, Durham NC, same Sheraton Imperial Hotel venue;
-- registration closes 2027-01-25) and the 2027 syllabus PDF on
-- quickfeis.com. Second day of the Raleigh Feis weekend, same hotel.
-- QuickFeis styles the name "The City of Oaks Feis"; the seed convention
-- drops the leading article.

insert into public.feis_events
  (name, starts_on, ends_on, venue_name, city, region, country, registration_url, host_school_id, status, submitted_by)
select
  'For The Love of Ireland Feis 2027', '2027-02-13', '2027-02-13',
  'Porter County Expo Center', 'Valparaiso', 'Indiana', 'United States',
  'https://www.quickfeis.com/', null, 'published', null
where not exists (
  select 1 from public.feis_events
  where name = 'For The Love of Ireland Feis 2027' and starts_on = '2027-02-13'
);
-- Source: QuickFeis homepage and SHOW DETAILS panel (Feb 13 Sat,
-- Mid America - United States, Valparaiso IN, Porter County Expo
-- Center, 215 E Division Rd, Valparaiso, IN 46383; online registration
-- closes 2027-02-01) and the 2027 syllabus PDF on quickfeis.com.
-- First day of the Valparaiso weekend; Black and White Feis follows
-- on Feb 14 at the same venue.

insert into public.feis_events
  (name, starts_on, ends_on, venue_name, city, region, country, registration_url, host_school_id, status, submitted_by)
select
  'Black and White Feis 2027', '2027-02-14', '2027-02-14',
  'Porter County Expo Center', 'Valparaiso', 'Indiana', 'United States',
  'https://www.quickfeis.com/', null, 'published', null
where not exists (
  select 1 from public.feis_events
  where name = 'Black and White Feis 2027' and starts_on = '2027-02-14'
);
-- Source: QuickFeis homepage and SHOW DETAILS panel (Feb 14 Sun,
-- Mid America - United States, Valparaiso IN, Porter County Expo
-- Center; registration closes 2027-02-01) and the 2027 syllabus PDF
-- on quickfeis.com. Second day of the For The Love of Ireland Feis
-- weekend, same venue.

-- NOT ADDED this week (verified as existing but failing the
-- verification bar for a required field):
-- * Feis San Francisco (2027-02-27) and Fog City Feis (2027-02-28),
--   San Francisco CA — listed with name/date/city only in the Western
--   US Region's official 2027 feis calendar PDF; venue not shown and
--   the registration platform column is blank there, Planxti has no
--   2027 detail page for either, and FeisWorx does not list them yet.
--   registration_url is NOT NULL in feis_events, so no link was
--   invented. Re-check next week.
-- * USA Irish Dance Alliance (An Chomhdhail) page lists Winter Feis
--   (2027-01-16/17), Dreams Come True Feis (2027-02-13) and Feis at
--   the Castle (2027-02-21) with name and date only — no city, venue
--   or registration shown. Skipped per the verification rule.
--
-- CONFLICTS LEFT UNCHANGED (flagged, per the standing rule):
-- * O'Rourke Winter Feis 2027: FeisWeb again lists Feb 6-8; the
--   Mid-Atlantic schedule shows Feb 6-7, which is what we list.
-- * Christmas Star Feis 2026 venue: NEIDT lists Whitman Hanson
--   Regional High School, Hanson MA; FeisWeb, Planxti and the host
--   flyer agree on West Bridgewater, which is what we list.
-- * John & Maureen Kennelly Memorial Feis 2027: the Western US 2027
--   PDF lists Jan 16-17; FeisWorx and the feis's own site say Jan 18,
--   which is what we list.
-- * North Coast Feis 2027 "NEW VENUE!!!" flag on FeisWorx RESOLVED:
--   its 2027 syllabus (feisworx.com/feis/NorthCoast2027Syllabus.pdf)
--   names Hotel Cleveland, 24 Public Square — the venue we already
--   list. No change needed.
