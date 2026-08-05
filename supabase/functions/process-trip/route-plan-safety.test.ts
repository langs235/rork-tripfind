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
  isValidLocalTypeModePair,
  strictIsoToMs,
  isValidHHMM,
  normalizeTrustedUrl,
  decideRouteStatus,
  buildFailureUpdate,
  buildSuccessUpdate,
  STANDARD_ROUTE_WARNING,
  type RoutePlannerFacts,
  type RouteAssemblyContext,
  type SanitizedRoutePlan,
} from './route-plan-safety.ts';

// ── tiny harness ──────────────────────────────────────────────────────────────
let passed = 0;
let failed = 0;
const failures: string[] = [];
function test(name: string, fn: () => void): void {
  try {
    fn();
    passed++;
  } catch (e) {
    failed++;
    failures.push(`${name}: ${e instanceof Error ? e.message : String(e)}`);
  }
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
test('28. invalid HH:MM is rejected', () => {
  assertNull(sanitizeLocalSegment(beforeLeg({ departure_time: '25:00' })), 'bad hour');
  assertNull(sanitizeLocalSegment(beforeLeg({ arrival_time: 'tomorrow' })), 'free text');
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

// ── run + report ────────────────────────────────────────────────────────────────────
const total = passed + failed;
console.log(`\nroute-plan-safety: ${passed} passed, ${failed} failed, ${total} test blocks`);
if (failures.length > 0) {
  for (const f of failures) console.error('  ✗ ' + f);
  const p = (globalThis as { process?: { exit?: (code: number) => void } }).process;
  if (p?.exit) p.exit(1);
  else throw new Error(`${failed} test block(s) failed`);
}
