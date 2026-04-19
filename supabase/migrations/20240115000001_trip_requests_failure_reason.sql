-- Surface provider-specific failure messages to the client without
-- exposing internal error details.

ALTER TABLE trip_requests
  ADD COLUMN IF NOT EXISTS failure_reason text;
