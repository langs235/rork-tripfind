// Skyscanner flight integration.
//
// Mode 1 (no API key): returns mock NormalizedFlight data with the same shape.
// Mode 2 (SKYSCANNER_API_KEY set): runs live create-and-poll searches, caches
//   results for 15 minutes, and generates affiliate deep links from affiliate_config.
//
// Zero code changes needed when switching modes — just set the secret and DB row.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { cachedFetch, cacheKey } from '../../_shared/cache.ts';
import { callClaude } from '../../_shared/claude.ts';
import type { TripContext, TransportOption } from '../types.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// ── Internal types ─────────────────────────────────────────────────────────────

interface SkyscannerQuery {
  market: string;
  locale: string;
  currency: string;
  queryLegs: QueryLeg[];
  adults: number;
  cabinClass: CabinClass;
  nearbyAirports?: boolean;
  includeSustainabilityData?: boolean;
}

interface QueryLeg {
  originPlaceId: { iata: string };
  destinationPlaceId: { iata: string };
  date: { year: number; month: number; day: number };
}

type CabinClass =
  | 'CABIN_CLASS_ECONOMY'
  | 'CABIN_CLASS_PREMIUM_ECONOMY'
  | 'CABIN_CLASS_BUSINESS'
  | 'CABIN_CLASS_FIRST';

export interface NormalizedFlight {
  provider: 'skyscanner';
  flight_number: string;
  operator: string;
  from_iata: string;
  to_iata: string;
  departure_time: string;      // "HH:MM"
  arrival_time: string;        // "HH:MM"
  departure_datetime: string | null;  // ISO; null when no trip date set (Reality Check trips)
  arrival_datetime: string | null;    // ISO; null when no trip date set (Reality Check trips)
  duration_minutes: number;
  stops_count: number;
  is_direct: boolean;
  layover_airports: string[];
  price_eur: number;
  cabin_class: string;
  booking_url: string;
  is_estimated: boolean;
}

interface AirportCandidate {
  iata: string;
  name: string;
  city: string;
  country: string;
  distance_km: number;
  estimated_travel_hours: number;
  lat: number;
  lng: number;
}

interface AffiliateLinkParams {
  fromIata: string;
  toIata: string;
  date: string;
  adults: number;
  cabinClass: string;
  affiliateId: string | null;
  returnDate?: string;
}

// ── Market codes ───────────────────────────────────────────────────────────────

const AIRPORT_MARKET: Record<string, string> = {
  LJU: 'SI', TRS: 'IT', VCE: 'IT', MXP: 'IT', FCO: 'IT', NAP: 'IT',
  VIE: 'AT', GRZ: 'AT', ZAG: 'HR',
  MUC: 'DE', FRA: 'DE', BER: 'DE',
  LHR: 'UK', LGW: 'UK', STN: 'UK',
  CDG: 'FR', ORY: 'FR',
  AMS: 'NL', BRU: 'BE', ZRH: 'CH',
  MAD: 'ES', BCN: 'ES',
  OSL: 'NO', ARN: 'SE', CPH: 'DK', HEL: 'FI',
  PRG: 'CZ', BUD: 'HU', WAW: 'PL', ATH: 'GR',
};

function deriveMarket(iata: string): string {
  return AIRPORT_MARKET[iata.toUpperCase()] ?? 'UK';
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function getAdultsCount(ctx: TripContext): number {
  if (ctx.travelerCount > 0) return ctx.travelerCount;
  const m: Record<string, number> = { solo: 1, 'solo traveler': 1, couple: 2, friends: 2, family: 2 };
  return m[(ctx.travelGroup ?? 'couple').toLowerCase()] ?? 2;
}

function formatTime(dt: string | undefined): string {
  if (!dt) return '00:00';
  try { return new Date(dt).toISOString().slice(11, 16); } catch { return '00:00'; }
}

function dateToYMD(iso: string): { year: number; month: number; day: number } {
  const d = new Date(iso);
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// ── Filter translation ─────────────────────────────────────────────────────────

function translateFilters(fromIata: string, toIata: string, ctx: TripContext): SkyscannerQuery {
  const legs: QueryLeg[] = [{
    originPlaceId: { iata: fromIata },
    destinationPlaceId: { iata: toIata },
    date: dateToYMD(ctx.startDate ?? new Date().toISOString()),
  }];

  if (ctx.endDate) {
    legs.push({
      originPlaceId: { iata: toIata },
      destinationPlaceId: { iata: fromIata },
      date: dateToYMD(ctx.endDate),
    });
  }

  return {
    market: deriveMarket(fromIata),
    locale: 'en-GB',
    currency: 'EUR',
    queryLegs: legs,
    adults: getAdultsCount(ctx),
    cabinClass: 'CABIN_CLASS_ECONOMY',
    nearbyAirports: !ctx.isMultiCity,
    includeSustainabilityData: false,
  };
}

// ── Multi-city query ───────────────────────────────────────────────────────────

function buildMultiCityQuery(
  originIata: string,
  destinations: Array<{ city: string; iata?: string; nights: number }>,
  ctx: TripContext,
): SkyscannerQuery {
  if (destinations.length > 6) throw new Error('Skyscanner supports max 6 legs');

  const legs: QueryLeg[] = [];
  let prevIata = originIata;
  let cursor = new Date(ctx.startDate ?? new Date().toISOString());

  for (const dest of destinations) {
    const destIata = dest.iata ?? dest.city.substring(0, 3).toUpperCase();
    legs.push({
      originPlaceId: { iata: prevIata },
      destinationPlaceId: { iata: destIata },
      date: { year: cursor.getFullYear(), month: cursor.getMonth() + 1, day: cursor.getDate() },
    });
    prevIata = destIata;
    cursor = new Date(cursor.getTime() + dest.nights * 86_400_000);
  }

  return {
    market: deriveMarket(originIata),
    locale: 'en-GB',
    currency: 'EUR',
    queryLegs: legs,
    adults: getAdultsCount(ctx),
    cabinClass: 'CABIN_CLASS_ECONOMY',
    nearbyAirports: false, // must be false for multi-city per Skyscanner docs
    includeSustainabilityData: false,
  };
}

// ── Airport candidates ─────────────────────────────────────────────────────────

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function getAirportCandidates(
  userLat: number,
  userLng: number,
  maxHours = 4,
  maxKm = 300,
  maxCandidates = 5,
): Promise<AirportCandidate[]> {
  const key = cacheKey({ provider: 'airports', lat: userLat.toFixed(2), lng: userLng.toFixed(2) });

  // Cache raw nearest airports unfiltered so different maxHours/maxKm values at
  // the same location don't corrupt each other's cache entries.
  const raw = await cachedFetch<AirportCandidate[]>('airports', key, 86_400, async () => {
    const { data: airports } = await supabase
      .from('airports')
      .select('iata, name, city, country, lat, lng')
      .eq('is_major', true);

    if (!airports?.length) return [];

    return airports
      .map((a) => {
        const distance_km = haversineKm(userLat, userLng, a.lat, a.lng);
        return { ...a, distance_km, estimated_travel_hours: distance_km / 80 };
      })
      .sort((a, b) => a.distance_km - b.distance_km)
      .slice(0, 20);
  });

  return raw
    .filter((a) => a.estimated_travel_hours <= maxHours && a.distance_km <= maxKm)
    .slice(0, maxCandidates);
}

// ── Affiliate links ────────────────────────────────────────────────────────────

function buildAffiliateLink(p: AffiliateLinkParams): string {
  if (!p.fromIata || !p.toIata) return 'https://www.skyscanner.net';

  const fmt = (d: string | null | undefined): string => {
    if (!d) return '';
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return '';
    const yy = dt.getFullYear().toString().slice(2);
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yy}${mm}${dd}`;
  };

  const from = p.fromIata.toLowerCase();
  const to = p.toIata.toLowerCase();
  const out = fmt(p.date);
  if (!out) return 'https://www.skyscanner.net';

  const cabin = 'economy';
  const n = p.adults;

  let base: string;
  if (p.returnDate) {
    const ret = fmt(p.returnDate);
    base = ret
      ? `https://www.skyscanner.net/transport/flights/${from}/${to}/${out}/${ret}/?adults=${n}&cabinclass=${cabin}`
      : `https://www.skyscanner.net/transport/flights/${from}/${to}/${out}/?adults=${n}&cabinclass=${cabin}&rtn=0`;
  } else {
    base = `https://www.skyscanner.net/transport/flights/${from}/${to}/${out}/?adults=${n}&cabinclass=${cabin}&rtn=0`;
  }

  return p.affiliateId ? `${base}&ref=${encodeURIComponent(p.affiliateId)}` : base;
}

let _affiliateCache: { value: string | null; expiresAt: number } | null = null;

export async function getSkyscannerAffiliateId(): Promise<string | null> {
  if (_affiliateCache && Date.now() < _affiliateCache.expiresAt) return _affiliateCache.value;
  const { data } = await supabase
    .from('affiliate_config')
    .select('affiliate_id, is_active')
    .eq('provider', 'skyscanner')
    .maybeSingle();
  const value = data?.is_active && data?.affiliate_id ? (data.affiliate_id as string) : null;
  _affiliateCache = { value, expiresAt: Date.now() + 60_000 };
  return value;
}

// ── Mock data ──────────────────────────────────────────────────────────────────

const MOCK_CARRIERS: Record<string, string> = {
  AT: 'Austrian Airlines', GB: 'British Airways', DE: 'Lufthansa',
  FR: 'Air France',        IT: 'ITA Airways',     ES: 'Iberia',
  NL: 'KLM',              HR: 'Croatia Airlines', GR: 'Aegean Airlines',
  NO: 'Norwegian',         PT: 'TAP Air Portugal', CH: 'Swiss',
};

function getMockFlights(
  fromIata: string,
  toIata: string,
  ctx: TripContext,
  affiliateId: string | null,
): NormalizedFlight[] {
  const adults = getAdultsCount(ctx);
  // Use null when no start date — avoids storing today's date permanently in trip_bundles
  // for Reality Check trips that have no fixed departure date.
  const date = ctx.startDate ?? null;
  const bookingUrl = buildAffiliateLink({
    fromIata, toIata, date: date ?? '', adults, cabinClass: 'CABIN_CLASS_ECONOMY',
    affiliateId, returnDate: ctx.endDate ?? undefined,
  });

  const operator = MOCK_CARRIERS[ctx.destinationCountry ?? ''] ?? 'EasyJet';
  const flightBudget = ctx.budgetEur * 0.45;
  const basePrice    = Math.max(Math.round(flightBudget * 0.7), 50);
  const midPrice     = Math.max(Math.round(flightBudget * 0.9), 50);
  const premiumPrice = Math.max(Math.round(flightBudget * 1.1), 50);

  return [
    {
      provider: 'skyscanner', flight_number: 'SK101', operator,
      from_iata: fromIata, to_iata: toIata,
      departure_time: '09:30', arrival_time: '12:15',
      departure_datetime: date ? `${date}T09:30:00+00:00` : null,
      arrival_datetime:   date ? `${date}T12:15:00+00:00` : null,
      duration_minutes: 165, stops_count: 0, is_direct: true, layover_airports: [],
      price_eur: basePrice, cabin_class: 'economy', booking_url: bookingUrl, is_estimated: true,
    },
    {
      provider: 'skyscanner', flight_number: 'SK202', operator,
      from_iata: fromIata, to_iata: toIata,
      departure_time: '14:00', arrival_time: '18:30',
      departure_datetime: date ? `${date}T14:00:00+00:00` : null,
      arrival_datetime:   date ? `${date}T18:30:00+00:00` : null,
      duration_minutes: 270, stops_count: 1, is_direct: false, layover_airports: ['VIE'],
      price_eur: midPrice, cabin_class: 'economy', booking_url: bookingUrl, is_estimated: true,
    },
    {
      provider: 'skyscanner', flight_number: 'SK303', operator,
      from_iata: fromIata, to_iata: toIata,
      departure_time: '06:15', arrival_time: '09:00',
      departure_datetime: date ? `${date}T06:15:00+00:00` : null,
      arrival_datetime:   date ? `${date}T09:00:00+00:00` : null,
      duration_minutes: 165, stops_count: 0, is_direct: true, layover_airports: [],
      price_eur: premiumPrice, cabin_class: 'economy', booking_url: bookingUrl, is_estimated: true,
    },
  ];
}

// ── Cache key ──────────────────────────────────────────────────────────────────

function buildFlightCacheKey(fromIata: string, toIata: string, ctx: TripContext, affiliateId: string | null): string {
  return cacheKey({
    provider: 'flights',
    from: fromIata,
    to: toIata,
    date: ctx.startDate ?? '',
    adults: String(getAdultsCount(ctx)),
    affiliate: affiliateId ?? 'none',
  });
}

// ── Post-fetch filters ─────────────────────────────────────────────────────────

function applyPostFetchFilters(flights: NormalizedFlight[], ctx: TripContext): NormalizedFlight[] {
  return flights.filter((f) => {
    if (ctx.flightPreference === 'direct_only' && !f.is_direct) return false;
    if (ctx.avoidEarlyFlights && parseInt(f.departure_time.slice(0, 2), 10) < 7) return false;
    if (ctx.budgetEur > 0 && f.price_eur > ctx.budgetEur * 0.50) return false;
    if (ctx.maxTravelHours && f.duration_minutes > ctx.maxTravelHours * 60) return false;
    if (ctx.mobility === 'limited' && f.stops_count > 1) return false;
    return true;
  });
}

// ── Response normalizer ────────────────────────────────────────────────────────

const CABIN_CLASS_LABEL: Record<CabinClass, string> = {
  CABIN_CLASS_ECONOMY: 'economy',
  CABIN_CLASS_PREMIUM_ECONOMY: 'premium_economy',
  CABIN_CLASS_BUSINESS: 'business',
  CABIN_CLASS_FIRST: 'first',
};

function normalizeResponse(
  data: Record<string, unknown>,
  ctx: TripContext,
  affiliateId: string | null,
  cabinClass: CabinClass = 'CABIN_CLASS_ECONOMY',
): NormalizedFlight[] {
  const itineraries = (data.itineraries as unknown[]) ?? [];
  const legs = (data.legs as Record<string, unknown>) ?? {};
  const segments = (data.segments as Record<string, unknown>) ?? {};
  const carriers = (data.carriers as Record<string, unknown>) ?? {};
  const places = (data.places as Record<string, unknown>) ?? {};
  const adults = getAdultsCount(ctx);
  const date = ctx.startDate ?? '';

  const result: NormalizedFlight[] = [];

  for (const raw of itineraries) {
    try {
      const it = raw as Record<string, unknown>;
      const legIds = it.legIds as string[];
      const leg = legs[legIds?.[0]] as Record<string, unknown>;
      if (!leg) continue;

      const segmentIds = (leg.segmentIds as string[]) ?? [];
      const firstSegment = segments[segmentIds[0]] as Record<string, unknown>;
      if (!firstSegment) continue;

      const carrier = carriers[firstSegment.marketingCarrierId as string] as Record<string, unknown>;
      const originPlace = places[leg.originPlaceId as string] as Record<string, unknown>;
      const destPlace = places[leg.destinationPlaceId as string] as Record<string, unknown>;

      const pricingOptions = it.pricingOptions as Array<Record<string, unknown>>;
      const prices = (pricingOptions ?? [])
        .map((o) => parseFloat((o.price as Record<string, string>)?.amount ?? ''))
        .filter((n) => !isNaN(n) && n > 0);
      if (!prices.length) continue;
      const price_eur = Math.round(Math.min(...prices));
      if (price_eur <= 0) continue;

      const layovers = segmentIds
        .slice(0, -1)
        .map((sid) => {
          const seg = segments[sid] as Record<string, unknown>;
          return (places[seg?.destinationPlaceId as string] as Record<string, unknown>)?.iata as string;
        })
        .filter((iata): iata is string => Boolean(iata));

      const fromIata = (originPlace?.iata as string) ?? '';
      const toIata = (destPlace?.iata as string) ?? '';
      const stopCount = (leg.stopCount as number) ?? Math.max(0, segmentIds.length - 1);

      result.push({
        provider: 'skyscanner',
        flight_number: `${(carrier?.iata as string) ?? ''}${(firstSegment.flightNumber as string) ?? ''}`,
        operator: (carrier?.name as string) ?? 'Unknown Airline',
        from_iata: fromIata,
        to_iata: toIata,
        departure_time: formatTime(firstSegment.departureDateTime as string),
        arrival_time: formatTime(leg.arrivalDateTime as string),
        departure_datetime: (firstSegment.departureDateTime as string) ?? '',
        arrival_datetime: (leg.arrivalDateTime as string) ?? '',
        duration_minutes: (leg.durationInMinutes as number) ?? 0,
        stops_count: stopCount,
        is_direct: stopCount === 0,
        layover_airports: layovers,
        price_eur,
        cabin_class: CABIN_CLASS_LABEL[cabinClass],
        booking_url: buildAffiliateLink({
          fromIata, toIata, date, adults,
          cabinClass: 'CABIN_CLASS_ECONOMY',
          affiliateId,
          returnDate: ctx.endDate ?? undefined,
        }),
        is_estimated: false,
      });
    } catch (err) {
      console.warn('[skyscanner] skipped malformed itinerary:', err);
    }
  }

  return result.sort((a, b) => a.price_eur - b.price_eur);
}

// ── HTTP helpers ───────────────────────────────────────────────────────────────

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries = 3,
): Promise<Response> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const res = await fetch(url, options);
      if (![502, 503, 504].includes(res.status)) return res;
      await sleep(1000 * (i + 1));
    } catch (err) {
      if (i === maxRetries - 1) throw err;
      await sleep(1000 * (i + 1));
    }
  }
  throw new Error('Max retries exceeded');
}

async function pollSession(
  sessionToken: string,
  apiKey: string,
  maxAttempts = 10,
  intervalMs = 1000,
): Promise<Record<string, unknown> | null> {
  let attempts = 0;
  let rateLimitRetries = 0;
  while (attempts < maxAttempts) {
    const res = await fetchWithRetry(
      `https://partners.api.skyscanner.net/apiservices/v3/flights/live/search/poll/${sessionToken}`,
      { method: 'POST', headers: { 'x-api-key': apiKey } },
    );
    if (!res.ok) {
      if (res.status === 429) {
        if (rateLimitRetries >= 3) {
          console.warn('[skyscanner] rate limit retries exceeded, aborting poll');
          return null;
        }
        rateLimitRetries++;
        await sleep(intervalMs * 3);
        continue;
      }
      console.warn('[skyscanner] poll failed with status:', res.status);
      return null;
    }
    attempts++;
    const data = await res.json() as Record<string, unknown>;
    if (data.status === 'RESULT_STATUS_COMPLETE') return data;
    if (data.status === 'RESULT_STATUS_INCOMPLETE') {
      if (attempts < maxAttempts) await sleep(intervalMs);
      continue;
    }
    return data;
  }
  console.warn(`[skyscanner] poll timed out after ${maxAttempts} attempts`);
  return null;
}

// ── Core search ────────────────────────────────────────────────────────────────

async function searchFromAirport(
  fromIata: string,
  toIata: string,
  ctx: TripContext,
  affiliateId: string | null,
  apiKey: string | undefined,
): Promise<NormalizedFlight[]> {
  if (!apiKey) return applyPostFetchFilters(getMockFlights(fromIata, toIata, ctx, affiliateId), ctx);

  const key = buildFlightCacheKey(fromIata, toIata, ctx, affiliateId);
  // Cache raw (unfiltered) results — filters depend on per-user ctx fields.
  // Mock fallbacks are returned via .catch() so they are NEVER written to cache;
  // a failed API call will retry the real API on the next request.
  const raw = await cachedFetch<NormalizedFlight[]>('skyscanner', key, 15 * 60, async () => {
    const query = ctx.isMultiCity && ctx.destinations?.length
      ? buildMultiCityQuery(fromIata, ctx.destinations, ctx)
      : translateFilters(fromIata, toIata, ctx);

    const createRes = await fetchWithRetry(
      'https://partners.api.skyscanner.net/apiservices/v3/flights/live/search/create',
      {
        method: 'POST',
        headers: { 'x-api-key': apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      },
    );

    if (!createRes.ok) {
      throw new Error(`[skyscanner] create failed: ${createRes.status} ${fromIata}→${toIata}`);
    }

    const createData = await createRes.json() as Record<string, unknown>;
    const sessionToken = createData.sessionToken as string;
    if (!sessionToken) throw new Error(`[skyscanner] no session token for ${fromIata}→${toIata}`);

    const pollData = await pollSession(sessionToken, apiKey);
    if (!pollData) throw new Error(`[skyscanner] poll returned null for ${fromIata}→${toIata}`);

    const result = normalizeResponse(pollData, ctx, affiliateId, query.cabinClass);
    if (result.length === 0) throw new Error(`[skyscanner] empty response for ${fromIata}→${toIata}`);
    return result;
  }).catch((err) => {
    console.warn('[skyscanner] API search failed, falling back to mock:', err instanceof Error ? err.message : err);
    return getMockFlights(fromIata, toIata, ctx, affiliateId);
  });
  return applyPostFetchFilters(raw, ctx);
}

// ── Parallel multi-airport search (public) ────────────────────────────────────

export async function searchFlightsAllAirports(
  ctx: TripContext,
  destinationIata: string,
  affiliateId: string | null,
): Promise<NormalizedFlight[]> {
  let origins: string[] = [];

  if (ctx.originLat != null && ctx.originLng != null) {
    const candidates = await getAirportCandidates(
      ctx.originLat,
      ctx.originLng,
      ctx.maxTravelHours ?? 4,
    );
    origins = candidates.map((c) => c.iata);
  }

  if (!origins.length && ctx.departureAirport) origins = [ctx.departureAirport];
  if (!origins.length) {
    console.warn('[skyscanner] no origin airport available, skipping flight search');
    return [];
  }

  const apiKey = Deno.env.get('SKYSCANNER_API_KEY');
  const searchOrigins = apiKey ? origins : origins.slice(0, 1);

  const results = await Promise.all(
    searchOrigins.map((iata) => searchFromAirport(iata, destinationIata, ctx, affiliateId, apiKey)),
  );

  return results.flatMap((r) => r);
}

// ── Destination IATA resolver (public) ────────────────────────────────────────

export async function resolveDestinationIata(
  destinationName: string,
  destinationCountry: string,
): Promise<string> {
  // 1. Exact city match
  const { data: byCity } = await supabase
    .from('airports')
    .select('iata')
    .ilike('city', destinationName)
    .ilike('country', destinationCountry)
    .limit(1)
    .maybeSingle();
  if (byCity?.iata) return byCity.iata as string;

  // 2. Fuzzy name match
  const { data: byName } = await supabase
    .from('airports')
    .select('iata')
    .ilike('name', `%${destinationName}%`)
    .limit(1)
    .maybeSingle();
  if (byName?.iata) return byName.iata as string;

  // 3. Claude fallback for unknown destinations
  try {
    const res = await callClaude({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 10,
      messages: [{
        role: 'user',
        content: `What is the main international airport IATA code for ${destinationName}, ${destinationCountry}? Reply with ONLY the 3-letter IATA code, nothing else.`,
      }],
    });
    const iata = res.content[0].text.trim().toUpperCase();
    if (/^[A-Z]{3}$/.test(iata)) return iata;
  } catch { /* fall through */ }

  const fallback = destinationName.substring(0, 3).toUpperCase();
  console.warn(`[skyscanner] IATA resolution failed for "${destinationName}", using fallback "${fallback}"`);
  return fallback;
}

// ── NormalizedFlight → TransportOption (public) ───────────────────────────────

export function normalizedFlightToTransport(f: NormalizedFlight): TransportOption {
  const via = f.layover_airports.length ? ` via ${f.layover_airports.join(', ')}` : '';
  return {
    provider: f.provider,
    title: `${f.operator} ${f.flight_number} · ${f.from_iata}→${f.to_iata}${via}`,
    mode: 'flight',
    price_eur: f.price_eur,
    duration_minutes: f.duration_minutes,
    is_direct: f.is_direct,
    departs_after: f.departure_time,
    booking_url: f.booking_url,
    flight_number: f.flight_number,
    operator: f.operator,
    from_iata: f.from_iata,
    to_iata: f.to_iata,
    departure_datetime: f.departure_datetime ?? undefined,
    arrival_datetime: f.arrival_datetime ?? undefined,
    stops_count: f.stops_count,
    layover_airports: f.layover_airports,
    is_estimated: f.is_estimated,
  };
}
