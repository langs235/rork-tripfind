-- Add reference_examples column to media_inputs
-- n8n reads this field when calling Claude Vision so it can inject
-- recent confirmed examples into the prompt for better accuracy.
-- Run this in the Supabase SQL Editor after 20240103000000_confirmed_detections.sql

ALTER TABLE media_inputs
  ADD COLUMN IF NOT EXISTS reference_examples jsonb;

-- Optional: also add normalised city/country/place_name and confidence
-- if your n8n workflow populates them separately from detected_place.
ALTER TABLE media_inputs
  ADD COLUMN IF NOT EXISTS place_name  text,
  ADD COLUMN IF NOT EXISTS city        text,
  ADD COLUMN IF NOT EXISTS country     text,
  ADD COLUMN IF NOT EXISTS confidence  float;
