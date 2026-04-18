-- Phase C: API response cache — avoids hitting upstream providers repeatedly
-- for identical requests within a TTL window.
-- TTLs: flights 15m, stays/activities 1h, airports 24h.

CREATE TABLE IF NOT EXISTS api_cache (
  cache_key text PRIMARY KEY,
  provider  text NOT NULL,
  response  jsonb NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Allows efficient pruning of expired rows (run periodically via pg_cron or a
-- scheduled Edge Function if desired).
CREATE INDEX IF NOT EXISTS api_cache_expires ON api_cache (expires_at);
