// Cross-runtime tests for the route-plan safety module.
//
// This file is DELIBERATELY dependency-free and does NOT use `Deno.test`, so the exact
// same suite runs under both runtimes:
//   • Bun/Node:  `bun supabase/functions/process-trip/route-plan-safety.test.ts`
//   • Deno:      `deno run supabase/functions/process-trip/route-plan-safety.test.ts`
// It executes all cases immediately, prints a pass/fail/total summary, and exits
// non-zero on any failure (so it is usable as a CI verification entry point).
//
// NOTE: this covers ONLY the pure route-plan safety logic. It does NOT exercise the
// Deno edge runtime, Supabase I/O, or Claude calls — those are not runnable here.

import {
  assembleRoutePlan,
  buildTrustedTransportSegment,
  sanitizeLocalSegment,
  sanitizeText,
  normalizeTrustedUrl,
  toStrictIsoOrNull,
  isValidHHMM,
  toTimingSegments,
  decideRouteStatus,
  type RoutePlannerFacts,
  type RouteAssemblyContext,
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

// ── fixtures ────────────────────────────────────────────────────────────────
const CTX: RouteAssemblyContext = {
  originName: 'Home Town',
  departureAirport: 'BER',
  destinationName: 'Rome',
  destinationCountry: 'Italy',
};

function facts(overrides: Partial<RoutePlannerFacts> = {}): RoutePlannerFacts {
  return {
    transportTitle: 'Test Air 123',
    mode: 'flight',
    operator: 'Test Air',
    flightNumber: 'TA123',
    fromIata: 'BER',
    toIata: 'FCO',
    departureDatetime: '2026-07-10T09:00:00+02:00',
    arrivalDatetime: '2026-07-10T11:00:00+02:00',
    stopsCount: 0,
    layoverAirports: null,
    transportIsEstimated: null,
    priceEur: 120,
    durationMinutes: 120,
    provider: 'Skyscanner',
    bookingUrl: 'https://trusted.example/book',
    stayTitle: 'Hotel Roma',
    ...overrides,
  };
}

const localLeg = {
  segment_number: 1,
  type: 'ground',
  mode: 'train',
  from: 'Home Town',
  to: 'BER',
  departure_time: '07:00',
  arrival_time: '08:00',
  duration_minutes: 60,
  price_eur: 12,
  operator: 'Regional Rail',
  notes: null,
  source: 'estimated',
};

function planWith(before: unknown[], after: unknown[] = [], extra: Record<string, unknown> = {}) {
  return { local_segments_before: before, local_segments_after: after, ...extra };
}

// ── 1-2: provenance is app-controlled ──────────────────────────────────────────
test('1. model "confirmed" on a local leg is forced to estimated', () => {
  const plan = assembleRoutePlan(planWith([{ ...localLeg, source: 'confirmed' }]), facts(), CTX);
  const leg = plan!.segments.find((s) => s.mode === 'train')!;
  assertEquals(leg.source, 'estimated', 'local leg source forced estimated');
  assertEquals(leg.is_estimated, true, 'local leg is_estimated true');
});

test('2. model is_estimated:false on a local leg is ignored (stays estimated)', () => {
  const plan = assembleRoutePlan(planWith([{ ...localLeg, is_estimated: false }]), facts(), CTX);
  const leg = plan!.segments.find((s) => s.mode === 'train')!;
  assertEquals(leg.is_estimated, true, 'is_estimated cannot be set false by the model');
  assertEquals(leg.source, 'estimated', 'source still estimated');
});

// ── 3-6: real transport mode is preserved on the trusted segment ────────────────
test('3. trusted mode preserved: flight', () => {
  const seg = buildTrustedTransportSegment(facts({ mode: 'flight' }), CTX)!;
  assertEquals(seg.mode, 'flight', 'flight mode preserved');
  assertEquals(seg.type, 'flight', 'flight type');
});
test('4. trusted mode preserved: train', () => {
  const seg = buildTrustedTransportSegment(facts({ mode: 'train' }), CTX)!;
  assertEquals(seg.mode, 'train', 'train mode preserved');
  assertEquals(seg.type, 'ground', 'train is ground type');
});
test('5. trusted mode preserved: bus', () => {
  const seg = buildTrustedTransportSegment(facts({ mode: 'bus' }), CTX)!;
  assertEquals(seg.mode, 'bus', 'bus mode preserved');
  assertEquals(seg.type, 'ground', 'bus is ground type');
});
test('6. trusted mode preserved: ferry', () => {
  const seg = buildTrustedTransportSegment(facts({ mode: 'ferry' }), CTX)!;
  assertEquals(seg.mode, 'ferry', 'ferry mode preserved');
  assertEquals(seg.type, 'ground', 'ferry is ground type');
});

// ── 7-11: trusted facts are immutable (model cannot influence them) ─────────────
test('7. trusted operator comes from facts, not the model', () => {
  const plan = assembleRoutePlan(
    planWith([{ ...localLeg, operator: 'Regional Rail' }]),
    facts({ operator: 'Real Operator' }),
    CTX,
  );
  const trusted = plan!.segments.find((s) => s.type === 'flight')!;
  assertEquals(trusted.operator, 'Real Operator', 'trusted operator immutable');
});
test('8. trusted flight number comes from facts', () => {
  const seg = buildTrustedTransportSegment(facts({ flightNumber: 'ZZ999' }), CTX)!;
  assertEquals(seg.flight_number, 'ZZ999', 'trusted flight number immutable');
});
test('9. trusted departure datetime preserved verbatim', () => {
  const seg = buildTrustedTransportSegment(facts({ departureDatetime: '2026-07-10T09:00:00+02:00' }), CTX)!;
  assertEquals(seg.departure_datetime, '2026-07-10T09:00:00+02:00', 'departure datetime preserved');
  assertEquals(seg.departure_time, '09:00', 'display time derived from ISO');
});
test('10. trusted arrival datetime preserved verbatim', () => {
  const seg = buildTrustedTransportSegment(facts({ arrivalDatetime: '2026-07-10T11:30:00+02:00' }), CTX)!;
  assertEquals(seg.arrival_datetime, '2026-07-10T11:30:00+02:00', 'arrival datetime preserved');
});
test('11. trusted price comes from facts, not the model', () => {
  const seg = buildTrustedTransportSegment(facts({ priceEur: 250 }), CTX)!;
  assertEquals(seg.price_eur, 250, 'trusted price immutable');
});

// ── 12-14: malformed object segments are rejected (no blank zero rows) ──────────
test('12. malformed {} segment rejected', () => {
  assertEquals(sanitizeLocalSegment({}), null, 'empty object rejected');
});
test('13. malformed {source:"confirmed"} segment rejected', () => {
  assertEquals(sanitizeLocalSegment({ source: 'confirmed' }), null, 'bare source object rejected');
});
test('14. random unrelated object rejected', () => {
  assertEquals(sanitizeLocalSegment({ foo: 'bar', hello: 1 }), null, 'random object rejected');
});

// ── 15-20: per-field validity gates ─────────────────────────────────────────────
test('15. unrecognized type rejected', () => {
  assertEquals(sanitizeLocalSegment({ ...localLeg, type: 'teleport' }), null, 'bad type rejected');
});
test('16. unrecognized mode rejected', () => {
  assertEquals(sanitizeLocalSegment({ ...localLeg, mode: 'jetpack' }), null, 'bad mode rejected');
});
test('17. empty "from" rejected', () => {
  assertEquals(sanitizeLocalSegment({ ...localLeg, from: '   ' }), null, 'blank from rejected');
});
test('18. empty "to" rejected', () => {
  assertEquals(sanitizeLocalSegment({ ...localLeg, to: '' }), null, 'blank to rejected');
});
test('19. invalid display time rejected', () => {
  assertEquals(sanitizeLocalSegment({ ...localLeg, departure_time: '25:99' }), null, 'bad HH:MM rejected');
  assertEquals(sanitizeLocalSegment({ ...localLeg, arrival_time: 'tomorrow' }), null, 'free-text time rejected');
});
test('20. non-positive duration rejected', () => {
  assertEquals(sanitizeLocalSegment({ ...localLeg, duration_minutes: 0 }), null, 'zero duration rejected');
  assertEquals(sanitizeLocalSegment({ ...localLeg, duration_minutes: -5 }), null, 'negative duration rejected');
});

// ── 21: survivors renumbered sequentially ────────────────────────────────────────
test('21. surviving segments renumbered sequentially from 1', () => {
  const plan = assembleRoutePlan(
    planWith(
      [
        { ...localLeg, segment_number: 7 },
        { ...localLeg, segment_number: 9, mode: 'bus', from: 'BER', to: 'BER Gate' },
      ],
      [{ ...localLeg, segment_number: 3, mode: 'shuttle', from: 'FCO', to: 'Hotel Roma' }],
    ),
    facts(),
    CTX,
  );
  const nums = plan!.segments.map((s) => s.segment_number);
  assertEquals(nums, [1, 2, 3, 4], 'renumbered 1..N (2 pre + trusted + 1 post)');
});

// ── 22-28: strict ISO datetime validation ───────────────────────────────────────
test('22. ISO date-only rejected', () => {
  assertEquals(toStrictIsoOrNull('2026-07-10'), null, 'date-only rejected');
});
test('23. ISO locale string rejected', () => {
  assertEquals(toStrictIsoOrNull('July 10, 2026 9:00 AM'), null, 'locale string rejected');
});
test('24. ISO tz-less rejected', () => {
  assertEquals(toStrictIsoOrNull('2026-07-10T09:00:00'), null, 'tz-less rejected');
});
test('25. invalid datetime rejected', () => {
  assertEquals(toStrictIsoOrNull('not-a-date'), null, 'garbage rejected');
  assertEquals(toStrictIsoOrNull('2026-13-40T09:00:00Z'), null, 'out-of-range rejected');
});
test('26. ISO arrival <= departure nulls both on a local leg', () => {
  const out = sanitizeLocalSegment({
    ...localLeg,
    departure_datetime: '2026-07-10T10:00:00Z',
    arrival_datetime: '2026-07-10T09:00:00Z',
  })!;
  assertEquals(out.departure_datetime, null, 'non-chronological dep nulled');
  assertEquals(out.arrival_datetime, null, 'non-chronological arr nulled');
});
test('27. ISO with Z accepted', () => {
  assertEquals(toStrictIsoOrNull('2026-07-10T09:00:00Z'), '2026-07-10T09:00:00Z', 'Z accepted');
});
test('28. ISO with explicit offset accepted', () => {
  assertEquals(toStrictIsoOrNull('2026-07-10T09:00:00+02:00'), '2026-07-10T09:00:00+02:00', 'offset accepted');
});

// ── 29-34: URL binding ───────────────────────────────────────────────────────────
test('29. invented URL on a local leg is dropped', () => {
  const out = sanitizeLocalSegment({ ...localLeg, booking_url: 'https://evil.example/fake' })!;
  assertEquals(out.booking_url, null, 'local legs never carry a booking url');
});
test('30. lookalike / non-http URL rejected by the normalizer', () => {
  assertEquals(normalizeTrustedUrl('trusted.example/book'), null, 'schemeless lookalike rejected');
  assertEquals(normalizeTrustedUrl('ftp://trusted.example/book'), null, 'ftp rejected');
  assertEquals(normalizeTrustedUrl('javascript:alert(1)'), null, 'javascript: rejected');
});
test('31. whitespace-only URL rejected; surrounding whitespace trimmed', () => {
  assertEquals(normalizeTrustedUrl('   '), null, 'whitespace rejected');
  assertEquals(normalizeTrustedUrl('  https://ok.example/x  '), 'https://ok.example/x', 'trimmed and kept');
});
test('32. non-HTTP trusted URL yields no URL on the trusted segment', () => {
  const seg = buildTrustedTransportSegment(facts({ bookingUrl: 'javascript:alert(1)' }), CTX)!;
  assertEquals(seg.booking_url, null, 'bad trusted url normalized to null');
});
test('33. trusted URL is bound ONLY to the trusted segment', () => {
  const plan = assembleRoutePlan(planWith([localLeg], [{ ...localLeg, mode: 'shuttle', from: 'FCO', to: 'Hotel Roma' }]), facts(), CTX);
  const withUrl = plan!.segments.filter((s) => s.booking_url !== null);
  assertEquals(withUrl.length, 1, 'exactly one segment has the URL');
  assertEquals(withUrl[0].type, 'flight', 'and it is the trusted transport segment');
});
test('34. stay booking URL never appears on any route segment', () => {
  // The stay URL is not part of RoutePlannerFacts and is never passed to assembly.
  const plan = assembleRoutePlan(planWith([localLeg]), facts({ bookingUrl: 'https://trusted.example/book' }), CTX);
  const urls = plan!.segments.map((s) => s.booking_url).filter(Boolean);
  assertEquals(urls, ['https://trusted.example/book'], 'only the trusted transport URL, no stay URL');
});

// ── 35-36: notes/warnings neutralization ────────────────────────────────────────
test('35. confirmation/liveness claims stripped from notes', () => {
  const out = sanitizeLocalSegment({
    ...localLeg,
    notes: 'This price is CONFIRMED with live availability, see https://x.example',
  })!;
  assert(out.notes !== null, 'note not entirely dropped');
  assert(!/confirmed/i.test(out.notes!), 'confirmed removed');
  assert(!/live availability/i.test(out.notes!), 'live availability removed');
  assert(!/https?:\/\//i.test(out.notes!), 'embedded url removed');
});
test('36. warnings neutralized and non-strings filtered', () => {
  const plan = assembleRoutePlan(
    planWith([localLeg], [], { summary: { warnings: ['Guaranteed seats', 42, null, 'Bring a jacket'] } }),
    facts(),
    CTX,
  );
  const w = plan!.summary.warnings;
  assert(w.includes('Bring a jacket'), 'benign warning kept');
  assert(!w.some((s) => /guaranteed/i.test(s)), 'guaranteed neutralized');
  assert(w.every((s) => typeof s === 'string'), 'only strings survive');
});

// ── 37-38: pure outcome/decision helpers ────────────────────────────────────────
test('37. empty plan -> failed (pure decision helper)', () => {
  // No trusted segment (unrecognized mode) and no valid local legs -> null.
  const plan = assembleRoutePlan(planWith([]), facts({ mode: 'spaceship' }), CTX);
  assertEquals(plan, null, 'no usable segments -> null');
  assertEquals(decideRouteStatus(plan), 'failed', 'null plan -> failed');
});
test('38. non-object top-level input -> null', () => {
  assertEquals(assembleRoutePlan(null, facts(), CTX), null, 'null input -> null');
  assertEquals(assembleRoutePlan('nope', facts(), CTX), null, 'string input -> null');
  assertEquals(assembleRoutePlan(42, facts(), CTX), null, 'number input -> null');
});

// ── 39: no confirmed survives from an estimated transport ───────────────────────
test('39. estimated transport keeps every segment estimated (no confirmed survives)', () => {
  const plan = assembleRoutePlan(planWith([localLeg]), facts({ transportIsEstimated: true }), CTX);
  assert(plan!.segments.every((s) => s.source === 'estimated'), 'all segments estimated');
  assertEquals(plan!.all_estimated, true, 'all_estimated true');
});
test('39b. only transportIsEstimated===false yields a confirmed trusted segment', () => {
  const confirmed = buildTrustedTransportSegment(facts({ transportIsEstimated: false }), CTX)!;
  assertEquals(confirmed.source, 'confirmed', 'explicit false -> confirmed');
  const nullish = buildTrustedTransportSegment(facts({ transportIsEstimated: null }), CTX)!;
  assertEquals(nullish.source, 'estimated', 'null -> estimated');
});

// ── 40-41: typed timing adapter ─────────────────────────────────────────────────
test('40. timing adapter returns a valid ground TimingSegment with ISO datetimes', () => {
  const plan = assembleRoutePlan(
    planWith([
      {
        ...localLeg,
        departure_datetime: '2026-07-10T07:00:00+02:00',
        arrival_datetime: '2026-07-10T08:00:00+02:00',
      },
    ]),
    facts({ mode: 'train', departureDatetime: null, arrivalDatetime: null }),
    CTX,
  );
  const timing = toTimingSegments(plan!);
  assert(timing.length >= 1, 'at least one timing-ready segment');
  assert(timing.every((s) => s.type !== 'flight'), 'no flight segments in timing input');
  assert(timing.every((s) => typeof s.departure_datetime === 'string'), 'ISO datetimes present');
});
test('41. incomplete flight is EXCLUDED from the timing adapter', () => {
  // Trusted flight has valid ISO datetimes but no country/flight_type -> excluded.
  const plan = assembleRoutePlan(planWith([]), facts({ mode: 'flight' }), CTX);
  const timing = toTimingSegments(plan!);
  assertEquals(timing.length, 0, 'flight excluded (cannot build complete FlightSegment)');
});

// ── 42: estimated timing can never block availability ───────────────────────────
test('42. a valid estimated plan is always "calculated" (estimated timing never blocks)', () => {
  const plan = assembleRoutePlan(planWith([localLeg]), facts({ transportIsEstimated: true }), CTX);
  assertEquals(decideRouteStatus(plan), 'calculated', 'estimated plan still calculated');
  // The plan carries no is_unavailable / route_status:"timing_invalid" field at all.
  assert(!('is_unavailable' in (plan as object)), 'no is_unavailable field produced');
});

// ── extra guards (not counted toward the 42) ────────────────────────────────────
test('guard: isValidHHMM basics', () => {
  assert(isValidHHMM('00:00') && isValidHHMM('23:59'), 'valid times accepted');
  assert(!isValidHHMM('24:00') && !isValidHHMM('7:5') && !isValidHHMM(''), 'invalid times rejected');
});
test('guard: sanitizeText drops non-strings and empties', () => {
  assertEquals(sanitizeText(5), null, 'non-string -> null');
  assertEquals(sanitizeText('   '), null, 'blank -> null');
});

// ── run + report ────────────────────────────────────────────────────────────────
const total = passed + failed;
console.log(`\nroute-plan-safety: ${passed} passed, ${failed} failed, ${total} total`);
if (failures.length > 0) {
  for (const f of failures) console.error('  ✗ ' + f);
  const p = (globalThis as { process?: { exit?: (code: number) => void } }).process;
  if (p?.exit) p.exit(1);
  else throw new Error(`${failed} test(s) failed`);
}
