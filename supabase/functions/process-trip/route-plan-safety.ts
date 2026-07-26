// Route-plan safety: assemble/ground door-to-door route plans so model output can
// never be persisted or consumed as confirmed provider facts.
//
// Design (per independent review of PR #8):
//   • The MAIN transport leg (flight/train/bus/ferry) is constructed DETERMINISTICALLY
//     in application code from the trusted, selected-bundle facts — the model never
//     produces, renames, retimes, or reprices it. Only that segment may be
//     `source: 'confirmed'`, and only when the trusted transport itself is not
//     estimated (`transportIsEstimated === false`).
//   • The model produces ONLY the surrounding local/door-to-door legs, which are
//     ALWAYS `source: 'estimated'`. Every such leg is strictly validated; malformed
//     legs are dropped, not coerced into blank rows.
//
// Pure module (type-only imports, no I/O) so it is trivially unit-testable and
// runnable under both Deno and Bun. Frontend `RouteSegment`/`RoutePlan` compatibility
// is preserved: display time fields stay strings, numeric fields the frontend calls
// `.toFixed`/`formatDuration` on stay finite (or null, which the frontend's `> 0`
// guards treat as "hidden"), so the route-plan UI cannot crash on this output.

import type {
  TimingSegment,
  SegmentType,
  TransportMode,
} from './timing-validator.ts';

/** Trusted, provider-supplied transport facts passed INTO the route pipeline. */
export interface RoutePlannerFacts {
  transportTitle: string | null;
  /** Real normalized transport mode from the selected bundle: flight/train/bus/ferry. */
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
  /** Duration of the trusted main leg (minutes), if known. */
  durationMinutes: number | null;
  provider: string | null;
  /** Only a booking/search URL already supplied by the trusted pipeline. */
  bookingUrl: string | null;
  stayTitle: string | null;
}

/** Non-transport context needed to name/anchor the trusted segment app-side. */
export interface RouteAssemblyContext {
  originName: string | null;
  departureAirport: string | null;
  destinationName: string | null;
  destinationCountry: string | null;
}

export interface SanitizedSegment {
  segment_number: number;
  /** Recognized SegmentType-compatible string. */
  type: string;
  /** Recognized transport mode string. */
  mode: string;
  from: string;
  to: string;
  /** Display time, strict "HH:MM" or "" (never fabricated). */
  departure_time: string;
  arrival_time: string;
  /** Strict ISO-8601 (with Z/offset) if usable, else null. */
  departure_datetime: string | null;
  arrival_datetime: string | null;
  /** Positive minutes for validated legs; may be 0 for the trusted leg when unknown. */
  duration_minutes: number;
  /** null when missing/invalid — never coerced to a factual €0. */
  price_eur: number | null;
  operator: string | null;
  flight_number: string | null;
  from_iata: string | null;
  to_iata: string | null;
  /** Only ever the single trusted, normalized transport URL — never a model-invented one. */
  booking_url: string | null;
  notes: string | null;
  /** 'confirmed' ONLY for the trusted transport leg when it is not estimated. */
  source: 'estimated' | 'confirmed';
  is_estimated: boolean;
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
  /** True only when every surviving segment is model-estimated. */
  all_estimated: boolean;
}

// ── recognized value sets ────────────────────────────────────────────────────
// Types/modes the frontend can render. Kept broader than the timing unions so
// estimated local legs (e.g. metro/subway) can still be displayed; the timing
// adapter below narrows to the strict timing unions before validation.
const VALID_SEGMENT_TYPES = ['ground', 'flight', 'walking', 'wait'];
const VALID_DISPLAY_MODES = [
  'walk', 'bus', 'train', 'shuttle', 'ferry', 'flight', 'taxi', 'metro', 'subway',
];
/** Modes accepted for the trusted MAIN leg (matches TransportOption.mode). */
const TRUSTED_MODES = ['flight', 'train', 'bus', 'ferry'];
/** Strict timing unions (mirror timing-validator SegmentType/TransportMode). */
const TIMING_TYPES = ['ground', 'flight', 'walking', 'wait'];
const TIMING_MODES = ['bus', 'train', 'shuttle', 'walk', 'flight', 'ferry', 'taxi'];

// ── small pure coercers/validators ───────────────────────────────────────────
function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function toStrOrNull(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : null;
}
function toFinite(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}
function nonEmpty(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : null;
}

const HHMM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
/** Strict "HH:MM" 24h display time. Rejects blanks, "25:99", dates, free text. */
export function isValidHHMM(v: unknown): v is string {
  return typeof v === 'string' && HHMM_RE.test(v.trim());
}

// Full ISO-8601 datetime REQUIRING an explicit UTC offset or trailing Z.
// Rejects date-only, tz-less, and locale strings.
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
/** Return the trimmed string only if it is a strict, finite ISO datetime, else null. */
export function toStrictIsoOrNull(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  if (!ISO_RE.test(t)) return null;
  return Number.isFinite(new Date(t).getTime()) ? t : null;
}

/** Pair of ISO datetimes, only when both strict AND arrival strictly after departure. */
function chronologicalIso(depRaw: unknown, arrRaw: unknown): { dep: string | null; arr: string | null } {
  const dep = toStrictIsoOrNull(depRaw);
  const arr = toStrictIsoOrNull(arrRaw);
  if (dep && arr && new Date(arr).getTime() > new Date(dep).getTime()) return { dep, arr };
  return { dep: null, arr: null };
}

function isoToHHMM(iso: string): string {
  const m = iso.match(/T(\d{2}:\d{2})/);
  return m ? m[1] : '';
}

/**
 * Normalize a trusted booking/search URL ONCE. Accepts only well-formed http/https
 * URLs; trims; rejects empty/whitespace/malformed/non-HTTP (ftp:, javascript:, …).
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
  return t;
}

// Claims the model must never make about estimated legs. Neutralized out of notes
// and warnings so persisted text can never assert confirmation/liveness/verification.
const FORBIDDEN_CLAIMS = [
  /\bconfirmed\b/gi,
  /\bguarantee[ds]?\b/gi,
  /\blive\s+(availability|price|pricing)\b/gi,
  /\blive\b/gi,
  /\bprovider[-\s]?verified\b/gi,
  /\bverified\b/gi,
  /\breal[-\s]?time\b/gi,
  /\bofficial\b/gi,
];
const URL_IN_TEXT_RE = /\bhttps?:\/\/\S+/gi;
/**
 * Sanitize free text (notes/warnings): drop non-strings, strip any embedded URLs,
 * neutralize confirmation/liveness claims, collapse whitespace, length-limit.
 * Returns null when nothing usable remains.
 */
export function sanitizeText(v: unknown, maxLen = 280): string | null {
  if (typeof v !== 'string') return null;
  let s = v.replace(URL_IN_TEXT_RE, '');
  for (const re of FORBIDDEN_CLAIMS) s = s.replace(re, '');
  s = s.replace(/\s{2,}/g, ' ').trim();
  if (s === '') return null;
  return s.length > maxLen ? s.slice(0, maxLen).trim() : s;
}

/**
 * Validate & sanitize ONE model-produced local/door-to-door leg. Returns null for
 * malformed legs (which are dropped, never turned into blank zero rows). Every
 * survivor is `source: 'estimated'` and carries no booking URL.
 */
export function sanitizeLocalSegment(raw: unknown): SanitizedSegment | null {
  if (!isObject(raw)) return null;

  // Positive-integer segment number required (survivors are renumbered later).
  const n = raw.segment_number;
  if (typeof n !== 'number' || !Number.isInteger(n) || n <= 0) return null;

  const type = typeof raw.type === 'string' ? raw.type.trim().toLowerCase() : '';
  if (!VALID_SEGMENT_TYPES.includes(type)) return null;

  const mode = typeof raw.mode === 'string' ? raw.mode.trim().toLowerCase() : '';
  if (!VALID_DISPLAY_MODES.includes(mode)) return null;

  const from = typeof raw.from === 'string' ? raw.from.trim() : '';
  const to = typeof raw.to === 'string' ? raw.to.trim() : '';
  if (from === '' || to === '') return null;

  const departure_time = typeof raw.departure_time === 'string' ? raw.departure_time.trim() : '';
  const arrival_time = typeof raw.arrival_time === 'string' ? raw.arrival_time.trim() : '';
  if (!isValidHHMM(departure_time) || !isValidHHMM(arrival_time)) return null;

  const duration = raw.duration_minutes;
  if (typeof duration !== 'number' || !Number.isFinite(duration) || duration <= 0) return null;

  // Price: keep finite ≥ 0 (0 is valid for a genuinely free/walking leg); otherwise
  // null — never coerced to a factual €0.
  const price_eur =
    typeof raw.price_eur === 'number' && Number.isFinite(raw.price_eur) && raw.price_eur >= 0
      ? raw.price_eur
      : null;

  const { dep, arr } = chronologicalIso(raw.departure_datetime, raw.arrival_datetime);

  return {
    segment_number: n,
    type,
    mode,
    from,
    to,
    departure_time,
    arrival_time,
    departure_datetime: dep,
    arrival_datetime: arr,
    duration_minutes: duration,
    price_eur,
    operator: toStrOrNull(raw.operator),
    flight_number: toStrOrNull(raw.flight_number),
    from_iata: null,
    to_iata: null,
    booking_url: null, // local legs NEVER carry a booking URL
    notes: sanitizeText(raw.notes),
    source: 'estimated',
    is_estimated: true,
  };
}

/**
 * Construct the trusted MAIN transport segment deterministically from selected-bundle
 * facts. The model has no influence over any field here. Returns null only when the
 * trusted mode is unrecognized (fail closed). Provenance:
 *   • `source: 'confirmed'` and `is_estimated: false` ONLY when transportIsEstimated === false.
 *   • otherwise `source: 'estimated'` (true/null/undefined all stay estimated).
 * The trusted, normalized booking URL is bound to THIS segment only.
 */
export function buildTrustedTransportSegment(
  facts: RoutePlannerFacts,
  ctx: RouteAssemblyContext,
): SanitizedSegment | null {
  const mode = typeof facts.mode === 'string' ? facts.mode.trim().toLowerCase() : '';
  if (!TRUSTED_MODES.includes(mode)) return null;

  const type = mode === 'flight' ? 'flight' : 'ground';
  const from =
    nonEmpty(facts.fromIata) ?? nonEmpty(ctx.departureAirport) ?? nonEmpty(ctx.originName) ?? 'Origin';
  const to = nonEmpty(facts.toIata) ?? nonEmpty(ctx.destinationName) ?? 'Destination';

  const { dep, arr } = chronologicalIso(facts.departureDatetime, facts.arrivalDatetime);
  const departure_time = dep ? isoToHHMM(dep) : '';
  const arrival_time = arr ? isoToHHMM(arr) : '';

  let duration_minutes =
    typeof facts.durationMinutes === 'number' && Number.isFinite(facts.durationMinutes) && facts.durationMinutes > 0
      ? facts.durationMinutes
      : 0;
  if (duration_minutes === 0 && dep && arr) {
    duration_minutes = Math.round((new Date(arr).getTime() - new Date(dep).getTime()) / 60000);
  }

  const price_eur =
    typeof facts.priceEur === 'number' && Number.isFinite(facts.priceEur) && facts.priceEur >= 0
      ? facts.priceEur
      : null;

  const confirmed = facts.transportIsEstimated === false;

  return {
    segment_number: 0, // renumbered during assembly
    type,
    mode,
    from,
    to,
    departure_time,
    arrival_time,
    departure_datetime: dep,
    arrival_datetime: arr,
    duration_minutes,
    price_eur,
    operator: toStrOrNull(facts.operator),
    flight_number: toStrOrNull(facts.flightNumber),
    from_iata: toStrOrNull(facts.fromIata),
    to_iata: toStrOrNull(facts.toIata),
    booking_url: normalizeTrustedUrl(facts.bookingUrl),
    notes: null,
    source: confirmed ? 'confirmed' : 'estimated',
    is_estimated: !confirmed,
  };
}

function sanitizeOrigin(
  raw: unknown,
  ctx: RouteAssemblyContext,
): { name: string; lat: number; lng: number } {
  const o = isObject(raw) ? raw : {};
  return {
    name: nonEmpty(o.name) ?? nonEmpty(ctx.originName) ?? '',
    lat: toFinite(o.lat, 0),
    lng: toFinite(o.lng, 0),
  };
}

/**
 * Recompute the summary from the SURVIVING sanitized segments — never trust model
 * totals. Duration = sum of finite segment durations; ground cost = sum of finite
 * NON-flight prices; leave/arrive derived from the first/last valid display times.
 * Values that cannot be derived are left blank (display-safe). Warnings are the
 * model's, but sanitized/neutralized.
 */
function recomputeSummary(
  segments: SanitizedSegment[],
  rawSummary: unknown,
): SanitizedRoutePlan['summary'] {
  const total_duration_minutes = segments.reduce(
    (a, s) => a + (Number.isFinite(s.duration_minutes) ? s.duration_minutes : 0),
    0,
  );
  const total_ground_cost_eur = segments
    .filter((s) => s.type !== 'flight')
    .reduce((a, s) => a + (typeof s.price_eur === 'number' ? s.price_eur : 0), 0);

  const first = segments[0];
  const last = segments[segments.length - 1];
  const must_leave_home_by = first && isValidHHMM(first.departure_time) ? first.departure_time : '';
  const arrives_hotel_at = last && isValidHHMM(last.arrival_time) ? last.arrival_time : '';

  const rawWarnings =
    isObject(rawSummary) && Array.isArray(rawSummary.warnings) ? rawSummary.warnings : [];
  const warnings = rawWarnings
    .map((w) => sanitizeText(w))
    .filter((w): w is string => w !== null);

  return {
    total_duration_minutes,
    total_ground_cost_eur,
    must_leave_home_by,
    arrives_hotel_at,
    warnings,
  };
}

/**
 * Assemble a complete, grounded route plan from the raw parsed model output plus the
 * trusted transport facts. The model supplies only the local legs before/after the
 * main transport; the trusted main segment is inserted between them and everything is
 * renumbered sequentially.
 *
 * Returns null when the top-level value is not an object, or when NO usable segment
 * (neither trusted nor any local leg) could be assembled — the caller treats null as
 * a `route_status: 'failed'` / `route_plan: null` outcome.
 */
export function assembleRoutePlan(
  raw: unknown,
  facts: RoutePlannerFacts,
  ctx: RouteAssemblyContext,
): SanitizedRoutePlan | null {
  if (!isObject(raw)) return null;

  const beforeRaw = Array.isArray(raw.local_segments_before) ? raw.local_segments_before : [];
  const afterRaw = Array.isArray(raw.local_segments_after) ? raw.local_segments_after : [];
  const pre = beforeRaw
    .map((s) => sanitizeLocalSegment(s))
    .filter((s): s is SanitizedSegment => s !== null);
  const post = afterRaw
    .map((s) => sanitizeLocalSegment(s))
    .filter((s): s is SanitizedSegment => s !== null);

  const trusted = buildTrustedTransportSegment(facts, ctx);
  const ordered: SanitizedSegment[] = [...pre, ...(trusted ? [trusted] : []), ...post];
  if (ordered.length === 0) return null;

  ordered.forEach((s, i) => {
    s.segment_number = i + 1;
  });

  return {
    origin: sanitizeOrigin(raw.origin, ctx),
    segments: ordered,
    summary: recomputeSummary(ordered, raw.summary),
    all_estimated: ordered.every((s) => s.is_estimated),
  };
}

/**
 * Pure decision helper: a plan with at least one segment is 'calculated', otherwise
 * (null plan or zero segments) 'failed'. Estimated timing NEVER factors in here — a
 * valid estimated plan is always 'calculated', so estimated model output can never
 * mark a bundle unavailable.
 */
export function decideRouteStatus(plan: SanitizedRoutePlan | null): 'calculated' | 'failed' {
  return plan && plan.segments.length > 0 ? 'calculated' : 'failed';
}

/**
 * Genuinely typed timing adapter. Returns `TimingSegment[]` (no `as unknown as`).
 * Includes ONLY segments with strict, chronological ISO datetimes whose type/mode are
 * in the timing unions. Flight-type segments are EXCLUDED unless a complete
 * `FlightSegment` could be constructed — and since country/flight_type facts are not
 * available here, flights are always excluded rather than partially typed.
 */
export function toTimingSegments(plan: SanitizedRoutePlan): TimingSegment[] {
  const out: TimingSegment[] = [];
  for (const s of plan.segments) {
    if (!s.departure_datetime || !s.arrival_datetime) continue;
    if (new Date(s.arrival_datetime).getTime() <= new Date(s.departure_datetime).getTime()) continue;
    if (!TIMING_TYPES.includes(s.type)) continue;
    if (!TIMING_MODES.includes(s.mode)) continue;
    // A flight needs the full FlightSegment shape (flight_number/from_iata/to_iata/
    // from_country/to_country/flight_type). Country + flight_type are never available
    // here, so a complete FlightSegment cannot be built → exclude the flight.
    if (s.type === 'flight') continue;

    const segment: TimingSegment = {
      segment_number: s.segment_number,
      type: s.type as SegmentType,
      mode: s.mode as TransportMode,
      from: s.from,
      to: s.to,
      departure_datetime: s.departure_datetime,
      arrival_datetime: s.arrival_datetime,
      duration_minutes: s.duration_minutes,
      is_estimated: s.is_estimated,
    };
    out.push(segment);
  }
  return out;
}
