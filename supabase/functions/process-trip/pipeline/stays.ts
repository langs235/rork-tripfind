import type { TripContext, StayOption } from '../types.ts';
import { searchHotels, getMockHotels, applyPostFetchFilters } from '../api-clients/booking.ts';

export async function fetchStays(ctx: TripContext): Promise<StayOption[]> {
  try {
    return await searchHotels(ctx);
  } catch (err) {
    console.error('[stays] fetchStays failed, falling back to mock:', err);
    return applyPostFetchFilters(getMockHotels(ctx, null), ctx);
  }
}
