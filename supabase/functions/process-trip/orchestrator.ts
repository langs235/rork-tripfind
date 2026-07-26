import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { callClaude, parseJsonResponse } from '../_shared/claude.ts';
import { checkRateLimit, recordGeneration } from '../_shared/rate-limit.ts';
import { sanitizeContext } from '../_shared/validators.ts';
import { resolveAirport } from './airport-candidates.ts';
import { fetchFlights } from './pipeline/flights.ts';
import { fetchGroundTransport } from './pipeline/ground-transport.ts';
import { fetchStays } from './pipeline/stays.ts';
import { fetchActivities } from './pipeline/activities.ts';
import { selectBundles } from './scoring-engine.ts';
import { generateItinerary, buildRoutePrompt } from './itinerary-writer.ts';
import { writeUnavailableBundle } from './no-viable-bundle.ts';
import { validateJourneyTiming } from './timing-validator.ts';
import type { JourneyTimeline, TimingSegment } from './timing-validator.ts';
import type { TripContext, BundleResult, ScoredBundle, UnavailableBundle } from './types.ts';
import { sanitizeRoutePlan, timingReadySegments } from './route-plan-safety.ts';
import type { RoutePlannerFacts } from './route-plan-safety.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

const GROUP_SIZE: Record<string, number> = {
  solo: 1, 'solo traveler': 1, couple: 2, friends: 3, family: 4,
};

function nightsBetween(start: string | null, end: string | null): number {
  if (!start || !end) return 5;
  const diff = new Date(end).getTime() - new Date(start).getTime();
  return Math.max(1, Math.round(diff / 86_400_000));
}

// Build TripContext from a raw trip_requests row + optional user_profiles row.
export function buildContext(
  trip: Record<string, unknown>,
  profile: Record<string, unknown> | null,
  overrides?: Partial<TripContext>,
): TripContext {
  const travelerCount: number =
    (trip.passenger_count as number) ??
    GROUP_SIZE[((trip.profile_travel_group as string) ?? '').toLowerCase()] ??
    2;

  return {
    tripRequestId: trip.id as string,
    userId: trip.user_id as string,
    destinationName: trip.destination_name as string,
    destinationCountry: trip.destination_country as string,
    destinationLat: (trip.destination_lat as number) ?? null,
    destinationLng: (trip.destination_lng as number) ?? null,
    originLat: (trip.user_origin_lat as number) ?? null,
    originLng: (trip.user_origin_lng as number) ?? null,
    originName: (trip.user_origin_name as string) ?? null,
    departureAirport: (trip.departure_airport as string) ?? null,
    startDate: (trip.filter_start_date as string) ?? null,
    endDate: (trip.filter_end_date as string) ?? null,
    nights: nightsBetween(
      trip.filter_start_date as string,
      trip.filter_end_date as string,
    ),
    budgetEur: (trip.filter_budget_eur as number) ?? 1500,
    vibe: ((trip.filter_vibe as string) ?? 'relaxation').toLowerCase(),
    pace: ((trip.filter_pace as string) ?? 'balanced').toLowerCase(),
    travelerCount,
    travelGroup: (trip.profile_travel_group as string) ?? null,
    travelStyles: (trip.profile_travel_styles as string[]) ?? [],
    activities: (trip.profile_activities as string[]) ?? [],
    accommodations: (trip.profile_accommodations as string[]) ?? [],
    travelBio: (trip.profile_travel_bio as string) ?? null,
    additionalContext: (trip.additional_context as string) ?? null,
    flightPreference: (trip.filter_flight_preference as TripContext['flightPreference']) ?? null,
    maxTravelHours: (trip.filter_max_travel_hours as number) ?? null,
    avoidEarlyFlights: (trip.filter_avoid_early_flights as boolean) ?? false,
    isMultiCity: (trip.is_multi_city as boolean) ?? false,
    destinations: (trip.destinations as TripContext['destinations']) ?? null,
    mobility: (profile?.mobility as TripContext['mobility']) ?? 'standard',
    overnightOk: (profile?.overnight_ok as boolean) ?? true,
    ...overrides,
  };
}

export async function runOrchestrator(
  tripRequestId: string,
  rebundleOverrides?: Partial<TripContext>,
): Promise<{ bundleCount: number }> {
  // 1. Load trip_requests row
  const { data: trip, error: tripErr } = await supabase
    .from('trip_requests')
    .select('*')
    .eq('id', tripRequestId)
    .single();

  if (tripErr || !trip) throw new Error(`Trip not found: ${tripErr?.message}`);

  // 2. Rate limit check (skip for rebundles — already counted on original generation)
  if (!rebundleOverrides) {
    const rl = await checkRateLimit(trip.user_id as string);
    if (!rl.allowed) {
      await supabase.from('trip_requests').update({ status: 'failed' }).eq('id', tripRequestId);
      throw new Error(`rate_limit:${JSON.stringify(rl)}`);
    }
  }

  // 3. Atomic claim (skip if already claimed)
  const { count, error: claimErr } = await supabase
    .from('trip_requests')
    .update({ status: 'processing_inventory' })
    .eq('id', tripRequestId)
    .eq('status', 'pending_inventory');

  if (claimErr) throw claimErr;
  if (count === 0) return { bundleCount: 0 }; // already processing or done

  // 4. Load user_profiles (best-effort)
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('mobility, overnight_ok, travel_bio')
    .eq('user_id', trip.user_id)
    .single();

  // 5. Build context + sanitize all user-supplied free text
  const ctx = buildContext(trip, profile ?? null, rebundleOverrides);
  sanitizeContext(ctx);

  // 6. Resolve departure airport if not already an IATA code
  if (ctx.departureAirport && ctx.departureAirport.length !== 3) {
    const resolved = await resolveAirport(ctx.departureAirport);
    if (resolved) ctx.departureAirport = resolved.iata;
  }

  // 7. Fetch transport options (flights + ground transport if "avoid" pref)
  const avoidFlying = ctx.flightPreference === 'avoid';
  const [flights, groundOptions, stays, activities] = await Promise.all([
    avoidFlying ? Promise.resolve([]) : fetchFlights(ctx),
    fetchGroundTransport(ctx),
    fetchStays(ctx),
    ctx.vibe !== 'undefined' ? fetchActivities(ctx) : Promise.resolve([]),
  ]);

  const transports = avoidFlying ? groundOptions : [...flights, ...groundOptions];

  // 8. Score all combinations → select 3 winners
  const results: BundleResult[] = selectBundles(transports, stays, activities, ctx);

  let bundleCount = 0;
  const insertedBundleIds: string[] = [];

  for (const result of results) {
    if (result.isUnavailable) {
      await writeUnavailableBundle(
        tripRequestId,
        ctx.destinationName,
        ctx.destinationCountry,
        result as UnavailableBundle,
      );
      continue;
    }

    const bundle = result as ScoredBundle;

    // 9a. Insert bundle row
    const { data: bundleRow, error: insertErr } = await supabase
      .from('trip_bundles')
      .insert({
        trip_request_id: tripRequestId,
        bundle_type: bundle.bundleType,
        destination_name: ctx.destinationName,
        destination_country: ctx.destinationCountry,
        total_price_eur: bundle.totalPriceEur,
        per_person_eur: bundle.perPersonEur,
        transport_provider: bundle.transport.provider,
        transport_title: bundle.transport.title,
        transport_price_eur: bundle.transport.price_eur,
        transport_booking_url: bundle.transport.booking_url,
        transport_flight_number: bundle.transport.flight_number ?? null,
        transport_operator: bundle.transport.operator ?? null,
        transport_from_iata: bundle.transport.from_iata ?? null,
        transport_to_iata: bundle.transport.to_iata ?? null,
        transport_departure_datetime: bundle.transport.departure_datetime ?? null,
        transport_arrival_datetime: bundle.transport.arrival_datetime ?? null,
        transport_stops_count: bundle.transport.stops_count ?? null,
        transport_is_direct: bundle.transport.is_direct ?? null,
        transport_layover_airports: bundle.transport.layover_airports ?? null,
        transport_is_estimated: bundle.transport.is_estimated ?? null,
        stay_provider: bundle.stay.provider,
        stay_title: bundle.stay.title,
        stay_price_eur: bundle.stay.price_eur,
        stay_booking_url: bundle.stay.booking_url,
        stay_stars: bundle.stay.stars ?? null,
        stay_rating: bundle.stay.rating ?? null,
        stay_rating_count: bundle.stay.rating_count ?? null,
        stay_image_url: bundle.stay.image_url ?? null,
        stay_address: bundle.stay.address ?? null,
        stay_distance_from_center_km: bundle.stay.distance_from_center_km ?? null,
        stay_checkin_date: bundle.stay.checkin_date ?? null,
        stay_checkout_date: bundle.stay.checkout_date ?? null,
        stay_room_type: bundle.stay.room_type ?? null,
        stay_is_free_cancellation: bundle.stay.is_free_cancellation ?? null,
        stay_breakfast_included: bundle.stay.breakfast_included ?? null,
        stay_property_id: bundle.stay.property_id ?? null,
        activities_enabled: bundle.activity !== null,
        activities: bundle.activity ? [bundle.activity] : [],
        score_breakdown: bundle.scoreBreakdown,
        user_origin_lat: ctx.originLat,
        user_origin_lng: ctx.originLng,
        user_origin_name: ctx.originName,
        is_unavailable: false,
      })
      .select('id')
      .single();

    if (insertErr || !bundleRow) {
      console.error('[orchestrator] bundle insert failed:', insertErr?.message);
      continue;
    }

    const bundleId = bundleRow.id as string;
    insertedBundleIds.push(bundleId);
    bundleCount++;

    // 9b. Write internal scoring data
    console.log('[orchestrator] writing internal row for bundle:', bundleId);
    const { error: internalErr } = await supabase.from('trip_bundles_internal').insert({
      bundle_id: bundleId,
      score_components: bundle.scoreBreakdown,
      data_sources: {
        flights: Deno.env.get('SKYSCANNER_API_KEY') ? 'live' : 'mock',
        stays: 'mock', // real API block in booking.ts is commented out; update to 'live' when uncommented
        activities: 'mock',
      },
      raw_stay_response: bundle.stay,
    });
    if (internalErr) {
      console.error('[orchestrator] internal write failed:', JSON.stringify(internalErr));
    } else {
      console.log('[orchestrator] internal row written OK:', bundleId);
    }

    // 9c. Generate itinerary via Claude
    try {
      const itinerary = await generateItinerary(bundle, ctx);
      await supabase.from('trip_bundles').update({
        trip_title: itinerary.trip_title ?? null,
        trip_summary: itinerary.trip_summary ?? null,
        why_this_fits: itinerary.why_this_fits ?? null,
        itinerary: itinerary.itinerary ?? null,
      }).eq('id', bundleId);
    } catch (err) {
      console.error('[orchestrator] itinerary generation failed:', bundleId, err);
      await supabase
        .from('trip_bundles')
        .update({ trip_title: 'Itinerary generation failed' })
        .eq('id', bundleId);
    }
  }

  // 10. Mark trip as completed or failed
  await supabase
    .from('trip_requests')
    .update({ status: bundleCount > 0 ? 'completed' : 'failed' })
    .eq('id', tripRequestId);

  // Record usage counter (skip for rebundles — already counted on original generation)
  if (!rebundleOverrides) {
    await recordGeneration(ctx.userId);
  }

  // 11. Generate route plans (best-effort, parallel)
  if (insertedBundleIds.length > 0) {
    const { data: bundleRows } = await supabase
      .from('trip_bundles')
      .select('*')
      .in('id', insertedBundleIds);

    for (const row of bundleRows ?? []) {
      try {
        // Pass the TRUSTED, provider-supplied transport facts from the persisted
        // bundle row into the route prompt (real flight enrichment is no longer
        // discarded). The model may only ESTIMATE the door-to-door legs.
        const facts: RoutePlannerFacts = {
          transportTitle: row.transport_title ?? null,
          mode: row.transport_flight_number ? 'flight' : 'flight',
          operator: row.transport_operator ?? null,
          flightNumber: row.transport_flight_number ?? null,
          fromIata: row.transport_from_iata ?? null,
          toIata: row.transport_to_iata ?? null,
          departureDatetime: row.transport_departure_datetime ?? null,
          arrivalDatetime: row.transport_arrival_datetime ?? null,
          stopsCount: row.transport_stops_count ?? null,
          layoverAirports: (row.transport_layover_airports as string[] | null) ?? null,
          transportIsEstimated: row.transport_is_estimated ?? null,
          priceEur: row.transport_price_eur ?? null,
          provider: row.transport_provider ?? null,
          bookingUrl: row.transport_booking_url ?? null,
          stayTitle: row.stay_title ?? null,
        };

        const routePrompt = buildRoutePrompt(facts, ctx);
        const routeRes = await callClaude({
          model: 'claude-sonnet-4-6',
          max_tokens: 2000,
          messages: [{ role: 'user', content: routePrompt }],
        });

        // Parse then SANITIZE. Model output is never trusted as confirmed: every
        // segment is forced to source 'estimated', invented booking URLs are dropped,
        // malformed segments removed, numbers made finite.
        const parsed = parseJsonResponse(routeRes.content[0].text);
        const trustedUrls = [row.transport_booking_url, row.stay_booking_url]
          .filter((u): u is string => typeof u === 'string' && u.length > 0);
        const route = sanitizeRoutePlan(parsed, trustedUrls);

        if (!route || route.segments.length === 0) {
          // No usable route detail — preserve the bundle, fabricate nothing, and do
          // NOT mark it unavailable.
          await supabase
            .from('trip_bundles')
            .update({ route_plan: route ?? null, route_status: route ? 'calculated' : 'failed' })
            .eq('id', row.id);
          continue;
        }

        const timingUpdate: Record<string, unknown> = { route_plan: route, route_status: 'calculated' };

        // Timing validation runs ONLY on segments carrying valid ISO datetimes (never
        // NaN). Because every route segment here is model-estimated (route.all_estimated),
        // its result is ADVISORY: it may add warnings but must never mark the bundle
        // unavailable or override provider availability.
        const timingSegs = timingReadySegments(route);
        if (timingSegs.length > 0) {
          const journey: JourneyTimeline = {
            journey_date: ctx.startDate ?? new Date().toISOString().slice(0, 10),
            origin_name: ctx.originName ?? 'Origin',
            destination_name: ctx.destinationName,
            hotel_name: row.stay_title ?? 'Hotel',
            segments: timingSegs as unknown as TimingSegment[],
          };
          const timingPrefs = {
            overnight_ok: ctx.overnightOk,
            avoid_early_flights: ctx.avoidEarlyFlights,
            max_travel_hours: ctx.maxTravelHours,
            mobility: ctx.mobility,
          };
          const timing = validateJourneyTiming(journey, timingPrefs);
          timingUpdate.timing_validation = timing;
          timingUpdate.timing_warnings = timing.warnings;
          timingUpdate.total_journey_duration_minutes = timing.total_journey_duration_minutes;
          timingUpdate.requires_overnight_before_flight = timing.requires_overnight_before_flight;

          const mustLeave = timing.must_leave_origin_by;
          if (mustLeave && mustLeave !== '??:??') timingUpdate.must_leave_origin_by = mustLeave;

          const arrivesHotel = timing.arrives_hotel_by;
          if (arrivesHotel && arrivesHotel !== '??:??') timingUpdate.arrives_hotel_by = arrivesHotel;

          if (!timing.is_valid) {
            // Advisory only — estimated timing never sets is_unavailable / route_status
            // 'timing_invalid'. Surface the reason as a warning and keep the bundle.
            const advisory = timing.errors.map((e) => e.message).join(' | ');
            console.warn('[orchestrator] estimated route timing advisory for bundle', row.id, advisory);
          }
        }

        await supabase
          .from('trip_bundles')
          .update(timingUpdate)
          .eq('id', row.id);
      } catch (err) {
        console.error(
          '[orchestrator] route generation failed:',
          row.id,
          err instanceof Error ? err.message : 'unknown error',
        );
        // Preserve the bundle; do not mark unavailable solely due to route failure.
        await supabase
          .from('trip_bundles')
          .update({ route_status: 'failed' })
          .eq('id', row.id);
      }
    }
  }

  return { bundleCount };
}
