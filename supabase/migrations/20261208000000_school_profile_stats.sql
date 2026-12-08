-- Parent search report (R&D Proposal 1, Dec 8, 2026): first-party daily
-- counts of profile views and directory appearances per school, so a
-- claimed school can see, month by month, how many parents found and
-- viewed its profile on this site. Before this migration the site
-- recorded no per-school counts of its own; the only page-view counting
-- was Vercel Analytics, which lives in Vercel's dashboard and cannot be
-- read back per school.
--
-- What is stored is deliberately small: one row per school per day with
-- two totals. No visitor identity, no IP address, no user agent, nothing
-- about who viewed a profile. Counts begin on the day this migration is
-- applied and the counting code ships; there is no backfill, and earlier
-- visits were never recorded.
--
-- The owner applies migrations in the Supabase SQL Editor; this file is
-- NOT applied automatically, and it has NOT been applied yet. Until it
-- is applied, the recording calls from the site fail quietly (counting
-- is best-effort and never blocks a page), and the report page in the
-- school manage area shows no counts.
--
-- Access model (least privilege, following the claim build):
-- - Only the school's own admins and the platform team may read a
--   school's counts. There is no public read and no cross-school read.
-- - No API role may insert, update, or delete rows. Writes happen only
--   through the two recording functions below, which are security
--   definer and executable only by the service role (the app's
--   server-side counting path, the same pattern as
--   public.check_rate_limit).

create table public.school_profile_stats (
  school_id uuid not null references public.schools (id) on delete cascade,
  day date not null,
  profile_views integer not null default 0 check (profile_views >= 0),
  search_appearances integer not null default 0 check (search_appearances >= 0),
  primary key (school_id, day)
);

alter table public.school_profile_stats enable row level security;

create policy school_profile_stats_select on public.school_profile_stats for select to authenticated
  using (private.is_school_admin(school_id) or private.is_platform_admin());

revoke all on public.school_profile_stats from anon, authenticated;
grant select on public.school_profile_stats to authenticated;

-- One recorded showing of a school's public profile page.
create or replace function public.record_school_profile_view(p_school uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.school_profile_stats (school_id, day, profile_views, search_appearances)
  values (p_school, current_date, 1, 0)
  on conflict (school_id, day)
  do update set profile_views = public.school_profile_stats.profile_views + 1;
end $$;

-- One directory or state listing render: every school shown on it gains
-- one appearance for the day. Ids that do not name a school are ignored,
-- repeats within one call count once, and a single call counts at most
-- 200 schools (the largest listing the site renders).
create or replace function public.record_school_search_appearances(p_school_ids uuid[])
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.school_profile_stats (school_id, day, profile_views, search_appearances)
  select s.id, current_date, 0, 1
  from public.schools s
  where s.id in (select v.id from unnest(p_school_ids) as v(id) group by v.id limit 200)
  on conflict (school_id, day)
  do update set search_appearances = public.school_profile_stats.search_appearances + 1;
end $$;

revoke all on function public.record_school_profile_view(uuid) from public, anon, authenticated;
revoke all on function public.record_school_search_appearances(uuid[]) from public, anon, authenticated;
grant execute on function public.record_school_profile_view(uuid) to service_role;
grant execute on function public.record_school_search_appearances(uuid[]) to service_role;
