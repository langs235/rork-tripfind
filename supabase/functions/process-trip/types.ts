// Shared types for the process-trip orchestration pipeline.

export interface Airport {
  iata: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  is_major: boolean;
  distance_km?: number;
}

export interface TransportOption {
  provider: string;
  title: string;
  mode: 'flight' | 'train' | 'bus' | 'ferry';
  price_eur: number;
  duration_minutes: number;
  is_direct: boolean;
  departs_after: string | null; // 'HH:MM' local
  booking_url: string;
  // Flight enrichment — populated by Skyscanner, undefined for ground transport
  flight_number?: string;
  operator?: string;
  from_iata?: string;
  to_iata?: string;
  departure_datetime?: string;
  arrival_datetime?: string;
  stops_count?: number;
  layover_airports?: string[];
  is_estimated?: boolean;
}

export interface StayOption {
  provider: string;
  title: string;
  rating: number;
  stars: number;
  price_eur: number; // total for trip
  price_per_night_eur: number;
  category: 'budget' | 'midrange' | 'premium' | 'luxury';
  walking_minutes_to_centre: number;
  booking_url: string;
  // Booking.com enrichment fields — populated when API key is active, null otherwise
  rating_count?: number;
  image_url?: string | null;
  address?: string | null;
  distance_from_center_km?: number;
  checkin_date?: string | null;
  checkout_date?: string | null;
  room_type?: string | null;
  is_free_cancellation?: boolean;
  breakfast_included?: boolean;
  property_id?: string | null;
}

export interface HotelOption extends StayOption {
  rating_count: number;
  image_url: string | null;
  address: string | null;
  distance_from_center_km: number;
  checkin_date: string | null;
  checkout_date: string | null;
  room_type: string;
  is_free_cancellation: boolean;
  breakfast_included: boolean;
  property_id: string | null;
}

export interface ActivityOption {
  provider: string;
  title: string;
  rating: number;
  price_eur: number;
  category: string; // 'adventure' | 'culture' | 'food' | 'nature' | 'romance' | 'nightlife' | 'relaxation' | 'family'
  duration_hours: number;
  walking_intensity: 'low' | 'medium' | 'high';
  booking_url: string;
}

export interface TripContext {
  tripRequestId: string;
  userId: string;
  destinationName: string;
  destinationCountry: string;
  destinationLat: number | null;
  destinationLng: number | null;
  originLat: number | null;
  originLng: number | null;
  originName: string | null;
  departureAirport: string | null;
  startDate: string | null;
  endDate: string | null;
  nights: number;
  budgetEur: number;
  vibe: string;
  pace: string;
  travelerCount: number;
  travelGroup: string | null;
  travelStyles: string[];
  activities: string[];
  accommodations: string[];
  travelBio: string | null;
  additionalContext: string | null;
  // Phase A fields
  flightPreference: 'direct_only' | 'any' | 'avoid' | null;
  maxTravelHours: number | null;
  avoidEarlyFlights: boolean;
  isMultiCity: boolean;
  destinations: Array<{ city: string; iata?: string; nights: number }> | null;
  // From user_profiles
  mobility: 'walker' | 'standard' | 'limited';
  overnightOk: boolean;
  // Rebundle overrides (undefined when not a rebundle)
  rebundleWeights?: {
    accommodation: number;
    transport: number;
    activities: number;
  };
  rebundleRefinement?: string | null;
}

export interface ScoreBreakdown {
  vibe_affinity: number;
  pace_match: number;
  budget_fit: number;
  group_match: number;
  mobility_fit: number;
  overnight_tolerance: number;
  travel_hours_fit: number;
  flight_preference_fit: number;
  seasonality: number;
  composite: number;
}

export interface ScoredBundle {
  bundleType: 'cheapest' | 'best-fit' | 'best-value';
  transport: TransportOption;
  stay: HotelOption;
  activity: ActivityOption | null;
  totalPriceEur: number;
  perPersonEur: number;
  scoreBreakdown: ScoreBreakdown;
  compositeScore: number;
  isUnavailable: false;
}

export interface UnavailableBundle {
  bundleType: 'cheapest' | 'best-fit' | 'best-value';
  isUnavailable: true;
  unavailableReason: string;
}

export type BundleResult = ScoredBundle | UnavailableBundle;
