import { cachedFetch, cacheKey } from '../../_shared/cache.ts';
import type { TripContext, TransportOption } from '../types.ts';

const GROUND_TTL = 60 * 60; // 1 hour

// Phase B: mock ground transport — replace with Omio in Phase D.
export async function fetchGroundTransport(ctx: TripContext): Promise<TransportOption[]> {
  const key = cacheKey({ provider: 'ground', origin: ctx.originName, dest: ctx.destinationName, date: ctx.startDate });
  return cachedFetch('omio', key, GROUND_TTL, () => _mockGround(ctx));
}

function _mockGround(ctx: TripContext): TransportOption[] {
  const origin = ctx.originName ?? 'Your city';
  const dest = ctx.destinationName;
  const base = ctx.budgetEur * 0.18;
  return [
    {
      provider: 'omio',
      title: `Train ${origin} → ${dest}`,
      mode: 'train',
      price_eur: Math.round(base * 0.9),
      duration_minutes: 240,
      is_direct: true,
      departs_after: '07:00',
      booking_url: 'https://omio.com',
    },
    {
      provider: 'flixbus',
      title: `Bus ${origin} → ${dest}`,
      mode: 'bus',
      price_eur: Math.round(base * 0.45),
      duration_minutes: 360,
      is_direct: true,
      departs_after: '06:30',
      booking_url: 'https://flixbus.com',
    },
  ];
}

