import type { TripContext, TransportOption } from '../types.ts';
import {
  searchFlightsAllAirports,
  resolveDestinationIata,
  getSkyscannerAffiliateId,
  normalizedFlightToTransport,
} from '../api-clients/skyscanner.ts';

export async function fetchFlights(ctx: TripContext): Promise<TransportOption[]> {
  const [destinationIata, affiliateId] = await Promise.all([
    resolveDestinationIata(ctx.destinationName, ctx.destinationCountry),
    getSkyscannerAffiliateId().catch((err) => {
      console.warn('[flights] affiliate ID fetch failed, proceeding without:', err);
      return null;
    }),
  ]);

  const flights = await searchFlightsAllAirports(ctx, destinationIata, affiliateId);
  return flights.map(normalizedFlightToTransport);
}
