-- Phase C: Internal bundle data — raw API responses and detailed score
-- components that must not be exposed to clients via RLS.
-- Only accessible to the service_role (Edge Functions).

CREATE TABLE IF NOT EXISTS trip_bundles_internal (
  bundle_id          uuid PRIMARY KEY REFERENCES trip_bundles(id) ON DELETE CASCADE,
  raw_api_responses  jsonb,
  score_components   jsonb,
  data_sources       jsonb, -- e.g. {"flights": "mock", "stays": "booking_api"}
  created_at         timestamptz DEFAULT now()
);

ALTER TABLE trip_bundles_internal ENABLE ROW LEVEL SECURITY;
-- No SELECT/INSERT/UPDATE/DELETE policies — service_role bypasses RLS.
