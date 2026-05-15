-- Reality Check results table
CREATE TABLE IF NOT EXISTS reality_checks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  media_input_id uuid REFERENCES media_inputs(id),

  -- Destination
  destination_name text NOT NULL,
  destination_city text,
  destination_country text NOT NULL,
  destination_lat double precision,
  destination_lng double precision,
  location_confidence float,

  -- Reality Score
  reality_score integer NOT NULL,  -- 0-100
  category text NOT NULL,          -- 'idea' | 'almost' | 'doable'

  -- Score components
  price_score integer,
  logistics_score integer,
  timing_score integer,
  season_score integer,
  vibe_score integer,

  -- Output
  estimated_min_price integer,
  estimated_max_price integer,
  cost_breakdown jsonb,
  best_trip_format text,
  logistics_summary text,
  smart_version text,
  alternatives jsonb,

  -- Trip generation link (set when user taps Plan/Go)
  trip_request_id uuid REFERENCES trip_requests(id),

  credit_spent boolean DEFAULT true,
  created_at timestamp DEFAULT now()
);

ALTER TABLE reality_checks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_own_reality_checks" ON reality_checks
FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

ALTER TABLE user_monthly_usage
ADD COLUMN IF NOT EXISTS reality_checks_used integer DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_reality_checks_user
  ON reality_checks(user_id, created_at DESC);
