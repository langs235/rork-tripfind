-- Add share-from-social columns to saved_items.
-- Powers "Save from any Reel/TikTok" feature (Component 6).

ALTER TABLE saved_items
  ADD COLUMN IF NOT EXISTS source_url text,
  ADD COLUMN IF NOT EXISTS source_type text
    CHECK (source_type IN ('tiktok', 'instagram', 'url')),
  ADD COLUMN IF NOT EXISTS media_input_id uuid
    REFERENCES media_inputs(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS processing_status text DEFAULT 'pending'
    CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed'));

CREATE INDEX IF NOT EXISTS idx_saved_items_media_input
  ON saved_items (media_input_id);

CREATE INDEX IF NOT EXISTS idx_saved_items_processing
  ON saved_items (user_id, processing_status)
  WHERE processing_status = 'pending';
