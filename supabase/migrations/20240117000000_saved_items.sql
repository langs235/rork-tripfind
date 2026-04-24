-- saved_items: user's saved trip bundles, clustered by destination.
-- Powers the Saved Trips tab and the "Built just for you!" personalization engine.

CREATE TABLE IF NOT EXISTS saved_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) NOT NULL,

  -- Source references
  trip_bundle_id uuid REFERENCES trip_bundles(id),
  trip_request_id uuid REFERENCES trip_requests(id),

  -- Destination (denormalized for fast reads without joins)
  destination_name text NOT NULL,
  destination_country text NOT NULL,
  destination_lat double precision,
  destination_lng double precision,
  destination_emoji text,

  -- Trip snapshot (survives bundle deletion)
  trip_title text,
  trip_summary text,
  total_price_eur integer,
  bundle_type text,
  transport_title text,
  stay_title text,
  cover_image_url text,

  -- Clustering
  cluster_key text,

  -- Metadata
  saved_at timestamptz DEFAULT now(),
  notes text
);

ALTER TABLE saved_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_own_saved_items" ON saved_items
FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE INDEX idx_saved_items_user_cluster ON saved_items (user_id, cluster_key);
CREATE INDEX idx_saved_items_user_saved_at ON saved_items (user_id, saved_at DESC);
CREATE INDEX idx_saved_items_bundle ON saved_items (trip_bundle_id);
