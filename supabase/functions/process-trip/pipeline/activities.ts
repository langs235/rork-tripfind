import { cachedFetch, cacheKey } from '../../_shared/cache.ts';
import type { TripContext, ActivityOption } from '../types.ts';

const ACTIVITIES_TTL = 60 * 60; // 1 hour

// Phase B: mock activity data — replace with Viator in Phase D.
export async function fetchActivities(ctx: TripContext): Promise<ActivityOption[]> {
  const key = cacheKey({ provider: 'activities', dest: ctx.destinationName });
  return cachedFetch('viator', key, ACTIVITIES_TTL, () => _mockActivities(ctx));
}

function _mockActivities(ctx: TripContext): ActivityOption[] {
  return [
    {
      provider: 'viator',
      title: 'Guided City Walking Tour',
      rating: 4.6,
      price_eur: 35,
      category: 'culture',
      duration_hours: 3,
      walking_intensity: 'high',
      booking_url: 'https://viator.com',
    },
    {
      provider: 'viator',
      title: 'Sunset Boat Cruise',
      rating: 4.8,
      price_eur: 75,
      category: 'romance',
      duration_hours: 2,
      walking_intensity: 'low',
      booking_url: 'https://viator.com',
    },
    {
      provider: 'viator',
      title: 'Local Food & Wine Tour',
      rating: 4.7,
      price_eur: 60,
      category: 'food',
      duration_hours: 4,
      walking_intensity: 'medium',
      booking_url: 'https://viator.com',
    },
    {
      provider: 'viator',
      title: `${ctx.destinationName} Hiking Adventure`,
      rating: 4.5,
      price_eur: 55,
      category: 'adventure',
      duration_hours: 6,
      walking_intensity: 'high',
      booking_url: 'https://viator.com',
    },
    {
      provider: 'viator',
      title: 'Family Theme Park Day',
      rating: 4.4,
      price_eur: 80,
      category: 'family',
      duration_hours: 8,
      walking_intensity: 'medium',
      booking_url: 'https://viator.com',
    },
    {
      provider: 'viator',
      title: 'Spa & Wellness Retreat',
      rating: 4.9,
      price_eur: 90,
      category: 'relaxation',
      duration_hours: 3,
      walking_intensity: 'low',
      booking_url: 'https://viator.com',
    },
  ];
}

