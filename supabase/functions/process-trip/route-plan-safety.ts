// Route-plan safety: assemble a door-to-door route plan that is ALWAYS an estimate.
//
// Design (second independent review of PR #8):
//   • A route plan is a complete door-to-door CHAIN: one or more validated local legs
//     BEFORE a single deterministic MAIN transport leg, then one or more validated
//     local legs AFTER it. The app builds the four anchor strings (origin, main
//     departure, main arrival, hotel) from real bundle/context fields and the model
//     must connect them exactly.
//   • EVERY persisted segment is `source: 'estimated'`, `is_estimated: true`. There is
//     no "confirmed" provenance: a provider search result is not a booking. Whether the
//     underlying transport search was mock or live is preserved by the bundle's own
//     `transport_is_estimated` column, never by the route-plan `source` field.
//   • The model controls nothing that is trusted: it supplies only local legs, and each
//     is strictly validated. Its notes, warnings, operators, prices-as-text, and URLs are
//     discarded. If the door-to-door chain is not complete, continuous, and chronologically
//     valid, assembly FAILS closed (caller persists route_plan:null, route_status:'failed').
//
// Pure module: no imports, no I/O — trivially unit-testable and runnable under Bun and Deno.

/** Trusted, provider-supplied transport facts copied from the selected bundle. */
export interface RoutePlannerFacts {
  /** Real normalized transport mode from the selected bundle: flight/train/bus/ferry. */
  mode: string | null;
  operator: string | null;
  flightNumber: string | null;
  fromIata: string | null;
  toIata: string | null;
  departureDatetime: string | null;
  arrivalDatetime: string | null;
  priceEur: number | null;
  /** Only a booking/search URL already supplied by the trusted pipeline. */
  bookingUrl: string | null;
  stayTitle: string | null;
}

/** Non-transport context needed to anchor the route app-side. */
export interface RouteAssemblyContext {
  originName: string | null;
  originLat: number | null;
  originLng: number | null;
  departureAirport: string | null;
}

/** Application-controlled anchor strings the model must connect exactly. */
export interface Anchors {
  origin: string;
  mainDeparture: string;
  mainArrival: string;
  hotel: string;
}

export interface SanitizedSegment {
  segment_number: number;
  type: string;
  mode: string;
  from: string;
  to: string;
  /** Strict "HH:MM" display time derived from the datetime. */
  departure_time: string;
  arrival_time: string;
  /** Strict, full ISO-8601 (with Z/offset). Present on EVERY segment. */
  departure_datetime: string;
  arrival_datetime: string;
  duration_minutes: number;
  price_eur: number;
  operator: string | null;
  flight_number: string | null;
  /** Only the deterministic main leg ever carries the single trusted URL. */
  booking_url: string | null;
  /** Model notes are discarded — always null. */
  notes: null;
  /** ALWAYS estimated — a route plan is never a confirmed booking. */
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
}

/** The only warning we ever persist — app-controlled, not model text. */
export const STANDARD_ROUTE_WARNING =
  'Route times and local transfers are estimates. Check provider details before travel.';

/** Modes accepted for the trusted MAIN leg (matches TransportOption.mode). */
const TRUSTED_MODES = ['flight', 'train', 'bus', 'ferry'];
/** Local ground modes the frontend can render. */
const LOCAL_GROUND_MODES = ['bus', 'train', 'shuttle', 'ferry', 'taxi', 'metro', 'subway'];
/** Values that are placeholders, never meaningful anchors. */
const PLACEHOLDER_ANCHORS = new Set([
  '', 'origin', 'destination', 'the hotel', 'hotel', 'unknown', 'n/a', 'none', 'null',
  'undefined', 'the airport', 'airport', 'home',
]);

// ── small pure helpers ────────────────────────────────────────────────────────
function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function toStrOrNull(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : null;
}
function toFinite(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

const HHMM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
/** Strict "HH:MM" 24h display time. Rejects blanks, "24:00", "25:99", dates, free text. */
export function isValidHHMM(v: unknown): v is string {
  return typeof v === 'string' && HHMM_RE.test(v.trim());
}

function isLeapYear(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}
function daysInMonth(y: number, m: number): number {
  return [31, isLeapYear(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
}

const ISO_RE =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|[+-]\d{2}:\d{2})$/;
/**
 * Strict ISO-8601 → epoch milliseconds, or null. Components are validated MANUALLY
 * (month/day incl. leap years, hour/minute/second ranges, offset range) BEFORE Date
 * parsing, because `new Date()` silently normalizes impossible timestamps like
 * 2026-02-30 or 24:00. Requires an explicit `Z` or ±HH:MM offset — rejects date-only,
 * timezone-less, and locale-formatted values.
 */
export function strictIsoToMs(v: unknown): number | null {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  const m = ISO_RE.exec(s);
  if (!m) return null;
  const year = +m[1];
  const month = +m[2];
  const day = +m[3];
  const hour = +m[4];
  const minute = +m[5];
  const second = m[6] !== undefined ? +m[6] : 0;
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  if (hour > 23) return null; // also rejects 24:00
  if (minute > 59) return null;
  if (second > 59) return null;
  const offset = m[8];
  if (offset !== 'Z') {
    const oh = +offset.slice(1, 3);
    const om = +offset.slice(4, 6);
    if (oh > 14) return null;
    if (om > 59) return null;
    if (oh === 14 && om !== 0) return null; // max is ±14:00
  }
  const ms = new Date(s).getTime();
  return Number.isFinite(ms) ? ms : null;
}

function isoToHHMM(iso: string): string {
  const m = iso.match(/T(\d{2}:\d{2})/);
  return m ? m[1] : '';
}

/**
 * Normalize a trusted booking URL ONCE. Accepts only well-formed http/https; trims;
 * rejects empty/whitespace/malformed/non-HTTP (ftp:, javascript:, …). Returns the
 * deliberately normalized `URL.toString()`.
 */
export function normalizeTrustedUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const t = raw.trim();
  if (t === '') return null;
  let u: URL;
  try {
    u = new URL(t);
  } catch {
    return null;
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
  return u.toString();
}

/** Deterministic anchor comparison: trim, lowercase, collapse whitespace. No fuzzy match. */
export function normalizeAnchor(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ');
}
function anchorsEqual(a: string, b: string): boolean {
  return normalizeAnchor(a) === normalizeAnchor(b);
}

/** A meaningful (non-placeholder) trimmed anchor value, or null. */
function cleanAnchor(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  if (t === '') return null;
  if (PLACEHOLDER_ANCHORS.has(t.toLowerCase())) return null;
  return t;
}

/**
 * ONE semantic type/mode pair validator — type and mode are never validated
 * independently. Local legs are ground/walking only. Rejects flight, wait, and any
 * incompatible pair (walking+taxi, ground+flight, flight+metro, wait+taxi, …).
 */
export function isValidLocalTypeModePair(type: unknown, mode: unknown): boolean {
  const t = typeof type === 'string' ? type.trim().toLowerCase() : '';
  const m = typeof mode === 'string' ? mode.trim().toLowerCase() : '';
  if (t === 'walking') return m === 'walk';
  if (t === 'ground') return LOCAL_GROUND_MODES.includes(m);
  return false;
}

/**
 * Build the four application-controlled anchors from real bundle/context fields.
 * Returns null (fail closed) if any anchor is missing or a generic placeholder.
 */
export function computeAnchors(
  facts: RoutePlannerFacts,
  ctx: RouteAssemblyContext,
): Anchors | null {
  const origin = cleanAnchor(ctx.originName);
  const mainDeparture = cleanAnchor(facts.fromIata) ?? cleanAnchor(ctx.departureAirport);
  const mainArrival = cleanAnchor(facts.toIata);
  const hotel = cleanAnchor(facts.stayTitle);
  if (!origin || !mainDeparture || !mainArrival || !hotel) return null;
  return { origin, mainDeparture, mainArrival, hotel };
}

/**
 * Build the deterministic MAIN transport segment from trusted facts. Fails (null) unless
 * it has a recognized mode, a strict chronological ISO datetime pair yielding a positive
 * duration, and a finite non-negative price. from/to come from the validated anchors —
 * never a placeholder. The model has zero influence over any field here.
 */
export function buildMainTransportSegment(
  facts: RoutePlannerFacts,
  anchors: Anchors,
): SanitizedSegment | null {
  const mode = typeof facts.mode === 'string' ? facts.mode.trim().toLowerCase() : '';
  if (!TRUSTED_MODES.includes(mode)) return null;

  const depMs = strictIsoToMs(facts.departureDatetime);
  const arrMs = strictIsoToMs(facts.arrivalDatetime);
  if (depMs === null || arrMs === null) return null;
  if (arrMs <= depMs) return null;
  const duration_minutes = Math.round((arrMs - depMs) / 60000);
  if (duration_minutes <= 0) return null;

  const price = facts.priceEur;
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) return null;

  const departure_datetime = (facts.departureDatetime as string).trim();
  const arrival_datetime = (facts.arrivalDatetime as string).trim();

  return {
    segment_number: 0, // renumbered during assembly
    type: mode === 'flight' ? 'flight' : 'ground',
    mode,
    from: anchors.mainDeparture,
    to: anchors.mainArrival,
    departure_time: isoToHHMM(departure_datetime),
    arrival_time: isoToHHMM(arrival_datetime),
    departure_datetime,
    arrival_datetime,
    duration_minutes,
    price_eur: price,
    operator: toStrOrNull(facts.operator),
    flight_number: toStrOrNull(facts.flightNumber),
    booking_url: normalizeTrustedUrl(facts.bookingUrl),
    notes: null,
    source: 'estimated',
    is_estimated: true,
  };
}

/**
 * Validate & sanitize ONE model-produced local leg. Returns null for any malformed leg
 * (which is dropped). Local legs carry no operator/notes/URL and are always estimated.
 */
export function sanitizeLocalSegment(raw: unknown): SanitizedSegment | null {
  if (!isObject(raw)) return null;

  const n = raw.segment_number;
  if (typeof n !== 'number' || !Number.isInteger(n) || n <= 0) return null;

  if (!isValidLocalTypeModePair(raw.type, raw.mode)) return null;
  const type = (raw.type as string).trim().toLowerCase();
  const mode = (raw.mode as string).trim().toLowerCase();

  const from = typeof raw.from === 'string' ? raw.from.trim() : '';
  const to = typeof raw.to === 'string' ? raw.to.trim() : '';
  if (from === '' || to === '') return null;

  const departure_time = typeof raw.departure_time === 'string' ? raw.departure_time.trim() : '';
  const arrival_time = typeof raw.arrival_time === 'string' ? raw.arrival_time.trim() : '';
  if (!isValidHHMM(departure_time) || !isValidHHMM(arrival_time)) return null;

  const departure_datetime = typeof raw.departure_datetime === 'string' ? raw.departure_datetime.trim() : '';
  const arrival_datetime = typeof raw.arrival_datetime === 'string' ? raw.arrival_datetime.trim() : '';
  const depMs = strictIsoToMs(departure_datetime);
  const arrMs = strictIsoToMs(arrival_datetime);
  if (depMs === null || arrMs === null) return null;
  if (arrMs <= depMs) return null;

  const duration = raw.duration_minutes;
  if (typeof duration !== 'number' || !Number.isFinite(duration) || duration <= 0) return null;

  // Price is a required number: walking may be 0, other local transport a positive
  // estimate. Missing/invalid price rejects the leg — never fabricated as €0.
  const price = raw.price_eur;
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) return null;

  return {
    segment_number: n,
    type,
    mode,
    from,
    to,
    departure_time,
    arrival_time,
    departure_datetime,
    arrival_datetime,
    duration_minutes: duration,
    price_eur: price,
    operator: null,
    flight_number: null,
    booking_url: null,
    notes: null,
    source: 'estimated',
    is_estimated: true,
  };
}

/** A group must be non-empty, start at `startAnchor`, end at `endAnchor`, and be continuous. */
function validateGroup(
  segs: SanitizedSegment[],
  startAnchor: string,
  endAnchor: string,
): boolean {
  if (segs.length === 0) return false;
  if (!anchorsEqual(segs[0].from, startAnchor)) return false;
  if (!anchorsEqual(segs[segs.length - 1].to, endAnchor)) return false;
  for (let i = 1; i < segs.length; i++) {
    if (!anchorsEqual(segs[i - 1].to, segs[i].from)) return false;
  }
  return true;
}

/** Absolute-time chronology across the whole chain (works across midnight/timezones). */
function validateChronology(segs: SanitizedSegment[]): boolean {
  let prevArr = -Infinity;
  for (const s of segs) {
    const dep = strictIsoToMs(s.departure_datetime);
    const arr = strictIsoToMs(s.arrival_datetime);
    if (dep === null || arr === null) return false;
    if (arr <= dep) return false;
    if (dep < prevArr) return false; // next departure must be >= previous arrival
    prevArr = arr;
  }
  return true;
}

/**
 * Assemble a complete, grounded route plan, or null (fail closed). The model supplies
 * only `local_segments_before` and `local_segments_after`; the deterministic main leg is
 * inserted between them. Fails unless: anchors are meaningful, the main leg is usable,
 * both groups are non-empty/anchored/continuous, and the whole chain is chronologically
 * valid in absolute time. Summary is recomputed from the validated chain.
 */
export function assembleRoutePlan(
  raw: unknown,
  facts: RoutePlannerFacts,
  ctx: RouteAssemblyContext,
): SanitizedRoutePlan | null {
  if (!isObject(raw)) return null;

  const anchors = computeAnchors(facts, ctx);
  if (!anchors) return null;

  const main = buildMainTransportSegment(facts, anchors);
  if (!main) return null;

  const beforeRaw = Array.isArray(raw.local_segments_before) ? raw.local_segments_before : [];
  const afterRaw = Array.isArray(raw.local_segments_after) ? raw.local_segments_after : [];
  const before = beforeRaw
    .map((s) => sanitizeLocalSegment(s))
    .filter((s): s is SanitizedSegment => s !== null);
  const after = afterRaw
    .map((s) => sanitizeLocalSegment(s))
    .filter((s): s is SanitizedSegment => s !== null);

  if (!validateGroup(before, anchors.origin, anchors.mainDeparture)) return null;
  if (!validateGroup(after, anchors.mainArrival, anchors.hotel)) return null;

  const ordered: SanitizedSegment[] = [...before, main, ...after];
  ordered.forEach((s, i) => {
    s.segment_number = i + 1;
  });

  if (!validateChronology(ordered)) return null;

  const firstDep = strictIsoToMs(ordered[0].departure_datetime) as number;
  const lastArr = strictIsoToMs(ordered[ordered.length - 1].arrival_datetime) as number;

  return {
    origin: {
      name: anchors.origin,
      lat: toFinite(ctx.originLat, 0),
      lng: toFinite(ctx.originLng, 0),
    },
    segments: ordered,
    summary: {
      // Wall-clock difference across the whole chain — includes gaps, not a sum of legs.
      total_duration_minutes: Math.round((lastArr - firstDep) / 60000),
      // Ground cost = validated local legs only (excludes the main ticket price).
      total_ground_cost_eur: [...before, ...after].reduce((a, s) => a + s.price_eur, 0),
      must_leave_home_by: ordered[0].departure_time,
      arrives_hotel_at: ordered[ordered.length - 1].arrival_time,
      warnings: [STANDARD_ROUTE_WARNING],
    },
  };
}

/** Pure decision helper: a non-null plan is 'calculated', otherwise 'failed'. */
export function decideRouteStatus(plan: SanitizedRoutePlan | null): 'calculated' | 'failed' {
  return plan && plan.segments.length > 0 ? 'calculated' : 'failed';
}

// ── persistence update shapes (pure, unit-testable) ──────────────────────────
// Every route-derived DB field this PR could have written is explicitly cleared on both
// success and failure (this PR no longer produces timing-validator data). is_unavailable
// and unavailable_reason are NEVER touched by the route path.
//
// Column nullability (verified in migrations):
//   route_plan jsonb · route_status text · timing_validation jsonb · timing_warnings jsonb
//   total_journey_duration_minutes integer · requires_overnight_before_flight boolean(null)
//   must_leave_origin_by time · arrives_hotel_by time  — all nullable → cleared with null.
const CLEARED_ROUTE_DERIVED_FIELDS = {
  timing_validation: null,
  timing_warnings: null,
  total_journey_duration_minutes: null,
  requires_overnight_before_flight: null,
  must_leave_origin_by: null,
  arrives_hotel_by: null,
};

/** Failure update: preserve the bundle, clear all route-derived state, mark failed. */
export function buildFailureUpdate(): Record<string, unknown> {
  return {
    route_plan: null,
    route_status: 'failed',
    ...CLEARED_ROUTE_DERIVED_FIELDS,
  };
}

/** Success update: persist the validated plan, clear stale timing-validator fields. */
export function buildSuccessUpdate(plan: SanitizedRoutePlan): Record<string, unknown> {
  return {
    route_plan: plan,
    route_status: 'calculated',
    ...CLEARED_ROUTE_DERIVED_FIELDS,
  };
}
