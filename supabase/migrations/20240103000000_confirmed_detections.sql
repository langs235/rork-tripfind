-- Image learning: store user-confirmed location detections for future model improvement
-- Run this in the Supabase SQL Editor after 20240102000000_door_to_door_route.sql

CREATE TABLE IF NOT EXISTS confirmed_detections (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id           uuid REFERENCES media_inputs(id) ON DELETE SET NULL,
  ai_prediction      text,          -- top prediction the AI returned
  confirmed_location text NOT NULL, -- what the user actually confirmed
  was_correct        boolean NOT NULL, -- true when user accepted AI's top pick unchanged
  user_correction    text,          -- non-null only when user overrode or entered custom location
  created_at         timestamptz DEFAULT now()
);

-- RLS: users can only insert their own confirmations; no reads needed from the app
ALTER TABLE confirmed_detections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own confirmed detections"
  ON confirmed_detections
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM media_inputs
      WHERE media_inputs.id = confirmed_detections.media_id
        AND media_inputs.user_id = auth.uid()
    )
  );

-- Index for future model-training queries (group by ai_prediction)
CREATE INDEX IF NOT EXISTS confirmed_detections_ai_prediction_idx
  ON confirmed_detections (ai_prediction);
