-- Affiliate partner configuration — service_role only (no RLS policies).
-- affiliate_id and is_active are updated manually when partner keys arrive.
-- Activated at runtime: zero code changes or redeployments needed.

CREATE TABLE IF NOT EXISTS affiliate_config (
  provider     text PRIMARY KEY,  -- 'skyscanner', 'booking', 'viator', etc.
  affiliate_id text,              -- partner / tracking ID
  is_active    boolean NOT NULL DEFAULT false,
  notes        text,
  updated_at   timestamptz DEFAULT now()
);

ALTER TABLE affiliate_config ENABLE ROW LEVEL SECURITY;
-- No SELECT/INSERT/UPDATE/DELETE policies — service_role bypasses RLS.

-- Seed placeholder rows for every provider we plan to integrate.
INSERT INTO affiliate_config (provider, affiliate_id, is_active, notes) VALUES
  ('skyscanner', null, false, 'Set affiliate_id and is_active=true when Skyscanner partner account is ready'),
  ('booking',    null, false, 'Booking.com affiliate — pending partner approval'),
  ('viator',     null, false, 'Viator affiliate — pending API key'),
  ('omio',       null, false, 'Omio ground transport affiliate')
ON CONFLICT (provider) DO NOTHING;
