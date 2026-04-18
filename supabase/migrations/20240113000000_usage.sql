-- Phase C: per-user daily generation tracking for rate limiting.
-- Subscription tier is read from auth.users.app_metadata.subscription_tier
-- (set by RevenueCat webhook in Phase 4 / future work).
-- The Edge Function reads this table and rejects requests that exceed the
-- tier's daily cap.

CREATE TABLE IF NOT EXISTS user_usage (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day     date NOT NULL,
  trip_generations int NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);

-- Owned by the user; they can read but not write directly.
ALTER TABLE user_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner_read" ON user_usage FOR SELECT USING (auth.uid() = user_id);
-- Only the service_role (Edge Functions) may insert/update.

-- Atomic increment helper called by the rate-limit module.
CREATE OR REPLACE FUNCTION increment_trip_generation(p_user_id uuid, p_day date)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO user_usage (user_id, day, trip_generations)
  VALUES (p_user_id, p_day, 1)
  ON CONFLICT (user_id, day)
  DO UPDATE SET trip_generations = user_usage.trip_generations + 1;
END;
$$;
