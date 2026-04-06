-- Trip reviews: users can leave a star rating + notes on trips they've planned
CREATE TABLE IF NOT EXISTS trip_reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  trip_request_id UUID NOT NULL REFERENCES trip_requests(id) ON DELETE CASCADE,
  bundle_id UUID REFERENCES trip_bundles(id) ON DELETE SET NULL,
  destination_name TEXT NOT NULL,
  destination_country TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  headline TEXT,
  content TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE trip_reviews ENABLE ROW LEVEL SECURITY;

-- Anyone can read reviews
CREATE POLICY "Anyone can read trip reviews"
  ON trip_reviews FOR SELECT USING (true);

-- Users can only insert their own reviews
CREATE POLICY "Users can insert their own reviews"
  ON trip_reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own reviews
CREATE POLICY "Users can update their own reviews"
  ON trip_reviews FOR UPDATE USING (auth.uid() = user_id);

-- Users can delete their own reviews
CREATE POLICY "Users can delete their own reviews"
  ON trip_reviews FOR DELETE USING (auth.uid() = user_id);

-- Index for fast user lookups
CREATE INDEX IF NOT EXISTS trip_reviews_user_id_idx ON trip_reviews (user_id);
CREATE INDEX IF NOT EXISTS trip_reviews_trip_request_id_idx ON trip_reviews (trip_request_id);
