// Supabase Edge Function: process-trip
// Translates the "Trip-making" n8n workflow.
// Called directly from the app after a trip_requests row is inserted.
// n8n remains active as a 1-minute fallback for any records this misses.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
import { callClaude, parseJsonResponse } from '../_shared/claude.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// ─── Types ───────────────────────────────────────────────────────────────────

interface MockItem {
  provider: string;
  title: string;
  rating?: number;
  price_eur: number;
  category?: string;
  booking_url: string;
}

interface ScoreBreakdown {
  budget_fit: number;
  vibe_match: number;
  travel_style_match: number;
  group_match: number;
  pace_match: number;
  value_score: number;
}

interface CandidateBundle {
  trip_request_id: string;
  bundle_type: string;
  destination_name: string;
  destination_country: string;
  total_price_eur: number;
  per_person_eur: number;
  flight: MockItem;
  stay: MockItem;
  activity: MockItem | null;
  activities_enabled: boolean;
  score_breakdown: ScoreBreakdown;
  best_fit_score: number;
  _rawQuality?: number;
}

// ─── Mock data generators ─────────────────────────────────────────────────────

function mockFlights(trip: Record<string, unknown>): MockItem[] {
  const dep = (trip.departure_airport as string) ?? 'LHR';
  const dest = (trip.destination_name as string) ?? 'Destination';
  return [
    { provider: 'skyscanner', title: `Flight ${dep} → ${dest}`, price_eur: 220, booking_url: 'https://example.com/flight1' },
    { provider: 'skyscanner', title: `Flight ${dep} → ${dest}`, price_eur: 260, booking_url: 'https://example.com/flight2' },
    { provider: 'skyscanner', title: `Flight ${dep} → ${dest}`, price_eur: 310, booking_url: 'https://example.com/flight3' },
  ];
}

function mockStays(trip: Record<string, unknown>): MockItem[] {
  const dest = (trip.destination_name as string) ?? 'Destination';
  return [
    { provider: 'booking', title: `${dest} Sea View Hotel`, rating: 4.6, price_eur: 1200, booking_url: 'https://example.com/hotel1' },
    { provider: 'booking', title: `${dest} Boutique Hotel`, rating: 4.8, price_eur: 1450, booking_url: 'https://example.com/hotel2' },
    { provider: 'booking', title: `${dest} Beach Resort`, rating: 4.4, price_eur: 980, booking_url: 'https://example.com/hotel3' },
  ];
}

function mockActivities(): MockItem[] {
  return [
    { provider: 'tripadvisor', title: 'Sunset Catamaran Cruise', rating: 4.7, price_eur: 180, category: 'romance', booking_url: 'https://example.com/activity1' },
    { provider: 'tripadvisor', title: 'Local Wine Tasting Tour', rating: 4.6, price_eur: 140, category: 'culture', booking_url: 'https://example.com/activity2' },
    { provider: 'tripadvisor', title: 'Volcano Hiking Experience', rating: 4.5, price_eur: 120, category: 'adventure', booking_url: 'https://example.com/activity3' },
  ];
}

// ─── Bundle scoring (ported from n8n Code in JavaScript node) ────────────────

const VIBE_AFFINITY: Record<string, string[]> = {
  relaxation: ['romance', 'nature', 'beach'],
  romance: ['relaxation', 'beach', 'luxury'],
  adventure: ['nature', 'culture'],
  nature: ['adventure', 'relaxation'],
  culture: ['foodie', 'urban'],
  foodie: ['culture', 'urban'],
  nightlife: ['urban'],
  urban: ['culture', 'nightlife', 'shopping'],
  beach: ['relaxation', 'romance', 'nature'],
  luxury: ['romance', 'relaxation'],
  shopping: ['urban'],
  photography: ['nature', 'culture', 'adventure'],
  family: ['nature', 'adventure'],
};

const GROUP_SIZE: Record<string, number> = {
  solo: 1, 'solo traveler': 1, couple: 2, friends: 2, family: 3,
};

function vibeMatch(category: string | undefined, vibe: string): number {
  if (!category) return 0;
  const cat = category.toLowerCase();
  if (cat === vibe) return 1;
  return (VIBE_AFFINITY[vibe] ?? []).includes(cat) ? 0.7 : 0.2;
}

function scoreBundles(
  trip: Record<string, unknown>,
  flights: MockItem[],
  stays: MockItem[],
  activities: (MockItem | null)[],
  travelerCount: number,
): CandidateBundle[] {
  const budget = (trip.filter_budget_eur as number) || 0;
  const userVibe = ((trip.filter_vibe as string) ?? '').toLowerCase();
  const userPace = ((trip.filter_pace as string) ?? '').toLowerCase();
  const userGroup = ((trip.profile_travel_group as string) ?? '').toLowerCase();
  const activitiesEnabled = trip.activities_enabled === true;

  const rawStyles = trip.profile_travel_styles ?? [];
  const userStyles = (typeof rawStyles === 'string' ? JSON.parse(rawStyles) : rawStyles as string[])
    .map((s: string) => s.toLowerCase());

  const rawActs = trip.profile_activities ?? [];
  const userActivities = (typeof rawActs === 'string' ? JSON.parse(rawActs) : rawActs as string[])
    .map((s: string) => s.toLowerCase());

  const candidates: CandidateBundle[] = [];

  for (const flight of flights) {
    for (const stay of stays) {
      for (const activity of activities) {
        const total_price_eur = flight.price_eur + stay.price_eur + (activity?.price_eur ?? 0);
        const per_person_eur = Math.round(total_price_eur / travelerCount);

        const budgetDiff = Math.abs(budget - total_price_eur);
        const budget_fit = budget > 0 ? Math.max(0, 1 - budgetDiff / budget) : 0;
        const vibe_match = vibeMatch(activity?.category, userVibe);

        let travel_style_match = 0;
        if (activity?.category) {
          const cat = activity.category.toLowerCase();
          const styleMatch = userStyles.includes(cat) ? 1 : 0.2;
          const actMatch = userActivities.length > 0
            ? (userActivities.some((a: string) => cat.includes(a) || a.includes(cat)) ? 1 : 0.2)
            : 0;
          travel_style_match = Math.max(styleMatch, actMatch);
        }

        let group_match = 0.7;
        if (activity) {
          const cat = activity.category?.toLowerCase() ?? '';
          if (userGroup === 'couple' && (cat === 'romance' || cat === 'relaxation')) group_match = 1;
          else if (userGroup === 'family' && (cat === 'nature' || cat === 'adventure')) group_match = 1;
          else if (userGroup === 'solo' && cat === 'adventure') group_match = 0.9;
          else if (userGroup === 'friends' && cat === 'nightlife') group_match = 1;
        } else {
          group_match = (stay.rating ?? 0) >= 4.5 ? 0.85 : 0.65;
        }

        let pace_match = 0.7;
        if (activitiesEnabled && activity) {
          if (userPace === 'chill' && (stay.rating ?? 0) >= 4.5) pace_match = 1;
          else if (userPace === 'balanced') pace_match = 0.85;
          else if (userPace === 'packed') pace_match = 1;
        } else {
          if (userPace === 'chill') pace_match = 1;
          else if (userPace === 'balanced') pace_match = 0.8;
          else if (userPace === 'packed') pace_match = 0.5;
        }

        const rawQuality = (stay.rating ?? 0) + (activity?.rating ?? 0);
        const best_fit_score =
          budget_fit * 0.15 + vibe_match * 0.30 + travel_style_match * 0.25 +
          group_match * 0.15 + pace_match * 0.15;

        candidates.push({
          trip_request_id: trip.id as string,
          bundle_type: 'candidate',
          destination_name: trip.destination_name as string,
          destination_country: trip.destination_country as string,
          total_price_eur,
          per_person_eur,
          flight,
          stay,
          activity: activity ?? null,
          activities_enabled: activitiesEnabled,
          score_breakdown: { budget_fit, vibe_match, travel_style_match, group_match, pace_match, value_score: 0 },
          best_fit_score,
          _rawQuality: rawQuality,
        });
      }
    }
  }

  // Normalise value_score
  const maxQ = Math.max(...candidates.map(b => b._rawQuality!), 1);
  const minP = Math.min(...candidates.map(b => b.total_price_eur), 1);
  const maxP = Math.max(...candidates.map(b => b.total_price_eur), 1);
  for (const b of candidates) {
    const qn = b._rawQuality! / maxQ;
    const pn = 1 - (b.total_price_eur - minP) / (maxP - minP || 1);
    b.score_breakdown.value_score = parseFloat((qn * 0.6 + pn * 0.4).toFixed(4));
    delete b._rawQuality;
  }

  const maxAllowed = Math.round(budget * 1.1);
  const valid = candidates.filter(b => b.total_price_eur <= maxAllowed);
  const pool = valid.length > 0 ? valid : candidates;

  const cheapest = [...pool].sort((a, b) => a.total_price_eur - b.total_price_eur)[0];
  const bestFit = [...pool].sort((a, b) => b.best_fit_score - a.best_fit_score)[0];
  const bestValue = [...pool].sort((a, b) => b.score_breakdown.value_score - a.score_breakdown.value_score)[0];

  return [
    cheapest ? { ...cheapest, bundle_type: 'cheapest' } : null,
    bestFit ? { ...bestFit, bundle_type: 'best-fit' } : null,
    bestValue ? { ...bestValue, bundle_type: 'best-value' } : null,
  ].filter(Boolean) as CandidateBundle[];
}

// ─── Itinerary prompt builder ─────────────────────────────────────────────────

function buildConstraintsBlock(
  trip: Record<string, unknown>,
  profile: Record<string, unknown> | null,
): string {
  const lines: string[] = [];

  const flightPref = trip.filter_flight_preference as string | null;
  if (flightPref === 'direct_only') lines.push('Direct flights only — no layovers.');
  else if (flightPref === 'avoid') lines.push('Prefer ground transport (train/bus) over flights when feasible.');

  const maxHours = trip.filter_max_travel_hours as number | null;
  if (typeof maxHours === 'number' && maxHours > 0) {
    lines.push('Max door-to-door travel time: ' + maxHours + ' hours.');
  }

  if (trip.filter_avoid_early_flights) {
    lines.push('No departures before 07:00 local time.');
  }

  const mobility = profile?.mobility as string | null;
  if (mobility === 'limited') lines.push('Traveler has limited mobility — minimise walking and stairs; prefer accessible sites.');
  else if (mobility === 'walker') lines.push('Traveler loves walking — weight walking tours and exploratory itineraries.');

  if (profile && profile.overnight_ok === false) {
    lines.push('No overnight / red-eye transport — must sleep in a real bed each night.');
  }

  if (trip.is_multi_city && Array.isArray(trip.destinations)) {
    const stops = (trip.destinations as Array<{ city: string; nights: number }>)
      .map((d) => d.city + ' (' + d.nights + ' nights)')
      .join(' \u2192 ');
    if (stops) lines.push('Multi-city itinerary stops: ' + stops + '.');
  }

  return lines.length > 0 ? '\n- Traveler constraints:\n  \u2022 ' + lines.join('\n  \u2022 ') : '';
}

function buildItineraryPrompt(
  bundle: CandidateBundle,
  trip: Record<string, unknown>,
  travelerCount: number,
  profile: Record<string, unknown> | null,
): string {
  const activities = JSON.stringify(bundle.activity ? [bundle.activity] : []);
  const styles = Array.isArray(trip.profile_travel_styles)
    ? (trip.profile_travel_styles as string[]).join(', ')
    : (trip.profile_travel_styles as string) || 'not specified';

  const prefLines = [
    Array.isArray(trip.profile_activities) && (trip.profile_activities as string[]).length > 0
      ? 'Preferred activities: ' + (trip.profile_activities as string[]).join(', ') + '.' : '',
    Array.isArray(trip.profile_accommodations) && (trip.profile_accommodations as string[]).length > 0
      ? 'Preferred accommodation types: ' + (trip.profile_accommodations as string[]).join(', ') + '.' : '',
    trip.profile_travel_style ? 'Travel style/pace preference: ' + trip.profile_travel_style + '.' : '',
    trip.profile_travel_bio ? 'About this traveler: "' + trip.profile_travel_bio + '"' : '',
  ].filter(Boolean).join('\n- ');

  const contextNote = trip.additional_context
    ? '\n- User-specified preferences: "' + trip.additional_context + '"'
    : '';

  const constraintsBlock = buildConstraintsBlock(trip, profile);

  return 'You are a travel planner. Return ONLY a raw JSON object, no markdown, no code fences. Required keys: trip_title, trip_summary (2-3 sentences), why_this_fits (1-2 sentences — explicitly reference how this bundle satisfies the traveler preferences and any constraints), itinerary (array, each item has: day_number, title, description tailored to traveler interests).\n\nTrip details:\n- Destination: ' + bundle.destination_name + ', ' + bundle.destination_country + '\n- Bundle type: ' + bundle.bundle_type + '\n- Flight: ' + bundle.flight.title + ' \u20ac' + bundle.flight.price_eur + '\n- Stay: ' + bundle.stay.title + ' \u20ac' + bundle.stay.price_eur + '\n- Activities: ' + activities + '\n- Total: \u20ac' + bundle.total_price_eur + ' for ' + travelerCount + ' traveller(s)\n- Travel group: ' + (trip.profile_travel_group || 'not specified') + '\n- Vibe: ' + (trip.filter_vibe || 'not specified') + '\n- Pace: ' + (trip.filter_pace || 'not specified') + '\n- Dates: ' + (trip.filter_start_date || 'flexible') + ' to ' + (trip.filter_end_date || 'flexible') + '\n- Travel styles: ' + styles + (prefLines ? '\n- ' + prefLines : '') + contextNote + constraintsBlock + '\n\nIMPORTANT: Honour all constraints listed above in the itinerary. Reference them explicitly in why_this_fits.';
}

// ─── Route planning ────────────────────────────────────────────────────────────

function buildRoutePrompt(bundle: Record<string, unknown>, trip: Record<string, unknown>): string {
  const originName = (trip.user_origin_name as string) ?? 'Unknown';
  const originLat = (trip.user_origin_lat as number) ?? 0;
  const originLng = (trip.user_origin_lng as number) ?? 0;
  const dep = (trip.departure_airport as string) ?? 'Unknown';
  const startDate = (trip.filter_start_date as string) ?? 'Unknown';
  const depTime = (trip.transport_departure_time as string) ?? 'Unknown';
  const arrTime = (trip.transport_arrival_time as string) ?? 'Unknown';
  const arrAirport = (trip.transport_arrival_airport as string) ?? (bundle.destination_name as string);
  const flightNum = (trip.transport_flight_number as string) ?? '';
  const airline = (trip.transport_operator as string) ?? '';

  return 'You are a door-to-door travel route planner.\n\nCalculate the complete journey from the user\'s location to their hotel.\n\nUser location: ' + originName + ' (lat: ' + originLat + ', lng: ' + originLng + ')\nDeparture airport: ' + dep + '\nFlight: ' + (bundle.transport_title ?? 'Unknown') + ' ' + flightNum + ' (' + airline + ')\nDeparts: ' + startDate + ' at ' + depTime + '\nArrives: ' + arrAirport + ' at ' + arrTime + '\nHotel: ' + (bundle.stay_title ?? 'Unknown') + ', ' + bundle.destination_name + ', ' + bundle.destination_country + '\n\nInstructions:\n1. Find realistic ground transport from user location to departure airport\n2. Apply backwards timing: international check-in closes 2 hours before departure, add 30 min buffer\n3. Calculate exact time user must leave their location\n4. Show the specific bus/train/connection they must catch\n5. Show full flight segment\n6. Find public transport from arrival airport to hotel\n7. If no public transport at destination add note about taxis\n8. Add warnings in summary.warnings if needed\n\nReturn ONLY a raw JSON object, no markdown, no code fences:\n{\n  "origin": { "name": "", "lat": 0, "lng": 0 },\n  "segments": [],\n  "summary": {\n    "total_duration_minutes": 0,\n    "total_ground_cost_eur": 0,\n    "must_leave_home_by": "HH:MM",\n    "arrives_hotel_at": "HH:MM",\n    "warnings": []\n  }\n}\n\nEach segment: segment_number, type (ground/flight/walking), mode (bus/train/shuttle/walk/flight/ferry), from, to, departure_time, arrival_time, duration_minutes, price_eur, operator, booking_url (null if unavailable), notes, source ("estimated" for ground, "confirmed" for flight)';
}

// ─── Main handler ─────────────────────────────────────────────────────────────

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  let tripRequestId: string | undefined;

  try {
    const body = await req.json();
    tripRequestId = body.tripRequestId as string;
    if (!tripRequestId) return new Response('missing tripRequestId', { status: 400, headers: corsHeaders });

    // Fetch trip request
    const { data: trip, error: fetchErr } = await supabase
      .from('trip_requests')
      .select('*')
      .eq('id', tripRequestId)
      .single();

    if (fetchErr || !trip) throw new Error(`Trip not found: ${fetchErr?.message}`);

    // Fetch user_profiles for mobility / overnight_ok (best-effort)
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('mobility, overnight_ok, travel_bio')
      .eq('user_id', trip.user_id)
      .single();

    // Atomic claim
    const { error: claimErr, count } = await supabase
      .from('trip_requests')
      .update({ status: 'processing_inventory' })
      .eq('id', tripRequestId)
      .eq('status', 'pending_inventory');

    if (claimErr) throw claimErr;
    if (count === 0) {
      return new Response(JSON.stringify({ skipped: true }), { headers: corsHeaders });
    }

    // Determine traveler count — prefer explicit passenger_count, fall back to group heuristic
    const travelerCount: number = (trip.passenger_count as number)
      ?? GROUP_SIZE[((trip.profile_travel_group as string) ?? '').toLowerCase()]
      ?? 2;

    // Generate mock data
    const flights = mockFlights(trip);
    const stays = mockStays(trip);
    const actPool = trip.activities_enabled === true ? mockActivities() : [null];

    // Score and select winning bundles
    const winners = scoreBundles(trip, flights, stays, actPool, travelerCount);

    const insertedBundleIds: string[] = [];

    for (const bundle of winners) {
      // Insert bundle row
      const { data: bundleRow, error: insertErr } = await supabase
        .from('trip_bundles')
        .insert({
          trip_request_id: bundle.trip_request_id,
          bundle_type: bundle.bundle_type,
          destination_name: bundle.destination_name,
          destination_country: bundle.destination_country,
          total_price_eur: bundle.total_price_eur,
          per_person_eur: bundle.per_person_eur,
          transport_provider: bundle.flight.provider,
          transport_title: bundle.flight.title,
          transport_price_eur: bundle.flight.price_eur,
          transport_booking_url: bundle.flight.booking_url,
          stay_provider: bundle.stay.provider,
          stay_title: bundle.stay.title,
          stay_price_eur: bundle.stay.price_eur,
          stay_booking_url: bundle.stay.booking_url,
          activities_enabled: bundle.activities_enabled,
          activities: bundle.activity ? [bundle.activity] : [],
          score_breakdown: bundle.score_breakdown,
        })
        .select('id')
        .single();

      if (insertErr || !bundleRow) throw new Error(`Bundle insert failed: ${insertErr?.message}`);

      const bundleId = bundleRow.id as string;
      insertedBundleIds.push(bundleId);

      // Build and call Claude for itinerary
      try {
        const prompt = buildItineraryPrompt(bundle, trip, travelerCount, userProfile ?? null);
        const claudeRes = await callClaude({
          model: 'claude-sonnet-4-6',
          max_tokens: 1500,
          messages: [{ role: 'user', content: prompt }],
        });

        const itinerary = parseJsonResponse(claudeRes.content[0].text) as Record<string, unknown>;

        await supabase.from('trip_bundles').update({
          trip_title: itinerary.trip_title ?? null,
          trip_summary: itinerary.trip_summary ?? null,
          why_this_fits: itinerary.why_this_fits ?? null,
          itinerary: itinerary.itinerary ?? null,
        }).eq('id', bundleId);
      } catch (err) {
        console.error('[process-trip] itinerary failed for bundle', bundleId, err);
        await supabase.from('trip_bundles').update({ trip_title: 'Itinerary generation failed' }).eq('id', bundleId);
      }
    }

    // Mark trip_request as completed
    await supabase.from('trip_requests')
      .update({ status: 'completed' })
      .eq('id', tripRequestId);

    // Generate route plans for each bundle (best-effort, non-blocking errors)
    const { data: allBundles } = await supabase
      .from('trip_bundles')
      .select('*')
      .in('id', insertedBundleIds);

    for (const bundle of (allBundles ?? [])) {
      try {
        const routePrompt = buildRoutePrompt(bundle, trip);
        const routeRes = await callClaude({
          model: 'claude-sonnet-4-6',
          max_tokens: 2000,
          messages: [{ role: 'user', content: routePrompt }],
        });

        const route = parseJsonResponse(routeRes.content[0].text);
        await supabase.from('trip_bundles').update({
          route_plan: route,
          route_status: 'calculated',
        }).eq('id', bundle.id);
      } catch (err) {
        console.error('[process-trip] route failed for bundle', bundle.id, err);
        await supabase.from('trip_bundles').update({ route_status: 'failed' }).eq('id', bundle.id);
      }
    }

    return new Response(JSON.stringify({ ok: true, bundleCount: winners.length }), { headers: corsHeaders });
  } catch (err) {
    console.error('[process-trip]', err);
    if (tripRequestId) {
      await supabase.from('trip_requests').update({ status: 'failed' }).eq('id', tripRequestId);
    }
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: corsHeaders });
  }
});
