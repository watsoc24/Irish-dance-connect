-- Listing status: add 'pending_payment'.
--
-- This enum value must be added in its own migration because Postgres
-- cannot use a new enum value in the same transaction that adds it. The
-- listing fee migration that follows (20261204000003) is the first file
-- allowed to reference 'pending_payment' in policies and functions.

alter type public.listing_status add value if not exists 'pending_payment';
