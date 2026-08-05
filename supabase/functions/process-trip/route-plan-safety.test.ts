// Cross-runtime tests for the route-plan safety module.
//
// Dependency-free and does NOT use `Deno.test`, so the same file runs under both:
//   • Bun/Node:  `bun supabase/functions/process-trip/route-plan-safety.test.ts`
//   • Deno:      `deno run supabase/functions/process-trip/route-plan-safety.test.ts`
// It runs every block immediately, prints passed/failed/total blocks, and exits non-zero
// on any failure. It covers ONLY the pure route-plan logic — not the Deno edge runtime,
// Supabase I/O, or Claude calls.

import {
  assembleRoutePlan,
  buildMainTransportSegment,
  sanitizeLocalSegment,
  computeAnchors,
  validateOriginCoords,
  isValidLocalTypeModePair,
  isPlaceholderEndpoint,
  sumGroundCostEur,
  strictIsoToMs,
  isValidHHMM,
  normalizeTrustedUrl,
  decideRouteStatus,
  buildFailureUpdate,
  buildSuccessUpdate,
  persistRouteState,
  persistRouteOutcome,
  STANDARD_ROUTE_WARNING,
  type RoutePlannerFacts,
  type RouteAssemblyContext,
  type SanitizedRoutePlan,
  type PersistExecutor,
  type PersistResult,
} from './route-plan-safety.ts';

// ── tiny harness (collects blocks; runs sync + async blocks sequentially) ───────
let passed = 0;
let failed = 0;
const failures: string[] = [];
const blocks: Array<{ name: string; fn: () => void | Promise<void> }> = [];
function test(name: string, fn: () => void | Promise<void>): void {
  blocks.push({ name, fn });
}
function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error('Assertion failed: ' + msg);
}
function assertEquals(a: unknown, b: unknown, msg: string): void {
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    throw new Error(`${msg} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);
  }
}
function assertNull(v: unknown, msg: string): void {
  assert(v === null, msg + ` (got ${JSON.stringify(v)})`);
}
function assertNotNull<T>(v: T | null, msg: string): T {
  if (v === null) throw new Error('Assertion failed (unexpected null): ' + msg);
  return v;
}

// ── fixtures ────────────────────────────────────────────────────────────────
const CTX: RouteAssemblyContext = {
  originName: 'Home Town',
  originLat: 52.5,
  originLng: 13.4,
  departureAirport: 'BER',
};

function facts(over: Partial<RoutePlannerFacts> = {}): RoutePlannerFacts {
  return {
    mode: 'flight',
    operator: 'Test Air',
    flightNumber: 'TA123',
    fromIata: 'BER',
    toIata: 'FCO',
    departureDatetime: '2026-07-10T09:00:00+02:00',
    arrivalDatetime: '2026-07-10T11:00:00+02:00',
    priceEur: 120,
    bookingUrl: 'https://trusted.example/book',
    stayTitle: 'Hotel Roma',
    ...over,
  };
}

// A valid local leg: Home Town -> BER (before group).
function beforeLeg(over: Record<string, unknown> = {}) {
  return {
    segment_number: 1,
    type: 'ground',
    mode: 'train',
    from: 'Home Town',
    to: 'BER',
    departure_time: '07:00',
    arrival_time: '08:00',
    departure_datetime: '2026-07-10T07:00:00+02:00',
    arrival_datetime: '2026-07-10T08:00:00+02:00',
    duration_minutes: 60,
    price_eur: 12,
    ...over,
  };
}
// A valid local leg: FCO -> Hotel Roma (after group).
function afterLeg(over: Record<string, unknown> = {}) {
  return {
    segment_number: 1,
    type: 'ground',
    mode: 'shuttle',
    from: 'FCO',
    to: 'Hotel Roma',
    departure_time: '11:30',
    arrival_time: '12:15',
    departure_datetime: '2026-07-10T11:30:00+02:00',
    arrival_datetime: '2026-07-10T12:15:00+02:00',
    duration_minutes: 45,
    price_eur: 20,
    ...over,
  };
}
function rawPlan(before: unknown[], after: unknown[], extra: Record<string, unknown> = {}) {
  return { local_segments_before: before, local_segments_after: after, ...extra };
}
function validPlan(): SanitizedRoutePlan {
  return assertNotNull(
    assembleRoutePlan(rawPlan([beforeLeg()], [afterLeg()]), facts(), CTX),
    'baseline valid plan',
  );
}
function mainOf(p: SanitizedRoutePlan) {
  return p.segments.find((s) => s.type === 'flight')!;
}

// ── baseline ────────────────────────────────────────────────────────────────
test('baseline: complete before+main+after chain assembles', () => {
  const p = validPlan();
  assertEquals(p.segments.length, 3, 'three segments');
  assertEquals(p.segments.map((s) => s.type), ['ground', 'flight', 'ground'], 'order before/main/after');
});

// ── 1-4: provenance is always estimated, app-controlled ─────────────────────────
test('1. every local segment is source estimated', () => {
  const p = validPlan();
  const locals = p.segments.filter((s) => s.type !== 'flight');
  assert(locals.length === 2 && locals.every((s) => s.source === 'estimated' && s.is_estimated === true), 'locals estimated');
});
test('2. the deterministic main segment is source estimated', () => {
  const m = mainOf(validPlan());
  assertEquals(m.source, 'estimated', 'main estimated');
  assertEquals(m.is_estimated, true, 'main is_estimated true');
});
test('3. no route-plan code produces source "confirmed"', () => {
  const p = validPlan();
  assert(!JSON.stringify(p).includes('confirmed'), 'no confirmed anywhere');
  assert(!JSON.stringify(p).includes('"is_estimated":false'), 'no is_estimated:false');
});
test('4. Claude cannot set is_estimated:false / source:confirmed on a local leg', () => {
  const p = assertNotNull(
    assembleRoutePlan(rawPlan([beforeLeg({ is_estimated: false, source: 'confirmed' })], [afterLeg()]), facts(), CTX),
    'plan',
  );
  const local = p.segments.find((s) => s.mode === 'train')!;
  assertEquals(local.is_estimated, true, 'forced estimated');
  assertEquals(local.source, 'estimated', 'forced source estimated');
});

// ── 5-8: real transport mode preserved on the main segment ──────────────────────
for (const mode of ['flight', 'train', 'bus', 'ferry'] as const) {
  const idx = { flight: 5, train: 6, bus: 7, ferry: 8 }[mode];
  test(`${idx}. trusted mode preserved: ${mode}`, () => {
    const a = assertNotNull(computeAnchors(facts({ mode }), CTX), 'anchors');
    const seg = assertNotNull(buildMainTransportSegment(facts({ mode }), a), 'main seg');
    assertEquals(seg.mode, mode, 'mode preserved');
    assertEquals(seg.type, mode === 'flight' ? 'flight' : 'ground', 'type derived from mode');
  });
}

// ── 9-12: main fields immutable; URL binding ────────────────────────────────────
test('9. main segment fields come from facts, not Claude output', () => {
  const p = assertNotNull(
    assembleRoutePlan(
      rawPlan([beforeLeg()], [afterLeg()], {
        // junk the model might try to smuggle in — all ignored:
        main: { operator: 'HACKED', flight_number: 'ZZ000', price_eur: 1 },
        segments: [{ type: 'flight', operator: 'HACKED' }],
      }),
      facts({ operator: 'Real Air', flightNumber: 'RA1', priceEur: 200 }),
      CTX,
    ),
    'plan',
  );
  const m = mainOf(p);
  assertEquals(m.operator, 'Real Air', 'operator from facts');
  assertEquals(m.flight_number, 'RA1', 'flight number from facts');
  assertEquals(m.price_eur, 200, 'price from facts');
  assertEquals(m.departure_datetime, '2026-07-10T09:00:00+02:00', 'departure from facts');
});
test('10. trusted URL is only on the main segment', () => {
  const p = validPlan();
  const withUrl = p.segments.filter((s) => s.booking_url !== null);
  assertEquals(withUrl.length, 1, 'exactly one URL');
  assertEquals(withUrl[0].type, 'flight', 'on the main segment');
  assertEquals(withUrl[0].booking_url, 'https://trusted.example/book', 'normalized trusted url');
});
test('11. a Claude-provided booking_url on a local leg is ignored', () => {
  const p = assertNotNull(
    assembleRoutePlan(rawPlan([beforeLeg({ booking_url: 'https://evil.example/x' })], [afterLeg()]), facts(), CTX),
    'plan',
  );
  const local = p.segments.find((s) => s.mode === 'train')!;
  assertNull(local.booking_url, 'local url dropped');
});
test('12. no stay URL can enter the route plan', () => {
  // Stay URL is not part of RoutePlannerFacts and is never passed to assembly.
  const p = validPlan();
  const urls = p.segments.map((s) => s.booking_url).filter(Boolean);
  assertEquals(urls, ['https://trusted.example/book'], 'only the trusted transport URL');
});

// ── 13-19: completeness / usable main ───────────────────────────────────────────
test('13. empty before AND after arrays fail', () => {
  assertNull(assembleRoutePlan(rawPlan([], []), facts(), CTX), 'both empty -> null');
});
test('14. empty before group fails', () => {
  assertNull(assembleRoutePlan(rawPlan([], [afterLeg()]), facts(), CTX), 'no before -> null');
});
test('15. empty after group fails', () => {
  assertNull(assembleRoutePlan(rawPlan([beforeLeg()], []), facts(), CTX), 'no after -> null');
});
test('16. unusable trusted main segment fails', () => {
  assertNull(buildMainTransportSegment(facts({ departureDatetime: null }), assertNotNull(computeAnchors(facts(), CTX), 'a')), 'no datetime -> null main');
  assertNull(assembleRoutePlan(rawPlan([beforeLeg()], [afterLeg()]), facts({ departureDatetime: null }), CTX), 'assembly fails');
});
test('17. placeholder-only endpoints fail', () => {
  assertNull(computeAnchors(facts(), { ...CTX, originName: 'Origin' }), 'origin placeholder');
  assertNull(computeAnchors(facts({ stayTitle: 'the hotel' }), CTX), 'hotel placeholder');
  assertNull(assembleRoutePlan(rawPlan([beforeLeg()], [afterLeg()]), facts({ stayTitle: 'the hotel' }), CTX), 'assembly fails');
});
test('18. missing trusted datetime pair fails', () => {
  assertNull(assembleRoutePlan(rawPlan([beforeLeg()], [afterLeg()]), facts({ arrivalDatetime: null }), CTX), 'no arrival -> null');
});
test('19. zero trusted duration fails unless datetimes produce a positive one', () => {
  const a = assertNotNull(computeAnchors(facts(), CTX), 'anchors');
  // equal datetimes -> non-positive duration -> fail
  assertNull(buildMainTransportSegment(facts({ departureDatetime: '2026-07-10T09:00:00+02:00', arrivalDatetime: '2026-07-10T09:00:00+02:00' }), a), 'equal -> null');
  // valid pair -> duration derived (120 min)
  const seg = assertNotNull(buildMainTransportSegment(facts(), a), 'seg');
  assertEquals(seg.duration_minutes, 120, 'duration derived from datetimes');
});

// ── 20-26: semantic type/mode pairing ────────────────────────────────────────────
test('20. walking + walk is accepted', () => assert(isValidLocalTypeModePair('walking', 'walk'), 'walk pair'));
test('21. ground + approved ground mode is accepted', () => {
  assert(isValidLocalTypeModePair('ground', 'bus'), 'ground bus');
  assert(isValidLocalTypeModePair('ground', 'train'), 'ground train');
});
test('22. walking + flight is rejected', () => assert(!isValidLocalTypeModePair('walking', 'flight'), 'reject'));
test('23. flight + metro is rejected', () => assert(!isValidLocalTypeModePair('flight', 'metro'), 'reject'));
test('24. wait + taxi is rejected', () => assert(!isValidLocalTypeModePair('wait', 'taxi'), 'reject'));
test('25. model-created flight local leg is rejected', () => assertNull(sanitizeLocalSegment(beforeLeg({ type: 'flight', mode: 'flight' })), 'flight local rejected'));
test('26. model-created wait local leg is rejected', () => assertNull(sanitizeLocalSegment(beforeLeg({ type: 'wait', mode: 'walk' })), 'wait local rejected'));

// ── 27-29: required local fields ──────────────────────────────────────────────────
test('27. missing from/to is rejected', () => {
  assertNull(sanitizeLocalSegment(beforeLeg({ from: '   ' })), 'blank from');
  assertNull(sanitizeLocalSegment(beforeLeg({ to: '' })), 'blank to');
});
test('28. model-provided display times are ignored; display derived from ISO', () => {
  const seg = assertNotNull(
    sanitizeLocalSegment(beforeLeg({ departure_time: '99:99', arrival_time: 'nonsense' })),
    'leg still valid',
  );
  assertEquals(seg.departure_time, '07:00', 'departure display derived from ISO local component');
  assertEquals(seg.arrival_time, '08:00', 'arrival display derived from ISO local component');
});
test('29. missing ISO datetime is rejected', () => {
  const leg = beforeLeg();
  delete (leg as Record<string, unknown>).departure_datetime;
  assertNull(sanitizeLocalSegment(leg), 'missing datetime');
});

// ── 30-42: strict ISO calendar validation ──────────────────────────────────────────
test('30. date-only datetime is rejected', () => assertNull(strictIsoToMs('2026-07-10'), 'date only'));
test('31. timezone-less datetime is rejected', () => assertNull(strictIsoToMs('2026-07-10T09:00:00'), 'no tz'));
test('32. 2026-02-30 is rejected', () => assertNull(strictIsoToMs('2026-02-30T09:00:00Z'), 'feb 30'));
test('33. 2026-04-31 is rejected', () => assertNull(strictIsoToMs('2026-04-31T09:00:00Z'), 'apr 31'));
test('34. 24:00 is rejected', () => assertNull(strictIsoToMs('2026-07-10T24:00:00Z'), '24:00'));
test('35. invalid offset is rejected', () => {
  assertNull(strictIsoToMs('2026-07-10T09:00:00+15:00'), 'offset hour > 14');
  assertNull(strictIsoToMs('2026-07-10T09:00:00+05:99'), 'offset minute > 59');
});
test('36. valid Z timestamp is accepted', () => assert(typeof strictIsoToMs('2026-07-10T09:00:00Z') === 'number', 'Z ok'));
test('37. valid positive offset is accepted', () => assert(typeof strictIsoToMs('2026-07-10T09:00:00+02:00') === 'number', '+02 ok'));
test('38. valid negative offset is accepted', () => assert(typeof strictIsoToMs('2026-07-10T09:00:00-05:00') === 'number', '-05 ok'));
test('39. valid leap day is accepted', () => assert(typeof strictIsoToMs('2028-02-29T09:00:00Z') === 'number', '2028-02-29 ok'));
test('40. invalid leap day is rejected', () => assertNull(strictIsoToMs('2027-02-29T09:00:00Z'), '2027-02-29 rejected'));
test('41. arrival before departure is rejected (local leg)', () => {
  assertNull(sanitizeLocalSegment(beforeLeg({ departure_datetime: '2026-07-10T09:00:00Z', arrival_datetime: '2026-07-10T08:00:00Z' })), 'reversed');
});
test('42. equal departure/arrival is rejected (local leg)', () => {
  assertNull(sanitizeLocalSegment(beforeLeg({ departure_datetime: '2026-07-10T09:00:00Z', arrival_datetime: '2026-07-10T09:00:00Z' })), 'equal');
});

// ── 43-49: continuity & chronology ──────────────────────────────────────────────────
test('43. non-continuous before chain fails', () => {
  const b1 = beforeLeg({ segment_number: 1, to: 'MidPoint' });
  const b2 = beforeLeg({ segment_number: 2, from: 'OtherPoint', to: 'BER', departure_time: '08:10', arrival_time: '08:40', departure_datetime: '2026-07-10T08:10:00+02:00', arrival_datetime: '2026-07-10T08:40:00+02:00' });
  assertNull(assembleRoutePlan(rawPlan([b1, b2], [afterLeg()]), facts(), CTX), 'gap in before chain');
});
test('44. before group not ending at main departure anchor fails', () => {
  assertNull(assembleRoutePlan(rawPlan([beforeLeg({ to: 'SomewhereElse' })], [afterLeg()]), facts(), CTX), 'before end mismatch');
});
test('45. after group not starting at main arrival anchor fails', () => {
  assertNull(assembleRoutePlan(rawPlan([beforeLeg()], [afterLeg({ from: 'SomewhereElse' })]), facts(), CTX), 'after start mismatch');
});
test('46. after group not ending at hotel anchor fails', () => {
  assertNull(assembleRoutePlan(rawPlan([beforeLeg()], [afterLeg({ to: 'SomewhereElse' })]), facts(), CTX), 'after end mismatch');
});
test('47. cross-group chronological overlap fails', () => {
  // after leg departs 10:00+02 (08:00Z), BEFORE main arrival 11:00+02 (09:00Z)
  const bad = afterLeg({ departure_time: '10:00', arrival_time: '10:30', departure_datetime: '2026-07-10T10:00:00+02:00', arrival_datetime: '2026-07-10T10:30:00+02:00' });
  assertNull(assembleRoutePlan(rawPlan([beforeLeg()], [bad]), facts(), CTX), 'overlap rejected');
});
test('48. overnight chronological chain succeeds', () => {
  const b = beforeLeg({ departure_time: '22:00', arrival_time: '23:00', departure_datetime: '2026-07-10T22:00:00+02:00', arrival_datetime: '2026-07-10T23:00:00+02:00' });
  const a = afterLeg({ departure_time: '04:00', arrival_time: '05:00', departure_datetime: '2026-07-11T04:00:00+02:00', arrival_datetime: '2026-07-11T05:00:00+02:00' });
  const f = facts({ departureDatetime: '2026-07-11T01:00:00+02:00', arrivalDatetime: '2026-07-11T03:00:00+02:00' });
  assertNotNull(assembleRoutePlan(rawPlan([b], [a]), f, CTX), 'overnight ok');
});
test('49. cross-timezone chronological chain succeeds', () => {
  const b = beforeLeg({ departure_datetime: '2026-07-10T07:00:00+02:00', arrival_datetime: '2026-07-10T08:00:00+02:00' });
  const a = afterLeg({ departure_time: '12:30', arrival_time: '13:00', departure_datetime: '2026-07-10T12:30:00+03:00', arrival_datetime: '2026-07-10T13:00:00+03:00' });
  const f = facts({ arrivalDatetime: '2026-07-10T12:00:00+03:00' }); // 09:00Z
  assertNotNull(assembleRoutePlan(rawPlan([b], [a]), f, CTX), 'cross-tz ok');
});

// ── 50-52: price & duration ──────────────────────────────────────────────────────────
test('50. missing/invalid local price rejects the segment', () => {
  const noPrice = beforeLeg();
  delete (noPrice as Record<string, unknown>).price_eur;
  assertNull(sanitizeLocalSegment(noPrice), 'missing price');
  assertNull(sanitizeLocalSegment(beforeLeg({ price_eur: -5 })), 'negative price');
  assertNull(sanitizeLocalSegment(beforeLeg({ price_eur: 'free' })), 'non-number price');
});
test('51. explicit walking price 0 is accepted', () => {
  const seg = assertNotNull(sanitizeLocalSegment(beforeLeg({ type: 'walking', mode: 'walk', price_eur: 0 })), 'walk leg');
  assertEquals(seg.price_eur, 0, 'zero price kept for walking');
});
test('52. missing/invalid duration rejects the segment', () => {
  const noDur = beforeLeg();
  delete (noDur as Record<string, unknown>).duration_minutes;
  assertNull(sanitizeLocalSegment(noDur), 'missing duration');
  assertNull(sanitizeLocalSegment(beforeLeg({ duration_minutes: 0 })), 'zero duration');
});

// ── 53-55: renumber & discard model text ────────────────────────────────────────────
test('53. surviving segments are sequentially renumbered', () => {
  const p = assertNotNull(
    assembleRoutePlan(rawPlan([beforeLeg({ segment_number: 5 })], [afterLeg({ segment_number: 9 })]), facts(), CTX),
    'plan',
  );
  assertEquals(p.segments.map((s) => s.segment_number), [1, 2, 3], 'renumbered 1..3');
});
test('54. model notes are discarded', () => {
  const p = assertNotNull(
    assembleRoutePlan(rawPlan([beforeLeg({ notes: 'CONFIRMED and guaranteed, book here www.x.com' })], [afterLeg()]), facts(), CTX),
    'plan',
  );
  assert(p.segments.every((s) => s.notes === null), 'all notes null');
});
test('55. model warnings are discarded (only the app warning remains)', () => {
  const p = assertNotNull(
    assembleRoutePlan(rawPlan([beforeLeg()], [afterLeg()], { summary: { warnings: ['Guaranteed seats!'] }, warnings: ['live prices'] }), facts(), CTX),
    'plan',
  );
  assertEquals(p.summary.warnings, [STANDARD_ROUTE_WARNING], 'only the standard warning');
});

// ── 56-59: truthful summary ──────────────────────────────────────────────────────────
test('56. summary total duration = first departure to final arrival (wall clock)', () => {
  // first dep 07:00+02 (05:00Z) -> last arr 12:15+02 (10:15Z) = 315 min
  assertEquals(validPlan().summary.total_duration_minutes, 315, '315 minutes');
});
test('57. summary ground cost sums only validated local legs', () => {
  // 12 (before) + 20 (after), main ticket 120 excluded
  assertEquals(validPlan().summary.total_ground_cost_eur, 32, '32 EUR ground');
});
test('58. summary home departure uses the first route segment', () => {
  assertEquals(validPlan().summary.must_leave_home_by, '07:00', 'first departure_time');
});
test('59. summary hotel arrival uses the final route segment', () => {
  assertEquals(validPlan().summary.arrives_hotel_at, '12:15', 'last arrival_time');
});

// ── 60: invalid top-level ─────────────────────────────────────────────────────────────
test('60. invalid top-level output fails', () => {
  assertNull(assembleRoutePlan(null, facts(), CTX), 'null input');
  assertNull(assembleRoutePlan('nope', facts(), CTX), 'string input');
  assertNull(assembleRoutePlan(42, facts(), CTX), 'number input');
});

// ── 61-66: persistence update shapes ──────────────────────────────────────────────────
const ROUTE_DERIVED_KEYS = [
  'timing_validation',
  'timing_warnings',
  'total_journey_duration_minutes',
  'requires_overnight_before_flight',
  'must_leave_origin_by',
  'arrives_hotel_by',
];
test('61. failure update clears every route-derived field', () => {
  const u = buildFailureUpdate();
  assertEquals(u.route_plan, null, 'route_plan null');
  assertEquals(u.route_status, 'failed', 'status failed');
  for (const k of ROUTE_DERIVED_KEYS) assertEquals(u[k], null, `${k} cleared to null`);
});
test('62. success update clears stale timing-validator fields', () => {
  const u = buildSuccessUpdate(validPlan());
  assertEquals(u.route_status, 'calculated', 'status calculated');
  assert(u.route_plan !== null, 'route_plan present');
  for (const k of ROUTE_DERIVED_KEYS) assertEquals(u[k], null, `${k} cleared to null`);
});
test('63. no success/failure update writes is_unavailable', () => {
  assert(!('is_unavailable' in buildFailureUpdate()), 'failure has no is_unavailable');
  assert(!('is_unavailable' in buildSuccessUpdate(validPlan())), 'success has no is_unavailable');
});
test('64. no success/failure update writes unavailable_reason', () => {
  assert(!('unavailable_reason' in buildFailureUpdate()), 'failure has no unavailable_reason');
  assert(!('unavailable_reason' in buildSuccessUpdate(validPlan())), 'success has no unavailable_reason');
});
test('65. empty or rejected output resolves to route_status failed', () => {
  assertEquals(decideRouteStatus(null), 'failed', 'null -> failed');
  assertEquals(decideRouteStatus(assembleRoutePlan(rawPlan([], []), facts(), CTX)), 'failed', 'empty -> failed');
  assertEquals(buildFailureUpdate().route_status, 'failed', 'failure update status');
});
test('66. complete validated route resolves to route_status calculated', () => {
  assertEquals(decideRouteStatus(validPlan()), 'calculated', 'valid -> calculated');
  assertEquals(buildSuccessUpdate(validPlan()).route_status, 'calculated', 'success update status');
});

// ── guards (not part of the 66) ────────────────────────────────────────────────────
test('guard: isValidHHMM basics', () => {
  assert(isValidHHMM('00:00') && isValidHHMM('23:59'), 'valid');
  assert(!isValidHHMM('24:00') && !isValidHHMM('7:5') && !isValidHHMM(''), 'invalid');
});
test('guard: normalizeTrustedUrl accepts http/https, rejects others', () => {
  assert(normalizeTrustedUrl('  https://ok.example/x  ') === 'https://ok.example/x', 'trim+keep');
  assertNull(normalizeTrustedUrl('ftp://x.example'), 'ftp rejected');
  assertNull(normalizeTrustedUrl('javascript:alert(1)'), 'javascript rejected');
  assertNull(normalizeTrustedUrl('nota url'), 'garbage rejected');
});

// ══ SECOND-REVIEW FINDINGS ══════════════════════════════════════════════════════════

// ── Finding 1: fail closed when ANY supplied local entry is invalid ─────────────────
test('F1. valid chain + {} in before group fails', () => {
  assertNull(assembleRoutePlan(rawPlan([beforeLeg(), {}], [afterLeg()]), facts(), CTX), 'extra {} before');
});
test('F1. valid chain + {} in after group fails', () => {
  assertNull(assembleRoutePlan(rawPlan([beforeLeg()], [afterLeg(), {}]), facts(), CTX), 'extra {} after');
});
test('F1. valid chain + incompatible walking+flight entry fails', () => {
  assertNull(assembleRoutePlan(rawPlan([beforeLeg(), beforeLeg({ type: 'walking', mode: 'flight' })], [afterLeg()]), facts(), CTX), 'bad pair');
});
test('F1. valid chain + extra model-created flight fails', () => {
  assertNull(assembleRoutePlan(rawPlan([beforeLeg()], [afterLeg(), afterLeg({ type: 'flight', mode: 'flight' })]), facts(), CTX), 'extra flight');
});
test('F1. valid chain + extra model-created wait fails', () => {
  assertNull(assembleRoutePlan(rawPlan([beforeLeg(), beforeLeg({ type: 'wait', mode: 'walk' })], [afterLeg()]), facts(), CTX), 'extra wait');
});
test('F1. valid chain with no extra entries succeeds', () => {
  assertNotNull(assembleRoutePlan(rawPlan([beforeLeg()], [afterLeg()]), facts(), CTX), 'clean chain');
});
test('F1. non-array group fails', () => {
  assertNull(assembleRoutePlan({ local_segments_before: 'x', local_segments_after: [afterLeg()] }, facts(), CTX), 'before not array');
  assertNull(assembleRoutePlan({ local_segments_before: [beforeLeg()], local_segments_after: null }, facts(), CTX), 'after not array');
});

// ── Finding 2: display times consistent with ISO datetimes ──────────────────────────
test('F2. mismatched departure display is corrected to the ISO local component', () => {
  const seg = assertNotNull(sanitizeLocalSegment(beforeLeg({ departure_time: '06:00', departure_datetime: '2026-07-10T07:00:00+02:00' })), 'seg');
  assertEquals(seg.departure_time, '07:00', 'derived, not 06:00');
});
test('F2. mismatched arrival display is corrected to the ISO local component', () => {
  const seg = assertNotNull(sanitizeLocalSegment(beforeLeg({ arrival_time: '09:00', arrival_datetime: '2026-07-10T08:30:00+02:00' })), 'seg');
  assertEquals(seg.arrival_time, '08:30', 'derived, not 09:00');
});
test('F2. positive-offset timestamp maps to its literal local time', () => {
  const seg = assertNotNull(sanitizeLocalSegment(beforeLeg({ departure_datetime: '2026-07-10T07:15:00+02:00', arrival_datetime: '2026-07-10T07:45:00+02:00' })), 'seg');
  assertEquals(seg.departure_time, '07:15', 'literal local');
});
test('F2. negative-offset timestamp maps to its literal local time', () => {
  const seg = assertNotNull(sanitizeLocalSegment(beforeLeg({ departure_datetime: '2026-07-10T23:15:00-05:00', arrival_datetime: '2026-07-10T23:45:00-05:00' })), 'seg');
  assertEquals(seg.departure_time, '23:15', 'literal local, not machine tz');
});
test('F2. Z timestamp maps to its literal UTC time', () => {
  const seg = assertNotNull(sanitizeLocalSegment(beforeLeg({ departure_datetime: '2026-07-10T06:30:00Z', arrival_datetime: '2026-07-10T07:00:00Z' })), 'seg');
  assertEquals(seg.departure_time, '06:30', 'literal Z time');
});
test('F2. persisted plan display times equal ISO local components (all segments)', () => {
  const p = validPlan();
  for (const s of p.segments) {
    assertEquals(s.departure_time, s.departure_datetime.match(/T(\d{2}:\d{2})/)![1], 'dep matches ISO');
    assertEquals(s.arrival_time, s.arrival_datetime.match(/T(\d{2}:\d{2})/)![1], 'arr matches ISO');
  }
});
test('F2. summary leave/arrive use the consistent derived values', () => {
  const p = validPlan();
  assertEquals(p.summary.must_leave_home_by, p.segments[0].departure_time, 'leave = first dep');
  assertEquals(p.summary.arrives_hotel_at, p.segments[p.segments.length - 1].arrival_time, 'arrive = last arr');
});

// ── Finding 3: contained persistence ────────────────────────────────────────────────
function fakeExec(behaviors: Array<'ok' | 'error' | 'throw'>) {
  const calls: Array<{ bundleId: string; update: Record<string, unknown> }> = [];
  const exec: PersistExecutor = async (bundleId, update) => {
    calls.push({ bundleId, update });
    const b = behaviors[Math.min(calls.length - 1, behaviors.length - 1)];
    if (b === 'throw') throw new Error('db exploded');
    if (b === 'error') return { error: { message: 'db down' } };
    return { error: null };
  };
  return { exec, calls };
}
// A PLAIN thenable executor — the object returned is NOT a real Promise (no catch/finally,
// `instanceof Promise` is false), mirroring the Supabase PostgREST builder. Async fake
// executors return real Promises and previously hid the production PromiseLike type mismatch.
function thenableExec(behaviors: Array<'ok' | 'error' | 'reject'>) {
  const calls: Array<{ bundleId: string; update: Record<string, unknown> }> = [];
  const exec: PersistExecutor = (bundleId, update) => {
    calls.push({ bundleId, update });
    const b = behaviors[Math.min(calls.length - 1, behaviors.length - 1)];
    return {
      then<R1, R2>(
        onF?: ((v: PersistResult) => R1 | PromiseLike<R1>) | null,
        onR?: ((e: unknown) => R2 | PromiseLike<R2>) | null,
      ): PromiseLike<R1 | R2> {
        const settled: Promise<PersistResult> =
          b === 'reject'
            ? Promise.reject(new Error('rejected thenable'))
            : Promise.resolve(b === 'error' ? { error: { message: 'db down' } } : { error: null });
        return settled.then(onF ?? undefined, onR ?? undefined);
      },
    };
  };
  return { exec, calls };
}
test('F3. production shape: executor returns a plain thenable, not a real Promise', () => {
  const r = thenableExec(['ok']).exec('b1', {});
  assert(!(r instanceof Promise), 'not a Promise instance');
  assert(typeof (r as { then?: unknown }).then === 'function', 'is a thenable');
});
test('F3. plain thenable resolving to success returns true', async () => {
  assertEquals(await persistRouteState(thenableExec(['ok']).exec, 'b1', {}), true, 'true on thenable success');
});
test('F3. plain thenable resolving to { error } returns false', async () => {
  assertEquals(await persistRouteState(thenableExec(['error']).exec, 'b1', {}), false, 'false on thenable error');
});
test('F3. rejecting plain thenable is caught and returns false (no escape)', async () => {
  assertEquals(await persistRouteState(thenableExec(['reject']).exec, 'b1', {}), false, 'false on rejected thenable');
});
test('F3. persistRouteOutcome works with a plain thenable executor', async () => {
  const t = thenableExec(['ok']);
  assertEquals(await persistRouteOutcome(t.exec, 'b1', validPlan()), true, 'success via thenable');
  assertEquals(t.calls.length, 1, 'single success write');
});
test('F3. failed success then contained clear both via plain thenables', async () => {
  const t = thenableExec(['error', 'ok']);
  assertEquals(await persistRouteOutcome(t.exec, 'b1', validPlan()), false, 'false, contained');
  assertEquals(t.calls.length, 2, 'exactly one clear attempt');
});

test('F3. successful update returns true', async () => {
  assertEquals(await persistRouteState(fakeExec(['ok']).exec, 'b1', { route_status: 'calculated' }), true, 'true');
});
test('F3. returned Supabase error returns false and does not throw', async () => {
  assertEquals(await persistRouteState(fakeExec(['error']).exec, 'b1', {}), false, 'false on error');
});
test('F3. thrown update error returns false and does not throw', async () => {
  assertEquals(await persistRouteState(fakeExec(['throw']).exec, 'b1', {}), false, 'false on throw');
});
test('F3. failed success write triggers one contained failure-clear attempt', async () => {
  const f = fakeExec(['error', 'ok']); // success write errors, clear succeeds
  const ok = await persistRouteOutcome(f.exec, 'b1', validPlan());
  assertEquals(ok, false, 'outcome false');
  assertEquals(f.calls.length, 2, 'exactly one clear attempt after failed success');
  assertEquals(f.calls[1].update.route_status, 'failed', 'second write is the failure-clear');
});
test('F3. failure-clear also returning error is contained', async () => {
  const f = fakeExec(['error', 'error']);
  const ok = await persistRouteOutcome(f.exec, 'b1', validPlan());
  assertEquals(ok, false, 'still false, no throw');
  assertEquals(f.calls.length, 2, 'no infinite retry');
});
test('F3. failure-clear throwing is contained', async () => {
  const f = fakeExec(['throw', 'throw']);
  const ok = await persistRouteOutcome(f.exec, 'b1', validPlan());
  assertEquals(ok, false, 'contained, false');
  assertEquals(f.calls.length, 2, 'at most two writes');
});
test('F3. null plan writes the failure/clear state', async () => {
  const f = fakeExec(['ok']);
  assertEquals(await persistRouteOutcome(f.exec, 'b1', null), true, 'failure write ok');
  assertEquals(f.calls[0].update.route_status, 'failed', 'wrote failed state');
});
test('F3. later bundles still process after repeated persistence failure', async () => {
  await persistRouteOutcome(fakeExec(['throw', 'throw']).exec, 'b1', validPlan()); // fails, contained
  const ok = await persistRouteOutcome(fakeExec(['ok']).exec, 'b2', null); // next bundle still runs
  assertEquals(ok, true, 'subsequent bundle unaffected');
});
test('F3. safe logger receives no route payload or secret data', async () => {
  const seen: string[] = [];
  const logger = (m: string) => seen.push(m);
  await persistRouteState(fakeExec(['error']).exec, 'b1', { route_plan: { secret: 'TOPSECRET-XYZ' } }, logger);
  assert(seen.length >= 1, 'logged once');
  assert(seen.every((m) => !m.includes('TOPSECRET-XYZ')), 'no payload/secret in logs');
  assert(seen.every((m) => m.includes('b1')), 'includes bundle id');
});

// ── Finding 4: coordinate validation, never 0,0 fabrication ─────────────────────────
for (const bad of [
  { label: 'null latitude', lat: null, lng: 13.4 },
  { label: 'null longitude', lat: 52.5, lng: null },
  { label: 'undefined coordinate', lat: undefined, lng: 13.4 },
  { label: 'NaN', lat: NaN, lng: 13.4 },
  { label: 'positive Infinity', lat: Infinity, lng: 13.4 },
  { label: 'negative Infinity', lat: -Infinity, lng: 13.4 },
  { label: 'latitude above 90', lat: 90.1, lng: 13.4 },
  { label: 'latitude below -90', lat: -90.1, lng: 13.4 },
  { label: 'longitude above 180', lat: 52.5, lng: 180.1 },
  { label: 'longitude below -180', lat: 52.5, lng: -180.1 },
  { label: 'numeric string "0"', lat: '0', lng: '0' },
]) {
  test(`F4. invalid coordinates fail: ${bad.label}`, () => {
    const ctx = { ...CTX, originLat: bad.lat as number | null, originLng: bad.lng as number | null };
    assertNull(validateOriginCoords(ctx), 'coords invalid');
    assertNull(assembleRoutePlan(rawPlan([beforeLeg()], [afterLeg()]), facts(), ctx), 'route fails');
  });
}
test('F4. legitimate latitude 0 is valid', () => {
  assert(validateOriginCoords({ ...CTX, originLat: 0 }) !== null, 'lat 0 ok');
});
test('F4. legitimate longitude 0 is valid', () => {
  assert(validateOriginCoords({ ...CTX, originLng: 0 }) !== null, 'lng 0 ok');
});
test('F4. explicit 0,0 succeeds when the rest is valid and is not a fabricated fallback', () => {
  const ctx = { ...CTX, originLat: 0, originLng: 0 };
  const p = assertNotNull(assembleRoutePlan(rawPlan([beforeLeg()], [afterLeg()]), facts(), ctx), 'plan');
  assertEquals(p.origin.lat, 0, 'lat 0 persisted');
  assertEquals(p.origin.lng, 0, 'lng 0 persisted');
});
test('F4. missing coordinates never become persisted 0,0', () => {
  assertNull(validateOriginCoords({ ...CTX, originLat: null, originLng: null }), 'null coords -> null (not {0,0})');
  assertNull(assembleRoutePlan(rawPlan([beforeLeg()], [afterLeg()]), facts(), { ...CTX, originLat: null, originLng: null }), 'no fabricated plan');
});

// ── Finding 5: placeholder endpoints rejected everywhere ────────────────────────────
for (const ph of ['Station', 'the station', 'STATION.', 'arrival airport', 'Arrival Airport:', 'your hotel', ' the hotel, ', 'city centre', 'TBD']) {
  test(`F5. placeholder rejected: "${ph}"`, () => assert(isPlaceholderEndpoint(ph), 'rejected'));
}
for (const real of ['Berlin Hauptbahnhof', 'Vienna International Airport', 'Hotel Aurora', 'Sarajevo Bus Station']) {
  test(`F5. meaningful name accepted: "${real}"`, () => assert(!isPlaceholderEndpoint(real), 'accepted'));
}
test('F5. placeholder as an intermediate before-endpoint fails the whole route', () => {
  const b1 = beforeLeg({ segment_number: 1, to: 'Station' });
  const b2 = beforeLeg({ segment_number: 2, from: 'Station', to: 'BER', departure_datetime: '2026-07-10T08:05:00+02:00', arrival_datetime: '2026-07-10T08:40:00+02:00' });
  assertNull(assembleRoutePlan(rawPlan([b1, b2], [afterLeg()]), facts(), CTX), 'placeholder intermediate -> null');
});
test('F5. placeholder in after continuity fails the whole route', () => {
  const a1 = afterLeg({ segment_number: 1, from: 'FCO', to: 'the terminal' });
  const a2 = afterLeg({ segment_number: 2, from: 'the terminal', to: 'Hotel Roma', departure_datetime: '2026-07-10T12:30:00+02:00', arrival_datetime: '2026-07-10T13:00:00+02:00' });
  assertNull(assembleRoutePlan(rawPlan([beforeLeg()], [a1, a2]), facts(), CTX), 'placeholder continuity -> null');
});

// ── Finding 6: currency-safe ground-cost totals ─────────────────────────────────────
test('F6. 0.1 + 0.2 sums to exactly 0.3', () => assertEquals(sumGroundCostEur([0.1, 0.2]), 0.3, 'no float artifact'));
test('F6. 10.005 follows the documented Math.round(cents) policy', () => {
  assertEquals(sumGroundCostEur([10.005]), Math.round(10.005 * 100) / 100, 'documented rounding');
});
test('F6. two large finite prices causing unsafe accumulation reject', () => {
  assertNull(sumGroundCostEur([1e15, 1e15]), 'overflow -> null');
});
test('F6. unsafe-cent conversion of a single huge price rejects', () => {
  assertNull(sumGroundCostEur([Number.MAX_SAFE_INTEGER]), 'unsafe cents -> null');
});
test('F6. NaN / Infinity / negative prices reject', () => {
  assertNull(sumGroundCostEur([NaN]), 'NaN');
  assertNull(sumGroundCostEur([Infinity]), 'Infinity');
  assertNull(sumGroundCostEur([-1]), 'negative');
});
test('F6. walking price 0 stays valid in the sum', () => assertEquals(sumGroundCostEur([0, 5]), 5, 'zero ok'));
test('F6. main transport price is excluded from ground cost', () => {
  // main is 120; locals 12 + 20 = 32
  assertEquals(validPlan().summary.total_ground_cost_eur, 32, 'main excluded');
});
test('F6. final total is finite and at most two decimals', () => {
  const t = assertNotNull(sumGroundCostEur([1.1, 2.2]), 'sum');
  assert(Number.isFinite(t), 'finite');
  assert(Math.round(t * 100) === t * 100, 'at most 2 decimals');
});

// ── run + report ────────────────────────────────────────────────────────────────────
for (const { name, fn } of blocks) {
  try {
    await fn();
    passed++;
  } catch (e) {
    failed++;
    failures.push(`${name}: ${e instanceof Error ? e.message : String(e)}`);
  }
}
const total = passed + failed;
console.log(`\nroute-plan-safety: ${passed} passed, ${failed} failed, ${total} test blocks`);
if (failures.length > 0) {
  for (const f of failures) console.error('  ✗ ' + f);
  const p = (globalThis as { process?: { exit?: (code: number) => void } }).process;
  if (p?.exit) p.exit(1);
  else throw new Error(`${failed} test block(s) failed`);
}
