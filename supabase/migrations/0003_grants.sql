-- Project Circle v0 — migration 0003: table grants for the API roles.
-- RLS policies (0002) decide WHICH rows a user can see, but PostgREST
-- also needs table-level privileges before it even reaches RLS. Without
-- these, every API call fails with 42501 "permission denied for table".
-- These grants are safe: anon gets SELECT only, and every RLS policy is
-- auth.uid()-based, so an unauthenticated caller still sees no rows.
-- Authenticated users get full row access, still filtered by RLS.

grant usage on schema public to anon, authenticated;

grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

grant usage, select on all sequences in schema public to anon, authenticated;

alter default privileges in schema public
  grant select on tables to anon;
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant usage, select on sequences to anon, authenticated;
