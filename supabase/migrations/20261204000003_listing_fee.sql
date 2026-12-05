-- Listing fee: a flat $8 fee at listing time (Stripe TEST mode in the app).
--
-- Fee model: a new listing starts in status 'pending_payment' and is not
-- visible to buyers or other members (the listings_select policy already
-- limits non-active listings to the seller, participants, buyers and
-- platform admins). The listing activates only when the platform confirms
-- payment through the service role: the Stripe return route or the webhook
-- sets status 'active' and stamps listing_fee_paid_at, recording the
-- Checkout Session id in listing_fee_session_id so the confirmation can be
-- matched to the exact session that was created for this listing. The
-- guard trigger below stops a seller activating their own pending listing
-- (or marking it sold) before that confirmation lands; moving a pending
-- listing to 'removed' stays allowed.

alter table public.listings
  add column listing_fee_session_id text,
  add column listing_fee_paid_at timestamptz;

-- Sellers may now insert a listing as 'pending_payment' (the new create
-- flow) as well as the previous 'active' default path.
drop policy listings_insert_own on public.listings;
create policy listings_insert_own on public.listings for insert to authenticated
  with check (seller_id = (select auth.uid()) and status in ('active', 'pending_payment'));

-- The init migration's insert grant names columns explicitly and does not
-- include status, so grant it here or the create flow cannot set
-- 'pending_payment' through the API at all.
grant insert (status) on public.listings to authenticated;

-- Sellers cannot undo a moderator's removal, and cannot relist an item that
-- has a paid order. Only platform admins (or the service role) can.
-- Added rule: a pending_payment listing cannot move to 'active' or 'sold'
-- by the seller; only the service role (payment confirmed) or a platform
-- admin can activate it. Moving it to 'removed' is still allowed.
create or replace function private.guard_listing_status()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or private.is_platform_admin() then
    return new;
  end if;
  if old.status = 'pending_payment' and new.status in ('active', 'sold') then
    raise exception 'not_authorized' using errcode = '42501', hint = 'Listing fee not paid';
  end if;
  if new.removed_by_admin is distinct from old.removed_by_admin then
    raise exception 'not_authorized' using errcode = '42501';
  end if;
  if old.removed_by_admin and new.status <> 'removed' then
    raise exception 'not_authorized' using errcode = '42501', hint = 'Removed by moderator';
  end if;
  if old.status = 'sold' and new.status <> 'sold'
     and exists (select 1 from public.orders o where o.listing_id = old.id and o.status = 'paid') then
    raise exception 'not_authorized' using errcode = '42501', hint = 'Listing has a paid order';
  end if;
  return new;
end $$;
