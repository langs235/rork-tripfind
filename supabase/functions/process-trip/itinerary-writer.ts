import { callClaude, parseJsonResponse } from '../_shared/claude.ts';
import type { TripContext, ScoredBundle } from './types.ts';

interface ItineraryResult {
  trip_title: string;
  trip_summary: string;
  why_this_fits: string;
  itinerary: Array<{ day_number: number; title: string; description: string }>;
}

function buildConstraintLines(ctx: TripContext): string {
  const lines: string[] = [];
  if (ctx.flightPreference === 'direct_only') lines.push('Direct flights only — no layovers.');
  if (ctx.flightPreference === 'avoid') lines.push('Ground transport preferred over flying.');
  if (ctx.maxTravelHours) lines.push(`Max travel time: ${ctx.maxTravelHours}h door-to-door.`);
  if (ctx.avoidEarlyFlights) lines.push('No departures before 07:00.');
  if (ctx.mobility === 'limited') lines.push('Limited mobility — minimise walking, prefer accessible sites.');
  if (ctx.mobility === 'walker') lines.push('Traveler loves walking — include walkable exploration.');
  if (!ctx.overnightOk) lines.push('No overnight/red-eye transport.');
  if (ctx.isMultiCity && ctx.destinations?.length) {
    const stops = ctx.destinations.map((d) => `${d.city} (${d.nights}n)`).join(' → ');
    lines.push(`Multi-city: ${stops}.`);
  }
  if (ctx.additionalContext) lines.push(`User notes: "${ctx.additionalContext}".`);
  if (ctx.rebundleRefinement) lines.push(`Re-optimization request: "${ctx.rebundleRefinement}".`);
  return lines.length ? '\n\nConstraints to honour:\n• ' + lines.join('\n• ') : '';
}

export async function generateItinerary(
  bundle: ScoredBundle,
  ctx: TripContext,
): Promise<ItineraryResult> {
  const scoreHighlights = Object.entries(bundle.scoreBreakdown)
    .filter(([k]) => k !== 'composite')
    .map(([k, v]) => `${k}: ${(v * 100).toFixed(0)}%`)
    .join(', ');

  const prompt =
    'You are a travel planner. Return ONLY a raw JSON object — no markdown, no code fences.\n' +
    'Required keys: trip_title, trip_summary (2-3 sentences), ' +
    'why_this_fits (2-3 sentences — reference how the bundle satisfies the constraints and preferences listed below), ' +
    'itinerary (array, each item: day_number, title, description).\n\n' +
    'Bundle:\n' +
    `• Destination: ${ctx.destinationName}, ${ctx.destinationCountry}\n` +
    `• Type: ${bundle.bundleType}\n` +
    `• Transport: ${bundle.transport.title} — €${bundle.transport.price_eur} (${bundle.transport.mode}${bundle.transport.is_direct ? ', direct' : ''})\n` +
    `• Stay: ${bundle.stay.title} — €${bundle.stay.price_eur} total (${bundle.stay.stars}★, ${bundle.stay.walking_minutes_to_centre}min to centre)\n` +
    (bundle.activity ? `• Activity: ${bundle.activity.title} — €${bundle.activity.price_eur}\n` : '') +
    `• Total: €${bundle.totalPriceEur} for ${ctx.travelerCount} traveller(s)\n` +
    `• Dates: ${ctx.startDate ?? 'flexible'} → ${ctx.endDate ?? 'flexible'} (${ctx.nights} nights)\n` +
    `• Vibe: ${ctx.vibe}, Pace: ${ctx.pace}, Group: ${ctx.travelGroup ?? 'not specified'}\n` +
    `• Score highlights: ${scoreHighlights}` +
    buildConstraintLines(ctx) +
    '\n\nIMPORTANT: why_this_fits MUST explicitly mention the constraints above that are relevant.';

  const res = await callClaude({
    model: 'claude-sonnet-4-6',
    max_tokens: 1800,
    messages: [{ role: 'user', content: prompt }],
  });

  return parseJsonResponse(res.content[0].text) as ItineraryResult;
}

// Build the door-to-door route prompt (reused from old index.ts logic)
export function buildRoutePrompt(
  bundle: ScoredBundle,
  ctx: TripContext,
): string {
  return (
    'You are a door-to-door travel route planner.\n\n' +
    `User location: ${ctx.originName ?? 'Unknown'} (lat: ${ctx.originLat ?? 0}, lng: ${ctx.originLng ?? 0})\n` +
    `Departure airport: ${ctx.departureAirport ?? 'Unknown'}\n` +
    `Transport: ${bundle.transport.title} (${bundle.transport.mode})\n` +
    `Departs: ${ctx.startDate} at ${bundle.transport.departs_after ?? 'Unknown'}\n` +
    `Hotel: ${bundle.stay.title}, ${ctx.destinationName}, ${ctx.destinationCountry}\n\n` +
    'Return ONLY a raw JSON object — no markdown, no code fences:\n' +
    '{\n' +
    '  "origin": { "name": "", "lat": 0, "lng": 0 },\n' +
    '  "segments": [],\n' +
    '  "summary": {\n' +
    '    "total_duration_minutes": 0, "total_ground_cost_eur": 0,\n' +
    '    "must_leave_home_by": "HH:MM", "arrives_hotel_at": "HH:MM", "warnings": []\n' +
    '  }\n' +
    '}\n\n' +
    'Each segment: segment_number, type (ground/flight/walking), mode, from, to, ' +
    'departure_time, arrival_time, duration_minutes, price_eur, operator, ' +
    'booking_url (null if unavailable), notes, source ("estimated"/"confirmed").'
  );
}
