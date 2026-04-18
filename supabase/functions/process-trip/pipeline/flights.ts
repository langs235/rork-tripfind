import type { TripContext, TransportOption } from '../types.ts';

// Phase B: mock flight data — replace with Amadeus in Phase D.
// When USE_REAL_APIS=true this module will delegate to _shared/api-clients/amadeus.ts.
export async function fetchFlights(ctx: TripContext): Promise<TransportOption[]> {
  const origin = ctx.departureAirport ?? 'LHR';
  const dest = ctx.destinationName;
  const base = ctx.budgetEur * 0.25; // ~25 % of total budget for transport

  const options: TransportOption[] = [
    {
      provider: 'skyscanner',
      title: `Flight ${origin} → ${dest}`,
      mode: 'flight',
      price_eur: Math.round(base * 0.75),
      duration_minutes: 150,
      is_direct: true,
      departs_after: '06:00',
      booking_url: 'https://skyscanner.com',
    },
    {
      provider: 'skyscanner',
      title: `Flight ${origin} → ${dest} (1 stop)`,
      mode: 'flight',
      price_eur: Math.round(base * 0.55),
      duration_minutes: 270,
      is_direct: false,
      departs_after: '05:00',
      booking_url: 'https://skyscanner.com',
    },
    {
      provider: 'skyscanner',
      title: `Flight ${origin} → ${dest} (premium)`,
      mode: 'flight',
      price_eur: Math.round(base * 1.1),
      duration_minutes: 145,
      is_direct: true,
      departs_after: '08:00',
      booking_url: 'https://skyscanner.com',
    },
  ];

  return options;
}
