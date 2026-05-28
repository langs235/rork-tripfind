// Booking.com hotel integration.
//
// Mode 1 (no BOOKING_API_KEY): returns mock StayOption data with the same shape.
// Mode 2 (BOOKING_API_KEY set): calls Booking.com Demand API, caches results for
//   1 hour, and generates affiliate deep links from affiliate_config.
//
// Zero code changes needed when switching modes — just set the secret and DB row.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { cachedFetch, cacheKey } from '../../_shared/cache.ts';
import type { TripContext, StayOption, HotelOption } from '../types.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// ── Booking-specific types ─────────────────────────────────────────────────────
// HotelOption lives in types.ts so ScoredBundle.stay can reference it without
// a circular import.

export interface HotelSearchParams {
  destinationName: string;
  destinationCountry: string;
  checkinDate: string | null;
  checkoutDate: string | null;
  adults: number;
  budgetEur: number;
  nights: number;
  vibe: string;
  accommodations: string[];
}

// ── Affiliate helpers ──────────────────────────────────────────────────────────

export async function getBookingAffiliateId(): Promise<string | null> {
  const { data } = await supabase
    .from('affiliate_config')
    .select('affiliate_id, is_active')
    .eq('provider', 'booking')
    .maybeSingle();
  return data?.is_active && data?.affiliate_id ? (data.affiliate_id as string) : null;
}

export function buildBookingAffiliateUrl(params: {
  destinationName: string;
  destinationCountry: string;
  checkinDate: string | null;
  checkoutDate: string | null;
  adults: number;
  affiliateId: string | null;
  propertyId?: string | null;
}): string {
  const { destinationName, destinationCountry, checkinDate, checkoutDate, adults, affiliateId, propertyId } = params;
  const rooms = adults >= 3 ? 2 : 1;

  if (propertyId && affiliateId) {
    let url = `https://www.booking.com/hotel/${encodeURIComponent(propertyId)}.html?aid=${affiliateId}&no_rooms=${rooms}&group_adults=${adults}`;
    if (checkinDate) url += `&checkin=${checkinDate.slice(0, 10)}`;
    if (checkoutDate) url += `&checkout=${checkoutDate.slice(0, 10)}`;
    return url;
  }

  const ss = encodeURIComponent(`${destinationName}, ${destinationCountry}`);
  let url = `https://www.booking.com/searchresults.html?ss=${ss}&no_rooms=${rooms}&group_adults=${adults}`;
  if (affiliateId) url += `&aid=${affiliateId}`;
  if (checkinDate) url += `&checkin=${checkinDate.slice(0, 10)}`;
  if (checkoutDate) url += `&checkout=${checkoutDate.slice(0, 10)}`;
  return url;
}

// ── Post-fetch filters ─────────────────────────────────────────────────────────

export function applyPostFetchFilters(hotels: HotelOption[], ctx: TripContext): HotelOption[] {
  const filtered = hotels.filter((h) => {
    if (ctx.budgetEur <= 0) return true;
    const stayBudget = ctx.budgetEur * 0.45;
    if (h.price_eur > stayBudget * 1.5) return false;
    if (ctx.mobility === 'limited' && h.walking_minutes_to_centre >= 15) return false;
    return true;
  });
  if (filtered.length === 0) {
    console.warn('[booking] applyPostFetchFilters: all hotels filtered out for', ctx.destinationName);
  }
  return filtered;
}

// ── Mock data ──────────────────────────────────────────────────────────────────

export function getMockHotels(ctx: TripContext, affiliateId: string | null): HotelOption[] {
  const dest = ctx.destinationName;
  const nights = Math.max(ctx.nights, 1);
  const basePerNight = (ctx.budgetEur * 0.45) / nights;
  const checkin = ctx.startDate ?? null;
  const checkout = ctx.endDate ?? null;
  const adults = ctx.travelerCount ?? 2;

  const urlBase = {
    destinationName: dest,
    destinationCountry: ctx.destinationCountry ?? '',
    checkinDate: checkin,
    checkoutDate: checkout,
    adults,
    affiliateId,
  };

  const boutiquePrice = Math.round(basePerNight * nights * 0.95);
  const cityPrice     = Math.round(basePerNight * nights * 0.6);
  const luxuryPrice   = Math.round(basePerNight * nights * 1.3);

  return [
    {
      provider: 'booking',
      title: `${dest} Boutique Hotel`,
      rating: 8.7,
      stars: 4,
      price_eur: boutiquePrice,
      price_per_night_eur: Math.round(boutiquePrice / nights),
      category: 'midrange',
      walking_minutes_to_centre: 8,
      booking_url: buildBookingAffiliateUrl({ ...urlBase, propertyId: null }),
      rating_count: 1243,
      image_url: null,
      address: `Central ${dest}`,
      distance_from_center_km: 0.7,
      checkin_date: checkin,
      checkout_date: checkout,
      room_type: 'Superior Double Room',
      is_free_cancellation: true,
      breakfast_included: false,
      property_id: null,
    },
    {
      provider: 'booking',
      title: `${dest} City Hotel`,
      rating: 8.2,
      stars: 3,
      price_eur: cityPrice,
      price_per_night_eur: Math.round(cityPrice / nights),
      category: 'budget',
      walking_minutes_to_centre: 14,
      booking_url: buildBookingAffiliateUrl({ ...urlBase, propertyId: null }),
      rating_count: 876,
      image_url: null,
      address: `${dest} City Centre`,
      distance_from_center_km: 1.4,
      checkin_date: checkin,
      checkout_date: checkout,
      room_type: 'Standard Double Room',
      is_free_cancellation: true,
      breakfast_included: true,
      property_id: null,
    },
    {
      provider: 'booking',
      title: `${dest} Luxury Resort`,
      rating: 9.1,
      stars: 5,
      price_eur: luxuryPrice,
      price_per_night_eur: Math.round(luxuryPrice / nights),
      category: 'luxury',
      walking_minutes_to_centre: 20,
      booking_url: buildBookingAffiliateUrl({ ...urlBase, propertyId: null }),
      rating_count: 2107,
      image_url: null,
      address: `Beachfront ${dest}`,
      distance_from_center_km: 2.1,
      checkin_date: checkin,
      checkout_date: checkout,
      room_type: 'Deluxe Ocean View Suite',
      is_free_cancellation: false,
      breakfast_included: true,
      property_id: null,
    },
  ];
}

// ── Real API block ─────────────────────────────────────────────────────────────

async function fetchFromBookingApi(
  params: HotelSearchParams,
  affiliateId: string | null,
  apiKey: string,
): Promise<HotelOption[]> {
  // Booking.com Distribution API v3 — search by free-text destination name.
  // Docs: https://developers.booking.com/demand-api/reference/accommodations/search
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  const qs = new URLSearchParams({
    text: `${params.destinationName}, ${params.destinationCountry}`,
    rows: '20',
    adults: String(params.adults),
    ...(params.checkinDate ? { checkin: params.checkinDate.slice(0, 10) } : {}),
    ...(params.checkoutDate ? { checkout: params.checkoutDate.slice(0, 10) } : {}),
    currency: 'EUR',
    language: 'en-gb',
    extras: 'hotel_info,room_info',
  });

  let res: Response;
  try {
    res = await fetch(
      `https://distribution-xml.booking.com/3.1/json/accommodations/search?${qs}`,
      {
        signal: controller.signal,
        headers: {
          'Authorization': `Basic ${btoa(`${affiliateId ?? ''}:${apiKey}`)}`,
          'Content-Type': 'application/json',
        },
      },
    );
    clearTimeout(timeout);
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }

  if (!res.ok) throw new Error(`Booking API ${res.status}: ${await res.text().catch(() => '')}`);
  const data = await res.json();
  return normalizeBookingResponse(data, params, affiliateId);
}

function normalizeBookingResponse(
  data: Record<string, unknown>,
  params: HotelSearchParams,
  affiliateId: string | null,
): HotelOption[] {
  const hotels = (data.result as Record<string, unknown>[]) ?? [];
  return hotels.map((h) => ({
    provider: 'booking',
    title: h.name as string,
    rating: parseFloat(String(h.review_score ?? 0)), // already on 10-point scale
    stars: parseInt(String(h.hotel_class ?? 0)),
    price_eur: parseFloat(String(h.min_total_price ?? 0)),
    price_per_night_eur: parseFloat(String(h.min_total_price ?? 0)) / Math.max(params.nights, 1),
    category: starsToCategory(parseInt(String(h.hotel_class ?? 0))),
    walking_minutes_to_centre: Math.round(parseFloat(String(h.distance ?? '0')) * 12),
    booking_url: buildBookingAffiliateUrl({
      destinationName: params.destinationName,
      destinationCountry: params.destinationCountry,
      checkinDate: params.checkinDate,
      checkoutDate: params.checkoutDate,
      adults: params.adults,
      affiliateId,
      propertyId: h.hotel_id ? String(h.hotel_id) : null,
    }),
    rating_count: parseInt(String(h.review_nr ?? 0)),
    image_url: (h.main_photo_url as string) ?? null,
    address: (h.address as string) ?? null,
    distance_from_center_km: parseFloat(String(h.distance ?? '0')),
    checkin_date: params.checkinDate,
    checkout_date: params.checkoutDate,
    room_type: (h.room_description as string) ?? 'Standard Room',
    is_free_cancellation: (h.is_free_cancellable as boolean) ?? false,
    breakfast_included: (h.breakfast_included as boolean) ?? false,
    property_id: h.hotel_id ? String(h.hotel_id) : null,
  }));
}

function starsToCategory(stars: number): StayOption['category'] {
  if (stars <= 2) return 'budget';
  if (stars === 3) return 'midrange';
  if (stars === 4) return 'premium';
  return 'luxury';
}

// ── Public search entry point ──────────────────────────────────────────────────

export async function searchHotels(ctx: TripContext): Promise<HotelOption[]> {
  const apiKey = Deno.env.get('BOOKING_API_KEY');

  // In mock mode: no DB call needed — affiliate ID only matters for live links.
  if (!apiKey) {
    return applyPostFetchFilters(getMockHotels(ctx, null), ctx);
  }

  let affiliateId: string | null = null;
  try {
    affiliateId = await getBookingAffiliateId();
  } catch (err) {
    console.warn('[booking] could not read affiliate ID, proceeding without:', err);
  }

  // Budget is bucketed so requests within €500 of each other share a cache entry,
  // while still keeping luxury / budget searches separate.
  const budgetTier = Math.floor((ctx.budgetEur ?? 0) / 500) * 500;
  const key = cacheKey({
    provider: 'booking',
    dest: ctx.destinationName,
    country: ctx.destinationCountry,
    nights: ctx.nights,
    checkin: ctx.startDate ?? '',
    adults: String(ctx.travelerCount),
    budgetTier: String(budgetTier),
  });

  try {
    // Cache raw (unfiltered) results — filters depend on per-user ctx fields
    // (budgetEur, mobility) that are not in the cache key.
    const raw = await cachedFetch<HotelOption[]>('booking', key, 60 * 60, async () => {
      const params: HotelSearchParams = {
        destinationName: ctx.destinationName,
        destinationCountry: ctx.destinationCountry ?? '',
        checkinDate: ctx.startDate ?? null,
        checkoutDate: ctx.endDate ?? null,
        adults: ctx.travelerCount,
        budgetEur: ctx.budgetEur,
        nights: ctx.nights,
        vibe: ctx.vibe ?? '',
        accommodations: ctx.accommodations ?? [],
      };
      return fetchFromBookingApi(params, affiliateId, apiKey!);
    });
    return applyPostFetchFilters(raw, ctx);
  } catch (err) {
    console.error('[booking] search failed, falling back to mock:', err);
    return applyPostFetchFilters(getMockHotels(ctx, affiliateId), ctx);
  }
}
