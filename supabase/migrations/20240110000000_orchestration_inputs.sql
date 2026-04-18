-- Phase A: Trip Orchestration Engine — richer user intent inputs.
-- Adds cross-trip user_profiles, per-trip filter columns (travel-hour cap,
-- flight preference, early-flight avoidance, multi-city destinations), and
-- "no viable bundle" signalling on trip_bundles.

-- 1. Cross-trip user preferences (mobility, overnight tolerance, travel bio).
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  mobility text NOT NULL DEFAULT 'standard'
    CHECK (mobility IN ('walker', 'standard', 'limited')),
  overnight_ok boolean NOT NULL DEFAULT true,
  travel_bio text,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner" ON user_profiles FOR ALL USING (auth.uid() = user_id);

-- 2. Per-trip filter additions.
ALTER TABLE trip_requests
  ADD COLUMN IF NOT EXISTS filter_max_travel_hours int,
  ADD COLUMN IF NOT EXISTS filter_flight_preference text
    CHECK (filter_flight_preference IN ('direct_only', 'any', 'avoid')),
  ADD COLUMN IF NOT EXISTS filter_avoid_early_flights boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_multi_city boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS destinations jsonb;
-- destinations shape: [{ "city": string, "country"?: string, "nights": int, "arrival_date"?: date }]

-- 3. Bundles can be emitted as "no viable bundle found" with a human reason.
ALTER TABLE trip_bundles
  ADD COLUMN IF NOT EXISTS is_unavailable boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS unavailable_reason text;
