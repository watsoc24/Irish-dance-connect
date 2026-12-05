-- Irish Dance Connect — Premium subscriptions (paid tier scaffolding)
--
-- One subscription per account, sold through Stripe Checkout on the
-- PLATFORM account (unlike marketplace payments, which are direct
-- charges on sellers' connected accounts). Stripe is the source of
-- truth for billing; this table is a mirror the app reads to decide
-- access, kept current by the Stripe webhook
-- (src/app/api/stripe/webhook/route.ts) and by the checkout action,
-- both writing with the service role.
--
-- RLS: owners can read their own row and nothing else. There are no
-- insert/update/delete policies for anon or authenticated at all, so a
-- user can never create or alter a subscription from the client: only
-- the service role (webhook / checkout bookkeeping) writes.
--
-- Apply in the Supabase SQL Editor, like every migration here. Until
-- this is applied, the Premium pages degrade gracefully (the account
-- simply has no subscription row).

create type public.subscription_status as enum (
  'incomplete', 'trialing', 'active', 'past_due', 'canceled', 'unpaid', 'paused'
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  stripe_price_id text,
  status public.subscription_status not null default 'incomplete',
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger subscriptions_updated_at before update on public.subscriptions
  for each row execute function private.set_updated_at();

alter table public.subscriptions enable row level security;

create policy subscriptions_select_own on public.subscriptions for select to authenticated
  using (user_id = auth.uid());

grant select on public.subscriptions to authenticated;
