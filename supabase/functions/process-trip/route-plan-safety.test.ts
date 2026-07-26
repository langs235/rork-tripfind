// Deno tests for the route-plan sanitizer. Run with: `deno test route-plan-safety.test.ts`
// Dependency-free (local assert helper) so it needs no network std import.

import { sanitizeRoutePlan, timingReadySegments } from './route-plan-safety.ts';

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error('Assertion failed: ' + msg);
}
function assertEquals(a: unknown, b: unknown, msg: string): void {
  assert(JSON.stringify(a) === JSON.stringify(b), `${msg} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);
}

const baseSegment = {
  segment_number: 1,
  type: 'ground',
  mode: 'train',
  from: 'Home',
  to: 'Airport',
  departure_time: '09:00',
  arrival_time: '10:00',
  duration_minutes: 60,
  price_eur: 12,
  operator: 'Regional Rail',
  booking_url: null,
  notes: null,
};

// Case 1: model-supplied source "confirmed" is forced to "estimated".
Deno.test('confirmed source is overwritten to estimated', () => {
  const out = sanitizeRoutePlan({ segments: [{ ...baseSegment, source: 'confirmed' }] }, []);
  assert(out !== null, 'plan not null');
  assertEquals(out!.segments[0].source, 'estimated', 'source forced to estimated');
  assertEquals(out!.segments[0].is_estimated, true, 'is_estimated true');
  assertEquals(out!.all_estimated, true, 'all_estimated true');
});

// Case 2: invented booking_url removed; trusted URL preserved.
Deno.test('booking_url only kept when trusted', () => {
  const invented = sanitizeRoutePlan(
    { segments: [{ ...baseSegment, booking_url: 'https://evil.example/fake-offer' }] },
    ['https://trusted.example/search'],
  );
  assertEquals(invented!.segments[0].booking_url, null, 'invented url dropped');

  const trusted = sanitizeRoutePlan(
    { segments: [{ ...baseSegment, booking_url: 'https://trusted.example/search' }] },
    ['https://trusted.example/search'],
  );
  assertEquals(trusted!.segments[0].booking_url, 'https://trusted.example/search', 'trusted url kept');
});

// Case 3: malformed segments dropped; pipeline does not crash.
Deno.test('malformed segments are dropped', () => {
  const out = sanitizeRoutePlan(
    { segments: [baseSegment, null, 'nope', 42, { ...baseSegment, segment_number: 2 }] },
    [],
  );
  assertEquals(out!.segments.length, 2, 'only the two valid objects survive');
});

// Case 4: invalid timestamps never reach the timing validator.
Deno.test('invalid datetimes are excluded from timing input', () => {
  const out = sanitizeRoutePlan(
    {
      segments: [
        { ...baseSegment, departure_datetime: 'not-a-date', arrival_datetime: 'nope' },
        { ...baseSegment, segment_number: 2, departure_datetime: '2026-07-10T09:00:00+02:00', arrival_datetime: '2026-07-10T10:00:00+02:00' },
      ],
    },
    [],
  );
  assertEquals(out!.segments[0].departure_datetime, null, 'invalid datetime nulled');
  const ready = timingReadySegments(out!);
  assertEquals(ready.length, 1, 'only the segment with valid ISO datetimes is timing-ready');
});

// Case (finite numbers): non-finite prices/durations coerced to 0.
Deno.test('non-finite numeric fields coerce to 0', () => {
  const out = sanitizeRoutePlan(
    { segments: [{ ...baseSegment, price_eur: 'free', duration_minutes: NaN }] },
    [],
  );
  assertEquals(out!.segments[0].price_eur, 0, 'price coerced');
  assertEquals(out!.segments[0].duration_minutes, 0, 'duration coerced');
});

// Case (non-object / empty): safe null / empty.
Deno.test('non-object input returns null; missing segments -> empty', () => {
  assertEquals(sanitizeRoutePlan(null, []), null, 'null input -> null');
  assertEquals(sanitizeRoutePlan('str', []), null, 'string input -> null');
  const empty = sanitizeRoutePlan({ summary: {} }, []);
  assertEquals(empty!.segments, [], 'no segments -> empty array');
  assertEquals(timingReadySegments(empty!), [], 'no timing-ready segments');
});

// Case (summary): summary fields sanitized and finite; warnings filtered to strings.
Deno.test('summary is sanitized with finite numbers', () => {
  const out = sanitizeRoutePlan(
    { segments: [baseSegment], summary: { total_ground_cost_eur: 'x', total_duration_minutes: 90, warnings: ['ok', 5, null] } },
    [],
  );
  assertEquals(out!.summary.total_ground_cost_eur, 0, 'non-finite total -> 0');
  assertEquals(out!.summary.total_duration_minutes, 90, 'finite total kept');
  assertEquals(out!.summary.warnings, ['ok'], 'only string warnings kept');
});
