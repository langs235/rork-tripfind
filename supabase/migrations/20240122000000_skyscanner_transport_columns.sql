-- Flight enrichment columns on trip_bundles.
-- Populated by the orchestrator when a Skyscanner flight is selected.
-- All nullable — ground transport rows leave these null.

ALTER TABLE trip_bundles
  ADD COLUMN IF NOT EXISTS transport_flight_number      text,
  ADD COLUMN IF NOT EXISTS transport_operator           text,
  ADD COLUMN IF NOT EXISTS transport_from_iata          text,
  ADD COLUMN IF NOT EXISTS transport_to_iata            text,
  ADD COLUMN IF NOT EXISTS transport_departure_datetime text,
  ADD COLUMN IF NOT EXISTS transport_arrival_datetime   text,
  ADD COLUMN IF NOT EXISTS transport_stops_count        integer,
  ADD COLUMN IF NOT EXISTS transport_is_direct          boolean,
  ADD COLUMN IF NOT EXISTS transport_layover_airports   jsonb,
  ADD COLUMN IF NOT EXISTS transport_is_estimated       boolean;
