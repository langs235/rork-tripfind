# TripFind database migration inventory

Phase 1 of the TripFind database recovery work. This is a **read-only repository
inspection**. It documents why the current Supabase migration chain cannot
reproduce a clean database from zero, and defines the evidence needed for a later
production-derived baseline.

## Safety status

This phase made **no database connection**, executed **no SQL**, and ran no
Supabase CLI command (`db push`, `db reset`, `db pull`, `migration repair`). It
changed **no migration file, application file, Supabase function, configuration,
generated type, or schema**. The only file added by this phase is this document
under `docs/database-recovery/`. Findings come exclusively from reading the
repository at the base commit below.

## Current repository state

- **Base `main` commit:** `badbe872e6914291effbfab4e8d0c19e91a1ce6f`
- **Inventory branch:** `db-recovery-inventory`
- **Migration files under `supabase/migrations/` (exact lexical execution order — 32 files):**

```
001_create_trip_reviews.sql
002_add_profile_preference_columns.sql
20240101000000_initial_schema.sql
20240102000000_door_to_door_route.sql
20240103000000_confirmed_detections.sql
20240104000000_reference_examples.sql
20240105000000_trip_request_extras.sql
20240106000000_rebundle_requests.sql
20240107000000_booked_activity_ids.sql
20240108000000_bundle_user_note.sql
20240109000000_user_privacy_settings.sql
20240110000000_orchestration_inputs.sql
20240111000000_airports.sql
20240111000001_airports_seed.sql
20240112000000_cache.sql
20240113000000_usage.sql
20240114000000_bundle_internal.sql
20240115000000_affiliate_config.sql
20240115000001_trip_requests_failure_reason.sql
20240116000000_trip_bundles_timing.sql
20240117000000_saved_items.sql
20240118000000_clusters.sql
20240119000000_saved_items_share.sql
20240120000000_freemium_tables.sql
20240121000000_booking_stay_columns.sql
20240122000000_skyscanner_transport_columns.sql
20240123000000_reality_checks.sql
20240124000000_reality_check_claim.sql
20240125000000_groups.sql
20240126000000_groups_rpcs.sql
20260611000000_social_layer.sql
20260613000000_trip_bundle_price_refresh.sql
```

> Note: the profile-reconciliation migration (`20260615000000_reconcile_user_profiles_profile_key.sql`) is **not** on `main`; it exists only on the `launch-prep` branch / draft PR #2. It is intentionally not inspected as part of `main`'s chain here (see PR #2 disposition).

## Migration dependency map

"Prereqs earlier?" = whether every prerequisite object is created by an
*earlier* file in lexical order. Idempotency notes reflect re-apply safety
(bare `CREATE POLICY` / unguarded `CREATE INDEX` fail on re-run); on a *clean
first* apply the failures are ordering/schema only.

| # | Filename | Objects created | Objects altered / dropped | Prerequisites | Prereqs earlier? | Risk classification |
|--|----------|-----------------|---------------------------|---------------|------------------|---------------------|
| 1 | `001_create_trip_reviews.sql` | `trip_reviews` (+4 policies) | — | `auth.users`, `trip_requests`, `trip_bundles` | ❌ `trip_requests`/`trip_bundles` created later (`20240101`) | **ordering defect** (+ duplicate: `trip_reviews` also created in `20240101`) |
| 2 | `002_add_profile_preference_columns.sql` | — | ALTER `trip_requests` (+4 cols) | `trip_requests` | ❌ created later (`20240101`) | **ordering defect** |
| 3 | `20240101000000_initial_schema.sql` | `media_inputs`, `trip_requests`, `trip_bundles`, `trip_reviews` (+policies) | `alter publication` | `auth.users` | ✅ | requires verification (re-creates `trip_reviews`; bare policies non-idempotent) |
| 4 | `20240102000000_door_to_door_route.sql` | — (idx) | ALTER `trip_bundles` | `trip_bundles` | ✅ | safe |
| 5 | `20240103000000_confirmed_detections.sql` | `confirmed_detections` (+2 policies) | — | `auth.users`, `media_inputs` | ✅ | safe (bare policies non-idempotent) |
| 6 | `20240104000000_reference_examples.sql` | — | ALTER | prior table | ✅ | safe |
| 7 | `20240105000000_trip_request_extras.sql` | — | ALTER `trip_requests` | `trip_requests` | ✅ | safe |
| 8 | `20240106000000_rebundle_requests.sql` | `rebundle_requests` (+1 policy) | — | `auth.users`, `trip_requests` | ✅ | safe |
| 9 | `20240107000000_booked_activity_ids.sql` | — | ALTER | `trip_requests` | ✅ | safe |
| 10 | `20240108000000_bundle_user_note.sql` | — | ALTER | `trip_bundles` | ✅ | safe |
| 11 | `20240109000000_user_privacy_settings.sql` | `user_privacy_settings` (+1 policy) | — | `auth.users` | ✅ | safe |
| 12 | `20240110000000_orchestration_inputs.sql` | **`user_profiles` (`user_id` PK)** (+1 policy) | ALTER `trip_requests` | `auth.users` | ✅ | **schema conflict source** (defines `user_profiles` with `user_id` PK; incompatible with #31) |
| 13 | `20240111000000_airports.sql` | `airports` (no RLS) | — | — | ✅ | security concern (no RLS on this table) |
| 14 | `20240111000001_airports_seed.sql` | — (INSERT seed) | — | `airports` | ✅ | safe |
| 15 | `20240112000000_cache.sql` | `api_cache` (no RLS) | — | — | ✅ | security concern (no RLS) |
| 16 | `20240113000000_usage.sql` | `user_usage`, fn `increment_trip_generation` | — | `auth.users` | ✅ | requires verification (`SECURITY DEFINER` fn — confirm schema-qualification/search_path) |
| 17 | `20240114000000_bundle_internal.sql` | `trip_bundles_internal` | — | `trip_bundles` | ✅ | safe |
| 18 | `20240115000000_affiliate_config.sql` | `affiliate_config` | — | — | ✅ | safe |
| 19 | `20240115000001_trip_requests_failure_reason.sql` | — | ALTER `trip_requests` | `trip_requests` | ✅ | safe |
| 20 | `20240116000000_trip_bundles_timing.sql` | — | ALTER `trip_bundles` | `trip_bundles` | ✅ | safe |
| 21 | `20240117000000_saved_items.sql` | `saved_items` (+1 policy, 3 idx) | — | `auth.users`, `trip_bundles`, `trip_requests` | ✅ | safe (unguarded idx non-idempotent) |
| 22 | `20240118000000_clusters.sql` | `clusters`, `push_tokens` (+4 policies) | — | `auth.users`, `trip_requests` | ✅ | **security concern** (`WITH CHECK (true)` policy) |
| 23 | `20240119000000_saved_items_share.sql` | — | ALTER `saved_items` | `media_inputs`, `saved_items` | ✅ | safe |
| 24 | `20240120000000_freemium_tables.sql` | `user_monthly_usage`, `user_subscriptions`, fn `create_default_subscription`, fn `increment_usage`, trigger `on_auth_user_created` | — | `auth.users` | ✅ | **security concern** (unqualified `SECURITY DEFINER` — the hotfix subject; `WITH CHECK (true)`; trigger-name source of #31 conflict) |
| 25 | `20240121000000_booking_stay_columns.sql` | — | ALTER `trip_bundles` | `trip_bundles` | ✅ | safe |
| 26 | `20240122000000_skyscanner_transport_columns.sql` | — | ALTER `trip_bundles` | `trip_bundles` | ✅ | safe |
| 27 | `20240123000000_reality_checks.sql` | `reality_checks` (+1 policy) | — | `auth.users`, `media_inputs`, `trip_requests` | ✅ | safe |
| 28 | `20240124000000_reality_check_claim.sql` | fn `claim_reality_check_credit` | — | `reality_checks`, `user_monthly_usage` | ✅ | requires verification (`SECURITY DEFINER`) |
| 29 | `20240125000000_groups.sql` | `groups`, `group_members`, `group_trips`, `group_votes`, `referrals` (+9 policies) | — | `auth.users`, `groups`, `reality_checks`, `trip_requests` | ✅ (intra-file order) | **security concern** (self-join RLS gaps) |
| 30 | `20240126000000_groups_rpcs.sql` | fn `create_group`, `join_group_by_code`, `complete_referral` | — | groups tables | ✅ | **security concern** (`SECURITY DEFINER` acting on caller-supplied `p_user_id`) |
| 31 | `20260611000000_social_layer.sql` | **`user_profiles` (`id` PK)**, `friendships`, `conversations`, `conversation_members`, `messages`, fn `create_user_profile` (+18 policies) | `DROP/CREATE TRIGGER on_auth_user_created`; `DROP POLICY …`; `ALTER PUBLICATION` | **`user_profiles(id)`** | ❌ `user_profiles` already exists with `user_id` PK (#12) → no `id` column | **schema conflict + ordering defect + security concern** (FK to `user_profiles(id)` fails; `conversation_members` INSERT `WITH CHECK (true)`; trigger replacement; email-derived username) |
| 32 | `20260613000000_trip_bundle_price_refresh.sql` | — | ALTER `trip_bundles` | `trip_bundles` | ✅ | safe |

## Confirmed reproducibility blockers

These are confirmed by reading the repository. On a clean apply from an empty
database in lexical order, the chain fails in this sequence:

1. **`001_create_trip_reviews.sql` references tables before they exist.**
   Lines 5–6:
   ```sql
   trip_request_id UUID NOT NULL REFERENCES trip_requests(id) ON DELETE CASCADE,
   bundle_id       UUID          REFERENCES trip_bundles(id)  ON DELETE SET NULL,
   ```
   `trip_requests` and `trip_bundles` are first created in
   `20240101000000_initial_schema.sql` (line 39: `create table if not exists trip_requests`),
   which sorts **after** `001`. First failure of a clean reset.

2. **`002_add_profile_preference_columns.sql` alters `trip_requests` before it exists.**
   `ALTER TABLE trip_requests ADD COLUMN …` while `trip_requests` is still created
   later (`20240101`). Second ordering failure.

3. **Duplicate object creation: `trip_reviews`.** Created in both `001` (line 2) and
   `20240101` (line ~125), plus overlapping RLS policies on it. Both use
   `CREATE TABLE IF NOT EXISTS`, so the second is a no-op, but the two files carry
   different policy sets on the same table — a latent conflict/ambiguity.

4. **Conflicting `user_profiles` shapes (schema conflict).**
   - `20240110000000_orchestration_inputs.sql` creates `user_profiles` with a
     `user_id` primary key and columns `mobility`, `overnight_ok`, `travel_bio`.
   - `20260611000000_social_layer.sql` later does
     `CREATE TABLE IF NOT EXISTS public.user_profiles (id UUID PRIMARY KEY …, username …)`.
     Because the table already exists (from `20240110`), this is a **no-op**, so the
     `id`/`username` columns are never added.
   - The subsequent foreign keys in the same migration reference
     `public.user_profiles(id)` (e.g. `friendships.requester_id`), which **cannot
     resolve** — there is no `id` column. On a clean apply this fails even if
     blockers 1–2 are fixed.

5. **Trigger creation/removal conflict on `on_auth_user_created`.**
   - `20240120` creates `TRIGGER on_auth_user_created … EXECUTE FUNCTION create_default_subscription()`.
   - `20260611` does `DROP TRIGGER IF EXISTS on_auth_user_created` then
     `CREATE TRIGGER on_auth_user_created … EXECUTE FUNCTION create_user_profile()`.
     Same trigger name → the social migration **replaces** the subscription
     provisioning trigger with the profile provisioning trigger, silently dropping
     automatic subscription-row creation on signup (as written in the repo).

6. **Unqualified `SECURITY DEFINER` object reference (the production-hotfix subject).**
   `20240120000000_freemium_tables.sql` defines:
   ```sql
   CREATE OR REPLACE FUNCTION create_default_subscription()
   RETURNS TRIGGER AS $$
   BEGIN
     INSERT INTO user_subscriptions (user_id, tier)   -- unqualified, no hardened search_path
     VALUES (NEW.id, 'free')
     ON CONFLICT (user_id) DO NOTHING;
     RETURN NEW;
   END;
   $$ LANGUAGE plpgsql SECURITY DEFINER;
   ```
   The table is referenced unqualified and the function sets no explicit
   `search_path`. This is the exact class of defect described in the existing audit
   record `docs/database-hotfixes/20260725_fix_create_default_subscription_search_path.md`
   (symptom `relation "user_subscriptions" does not exist`, `SQLSTATE 42P01`). The
   **repository migration still contains the vulnerable definition**; per that audit
   record the fix was applied manually to production and has **not** been reconciled
   into the repo chain. `increment_usage` (same file) and the groups RPCs
   (`20240126`) are also `SECURITY DEFINER` with unqualified references — flagged
   *requires verification*.

7. **Social/chat RLS and privacy concerns (`20260611`).**
   - `conversation_members` INSERT policy is `WITH CHECK (true)` — any authenticated
     user could insert membership rows and thereby read/write arbitrary
     conversations (a private-message exposure), **if** the social layer were
     deployed.
   - `create_user_profile()` derives the username from the email local-part
     (`SPLIT_PART(NEW.email, '@', 1)`) — a privacy concern for user-visible handles.

8. **Broadly permissive RLS elsewhere.** `WITH CHECK (true)` also appears in
   `20240118` (clusters/push_tokens) and `20240120`. `airports` (`20240111`) and
   `api_cache` (`20240112`) enable no RLS at all.

9. **Non-idempotent migrations (repair hazard, not a clean-first-apply blocker).**
   Almost every policy is a bare `CREATE POLICY` with no `DROP POLICY IF EXISTS`
   (drop-guard `0/N` for files 1, 3, 5, 6, 8–12, 16, 21, 22, 24, 27, 29), and some
   indexes are unguarded. Re-applying any of these against an existing database
   fails with "already exists". Only `20260611` is written idempotently
   (`DROP POLICY IF EXISTS` before each `CREATE POLICY`, `18/18`).

## Current-main application expectations

Objects the active `main` application code expects to exist. Provenance is labeled
per the accuracy requirements.

**Confirmed from repository code (references present on `main`):**

- **Tables read/written by app + edge functions:** `media_inputs`, `trip_requests`,
  `trip_bundles`, `trip_reviews`, `confirmed_detections`, `rebundle_requests`,
  `user_privacy_settings`, `user_profiles`, `airports`, `api_cache`, `user_usage`,
  `trip_bundles_internal`, `affiliate_config`, `saved_items`, `clusters`,
  `push_tokens`, `user_monthly_usage`, `user_subscriptions`, `reality_checks`,
  `groups`/`group_members`/`group_trips`/`group_votes`/`referrals`, and the social
  tables `friendships`, `conversations`, `conversation_members`, `messages`.
- **`user_profiles` key — internally contradictory on `main`:**
  - social hub code queries by **`id`**: `expo/app/(tabs)/hub/index.tsx:191-194`
    (`.from('user_profiles').select('username, display_name, bio').eq('id', uid)`),
    plus PostgREST embeds like `user_profiles!friendships_requester_id_fkey(id, …)`.
  - orchestration code queries/writes by **`user_id`**:
    `supabase/functions/process-trip/orchestrator.ts:117` and
    `supabase/functions/refresh-trip-prices/index.ts:108`
    (`.eq('user_id', trip.user_id)`), and
    `expo/contexts/UserPreferencesContext.tsx:139-140`
    (`.upsert({ user_id: session.user.id, … })`).
  - → `main` code simultaneously expects a `user_profiles` with **both** an `id`
    key (social) **and** a `user_id` key (orchestration). No single repo migration
    produces such a table.
- **RPCs/functions invoked:** `increment_usage`, `increment_trip_generation`,
  `claim_reality_check_credit`, `create_group`, `join_group_by_code`,
  `complete_referral` (called from app/edge code and defined in migrations).
- **Storage buckets referenced by app code:** `media`
  (`supabase.storage.from('media')`, 8 usages) and `avatars`
  (`supabase.storage.from('avatars')`, 14 usages). *(The `my-bucket` string is only
  in `node_modules/@supabase/storage-js/README.md`, not app code.)*
- **Database types:** `expo/types/supabase.ts` is **hand-written**, not
  Supabase-generated — so it is an app-authored expectation, not a schema dump.

**Previously documented / confirmed outside this repository-only task (labeled, not re-verified here):**

- The committed audit record
  `docs/database-hotfixes/20260725_fix_create_default_subscription_search_path.md`
  states that `public.user_subscriptions` exists in production and that
  `create_default_subscription()` was manually fixed on 2026-07-25 (search_path +
  schema qualification). Treated as a previously documented production fact.
- A Phase-2 live diagnostic (reported earlier by the maintainer, **not** part of
  this repository and not re-run here) previously indicated: production
  `user_profiles` has the `user_id` shape; the social tables were absent; only a
  subset of migration versions was recorded in the live history; and a subscription
  trigger existed. These are recorded here as **previously reported**, requiring
  controlled re-verification.

## PR #2 disposition

- **PR #2 (branch `launch-prep`) remains a draft and must not be merged.** It was
  not modified, cherry-picked, or otherwise touched by this task.
- **Concepts that may later be reimplemented** (as new, isolated migrations on top
  of an approved baseline — not copied verbatim): the canonical `user_profiles`
  reconciliation (single `id` key + social columns + orchestration columns),
  privacy-safe username generation (no email local-part), two distinctly named
  signup triggers (profile + subscription), the creator-scoped
  `conversation_members` INSERT policy, and the `user_id → id` app/edge-function
  alignment.
- **Must not be copied directly:** PR #2's reconciliation migration
  (`20260615…_reconcile_user_profiles_profile_key.sql`) and its accompanying code
  edits. It is written as a *forward patch on top of the broken legacy chain* and
  guards against the confirmed live shape; it does not repair blockers 1–5 and
  would still fail a from-zero clean reset (which dies at blocker 1). It also
  carries other unrelated commits on `launch-prep`.
- **Why the branch is not a valid recovery baseline:** it starts from the same
  broken chain, so it cannot reproduce a clean database from scratch and cannot
  serve as the canonical starting point. The baseline must be derived from the
  actual production schema, not from patching the legacy files.

## Recovery plan (later phases — not implemented here)

1. **Collect production-derived schema evidence** using a controlled, approved,
   read-only method (e.g. an authorized `supabase db dump`/schema export run by the
   maintainer against production), capturing tables, columns, constraints, indexes,
   functions, triggers, RLS policies, extensions, and storage buckets.
2. **Create and review a canonical baseline** outside the broken legacy chain,
   built from that production evidence — reviewed before any use.
3. **Reconcile migration history** (e.g. baseline + `migration repair`) **only
   after** a full backup and staging validation, never casually.
4. **Validate a clean preview/staging database from zero** — the baseline plus new
   forward migrations must reset cleanly and reproducibly.
5. **Reimplement necessary profile/social/security changes** as isolated,
   idempotent forward migrations on top of the baseline (canonical `user_profiles`,
   secure `conversation_members` policy, hardened `SECURITY DEFINER` search_path,
   distinct trigger names, non-email usernames).
6. **Only then consider production rollout**, through the controlled process with
   backup and monitoring.

## Explicit unknowns (cannot be confirmed from the repository alone)

- The **actual production schema** of `user_profiles` (columns, primary key) as it
  exists now.
- Whether the social tables (`friendships`, `conversations`, `conversation_members`,
  `messages`) exist in production, and with which RLS policies.
- The **current production definition** of `create_default_subscription()` (post
  manual hotfix) and whether `create_user_profile()` / a profile trigger exists.
- Which trigger(s) are actually attached to `auth.users` in production today.
- The **actual applied migration history** recorded in production
  (`supabase_migrations.schema_migrations`).
- Whether storage buckets `media` and `avatars` exist in production and their access
  policies.
- Installed **extensions** (e.g. `pgcrypto`/`gen_random_uuid`) and other
  session/database settings the migrations assume.
- Actual RLS enablement/policy state per table in production.
- Row counts / data volumes relevant to a safe backfill or rewrite.

## Prohibited actions until recovery approval

Until the recovery work is explicitly approved and sequenced:

- **No `supabase db push`.**
- **No `supabase migration repair`.**
- **No execution of the old migration chain** (no `db reset` against a shared DB,
  no manual replay of legacy files).
- **No production SQL** of any kind.
- **No merge of PR #2** (and no cherry-picking from `launch-prep`).
- **No attempt to silence the failing Supabase Preview** by casually changing
  migration history, reordering, or deleting migration files. The preview failure
  is a symptom of the documented ordering defect (blocker 1) and must be addressed
  only through the controlled baseline process above.
