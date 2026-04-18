import { cachedFetch, cacheKey } from '../../_shared/cache.ts';
import type { TripContext, StayOption } from '../types.ts';

const STAYS_TTL = 60 * 60; // 1 hour

// Phase B: mock stay data — replace with Booking.com in Phase D.
export async function fetchStays(ctx: TripContext): Promise<StayOption[]> {
  const key = cacheKey({ provider: 'stays', dest: ctx.destinationName, nights: ctx.nights, checkin: ctx.startDate });
  return cachedFetch('booking', key, STAYS_TTL, () => _mockStays(ctx));
}

function _mockStays(ctx: TripContext): StayOption[] {
  const dest = ctx.destinationName;
  const nights = Math.max(ctx.nights, 1);
  const basePerNight = (ctx.budgetEur * 0.45) / nights;
  return [
    {
      provider: 'booking',
      title: `${dest} Boutique Hotel`,
      rating: 4.7,
      stars: 4,
      price_eur: Math.round(basePerNight * nights * 0.95),
      price_per_night_eur: Math.round(basePerNight * 0.95),
      category: 'midrange',
      walking_minutes_to_centre: 8,
      booking_url: 'https://booking.com',
    },
    {
      provider: 'booking',
      title: `${dest} Budget Hostel`,
      rating: 4.2,
      stars: 2,
      price_eur: Math.round(basePerNight * nights * 0.5),
      price_per_night_eur: Math.round(basePerNight * 0.5),
      category: 'budget',
      walking_minutes_to_centre: 15,
      booking_url: 'https://booking.com',
    },
    {
      provider: 'booking',
      title: `${dest} Premium Resort`,
      rating: 4.9,
      stars: 5,
      price_eur: Math.round(basePerNight * nights * 1.5),
      price_per_night_eur: Math.round(basePerNight * 1.5),
      category: 'premium',
      walking_minutes_to_centre: 20,
      booking_url: 'https://booking.com',
    },
  ];
}

