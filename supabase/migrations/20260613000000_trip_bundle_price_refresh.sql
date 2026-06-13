-- Price Refresh System
-- Tracks when each bundle's prices were last re-checked so the client can show
-- a "last checked X ago" label and enforce a per-trip refresh cooldown.

ALTER TABLE trip_bundles
  ADD COLUMN IF NOT EXISTS prices_checked_at TIMESTAMPTZ DEFAULT now();

-- Backfill existing rows so they have a sensible baseline (their creation time).
UPDATE trip_bundles
  SET prices_checked_at = COALESCE(prices_checked_at, created_at, now())
  WHERE prices_checked_at IS NULL;
