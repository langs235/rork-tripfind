-- clusters: one row per user per destination, tracks save count and generation state.
-- push_tokens: device push token per user for notifications.
-- created_from: tracks how a trip_request was initiated.

CREATE TABLE IF NOT EXISTS clusters (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) NOT NULL,

  -- Destination (denormalized)
  cluster_key text NOT NULL,
  destination_name text NOT NULL,
  destination_country text NOT NULL,
  destination_emoji text,
  destination_lat double precision,
  destination_lng double precision,

  -- State
  save_count integer DEFAULT 0,
  status text DEFAULT 'building',
  -- building | almost | ready | generating | generated | failed

  -- Generated trip reference
  generated_trip_request_id uuid REFERENCES trip_requests(id),

  -- Notification tracking
  notification_sent_at timestamptz,

  -- Timestamps
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),

  UNIQUE (user_id, cluster_key)
);

ALTER TABLE clusters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_own_clusters" ON clusters
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "service_role_clusters" ON clusters
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

CREATE INDEX idx_clusters_user_id ON clusters (user_id);
CREATE INDEX idx_clusters_user_status ON clusters (user_id, status);
CREATE INDEX idx_clusters_key ON clusters (user_id, cluster_key);

-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS push_tokens (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  token text NOT NULL,
  platform text,
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, token)
);

ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_own_push_tokens" ON push_tokens
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "service_role_push_tokens" ON push_tokens
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE trip_requests
  ADD COLUMN IF NOT EXISTS created_from text DEFAULT 'image';
-- values: 'image' | 'tiktok' | 'description' | 'cluster'
