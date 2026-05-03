-- Add Booking.com enrichment columns to trip_bundles.
-- All nullable so existing rows are unaffected.
ALTER TABLE trip_bundles
  ADD COLUMN IF NOT EXISTS stay_stars               integer,
  ADD COLUMN IF NOT EXISTS stay_rating              numeric,
  ADD COLUMN IF NOT EXISTS stay_rating_count        integer,
  ADD COLUMN IF NOT EXISTS stay_image_url           text,
  ADD COLUMN IF NOT EXISTS stay_address             text,
  ADD COLUMN IF NOT EXISTS stay_distance_from_center_km numeric,
  ADD COLUMN IF NOT EXISTS stay_checkin_date        date,
  ADD COLUMN IF NOT EXISTS stay_checkout_date       date,
  ADD COLUMN IF NOT EXISTS stay_room_type           text,
  ADD COLUMN IF NOT EXISTS stay_is_free_cancellation boolean,
  ADD COLUMN IF NOT EXISTS stay_breakfast_included  boolean,
  ADD COLUMN IF NOT EXISTS stay_property_id         text;
