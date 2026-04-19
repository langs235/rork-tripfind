-- Timing validation columns on trip_bundles.
-- Populated by timing-validator.ts after route plan generation.
-- Nullable: bundles without route plans skip validation.

ALTER TABLE trip_bundles
  ADD COLUMN IF NOT EXISTS must_leave_origin_by         time,
  ADD COLUMN IF NOT EXISTS arrives_hotel_by             time,
  ADD COLUMN IF NOT EXISTS total_journey_duration_minutes integer,
  ADD COLUMN IF NOT EXISTS requires_overnight_before_flight boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS timing_warnings              jsonb,
  ADD COLUMN IF NOT EXISTS timing_validation            jsonb;
