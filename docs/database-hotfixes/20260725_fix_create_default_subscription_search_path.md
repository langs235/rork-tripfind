# Production hotfix record: create_default_subscription search path

**Date manually applied to production:** 2026-07-25

## Symptom

New user signups failed with:

```
relation "user_subscriptions" does not exist
SQLSTATE 42P01
```

## Impact

New-user signup failed: the error was raised inside the `AFTER INSERT` trigger on
`auth.users`, which aborted the `auth.users` insert transaction. As a result,
affected users could not be created at all.

## Root cause

`public.create_default_subscription()` is a `SECURITY DEFINER` trigger function,
but it referenced `user_subscriptions` **without the `public` schema qualifier**
and had **no explicit hardened `search_path`**. Under a hardened/empty
`search_path`, the unqualified name did not resolve to the `public` schema, so the
`INSERT` raised `42P01` (undefined_table) and the trigger — and therefore the
signup transaction — aborted.

The fix pins `set search_path = ''` and fully qualifies the table as
`public.user_subscriptions`.

## Status and scope (please read)

- The production fix was **applied manually to production before this PR**.
- This PR **does not apply or deploy** the fix. It is an audit record only.
- This record is stored **outside `supabase/`** so it cannot be mistaken for
  executable Supabase SQL or a migration. This placement does **not** prevent the
  Supabase Preview integration from running: that integration currently runs on
  **every PR push** and fails on the pre-existing migration-ordering problem in
  `001_create_trip_reviews.sql` (which references `trip_requests` before it is
  created). That preview failure is **unrelated to this documentation record**.
- The SQL below should later be **incorporated into the controlled,
  production-derived database baseline** as part of the database recovery work — it
  is not a standalone migration.
- As part of this record, the following **must not** be run: the old migration
  chain, `supabase db push`, `supabase migration repair`, or any production SQL.

## Exact applied SQL

This is the exact SQL that was run against production on 2026-07-25. It is
**reasonably repeatable against the confirmed current production schema** (it uses
`create or replace function`), but it is **not** universally idempotent — it
assumes `public.user_subscriptions` and the trigger already exist as confirmed in
the current production database, and it should only ever be re-run through the
controlled recovery process, never via the migration runner.

```sql
begin;

create or replace function public.create_default_subscription()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public.user_subscriptions (user_id, tier)
  values (new.id, 'free')
  on conflict (user_id) do nothing;

  return new;
end;
$function$;

commit;
```
