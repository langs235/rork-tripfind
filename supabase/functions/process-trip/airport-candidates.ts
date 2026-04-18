import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import type { Airport } from './types.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Returns up to `limit` airports within `radiusKm` sorted by distance.
export async function nearestAirports(
  lat: number,
  lng: number,
  radiusKm = 200,
  limit = 3,
): Promise<Airport[]> {
  // Rough bounding-box pre-filter before exact haversine sort
  const degLat = radiusKm / 111;
  const degLng = radiusKm / (111 * Math.cos((lat * Math.PI) / 180));

  const { data, error } = await supabase
    .from('airports')
    .select('*')
    .gte('lat', lat - degLat)
    .lte('lat', lat + degLat)
    .gte('lng', lng - degLng)
    .lte('lng', lng + degLng);

  if (error || !data?.length) return [];

  return data
    .map((a) => ({ ...a, distance_km: haversineKm(lat, lng, a.lat, a.lng) }))
    .filter((a) => a.distance_km <= radiusKm)
    .sort((a, b) => a.distance_km - b.distance_km)
    .slice(0, limit) as Airport[];
}

// Resolve a free-text airport hint (IATA code or city name) to an Airport row.
export async function resolveAirport(hint: string): Promise<Airport | null> {
  const upper = hint.trim().toUpperCase();
  // Try exact IATA first
  const { data: byIata } = await supabase
    .from('airports')
    .select('*')
    .eq('iata', upper)
    .single();
  if (byIata) return byIata as Airport;

  // Fall back to city name prefix match (case-insensitive)
  const { data: byCity } = await supabase
    .from('airports')
    .select('*')
    .ilike('city', `${hint.trim()}%`)
    .order('is_major', { ascending: false })
    .limit(1);
  return (byCity?.[0] as Airport) ?? null;
}
