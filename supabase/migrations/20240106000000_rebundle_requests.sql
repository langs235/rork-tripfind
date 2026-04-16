CREATE TABLE IF NOT EXISTS rebundle_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_request_id uuid NOT NULL REFERENCES trip_requests(id),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  accommodation_weight float NOT NULL DEFAULT 0.33,
  transport_weight float NOT NULL DEFAULT 0.33,
  activities_weight float NOT NULL DEFAULT 0.34,
  refinement_text text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE rebundle_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner" ON rebundle_requests
  FOR ALL USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS rebundle_requests_status_idx
  ON rebundle_requests (status, created_at);
