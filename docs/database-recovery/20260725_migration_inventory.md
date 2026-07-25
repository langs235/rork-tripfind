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
| 3 | `20240101000000_initial_schema.sql` | extension `pgcrypto` (line 5); `media_inputs`, `trip_requests`, `trip_bundles`, `trip_reviews` (+policies) | — | `auth.users` | ✅ | reapplication hazard + verification (re-creates `trip_reviews`; bare `create policy` non-idempotent). The realtime `alter publication … add table` appears only as a **commented-out** line (162) → not executed, so **no** publication reapplication hazard here |
| 4 | `20240102000000_door_to_door_route.sql` | — (index `trip_bundles_route_status_idx`, guarded) | ALTER `trip_requests`, ALTER `trip_bundles` | `trip_requests`, `trip_bundles` | ✅ | safe |
| 5 | `20240103000000_confirmed_detections.sql` | `confirmed_detections` (+2 policies) | — | `auth.users`, `media_inputs` | ✅ | safe (bare policies non-idempotent) |
| 6 | `20240104000000_reference_examples.sql` | — | ALTER `media_inputs` | `media_inputs` | ✅ | safe |
| 7 | `20240105000000_trip_request_extras.sql` | — | ALTER `trip_requests` | `trip_requests` | ✅ | safe |
| 8 | `20240106000000_rebundle_requests.sql` | `rebundle_requests` (+1 policy) | — | `auth.users`, `trip_requests` | ✅ | safe |
| 9 | `20240107000000_booked_activity_ids.sql` | — | ALTER `trip_requests` | `trip_requests` | ✅ | safe |
| 10 | `20240108000000_bundle_user_note.sql` | — | ALTER `trip_bundles` | `trip_bundles` | ✅ | safe |
| 11 | `20240109000000_user_privacy_settings.sql` | `user_privacy_settings` (+1 policy) | — | `auth.users` | ✅ | safe |
| 12 | `20240110000000_orchestration_inputs.sql` | **`user_profiles` (`user_id` PK)** (+1 policy) | ALTER `trip_requests`, ALTER `trip_bundles` | `auth.users`, `trip_requests`, `trip_bundles` | ✅ | **schema conflict source** (defines `user_profiles` with `user_id` PK; incompatible with #31) |
| 13 | `20240111000000_airports.sql` | `airports` (no RLS) | — | — | ✅ | security concern (no RLS on this table) |
| 14 | `20240111000001_airports_seed.sql` | — (INSERT seed) | — | `airports` | ✅ | safe |
| 15 | `20240112000000_cache.sql` | `api_cache` (no RLS) | — | — | ✅ | security concern (no RLS) |
| 16 | `20240113000000_usage.sql` | `user_usage`, fn `increment_trip_generation` | — | `auth.users` | ✅ | requires verification (`SECURITY DEFINER` fn — confirm schema-qualification/search_path) |
| 17 | `20240114000000_bundle_internal.sql` | `trip_bundles_internal` | — | `trip_bundles` | ✅ | safe |
| 18 | `20240115000000_affiliate_config.sql` | `affiliate_config` | — | — | ✅ | safe |
| 19 | `20240115000001_trip_requests_failure_reason.sql` | — | ALTER `trip_requests` | `trip_requests` | ✅ | safe |
| 20 | `20240116000000_trip_bundles_timing.sql` | — | ALTER `trip_bundles` | `trip_bundles` | ✅ | safe |
| 21 | `20240117000000_saved_items.sql` | `saved_items` (+1 policy, 3 idx) | — | `auth.users`, `trip_bundles`, `trip_requests` | ✅ | safe (unguarded idx non-idempotent) |
| 22 | `20240118000000_clusters.sql` | `clusters`, `push_tokens` (+4 policies) | ALTER `trip_requests` | `auth.users`, `trip_requests` | ✅ | authorization note: owner policies scope to `auth.uid()`; the `USING/WITH CHECK (true)` policies are declared **`TO service_role`** (expected privileged backend access), **not** exposure to `authenticated` users |
| 23 | `20240119000000_saved_items_share.sql` | — | ALTER `saved_items` | `media_inputs`, `saved_items` | ✅ | safe |
| 24 | `20240120000000_freemium_tables.sql` | `user_monthly_usage`, `user_subscriptions`, fn `create_default_subscription`, fn `increment_usage`, trigger `on_auth_user_created` | existing-user subscription **backfill** `INSERT INTO user_subscriptions SELECT id,'free' FROM auth.users` (lines 50–51) | `auth.users` | ✅ | **security concern** (genuine risks: `create_default_subscription` & `increment_usage` are `SECURITY DEFINER`, reference unqualified objects, set no hardened `search_path`; `increment_usage` takes caller-supplied `p_user_id` not bound to `auth.uid()`; trigger-name conflict with #31). The `USING/WITH CHECK (true)` policies are **`TO service_role`** (expected privileged), not authenticated exposure; the `authenticated` read policies scope to `auth.uid()` |
| 25 | `20240121000000_booking_stay_columns.sql` | — | ALTER `trip_bundles` | `trip_bundles` | ✅ | safe |
| 26 | `20240122000000_skyscanner_transport_columns.sql` | — | ALTER `trip_bundles` | `trip_bundles` | ✅ | safe |
| 27 | `20240123000000_reality_checks.sql` | `reality_checks` (+1 policy) | ALTER `user_monthly_usage` (add `reality_checks_used`, lines 49–50) | `auth.users`, `media_inputs`, `trip_requests`, `user_monthly_usage` | ✅ | safe |
| 28 | `20240124000000_reality_check_claim.sql` | fn `claim_reality_check_credit` (`LANGUAGE plpgsql`, **not** `SECURITY DEFINER`) | ALTER `reality_checks.created_at` → `timestamptz`, `SET NOT NULL`, `SET DEFAULT now()` (lines 20–23) | `reality_checks`, `user_monthly_usage` | ✅ | function: not a `SECURITY DEFINER` privilege-escalation concern; execution permissions and resulting access still depend on the caller role, grants, and applicable RLS. Separately classify the `created_at` type/NOT-NULL/DEFAULT mutation — a schema change requiring verification against existing rows |
| 29 | `20240125000000_groups.sql` | `groups`, `group_members`, `group_trips`, `group_votes`, `referrals` (+9 policies) | — | `auth.users`, `groups`, `reality_checks`, `trip_requests` | ✅ (intra-file order) | **security concern** (self-join RLS gaps) |
| 30 | `20240126000000_groups_rpcs.sql` | fn `create_group`, `join_group_by_code`, `complete_referral` | — | groups tables | ✅ | **security concern** (`SECURITY DEFINER` acting on caller-supplied `p_user_id`) |
| 31 | `20260611000000_social_layer.sql` | **`user_profiles` (`id` PK)**, `friendships`, `conversations`, `conversation_members`, `messages`, fn `create_user_profile` (+18 policies) | `DROP/CREATE TRIGGER on_auth_user_created`; `DROP POLICY …`; `ALTER PUBLICATION` | **`user_profiles(id)`** | ❌ `user_profiles` already exists with `user_id` PK (#12) → no `id` column | **schema conflict + ordering defect + security concern** (FK to `user_profiles(id)` fails; `conversation_members` INSERT `WITH CHECK (true)`; trigger replacement; email-derived username) |
| 32 | `20260613000000_trip_bundle_price_refresh.sql` | — | ALTER `trip_bundles` (add `prices_checked_at`, line 5) **and** data backfill `UPDATE trip_bundles SET prices_checked_at = COALESCE(…)` (lines 9–11) | `trip_bundles` | ✅ | safe (distinguish the `ALTER TABLE` add-column from the existing-row `UPDATE` backfill) |

## Confirmed reproducibility blockers

These are confirmed by reading the repository. They are **not** all execution
failures. On a clean apply from an empty database in lexical order:

- **#1** is the **first confirmed clean-reset execution failure** (an ordering defect).
- **#2** is **another execution-order failure** that would occur once #1 is corrected.
- **#3** (duplicate `trip_reviews`) is a **schema/policy ambiguity**, not an execution
  failure — both table definitions use `IF NOT EXISTS` and the policy names differ,
  so nothing aborts.
- **#4** is a **conditional later execution failure**: the `user_profiles(id)` foreign
  keys fail only after the earlier ordering defects (#1, #2) are corrected and the
  chain reaches `20260611`.
- **#5** **executes successfully** but is a **destructive behavioral conflict** — the
  `on_auth_user_created` replacement removes subscription provisioning as written.
- **#6–#9** are hotfix-related, authorization/security, and idempotency findings — not
  clean-reset execution failures.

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

3. **Duplicate object creation: `trip_reviews`.** Created in both `001` (line 2:
   `CREATE TABLE IF NOT EXISTS trip_reviews`) and `20240101` (line 125:
   `create table if not exists trip_reviews`), plus overlapping RLS policies. Both
   use `CREATE TABLE IF NOT EXISTS`, so the second is a no-op, but the two files
   carry different policy sets on the same table — a latent conflict/ambiguity.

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
     These statements **execute successfully** — this is **not** an execution failure;
     it is a **destructive behavioral conflict**. Same trigger name → the social
     migration **replaces** the subscription provisioning trigger with the profile
     provisioning trigger, silently dropping automatic subscription-row creation on
     signup (as written in the repo).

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
   into the repo chain. Other `SECURITY DEFINER` functions with the same
   unqualified-reference / no-hardened-`search_path` pattern (`increment_usage`,
   `increment_trip_generation`, `create_group`, `join_group_by_code`,
   `complete_referral`) are documented, verified, in **Security & authorization
   findings** below.

7. **Social/chat RLS and privacy concerns (`20260611`).**
   - `conversation_members` INSERT policy is `WITH CHECK (true)` scoped `TO authenticated`
     — any authenticated user could insert membership rows and thereby read/write
     arbitrary conversations (a private-message exposure), **if** the social layer
     were deployed. (Detailed with `create_user_profile` in **Security &
     authorization findings** below.)

8. **Service-role policies vs no-RLS (corrected — not "broadly permissive").** The
   `USING/WITH CHECK (true)` policies in `20240118` (clusters/push_tokens) and
   `20240120` (`user_monthly_usage`/`user_subscriptions`) are declared
   **`TO service_role`** — expected privileged backend access, **not** access
   granted to `authenticated` users (the parallel `authenticated` policies scope to
   `auth.uid()`). The genuine no-RLS cases are `airports` (`20240111`) and
   `api_cache` (`20240112`), which enable no RLS at all (reference/cache data —
   assess exposure explicitly). This is an authorization/security note, not a
   clean-reset blocker.

9. **Non-idempotent migrations (repair hazard, not a clean-first-apply blocker).**
   Almost every policy is a bare `CREATE POLICY` with no `DROP POLICY IF EXISTS`
   (drop-guard `0/N` for files 1, 3, 5, 6, 8–12, 16, 21, 22, 24, 27, 29), and some
   indexes are unguarded. Re-applying any of these against an existing database
   fails with "already exists". Only `20260611` is written idempotently
   (`DROP POLICY IF EXISTS` before each `CREATE POLICY`, `18/18`).

## Classification key

Findings are separated by kind (they are **not** all execution failures):
- **clean-reset execution failure** — aborts a from-empty apply at that statement
  (**#1**; then **#2** once #1 is corrected).
- **conditional later execution failure** — aborts only after the earlier ordering
  defects are corrected and the chain reaches it (**#4** — the `user_profiles(id)`
  foreign keys).
- **duplicate / schema-policy ambiguity** — executes without aborting but leaves
  divergent/ambiguous definitions (**#3** — `trip_reviews`).
- **destructive behavioral conflict** — executes successfully but changes behavior
  harmfully (**#5** — replacing `on_auth_user_created` drops subscription provisioning
  as written).
- **reapplication / idempotency hazard** — safe on first apply, fails on re-run
  (**#9** — bare `CREATE POLICY`, unguarded indexes).
- **authorization / security concern** — deployed behavior weakens authz/RLS/privacy
  (**#6**, **#7**, **#8**, and the Security & authorization findings section).
- **production unknown** — cannot be confirmed from the repository (see Explicit
  unknowns).

## Security & authorization findings

All confirmed by reading the migrations at base `main`.

### Unsafe `SECURITY DEFINER` functions

| Function (migration) | SECURITY DEFINER | caller-supplied identity | bound to `auth.uid()`? | unqualified objects | hardened `search_path`? |
|---|---|---|---|---|---|
| `create_default_subscription` (`20240120`) | yes | — (uses `NEW.id`) | n/a (trigger) | `user_subscriptions` | **no** (the hotfix subject) |
| `increment_usage` (`20240120`) | yes | `p_user_id` | **no** | `user_monthly_usage` (dynamic `EXECUTE format`) | **no** |
| `increment_trip_generation` (`20240113`) | yes | `p_user_id` | **no** | `user_usage` | **no** |
| `create_group` (`20240126`) | yes | `p_user_id` | **no** | `groups`, `group_members` | **no** |
| `join_group_by_code` (`20240126`) | yes | `p_user_id` | **no** | `groups`, `group_members` | **no** |
| `complete_referral` (`20240126`) | yes | `p_referred_id` | **no** | `referrals`, `user_monthly_usage` | **no** |

`claim_reality_check_credit` (`20240124`) is **`LANGUAGE plpgsql` without
`SECURITY DEFINER`** (invoker rights) — deliberately **not** listed above.

Because the group RPCs run `SECURITY DEFINER` on a caller-supplied
`p_user_id`/invite code with no `auth.uid()` binding, a caller could act as another
user (create a group as, or complete a referral for, an arbitrary id).
Authorization concern; not a clean-reset blocker.

### `group_members` RLS (`20240125`)

- **Unauthorized self-join:** `members_insert` is
  `FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid())` (lines 80–81) — it
  checks only that the caller inserts *their own* id, **not** any invitation or
  existing authorization. Any authenticated user can insert themselves into an
  arbitrary `group_id`.
- **RLS recursion risk:** `members_read`
  (`USING (group_id IN (SELECT group_id FROM group_members WHERE user_id = auth.uid()))`,
  lines 77–78) is a policy **on `group_members` that queries `group_members`
  itself** — a potential PostgreSQL RLS infinite-recursion / runtime risk. Related
  policies (`group_members_read` on `groups` line 69–70, `group_trips_read` line
  84–85, `votes_read` line 94+) depend on the same membership subquery and inherit
  the risk.

### `create_user_profile` (`20260611`)

- `SECURITY DEFINER` (line 258).
- `SET search_path = public` (line 259) — **not** a hardened *empty* `search_path`
  (`SET search_path = ''`), so it is less strict than the production hotfix applied
  to `create_default_subscription`.
- **Email-local-part fallback** for username and display name
  (`SPLIT_PART(NEW.email, '@', 1)` — lines 270 & 299 in the trigger, 330 & 359 in the
  backfill) — a privacy concern for user-visible handles.
- **Concurrency-racy allocation:** the check-then-insert username loop
  (`SELECT 1 … WHERE username = final_username`, line 287) is not atomic.
- **`ON CONFLICT (id) DO NOTHING`** (line 302) handles only an `id` collision; it
  does **not** handle a `username` unique-constraint collision.

### `trip_reviews` public read

`trip_reviews` has a `SELECT USING (true)` policy in **both** `001`
("Anyone can read trip reviews", lines 19–20) and `20240101`
("Reviews are publicly readable", lines 145–147). **Both policies omit a `TO`
clause**, so they apply to the PostgreSQL policy role **`PUBLIC`**, not only
`authenticated`. `USING (true)` permits rows through the policy for **every role to
which the policy applies**; effective access still depends on the table's
privileges/grants. Public reviews **may be intentional product behavior**, but this
is at odds with TripFind's private-by-default requirement and needs an **explicit
product/security decision** rather than being assumed either way.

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
- **RPCs — actively invoked from current app / Edge Function code:**
  - `create_group` — `expo/components/CreateGroupModal.tsx:43`
  - `complete_referral` — `expo/app/invite/[code].tsx:30`
  - `claim_reality_check_credit` — `supabase/functions/process-reality-check/index.ts:170`
  - `increment_usage` — `supabase/functions/process-reality-check/index.ts:182`, `supabase/functions/_shared/usageGuard.ts:93`
  - `increment_trip_generation` — `supabase/functions/_shared/rate-limit.ts:64`
- **RPCs — defined in migrations but no active caller found:**
  - `join_group_by_code` (`20240126`) — no `.rpc('join_group_by_code')` call exists
    in app or Edge Function code.
- **`user_places` — read/inserted by app code but absent from the migration chain:**
  inserted at `expo/app/(tabs)/profile/upload-place.tsx:101`
  (`.from('user_places').insert({ … })`) and read at `expo/api/discover.ts:433`
  (`.from('user_places')`). **No migration under `supabase/migrations/` creates
  `user_places`.** Its production existence, schema, and RLS are an **explicit
  unknown** requiring controlled verification (see Explicit unknowns).
- **Storage buckets referenced by active app code:** active app code contains
  confirmed `supabase.storage.from('media')` calls, and **`media` is the only
  actively referenced bucket found**. **No** active `supabase.storage.from('avatars')`
  call was found; `avatar_url` fields / UI references are **not** proof of an
  `avatars` bucket. *(The `my-bucket` string is only in
  `node_modules/@supabase/storage-js/README.md`, not app code.)*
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

## Recovery plan (later phases — proposed, not implemented here)

1. **Collect controlled, read-only production-derived schema evidence** (an
   authorized `supabase db dump` / schema export run by the maintainer against
   production): tables, columns, constraints, indexes, functions, triggers, RLS
   policies, extensions, storage buckets, and the `user_places` question.
2. **Design a canonical baseline** from that evidence.
3. **Exclude the broken legacy chain from future execution** by **moving the legacy
   migration files out of the active `supabase/migrations/` path into a clearly
   non-executable archive outside `supabase/`** (e.g. `docs/database-recovery/legacy-migrations/`),
   preserving Git history (`git mv`) and auditability.
4. **Add the canonical baseline and any required isolated forward security
   migrations** (canonical `user_profiles`; secure `conversation_members` policy;
   hardened `SECURITY DEFINER` `search_path` + `auth.uid()` binding; distinct
   trigger names; non-email usernames; `group_members` authorization/recursion fix).
5. **Validate the complete new chain from zero** in an isolated local / preview /
   staging environment.
6. **Review the resulting schema and data behavior.**
7. **Take verified backups and prepare rollback procedures.**
8. **Only after successful clean validation and explicit approval**, consider
   migration-history reconciliation. **`migration repair` must not happen before
   clean baseline validation.**
9. **Only then consider controlled production rollout**, with backup and monitoring.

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
- Whether a **`user_places`** table exists in production (no migration creates it),
  and its schema/RLS.
- Whether the `media` storage bucket exists in production and its access policies
  (and whether any `avatars` bucket exists, since no active code call references one).
- Installed **extensions** (`pgcrypto` is created by `20240101`; confirm production
  state) and other session/database settings the migrations assume.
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
- **Any future PR that archives or replaces the active migration chain must remain
  unmerged from the production-connected `main`** until all of the following hold:
  (a) the Supabase automation behavior on such a change is understood and approved;
  (b) the canonical baseline has passed isolated **from-zero** validation; and
  (c) the migration-history reconciliation sequencing is explicitly approved. That
  work is **not** implemented in this PR.
