import type { TripContext, StayOption } from '../types.ts';
import { searchHotels, getMockHotels } from '../api-clients/booking.ts';

export async function fetchStays(ctx: TripContext): Promise<StayOption[]> {
  try {
    return await searchHotels(ctx);
  } catch (err) {
    console.error('[stays] fetchStays failed, falling back to mock:', err);
    return getMockHotels(ctx, null);
  }
}
