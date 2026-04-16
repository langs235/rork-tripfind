-- Phase 1: add passenger count and free-text context to trip requests
ALTER TABLE trip_requests
  ADD COLUMN IF NOT EXISTS passenger_count int NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS additional_context text;
