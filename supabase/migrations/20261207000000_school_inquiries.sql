-- School inquiry form (CI-034): the "Email this school" form on claimed
-- school profiles, held from the Dec 4, 2026 claim build because no
-- outbound email transport existed then. The form is storage-first:
-- every inquiry is recorded here, the school reads it on its manage
-- page, and a notification email is relayed to the school's public
-- email address when the platform's Resend key is configured (see
-- src/lib/email.ts). Storage is the reliable record either way.
--
-- The owner applies migrations in the Supabase SQL Editor; this file is
-- NOT applied automatically, and it has NOT been applied yet. Until it
-- is applied, submitting the profile form returns a friendly "being
-- switched on" message and the manage page shows no inquiries;
-- everything else on the site is unaffected.
--
-- Access model (least privilege, following the claim build):
-- - Anyone, signed in or not, may INSERT an inquiry, but only for a
--   school whose status is 'verified' (claimed). The app validates and
--   rate limits before inserting; the column checks below mirror its
--   bounds. The id is supplied by the app so it can record the relay
--   time on the row it just wrote.
-- - Only the school's own admins and the platform team may read
--   inquiries. There is no public read and no cross-school read.
-- - No API role may update or delete rows. emailed_at is written only
--   by the service role, after a relay send succeeds.

create table public.school_inquiries (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  sender_name text not null check (char_length(btrim(sender_name)) between 2 and 80),
  sender_email text not null check (sender_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(sender_email) <= 254),
  message text not null check (char_length(btrim(message)) between 10 and 2000),
  emailed_at timestamptz,
  created_at timestamptz not null default now()
);
create index school_inquiries_school_idx on public.school_inquiries (school_id, created_at desc);

alter table public.school_inquiries enable row level security;

create policy school_inquiries_insert on public.school_inquiries for insert to anon, authenticated
  with check (
    exists (
      select 1 from public.schools s
      where s.id = school_inquiries.school_id and s.status = 'verified'
    )
  );
create policy school_inquiries_select on public.school_inquiries for select to authenticated
  using (private.is_school_admin(school_id) or private.is_platform_admin());

revoke all on public.school_inquiries from anon, authenticated;
grant insert (id, school_id, sender_name, sender_email, message) on public.school_inquiries to anon, authenticated;
grant select on public.school_inquiries to authenticated;
