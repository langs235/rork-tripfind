-- user_monthly_usage: monthly per-feature usage counters.
-- Separate from the existing user_usage (daily trip_generations) table.

CREATE TABLE IF NOT EXISTS user_monthly_usage (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  usage_month text NOT NULL,                          -- format: "2026-04"
  detections_used integer DEFAULT 0,
  trips_generated integer DEFAULT 0,
  cluster_trips_generated integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, usage_month)
);

ALTER TABLE user_monthly_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_read_own_monthly_usage" ON user_monthly_usage
FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "service_role_full_monthly_usage" ON user_monthly_usage
FOR ALL TO service_role
USING (true)
WITH CHECK (true);

-- user_subscriptions: one row per user, holds the tier (free/basic/premium).

CREATE TABLE IF NOT EXISTS user_subscriptions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) NOT NULL UNIQUE,
  tier text NOT NULL DEFAULT 'free',
  started_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_read_own_subscription" ON user_subscriptions
FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "service_role_full_subscription" ON user_subscriptions
FOR ALL TO service_role
USING (true)
WITH CHECK (true);

-- Backfill: create free subscription for all existing users.
INSERT INTO user_subscriptions (user_id, tier)
SELECT id, 'free' FROM auth.users
ON CONFLICT (user_id) DO NOTHING;

-- Auto-create a free subscription whenever a new user signs up.
CREATE OR REPLACE FUNCTION create_default_subscription()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_subscriptions (user_id, tier)
  VALUES (NEW.id, 'free')
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION create_default_subscription();

-- RPC: atomically upsert the monthly row and increment one counter.
-- Called by usageGuard.ts in Edge Functions.
CREATE OR REPLACE FUNCTION increment_usage(
  p_user_id uuid,
  p_month text,
  p_field text
) RETURNS void AS $$
BEGIN
  INSERT INTO user_monthly_usage (user_id, usage_month)
  VALUES (p_user_id, p_month)
  ON CONFLICT (user_id, usage_month) DO NOTHING;

  EXECUTE format(
    'UPDATE user_monthly_usage SET %I = %I + 1, updated_at = now() WHERE user_id = $1 AND usage_month = $2',
    p_field, p_field
  ) USING p_user_id, p_month;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
