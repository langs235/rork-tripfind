// Route-plan safety: sanitize/ground Claude-generated door-to-door route plans so
// model output can never be persisted or consumed as confirmed provider facts.
//
// Pure module (no imports, no I/O) so it is trivially unit-testable. Frontend
// `RouteSegment`/`RoutePlan` compatibility is preserved: numeric fields stay finite
// numbers (default 0) and time fields stay strings, so the existing route-plan UI
// (which calls .toFixed / formatDuration) cannot crash on sanitized output.

/** Trusted, provider-supplied transport facts passed INTO the route prompt. */
export interface RoutePlannerFacts {
  transportTitle: string | null;
  mode: string | null;
  operator: string | null;
  flightNumber: string | null;
  fromIata: string | null;
  toIata: string | null;
  departureDatetime: string | null;
  arrivalDatetime: string | null;
  stopsCount: number | null;
  layoverAirports: string[] | null;
  /** Whether the supplied transport itself is estimated (mock) vs live. */
  transportIsEstimated: boolean | null;
  priceEur: number | null;
  provider: string | null;
  /** Only a booking/search URL already supplied by the trusted pipeline. */
  bookingUrl: string | null;
  stayTitle: string | null;
}

export interface SanitizedSegment {
  segment_number: number;
  type: string;
  mode: string;
  from: string;
  to: string;
  departure_time: string;
  arrival_time: string;
  /** ISO datetimes if the model supplied valid ones, else null (frontend uses *_time). */
  departure_datetime: string | null;
  arrival_datetime: string | null;
  duration_minutes: number;
  price_eur: number;
  operator: string | null;
  flight_number: string | null;
  booking_url: string | null;
  notes: string | null;
  /** ALWAYS 'estimated' for model-created segments — never trusted from the model. */
  source: 'estimated';
  is_estimated: true;
}

export interface SanitizedRoutePlan {
  origin: { name: string; lat: number; lng: number };
  segments: SanitizedSegment[];
  summary: {
    total_duration_minutes: number;
    total_ground_cost_eur: number;
    must_leave_home_by: string;
    arrives_hotel_at: string;
    warnings: string[];
  };
  /** True: every segment here is model-estimated. Used to gate availability decisions. */
  all_estimated: true;
}

// ── small pure coercers ──────────────────────────────────────────────────────
function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function toStr(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback;
}
function toStrOrNull(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v : null;
}
function toFinite(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}
/** Return the string only if it parses to a finite date, else null. */
function toValidIsoOrNull(v: unknown): string | null {
  if (typeof v !== 'string' || v.trim() === '') return null;
  return Number.isFinite(new Date(v).getTime()) ? v : null;
}

function sanitizeSegment(
  raw: unknown,
  trustedBookingUrls: string[],
  index: number,
): SanitizedSegment | null {
  // Drop malformed (non-object) segments rather than crashing downstream.
  if (!isObject(raw)) return null;

  // Booking URL: keep ONLY if it exactly matches a trusted, pipeline-supplied URL.
  // Any model-invented URL is dropped to null.
  const rawUrl = raw.booking_url;
  const booking_url =
    typeof rawUrl === 'string' && trustedBookingUrls.includes(rawUrl) ? rawUrl : null;

  return {
    segment_number: toFinite(raw.segment_number, index + 1),
    type: toStr(raw.type, 'ground'),
    mode: toStr(raw.mode, ''),
    from: toStr(raw.from, ''),
    to: toStr(raw.to, ''),
    departure_time: toStr(raw.departure_time, ''),
    arrival_time: toStr(raw.arrival_time, ''),
    departure_datetime: toValidIsoOrNull(raw.departure_datetime),
    arrival_datetime: toValidIsoOrNull(raw.arrival_datetime),
    duration_minutes: toFinite(raw.duration_minutes, 0),
    price_eur: toFinite(raw.price_eur, 0),
    operator: toStrOrNull(raw.operator),
    flight_number: toStrOrNull(raw.flight_number),
    booking_url,
    notes: toStrOrNull(raw.notes),
    source: 'estimated', // enforced regardless of what the model returned
    is_estimated: true,
  };
}

/**
 * Sanitize a raw parsed route plan. Returns null if the top-level value is not an
 * object. All surviving segments are forced to `source: 'estimated'`, invented
 * booking URLs are removed, and numeric fields are finite so the frontend cannot
 * crash. Malformed segments are dropped.
 */
export function sanitizeRoutePlan(
  raw: unknown,
  trustedBookingUrls: string[] = [],
): SanitizedRoutePlan | null {
  if (!isObject(raw)) return null;

  const rawSegments = Array.isArray(raw.segments) ? raw.segments : [];
  const segments = rawSegments
    .map((s, i) => sanitizeSegment(s, trustedBookingUrls, i))
    .filter((s): s is SanitizedSegment => s !== null);

  const rawOrigin = isObject(raw.origin) ? raw.origin : {};
  const rawSummary = isObject(raw.summary) ? raw.summary : {};
  const rawWarnings = Array.isArray(rawSummary.warnings) ? rawSummary.warnings : [];

  return {
    origin: {
      name: toStr(rawOrigin.name, ''),
      lat: toFinite(rawOrigin.lat, 0),
      lng: toFinite(rawOrigin.lng, 0),
    },
    segments,
    summary: {
      total_duration_minutes: toFinite(rawSummary.total_duration_minutes, 0),
      total_ground_cost_eur: toFinite(rawSummary.total_ground_cost_eur, 0),
      must_leave_home_by: toStr(rawSummary.must_leave_home_by, ''),
      arrives_hotel_at: toStr(rawSummary.arrives_hotel_at, ''),
      warnings: rawWarnings.filter((w): w is string => typeof w === 'string'),
    },
    all_estimated: true,
  };
}

/**
 * Segments usable for timing validation: only those with BOTH a valid ISO
 * departure and arrival datetime. Prevents NaN dates from reaching the validator.
 * (Model output usually supplies HH:MM `*_time`, not ISO `*_datetime`, so this is
 * typically empty — which is safe.)
 */
export function timingReadySegments(plan: SanitizedRoutePlan): Array<{
  segment_number: number;
  type: string;
  mode: string;
  from: string;
  to: string;
  departure_datetime: string;
  arrival_datetime: string;
  duration_minutes: number;
  is_estimated: true;
}> {
  return plan.segments
    .filter((s) => s.departure_datetime !== null && s.arrival_datetime !== null)
    .map((s) => ({
      segment_number: s.segment_number,
      type: s.type,
      mode: s.mode,
      from: s.from,
      to: s.to,
      departure_datetime: s.departure_datetime as string,
      arrival_datetime: s.arrival_datetime as string,
      duration_minutes: s.duration_minutes,
      is_estimated: true as const,
    }));
}
