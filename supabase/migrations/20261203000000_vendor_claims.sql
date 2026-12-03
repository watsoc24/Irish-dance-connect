-- Vendor profile claims. The owner applies migrations in the Supabase SQL
-- Editor; this file is NOT applied automatically. Until it is applied, the
-- vendor claim form cannot store submissions (inserts fail) and the admin
-- page simply shows no vendor claims.
--
-- Mirrors public.school_claims from 20261103000000_init.sql: a signed-in
-- user files a claim, it lands as 'pending', and a platform admin reviews
-- it through review_vendor_claim(). Two deliberate differences:
--
-- 1. Filing does not require a school_admin account or MFA (aal2). School
--    claim approval grants edit rights over a listing; vendor claim
--    approval grants nothing by itself, so the insert policy only
--    requires the claimant to file as themselves with status 'pending'.
-- 2. Approval only records the decision. The vendor directory is static
--    content (src/lib/vendors.ts): after approving, the team sets the
--    profile's claimed flag there by hand, and its featured flag later if
--    the vendor asks for Featured. No row in this table changes the site.

create table public.vendor_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  vendor_slug text not null check (vendor_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(vendor_slug) <= 140),
  vendor_name text not null check (char_length(btrim(vendor_name)) between 2 and 160),
  contact_name text not null check (char_length(btrim(contact_name)) between 2 and 120),
  contact_email text not null check (contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(contact_email) <= 254),
  relationship text not null check (char_length(btrim(relationship)) between 2 and 80),
  note text check (note is null or char_length(note) <= 1000),
  status public.claim_status not null default 'pending',
  reviewer_note text check (reviewer_note is null or char_length(reviewer_note) <= 500),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index vendor_claims_one_pending
  on public.vendor_claims (user_id, vendor_slug) where status = 'pending';
create trigger vendor_claims_quota before insert on public.vendor_claims
  for each row execute function private.enforce_quota('user_id', '5', '24 hours');

-- Platform admin approves/rejects a claim. Records the decision only.
create or replace function public.review_vendor_claim(p_claim uuid, p_approve boolean, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_claim public.vendor_claims%rowtype;
begin
  if not private.is_platform_admin() then
    raise exception 'not_authorized' using errcode = '42501';
  end if;
  select * into v_claim from public.vendor_claims where id = p_claim and status = 'pending' for update;
  if not found then
    raise exception 'claim_not_found';
  end if;

  if p_approve then
    update public.vendor_claims
      set status = 'approved', reviewer_note = left(p_note, 500), reviewed_at = now()
      where id = p_claim;
  else
    update public.vendor_claims
      set status = 'rejected', reviewer_note = left(p_note, 500), reviewed_at = now()
      where id = p_claim;
  end if;
end $$;

alter table public.vendor_claims enable row level security;

-- vendor_claims: any signed-in user can file a claim as themselves;
-- claimant and platform admin can read them. Review happens only via
-- review_vendor_claim().
create policy vendor_claims_select on public.vendor_claims for select to authenticated
  using (user_id = (select auth.uid()) or private.is_platform_admin());
create policy vendor_claims_insert on public.vendor_claims for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
  );

grant select on public.vendor_claims to authenticated;
grant insert (vendor_slug, vendor_name, contact_name, contact_email, relationship, note)
  on public.vendor_claims to authenticated;

-- Functions callable through the API
grant execute on function public.review_vendor_claim(uuid, boolean, text) to authenticated;
