import type { TripContext, StayOption } from '../types.ts';
import { searchHotels } from '../api-clients/booking.ts';

const STAYS_TTL = 60 * 60; // 1 hour (cache managed inside searchHotels)

export async function fetchStays(ctx: TripContext): Promise<StayOption[]> {
  try {
    return await searchHotels(ctx);
  } catch (err) {
    console.error('[stays] fetchStays failed, returning empty:', err);
    return [];
  }
}
