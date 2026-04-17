// Supabase Edge Function: process-rebundle
// Handles re-optimization requests from the Budget Dashboard.
// Reads a rebundle_requests row (weights + refinement_text) and the original
// trip_request, re-scores bundles with weight-adjusted budget targets, calls
// Claude with refinement context injected, saves new trip_bundles rows, then
// marks rebundle_requests.status = 'completed'.
// n8n has no equivalent workflow — this is a net-new capability.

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

// ─── Mock generators (identical to process-trip, needed for re-scoring) ───────

function mockFlights(trip: Record<string, unknown>, accommodationWeight: number, transportWeight: number, activitiesWeight: number): MockItem[] {
  const dep = (trip.departure_airport as string) ?? 'LHR';
  const dest = (trip.destination_name as string) ?? 'Destination';
  const budget = (trip.filter_budget_eur as number) ?? 1500;
  // Scale flight prices by transport weight target
  const transportTarget = budget * transportWeight;
  const base = Math.round(transportTarget * 0.7);
  return [
    { provider: 'skyscanner', title: `Flight ${dep} → ${dest}`, price_eur: Math.round(base * 0.85), booking_url: 'https://example.com/flight1' },
    { provider: 'skyscanner', title: `Flight ${dep} → ${dest}`, price_eur: base, booking_url: 'https://example.com/flight2' },
    { provider: 'skyscanner', title: `Flight ${dep} → ${dest}`, price_eur: Math.round(base * 1.25), booking_url: 'https://example.com/flight3' },
  ];
}

function mockStays(trip: Record<string, unknown>, accommodationWeight: number): MockItem[] {
  const dest = (trip.destination_name as string) ?? 'Destination';
  const budget = (trip.filter_budget_eur as number) ?? 1500;
  const stayTarget = budget * accommodationWeight;
  const base = Math.round(stayTarget * 0.85);
  return [
    { provider: 'booking', title: `${dest} Budget Hotel`, rating: 4.2, price_eur: Math.round(base * 0.75), booking_url: 'https://example.com/hotel1' },
    { provider: 'booking', title: `${dest} Boutique Hotel`, rating: 4.6, price_eur: base, booking_url: 'https://example.com/hotel2' },
    { provider: 'booking', title: `${dest} Luxury Resort`, rating: 4.8, price_eur: Math.round(base * 1.4), booking_url: 'https://example.com/hotel3' },
  ];
}

function mockActivities(activitiesWeight: number, budget: number): MockItem[] {
  const actTarget = budget * activitiesWeight;
  const base = Math.round(actTarget * 0.5);
  return [
    { provider: 'tripadvisor', title: 'Sunset Catamaran Cruise', rating: 4.7, price_eur: Math.round(base * 0.9), category: 'romance', booking_url: 'https://example.com/activity1' },
    { provider: 'tripadvisor', title: 'Local Culture & Food Tour', rating: 4.6, price_eur: base, category: 'culture', booking_url: 'https://example.com/activity2' },
    { provider: 'tripadvisor', title: 'Adventure Hiking Experience', rating: 4.5, price_eur: Math.round(base * 1.1), category: 'adventure', booking_url: 'https://example.com/activity3' },
  ];
}

// ─── Bundle scoring (shared logic from process-trip) ─────────────────────────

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

  const maxQ = Math.max(...candidates.map(b => b._rawQuality!), 1);
  const minP = Math.min(...candidates.map(b => b.total_price_eur), 1);
  const maxP = Math.max(...candidates.map(b => b.total_price_eur), 1);
  for (const b of candidates) {
    const qn = b._rawQuality! / maxQ;
    const pn = 1 - (b.total_price_eur - minP) / (maxP - minP || 1);
    b.score_breakdown.value_score = parseFloat((qn * 0.6 + pn * 0.4).toFixed(4));
    delete b._rawQuality;
  }

  const maxAllowed = Math.round((trip.filter_budget_eur as number ?? 0) * 1.1);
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

// ─── Itinerary prompt with refinement text injection ─────────────────────────

function buildItineraryPrompt(
  bundle: CandidateBundle,
  trip: Record<string, unknown>,
  travelerCount: number,
  refinementText: string | null,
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
    ? '\n- Original constraints: "' + trip.additional_context + '"'
    : '';
  const refinementNote = refinementText
    ? '\n- Re-optimization request: "' + refinementText + '"'
    : '';

  return 'You are a travel planner. This is a RE-OPTIMIZED trip bundle based on user feedback. Return ONLY a raw JSON object, no markdown, no code fences. Required keys: trip_title, trip_summary (2-3 sentences), why_this_fits (1-2 sentences — explicitly reference how this bundle addresses the re-optimization request and satisfies traveler preferences), itinerary (array, each item has: day_number, title, description tailored to traveler interests).\n\nTrip details:\n- Destination: ' + bundle.destination_name + ', ' + bundle.destination_country + '\n- Bundle type: ' + bundle.bundle_type + '\n- Flight: ' + bundle.flight.title + ' €' + bundle.flight.price_eur + '\n- Stay: ' + bundle.stay.title + ' €' + bundle.stay.price_eur + '\n- Activities: ' + activities + '\n- Total: €' + bundle.total_price_eur + ' for ' + travelerCount + ' traveller(s)\n- Travel group: ' + (trip.profile_travel_group || 'not specified') + '\n- Vibe: ' + (trip.filter_vibe || 'not specified') + '\n- Pace: ' + (trip.filter_pace || 'not specified') + '\n- Dates: ' + (trip.filter_start_date || 'flexible') + ' to ' + (trip.filter_end_date || 'flexible') + '\n- Travel styles: ' + styles + (prefLines ? '\n- ' + prefLines : '') + contextNote + refinementNote + '\n\nIMPORTANT: The re-optimization request above is the user\'s primary feedback — address it explicitly in why_this_fits and ensure the itinerary reflects it.';
}

// ─── Main handler ─────────────────────────────────────────────────────────────

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  let rebundleId: string | undefined;

  try {
    const body = await req.json();
    rebundleId = body.rebundleId as string;
    if (!rebundleId) return new Response('missing rebundleId', { status: 400, headers: corsHeaders });

    // Fetch rebundle request
    const { data: rebundle, error: rebundleErr } = await supabase
      .from('rebundle_requests')
      .select('*')
      .eq('id', rebundleId)
      .single();

    if (rebundleErr || !rebundle) throw new Error(`Rebundle request not found: ${rebundleErr?.message}`);

    // Atomic claim — only proceed if still pending
    const { error: claimErr, count } = await supabase
      .from('rebundle_requests')
      .update({ status: 'processing' })
      .eq('id', rebundleId)
      .eq('status', 'pending');

    if (claimErr) throw claimErr;
    if (count === 0) {
      return new Response(JSON.stringify({ skipped: true }), { headers: corsHeaders });
    }

    // Fetch original trip request
    const { data: trip, error: tripErr } = await supabase
      .from('trip_requests')
      .select('*')
      .eq('id', rebundle.trip_request_id)
      .single();

    if (tripErr || !trip) throw new Error(`Original trip not found: ${tripErr?.message}`);

    const accommodationWeight: number = rebundle.accommodation_weight ?? 0.33;
    const transportWeight: number = rebundle.transport_weight ?? 0.33;
    const activitiesWeight: number = rebundle.activities_weight ?? 0.34;
    const refinementText: string | null = rebundle.refinement_text ?? null;
    const budget: number = (trip.filter_budget_eur as number) ?? 1500;

    const travelerCount: number = (trip.passenger_count as number)
      ?? GROUP_SIZE[((trip.profile_travel_group as string) ?? '').toLowerCase()]
      ?? 2;

    // Generate weight-adjusted mock data
    const flights = mockFlights(trip, accommodationWeight, transportWeight, activitiesWeight);
    const stays = mockStays(trip, accommodationWeight);
    const actPool = trip.activities_enabled === true
      ? mockActivities(activitiesWeight, budget)
      : [null];

    const winners = scoreBundles(trip, flights, stays, actPool, travelerCount);

    for (const bundle of winners) {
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

      try {
        const prompt = buildItineraryPrompt(bundle, trip, travelerCount, refinementText);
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
        console.error('[process-rebundle] itinerary failed for bundle', bundleId, err);
        await supabase.from('trip_bundles').update({ trip_title: 'Itinerary generation failed' }).eq('id', bundleId);
      }
    }

    await supabase.from('rebundle_requests')
      .update({ status: 'completed' })
      .eq('id', rebundleId);

    return new Response(JSON.stringify({ ok: true, bundleCount: winners.length }), { headers: corsHeaders });
  } catch (err) {
    console.error('[process-rebundle]', err);
    if (rebundleId) {
      await supabase.from('rebundle_requests')
        .update({ status: 'failed' })
        .eq('id', rebundleId);
    }
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: corsHeaders });
  }
});
