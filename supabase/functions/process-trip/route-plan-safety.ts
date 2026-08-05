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
/**
 * Generic placeholder endpoints — matched by EXACT normalized value (not substring), so
 * meaningful names that merely contain a generic word ("Berlin Hauptbahnhof", "Vienna
 * International Airport", "Hotel Aurora") are still accepted.
 */
const PLACEHOLDER_ENDPOINTS = new Set([
  'origin', 'destination', 'home', 'your home', 'hotel', 'the hotel', 'your hotel',
  'hotel address', 'accommodation', 'your accommodation', 'airport', 'the airport',
  'departure airport', 'arrival airport', 'destination airport', 'station', 'the station',
  'train station', 'bus station', 'arrival station', 'departure station', 'terminal',
  'the terminal', 'city centre', 'city center', 'downtown', 'pickup point', 'pick-up point',
  'drop-off point', 'drop off point', 'start', 'end', 'from', 'to', 'unknown', 'tbd',
  'n/a', 'na', 'none', 'null', 'undefined',
]);

// ── small pure helpers ────────────────────────────────────────────────────────
function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function toStrOrNull(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : null;
}

/**
 * Deterministic endpoint normalization for placeholder comparison ONLY: lowercase,
 * normalize apostrophes, collapse whitespace, strip harmless leading/trailing
 * punctuation. No fuzzy matching.
 */
function normalizeEndpoint(s: string): string {
  return s
    .toLowerCase()
    .replace(/[‘’′`´]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}
/** True if the value is a generic placeholder endpoint (or not a usable string). */
export function isPlaceholderEndpoint(v: unknown): boolean {
  if (typeof v !== 'string') return true;
  const n = normalizeEndpoint(v);
  if (n === '') return true;
  return PLACEHOLDER_ENDPOINTS.has(n);
}

// Coordinate validation — a coordinate must be a real finite number in range. Missing,
// null, non-finite, out-of-range, or string values are NEVER coerced to 0 (which would
// invent a Gulf-of-Guinea location); legitimate numeric 0 stays valid.
function isValidLatitude(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= -90 && v <= 90;
}
function isValidLongitude(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= -180 && v <= 180;
}
/** Validated origin coordinates, or null (fail closed) — never fabricated as 0,0. */
export function validateOriginCoords(
  ctx: RouteAssemblyContext,
): { lat: number; lng: number } | null {
  if (!isValidLatitude(ctx.originLat) || !isValidLongitude(ctx.originLng)) return null;
  return { lat: ctx.originLat, lng: ctx.originLng };
}

/**
 * Sum validated local-leg prices in integer CENTS to avoid float artifacts and overflow.
 * Rounding policy: Math.round(price * 100) (half rounds up; note 10.005 → 1000 cents /
 * €10.00 due to binary float). Returns null (reject the route) on any non-finite/negative
 * price or if conversion/accumulation leaves the safe-integer range. Euros = cents / 100.
 */
export function sumGroundCostEur(prices: number[]): number | null {
  let cents = 0;
  for (const p of prices) {
    if (typeof p !== 'number' || !Number.isFinite(p) || p < 0) return null;
    const c = Math.round(p * 100);
    if (!Number.isSafeInteger(c)) return null;
    cents += c;
    if (!Number.isSafeInteger(cents)) return null;
  }
  return cents / 100;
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
  if (t === '' || isPlaceholderEndpoint(t)) return null;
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

  // Endpoints must be non-empty AND not generic placeholders (rejected everywhere,
  // including intermediate/continuity endpoints).
  const from = typeof raw.from === 'string' ? raw.from.trim() : '';
  const to = typeof raw.to === 'string' ? raw.to.trim() : '';
  if (from === '' || to === '') return null;
  if (isPlaceholderEndpoint(from) || isPlaceholderEndpoint(to)) return null;

  // ISO datetimes are the source of truth. Display times are DERIVED from the literal
  // local hour/minute in the ISO string (never from machine-timezone conversion), so a
  // persisted display time can never contradict its datetime.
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
    departure_time: isoToHHMM(departure_datetime),
    arrival_time: isoToHHMM(arrival_datetime),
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
 * inserted between them. Fails unless: origin coordinates are valid, anchors are
 * meaningful, the main leg is usable, EVERY supplied local entry validates, both groups
 * are non-empty/anchored/continuous, the whole chain is chronologically valid in absolute
 * time, and the ground-cost total is currency-safe. Summary is recomputed from the chain.
 */
export function assembleRoutePlan(
  raw: unknown,
  facts: RoutePlannerFacts,
  ctx: RouteAssemblyContext,
): SanitizedRoutePlan | null {
  if (!isObject(raw)) return null;

  // Real origin coordinates required — never fabricated as 0,0.
  const coords = validateOriginCoords(ctx);
  if (!coords) return null;

  const anchors = computeAnchors(facts, ctx);
  if (!anchors) return null;

  const main = buildMainTransportSegment(facts, anchors);
  if (!main) return null;

  // Both groups must be arrays with at least one entry, and EVERY supplied entry must
  // validate — a single malformed/unsupported entry fails the whole route (no silent drop).
  if (!Array.isArray(raw.local_segments_before) || !Array.isArray(raw.local_segments_after)) return null;
  const rawBefore = raw.local_segments_before;
  const rawAfter = raw.local_segments_after;
  if (rawBefore.length === 0 || rawAfter.length === 0) return null;

  const beforeMapped = rawBefore.map((s) => sanitizeLocalSegment(s));
  const afterMapped = rawAfter.map((s) => sanitizeLocalSegment(s));
  if (beforeMapped.some((s) => s === null) || afterMapped.some((s) => s === null)) return null;
  const before = beforeMapped as SanitizedSegment[];
  const after = afterMapped as SanitizedSegment[];

  if (!validateGroup(before, anchors.origin, anchors.mainDeparture)) return null;
  if (!validateGroup(after, anchors.mainArrival, anchors.hotel)) return null;

  const ordered: SanitizedSegment[] = [...before, main, ...after];
  ordered.forEach((s, i) => {
    s.segment_number = i + 1;
  });

  if (!validateChronology(ordered)) return null;

  // Ground cost = validated local legs only (excludes the main ticket price), summed in
  // integer cents. A non-finite/overflowing total fails the whole route.
  const total_ground_cost_eur = sumGroundCostEur([...before, ...after].map((s) => s.price_eur));
  if (total_ground_cost_eur === null) return null;

  const firstDep = strictIsoToMs(ordered[0].departure_datetime) as number;
  const lastArr = strictIsoToMs(ordered[ordered.length - 1].arrival_datetime) as number;

  return {
    origin: { name: anchors.origin, lat: coords.lat, lng: coords.lng },
    segments: ordered,
    summary: {
      // Wall-clock difference across the whole chain — includes gaps, not a sum of legs.
      total_duration_minutes: Math.round((lastArr - firstDep) / 60000),
      total_ground_cost_eur,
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

// ── persistence control (dependency-injected, unit-testable) ─────────────────
// The executor performs the actual DB update. It is injected so the control logic can be
// tested without Supabase. It may either resolve to `{ error }` OR throw/reject — both are
// contained. The logger only ever receives a short, safe string (bundle id + normalized
// message); it never receives the update payload, prompts, tokens, or personal data.
//
// The return type is `PromiseLike`, NOT `Promise`: the production Supabase PostgREST
// builder (`supabase.from(...).update(...).eq(...)`) implements only `PromiseLike` (a
// `then` method) — it lacks `catch`/`finally`/`Symbol.toStringTag`, so it is not assignable
// to `Promise`. `persistRouteState` uses `await exec(...)`, which fully supports PromiseLike
// (including rejection), so the builder can be passed directly with no wrapper.
export type PersistResult = { error: { message?: string | null } | null } | null | void;
export type PersistExecutor = (
  bundleId: string,
  update: Record<string, unknown>,
) => PromiseLike<PersistResult>;

export type SafeLogger = (message: string) => void;

const defaultSafeLogger: SafeLogger = (message) => console.error('[route-plan]', message);

/** Normalize any error-ish value into a short, safe message string (no payloads/secrets). */
function safeErrorMessage(e: unknown): string {
  let msg = '';
  if (typeof e === 'string') msg = e;
  else if (e instanceof Error) msg = e.message;
  else if (e && typeof e === 'object' && typeof (e as { message?: unknown }).message === 'string') {
    msg = (e as { message: string }).message;
  }
  if (!msg) msg = 'unknown error';
  return msg.length > 200 ? msg.slice(0, 200) : msg;
}

/**
 * Run ONE persistence update through the executor and CONTAIN every failure. Returns true
 * only when the update succeeds; returns false (never throws) when the executor resolves to
 * an error or throws. Logs exactly one concise, safe message on failure.
 */
export async function persistRouteState(
  exec: PersistExecutor,
  bundleId: string,
  update: Record<string, unknown>,
  logger: SafeLogger = defaultSafeLogger,
): Promise<boolean> {
  try {
    const res = await exec(bundleId, update);
    if (res && typeof res === 'object' && 'error' in res && res.error) {
      logger(`route persist failed for bundle ${bundleId} - ${safeErrorMessage(res.error)}`);
      return false;
    }
    return true;
  } catch (err) {
    logger(`route persist threw for bundle ${bundleId} - ${safeErrorMessage(err)}`);
    return false;
  }
}

/**
 * Persist the final outcome for one bundle and contain all failures (never throws, never
 * retries indefinitely — at most two contained writes):
 *   • plan === null  → write the failure/clear state.
 *   • plan present   → write the success state; if that write fails, make ONE contained
 *                      failure-clear attempt so the row can't remain stale/pending.
 * Returns true only when the success write itself succeeded.
 */
export async function persistRouteOutcome(
  exec: PersistExecutor,
  bundleId: string,
  plan: SanitizedRoutePlan | null,
  logger: SafeLogger = defaultSafeLogger,
): Promise<boolean> {
  if (plan === null) {
    return await persistRouteState(exec, bundleId, buildFailureUpdate(), logger);
  }
  const ok = await persistRouteState(exec, bundleId, buildSuccessUpdate(plan), logger);
  if (ok) return true;
  // Success write failed — attempt exactly one contained failure-clear. Its own failure is
  // contained by persistRouteState and does not escape.
  await persistRouteState(exec, bundleId, buildFailureUpdate(), logger);
  return false;
}
