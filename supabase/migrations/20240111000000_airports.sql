CREATE TABLE IF NOT EXISTS airports (
  iata text PRIMARY KEY,
  name text NOT NULL,
  city text NOT NULL,
  country text NOT NULL,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  is_major boolean NOT NULL DEFAULT false
);

-- Haversine-friendly index (query by bounding box then sort by distance)
CREATE INDEX IF NOT EXISTS airports_lat ON airports (lat);
CREATE INDEX IF NOT EXISTS airports_lng ON airports (lng);
