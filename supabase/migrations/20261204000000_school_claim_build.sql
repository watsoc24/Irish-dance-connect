-- School claim build (Layer 2 of the school profile enrichment proposal,
-- Dec 3, 2026; approved by Chris Dec 4, 2026).
--
-- The owner applies migrations in the Supabase SQL Editor; this file is NOT
-- applied automatically. Until it is applied, the new profile fields cannot
-- be saved (the manage page's profile details form returns a friendly
-- error) and teacher credentials cannot be stored. Everything else on the
-- site is unaffected: the app reads the new columns in separate, tolerant
-- queries, so pages render exactly as before while this file is pending.
--
-- What this adds:
-- 1. Claim-gated profile fields on public.schools: phone, hours or term
--    note, beginner and trial details, levels taught, ages, schedule
--    pattern, a pricing line, and a Google reviews link. Schools edit them
--    through the same column-grant route as the existing basics; nothing
--    here is ever filled in for a school by the site.
-- 2. public.school_credentials: the credentials a school states, shown on
--    the public profile only after the team verifies them. verified_at is
--    set only by set_school_credentials_verified() (platform admin), and a
--    guard trigger clears it whenever the school edits the stated
--    credentials, so edited credentials never keep a verified display.

-- ---------------------------------------------------------------------------
-- 1. Claim-gated fields on public.schools
-- ---------------------------------------------------------------------------
alter table public.schools
  add column phone text check (phone is null or char_length(phone) <= 40),
  add column hours_note text check (hours_note is null or char_length(hours_note) <= 300),
  add column accepts_beginners boolean,
  add column beginner_min_age smallint check (beginner_min_age is null or beginner_min_age between 1 and 21),
  add column trial_type text check (trial_type is null or trial_type in ('free_class', 'paid_trial', 'observe_only')),
  add column trial_booking_url text check (trial_booking_url is null or (trial_booking_url ~* '^https://[^\s]+$' and char_length(trial_booking_url) <= 300)),
  add column levels_taught text[] check (
    levels_taught is null or levels_taught <@ array[
      'beginner', 'advanced_beginner', 'novice', 'prizewinner',
      'preliminary_championship', 'open_championship', 'adult', 'other'
    ]::text[]
  ),
  add column ages_note text check (ages_note is null or char_length(ages_note) <= 120),
  add column schedule_pattern text check (schedule_pattern is null or char_length(schedule_pattern) <= 500),
  add column pricing_note text check (pricing_note is null or char_length(pricing_note) <= 200),
  add column pricing_url text check (pricing_url is null or (pricing_url ~* '^https://[^\s]+$' and char_length(pricing_url) <= 300)),
  add column reviews_url text check (reviews_url is null or (reviews_url ~* '^https://[^\s]+$' and char_length(reviews_url) <= 300));

-- School admins (MFA, via the existing schools_update_admin policy) may now
-- also update their street address and the claim build fields. Name, status,
-- coordinates and postal code stay team-maintained, as before.
grant update (
  street_address, phone, hours_note,
  accepts_beginners, beginner_min_age, trial_type, trial_booking_url,
  levels_taught, ages_note, schedule_pattern,
  pricing_note, pricing_url, reviews_url
) on public.schools to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Teacher credentials, displayed only as verified
-- ---------------------------------------------------------------------------
create table public.school_credentials (
  school_id uuid primary key references public.schools (id) on delete cascade,
  lead_teachers text check (lead_teachers is null or char_length(lead_teachers) <= 300),
  tcrg boolean not null default false,
  adcrg boolean not null default false,
  tmrf boolean not null default false,
  clrg_registered boolean not null default false,
  regional_body text check (regional_body is null or char_length(regional_body) <= 80),
  years_teaching smallint check (years_teaching is null or years_teaching between 0 and 80),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger school_credentials_updated_at before update on public.school_credentials
  for each row execute function private.set_updated_at();

-- Editing the stated credentials clears the verification, so what a school
-- changed is never displayed as verified until the team checks it again.
-- Platform admins (and the service role, auth.uid() null) are exempt: the
-- verification RPC runs as a platform admin.
create or replace function private.guard_school_credentials()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or private.is_platform_admin() then
    return new;
  end if;
  if new.lead_teachers is distinct from old.lead_teachers
     or new.tcrg is distinct from old.tcrg
     or new.adcrg is distinct from old.adcrg
     or new.tmrf is distinct from old.tmrf
     or new.clrg_registered is distinct from old.clrg_registered
     or new.regional_body is distinct from old.regional_body
     or new.years_teaching is distinct from old.years_teaching then
    new.verified_at := null;
  end if;
  return new;
end $$;
create trigger school_credentials_guard before update on public.school_credentials
  for each row execute function private.guard_school_credentials();

-- Platform admin verifies (or un-verifies) a school's stated credentials.
create or replace function public.set_school_credentials_verified(p_school uuid, p_verified boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_platform_admin() then
    raise exception 'not_authorized' using errcode = '42501';
  end if;
  update public.school_credentials
    set verified_at = case when p_verified then now() else null end
    where school_id = p_school;
  if not found then
    raise exception 'credentials_not_found';
  end if;
end $$;

alter table public.school_credentials enable row level security;

-- Verified credentials are public (that is the point of displaying them);
-- unverified statements are visible only to the school's own admins and to
-- the platform team.
create policy school_credentials_select on public.school_credentials for select to anon, authenticated
  using (
    verified_at is not null
    or private.is_school_admin(school_id)
    or private.is_platform_admin()
  );
create policy school_credentials_insert on public.school_credentials for insert to authenticated
  with check (
    (private.is_platform_admin() or (private.is_school_admin(school_id) and private.has_aal2()))
    and (verified_at is null or private.is_platform_admin())
  );
create policy school_credentials_update on public.school_credentials for update to authenticated
  using (private.is_platform_admin() or (private.is_school_admin(school_id) and private.has_aal2()))
  with check (private.is_platform_admin() or (private.is_school_admin(school_id) and private.has_aal2()));
create policy school_credentials_delete on public.school_credentials for delete to authenticated
  using (private.is_platform_admin());

grant select on public.school_credentials to anon, authenticated;
grant insert (school_id, lead_teachers, tcrg, adcrg, tmrf, clrg_registered, regional_body, years_teaching)
  on public.school_credentials to authenticated;
grant update (lead_teachers, tcrg, adcrg, tmrf, clrg_registered, regional_body, years_teaching)
  on public.school_credentials to authenticated;
grant delete on public.school_credentials to authenticated;

-- Functions callable through the API
grant execute on function public.set_school_credentials_verified(uuid, boolean) to authenticated;
