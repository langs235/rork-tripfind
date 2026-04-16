ALTER TABLE trip_requests
  ADD COLUMN IF NOT EXISTS booked_activity_ids jsonb NOT NULL DEFAULT '[]'::jsonb;
