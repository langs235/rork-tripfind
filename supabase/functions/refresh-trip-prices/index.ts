// refresh-trip-prices Edge Function
// Re-prices an existing trip WITHOUT re-running the AI itinerary/route reasoning.
// Re-runs only the inventory + scoring steps (flights / ground / stays / activities
// → selectBundles) and updates each existing bundle's price + transport + stay
// fields in place. The itinerary, trip_title, summary, why_this_fits and route_plan
// are left untouched so the user's planned trip structure is preserved.
//
// Guards (in order): JWT → BOLA (caller owns trip) → per-trip cooldown (1h) →
// credit availability (trips pool, read-only) → refresh → consume 1 credit on success.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
import { checkUsageAvailable, incrementUsageField } from '../_shared/usageGuard.ts';
import { sanitizeContext } from '../_shared/validators.ts';
import { buildContext } from '../process-trip/orchestrator.ts';
import { resolveAirport } from '../process-trip/airport-candidates.ts';
import { fetchFlights } from '../process-trip/pipeline/flights.ts';
import { fetchGroundTransport } from '../process-trip/pipeline/ground-transport.ts';
import { fetchStays } from '../process-trip/pipeline/stays.ts';
import { fetchActivities } from '../process-trip/pipeline/activities.ts';
import { selectBundles } from '../process-trip/scoring-engine.ts';
import type { ScoredBundle } from '../process-trip/types.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

const COOLDOWN_MS = 60 * 60 * 1000; // 1 hour per-trip cooldown

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  // 1. Verify caller JWT
  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.replace('Bearer ', '');
  if (!token) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders });
  }
  const { data: { user: callerUser }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !callerUser) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const tripRequestId = body.tripRequestId as string | undefined;
    if (!tripRequestId) {
      return new Response(JSON.stringify({ error: 'missing tripRequestId' }), { status: 400, headers: corsHeaders });
    }

    // 2. Load trip request + BOLA guard
    const { data: trip, error: tripErr } = await supabase
      .from('trip_requests')
      .select('*')
      .eq('id', tripRequestId)
      .single();

    if (tripErr || !trip) {
      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: corsHeaders });
    }
    if (trip.user_id !== callerUser.id) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: corsHeaders });
    }

    // 3. Load existing (available) bundles — these are what we re-price.
    const { data: existingBundles, error: bundlesErr } = await supabase
      .from('trip_bundles')
      .select('id, bundle_type, prices_checked_at, is_unavailable')
      .eq('trip_request_id', tripRequestId);

    if (bundlesErr || !existingBundles || existingBundles.length === 0) {
      return new Response(JSON.stringify({ error: 'No bundles to refresh' }), { status: 404, headers: corsHeaders });
    }
    const priceable = existingBundles.filter((b) => !b.is_unavailable);
    if (priceable.length === 0) {
      return new Response(JSON.stringify({ error: 'No bundles to refresh' }), { status: 404, headers: corsHeaders });
    }

    // 4. Per-trip cooldown — based on the most recent prices_checked_at.
    const lastChecked = priceable
      .map((b) => (b.prices_checked_at ? new Date(b.prices_checked_at as string).getTime() : 0))
      .reduce((a, b) => Math.max(a, b), 0);
    const elapsed = Date.now() - lastChecked;
    if (lastChecked > 0 && elapsed < COOLDOWN_MS) {
      const retryAfterMinutes = Math.ceil((COOLDOWN_MS - elapsed) / 60000);
      // 200 + flag so supabase-js invoke surfaces the body to the client.
      return new Response(
        JSON.stringify({ cooldown: true, retry_after_minutes: retryAfterMinutes }),
        { headers: corsHeaders },
      );
    }

    // 5. Credit availability (trips pool) — read-only; consumed only on success.
    const avail = await checkUsageAvailable(supabase, trip.user_id as string, 'trips_generated', 'trips_per_month');
    if (!avail.allowed) {
      // 200 + flag so supabase-js invoke surfaces the body to the client paywall.
      return new Response(
        JSON.stringify({ blocked: true, tier: avail.tier, used: avail.used, limit: avail.limit }),
        { headers: corsHeaders },
      );
    }

    // 6. Build context + re-run inventory (NO itinerary / route reasoning).
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('mobility, overnight_ok, travel_bio')
      .eq('user_id', trip.user_id)
      .single();

    const ctx = buildContext(trip as Record<string, unknown>, profile ?? null);
    sanitizeContext(ctx);

    if (ctx.departureAirport && ctx.departureAirport.length !== 3) {
      const resolved = await resolveAirport(ctx.departureAirport);
      if (resolved) ctx.departureAirport = resolved.iata;
    }

    const avoidFlying = ctx.flightPreference === 'avoid';
    const [flights, groundOptions, stays, activities] = await Promise.all([
      avoidFlying ? Promise.resolve([]) : fetchFlights(ctx),
      fetchGroundTransport(ctx),
      fetchStays(ctx),
      ctx.vibe !== 'undefined' ? fetchActivities(ctx) : Promise.resolve([]),
    ]);
    const transports = avoidFlying ? groundOptions : [...flights, ...groundOptions];

    const results = selectBundles(transports, stays, activities, ctx);

    // 7. Update each existing bundle's price fields in place, matched by bundle_type.
    const nowIso = new Date().toISOString();
    const byType = new Map(priceable.map((b) => [b.bundle_type as string, b.id as string]));
    const updated: Array<Record<string, unknown>> = [];

    for (const result of results) {
      if (result.isUnavailable) continue;
      const bundle = result as ScoredBundle;
      const bundleId = byType.get(bundle.bundleType);
      if (!bundleId) continue; // no matching existing bundle to update

      const priceFields = {
        total_price_eur: bundle.totalPriceEur,
        per_person_eur: bundle.perPersonEur,
        // Transport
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
        // Stay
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
        stay_room_type: bundle.stay.room_type ?? null,
        stay_is_free_cancellation: bundle.stay.is_free_cancellation ?? null,
        stay_breakfast_included: bundle.stay.breakfast_included ?? null,
        stay_property_id: bundle.stay.property_id ?? null,
        // Refresh timestamp — itinerary / trip_title / summary / route_plan untouched
        prices_checked_at: nowIso,
      };

      const { error: updErr } = await supabase
        .from('trip_bundles')
        .update(priceFields)
        .eq('id', bundleId);

      if (!updErr) {
        updated.push({
          id: bundleId,
          bundle_type: bundle.bundleType,
          total_price_eur: bundle.totalPriceEur,
          per_person_eur: bundle.perPersonEur,
          transport_title: bundle.transport.title,
          transport_price_eur: bundle.transport.price_eur,
          stay_title: bundle.stay.title,
          stay_price_eur: bundle.stay.price_eur,
          prices_checked_at: nowIso,
        });
      }
    }

    if (updated.length === 0) {
      // Nothing matched — stamp the timestamp so the cooldown still applies, but
      // do NOT consume a credit since prices didn't actually change.
      await supabase
        .from('trip_bundles')
        .update({ prices_checked_at: nowIso })
        .eq('trip_request_id', tripRequestId)
        .eq('is_unavailable', false);
      return new Response(
        JSON.stringify({ ok: true, refreshed: 0, bundles: [], prices_checked_at: nowIso }),
        { headers: corsHeaders },
      );
    }

    // 8. Consume 1 credit from the trips pool (only on a successful refresh).
    await incrementUsageField(supabase, trip.user_id as string, 'trips_generated');

    return new Response(
      JSON.stringify({ ok: true, refreshed: updated.length, bundles: updated, prices_checked_at: nowIso }),
      { headers: corsHeaders },
    );
  } catch (err) {
    console.error('[refresh-trip-prices]', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500, headers: corsHeaders });
  }
});
