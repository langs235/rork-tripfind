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
    getSkyscannerAffiliateId(),
  ]);

  const flights = await searchFlightsAllAirports(ctx, destinationIata, affiliateId);
  return flights.map(normalizedFlightToTransport);
}
