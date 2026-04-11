-- Add missing user preference columns to trip_requests
-- These fields carry the traveler's full preference profile into each trip generation

ALTER TABLE trip_requests
  ADD COLUMN IF NOT EXISTS profile_activities       text[]   DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS profile_accommodations   text[]   DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS profile_travel_style     text     DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS profile_travel_bio       text     DEFAULT NULL;

COMMENT ON COLUMN trip_requests.profile_activities     IS 'Preferred activity types from user Travel Preferences (e.g. hiking, museums, beach)';
COMMENT ON COLUMN trip_requests.profile_accommodations IS 'Preferred accommodation types (e.g. hotel, hostel, airbnb)';
COMMENT ON COLUMN trip_requests.profile_travel_style   IS 'Preferred travel pace/style (e.g. relaxed, packed, balanced)';
COMMENT ON COLUMN trip_requests.profile_travel_bio     IS 'Free-text travel bio written by the user during onboarding';
