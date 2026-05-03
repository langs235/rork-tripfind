import type { TripContext, StayOption } from '../types.ts';
import { searchHotels } from '../api-clients/booking.ts';

// searchHotels handles all errors internally and never throws.
export async function fetchStays(ctx: TripContext): Promise<StayOption[]> {
  return searchHotels(ctx);
}
