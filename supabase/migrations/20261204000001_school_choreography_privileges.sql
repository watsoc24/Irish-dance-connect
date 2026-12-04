-- School choreography privileges (least privilege).
--
-- The choreography table was created by 20261117000000 with RLS policies
-- for authenticated school admins only, but it never got the privilege
-- hardening that every table in the init migration has: revoke the
-- permissive default grants from anon and authenticated, then grant back
-- only what the policies need. Without this, anon holds a table-level
-- SELECT grant (Supabase's permissive default, mirrored by the RLS test
-- shim), so an anonymous SELECT silently returns zero rows instead of
-- erroring, which is what the RLS suite asserts. The data was never
-- exposed: with RLS enabled and no anon policy, anon reads return nothing.
-- This is a separate migration rather than an edit of the original file
-- because that migration has already been applied to production.

revoke all on public.school_choreography from anon, authenticated;
grant select, insert, update, delete on public.school_choreography to authenticated;
