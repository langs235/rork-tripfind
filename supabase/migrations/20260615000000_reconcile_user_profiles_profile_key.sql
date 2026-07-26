-- ─────────────────────────────────────────────────────────────────────────────
-- Sprint 0 · Profile Reconciliation (forward-only)
-- Canonical user_profiles key: rename user_id -> id, add social profile columns,
-- backfill existing auth.users, add secure profile-provisioning trigger.
--
-- SCOPE: user_profiles ONLY. This migration does NOT create social tables,
-- does NOT change RLS policies, and does NOT touch subscription tier logic or
-- the create_default_subscription() body. Social tables/RLS come in a later
-- migration.
--
-- Confirmed live state this migration targets (Task 2 diagnostic):
--   * public.user_profiles has PK user_id -> auth.users(id), plus
--     mobility / overnight_ok / travel_bio / updated_at (social columns absent).
--   * Only trigger on auth.users is on_auth_user_created -> create_default_subscription().
--   * create_user_profile() does not exist. 4 auth users, 0 profiles.
--
-- Safety: fails fast on any unexpected/ambiguous user_profiles shape; idempotent
-- if partially applied; never drops data; runs inside the migration transaction.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Phase 1 · Guard + rename user_id -> id ───────────────────────────────────
-- Abort loudly on an unexpected schema; do NOT silently proceed if the table is
-- in an ambiguous state (both id and user_id, or neither).
DO $$
DECLARE
  has_table   boolean;
  has_user_id boolean;
  has_id      boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'user_profiles'
  ) INTO has_table;

  IF NOT has_table THEN
    RAISE EXCEPTION
      'Profile reconciliation aborted: public.user_profiles does not exist (unexpected schema).';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'user_profiles' AND column_name = 'user_id'
  ) INTO has_user_id;

  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'user_profiles' AND column_name = 'id'
  ) INTO has_id;

  IF has_user_id AND has_id THEN
    RAISE EXCEPTION
      'Profile reconciliation aborted: user_profiles has BOTH user_id and id (ambiguous/inconsistent state).';
  ELSIF has_user_id AND NOT has_id THEN
    -- Expected live state: rename carries PK, FK to auth.users, CHECK and the
    -- owner RLS policy expression along automatically.
    ALTER TABLE public.user_profiles RENAME COLUMN user_id TO id;
  ELSIF has_id AND NOT has_user_id THEN
    -- Already reconciled (id present, user_id gone): rename is a no-op.
    RAISE NOTICE 'user_profiles.id already present; skipping rename (idempotent).';
  ELSE
    RAISE EXCEPTION
      'Profile reconciliation aborted: user_profiles has NEITHER user_id nor id (unexpected schema).';
  END IF;
END $$;

-- ── Phase 2 · Add social profile columns (username nullable for now) ──────────
ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS username     text,
  ADD COLUMN IF NOT EXISTS display_name text,
  ADD COLUMN IF NOT EXISTS avatar_url   text,
  ADD COLUMN IF NOT EXISTS bio          text,
  ADD COLUMN IF NOT EXISTS created_at   timestamptz DEFAULT now();

-- ── Phase 3 · Backfill a profile for every auth.users row without one ─────────
-- Username privacy: prefer a sanitized full_name; NEVER derive from the email
-- local-part. Fallback is traveler_<8 hex of the user's uuid>. Collisions are
-- resolved with a fresh random suffix. This runs single-threaded inside the
-- migration transaction, so an EXISTS pre-check is sufficient for uniqueness
-- (the UNIQUE constraint is added afterwards in Phase 4).
DO $$
DECLARE
  u              record;
  base_username  text;
  final_username text;
  guard          int;
BEGIN
  FOR u IN
    SELECT au.id, au.raw_user_meta_data
    FROM auth.users au
    WHERE NOT EXISTS (SELECT 1 FROM public.user_profiles p WHERE p.id = au.id)
  LOOP
    base_username := lower(regexp_replace(
      coalesce(u.raw_user_meta_data->>'full_name', ''), '[^a-z0-9_]', '', 'g'));

    IF length(base_username) < 3 THEN
      base_username := 'traveler_' || substr(replace(u.id::text, '-', ''), 1, 8);
    ELSIF length(base_username) > 24 THEN
      base_username := substr(base_username, 1, 24);
    END IF;

    final_username := base_username;
    guard := 0;
    WHILE EXISTS (SELECT 1 FROM public.user_profiles WHERE username = final_username) LOOP
      guard := guard + 1;
      final_username := substr(base_username, 1, 20) || '_'
                        || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);
      EXIT WHEN guard > 10;
    END LOOP;

    INSERT INTO public.user_profiles (id, username, display_name)
    VALUES (u.id, final_username, nullif(u.raw_user_meta_data->>'full_name', ''))
    ON CONFLICT (id) DO NOTHING;
  END LOOP;
END $$;

-- ── Phase 4 · Enforce username uniqueness + NOT NULL (only after backfill) ────
ALTER TABLE public.user_profiles ALTER COLUMN username SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'user_profiles_username_key' AND conrelid = 'public.user_profiles'::regclass
  ) THEN
    ALTER TABLE public.user_profiles ADD CONSTRAINT user_profiles_username_key UNIQUE (username);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_user_profiles_username ON public.user_profiles (username);

-- ── Phase 5 · Secure profile-provisioning function ───────────────────────────
-- SECURITY DEFINER + fixed search_path. Idempotent for an existing profile.
-- Concurrency-safe: retries on a username unique_violation with a fresh suffix.
-- Never derives a username from the email.
CREATE OR REPLACE FUNCTION public.create_user_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_username  text;
  final_username text;
  attempts       int := 0;
BEGIN
  -- Idempotent: nothing to do if this user already has a profile.
  IF EXISTS (SELECT 1 FROM public.user_profiles WHERE id = NEW.id) THEN
    RETURN NEW;
  END IF;

  base_username := lower(regexp_replace(
    coalesce(NEW.raw_user_meta_data->>'full_name', ''), '[^a-z0-9_]', '', 'g'));

  IF length(base_username) < 3 THEN
    base_username := 'traveler_' || substr(replace(NEW.id::text, '-', ''), 1, 8);
  ELSIF length(base_username) > 24 THEN
    base_username := substr(base_username, 1, 24);
  END IF;

  final_username := base_username;

  LOOP
    BEGIN
      INSERT INTO public.user_profiles (id, username, display_name)
      VALUES (NEW.id, final_username, nullif(NEW.raw_user_meta_data->>'full_name', ''))
      ON CONFLICT (id) DO NOTHING;
      EXIT;  -- inserted, or another session already created the row
    EXCEPTION WHEN unique_violation THEN
      -- username collision: regenerate with a fresh random suffix and retry.
      attempts := attempts + 1;
      IF attempts > 5 THEN
        RETURN NEW;  -- give up gracefully; must never block signup
      END IF;
      final_username := substr(base_username, 1, 20) || '_'
                        || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);
    END;
  END LOOP;

  RETURN NEW;
END;
$$;

-- ── Phase 6 · Rename subscription trigger ONLY if it matches confirmed state ──
-- Confirmed live: trigger on_auth_user_created -> create_default_subscription().
-- We rename it for clarity but do NOT touch create_default_subscription()'s body.
DO $$
DECLARE
  matches_expected boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM pg_trigger t
    JOIN pg_class c     ON c.oid = t.tgrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    JOIN pg_proc p      ON p.oid = t.tgfoid
    WHERE n.nspname = 'auth'
      AND c.relname = 'users'
      AND t.tgname  = 'on_auth_user_created'
      AND p.proname = 'create_default_subscription'
      AND NOT t.tgisinternal
  ) INTO matches_expected;

  IF matches_expected THEN
    ALTER TRIGGER on_auth_user_created ON auth.users
      RENAME TO on_auth_user_created_subscription;
  ELSE
    RAISE NOTICE
      'Subscription trigger not in the confirmed on_auth_user_created state; leaving it unchanged.';
  END IF;
END $$;

-- ── Phase 7 · Separately named profile-provisioning trigger ──────────────────
-- Distinct name so profile AND subscription provisioning both run on signup.
DROP TRIGGER IF EXISTS on_auth_user_created_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.create_user_profile();
