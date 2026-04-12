-- Image learning: store user-confirmed location detections for future model improvement
-- Run this in the Supabase SQL Editor after 20240102000000_door_to_door_route.sql

CREATE TABLE IF NOT EXISTS confirmed_detections (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id              uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  media_id             uuid REFERENCES media_inputs(id) ON DELETE SET NULL,
  image_url            text,
  -- What Claude predicted
  claude_place_name    text,
  claude_city          text,
  claude_country       text,
  claude_confidence    float,
  claude_signal_types  jsonb,
  -- What the user actually confirmed
  confirmed_place_name text,
  confirmed_city       text,
  confirmed_country    text,
  -- Was Claude's top pick correct?
  claude_was_correct   boolean NOT NULL,
  created_at           timestamptz DEFAULT now()
);

ALTER TABLE confirmed_detections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_can_insert_own_confirmations"
  ON confirmed_detections
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "users_can_read_own_confirmations"
  ON confirmed_detections
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Index for model-training aggregation (e.g. "which cities does Claude get wrong?")
CREATE INDEX IF NOT EXISTS confirmed_detections_city_idx
  ON confirmed_detections (claude_city, claude_country);

-- Quick lookup of high-confidence correct examples (used by getRecentConfirmedExamples)
CREATE INDEX IF NOT EXISTS confirmed_detections_correct_idx
  ON confirmed_detections (claude_was_correct, created_at DESC)
  WHERE claude_was_correct = true;
