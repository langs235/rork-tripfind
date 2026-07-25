-- ─────────────────────────────────────────────────────────────────────────────
-- PRODUCTION HOTFIX RECORD — NOT A MIGRATION
--
-- Manually applied to production on 2026-07-25.
--
-- Symptom fixed:
--   Signup failures with:
--     relation "user_subscriptions" does not exist
--     SQLSTATE 42P01
--
-- Root cause:
--   The SECURITY DEFINER trigger function public.create_default_subscription()
--   referenced the table by an UNQUALIFIED name (user_subscriptions). Under a
--   hardened/empty search_path, an unqualified name does not resolve to the
--   public schema, so the INSERT raised 42P01 (undefined_table) and aborted the
--   auth.users INSERT, breaking new-user signup. The fix pins
--   `set search_path = ''` and fully schema-qualifies the table as
--   public.user_subscriptions.
--
-- Why this file lives in supabase/hotfixes/ (NOT supabase/migrations/):
--   The repository migration history is currently DESYNCHRONIZED from the live
--   production database (the live `supabase_migrations.schema_migrations` table
--   records only a small subset of the repo's migration files). Placing this fix
--   in supabase/migrations/ would risk it being replayed out of order, or being
--   entangled with the broken/undeployed migration chain.
--
-- Deployment notes:
--   * This file MUST NOT be deployed with `supabase db push`.
--   * It documents a change that was ALREADY applied to production by hand.
--   * It should later be folded into the controlled database recovery/baseline
--     work (the canonical schema baseline), at which point this hotfix record
--     can be retired.
--
-- This file is a record for auditability only. Re-running the SQL below against
-- production is idempotent (CREATE OR REPLACE), but do so only through the
-- controlled recovery process, never via the migration runner.
-- ─────────────────────────────────────────────────────────────────────────────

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
