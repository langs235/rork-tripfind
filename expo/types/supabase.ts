// Database row types matching the Supabase schema

export interface ConfirmedDetection {
  id: string;
  user_id: string;
  media_id: string | null;
  image_url: string | null;
  /** Claude's top predicted place name */
  claude_place_name: string | null;
  claude_city: string | null;
  claude_country: string | null;
  claude_confidence: number | null;
  claude_signal_types: Record<string, unknown>[] | null;
  /** What the user actually confirmed */
  confirmed_place_name: string | null;
  confirmed_city: string | null;
  confirmed_country: string | null;
  /** true when user accepted Claude's top pick without any change */
  claude_was_correct: boolean;
  created_at: string;
}

export interface MediaInput {
  id: string;
  user_id: string;
  type: 'image' | 'tiktok';
  source_url: string;
  storage_path: string | null;
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
  detected_place: string | null;
  detection_status: 'completed' | 'needs_confirmation' | 'failed' | null;
  reasoning: string | null;
  signal_types: string[] | null;
  alternative_locations: string[] | null;
  /** Normalised fields populated by n8n after Claude Vision */
  place_name: string | null;
  city: string | null;
  country: string | null;
  confidence: number | null;
  /** Recent confirmed examples injected at upload time for Claude context */
  reference_examples: object[] | null;
  created_at: string;
}

export interface Destination {
  city: string;
  country?: string;
  iata?: string;
  nights: number;
  arrival_date?: string;
}

export interface UserProfile {
  user_id: string;
  /** Walking tolerance — used to filter walking-heavy itineraries */
  mobility: 'walker' | 'standard' | 'limited';
  /** false → orchestrator rejects red-eye / overnight flights */
  overnight_ok: boolean;
  travel_bio: string | null;
  updated_at: string;
}

export interface TripRequest {
  id: string;
  user_id: string;
  destination_name: string;
  destination_country: string;
  destination_lat: number | null;
  destination_lng: number | null;
  /** User's home location — captured from GPS at trip creation */
  user_origin_lat: number | null;
  user_origin_lng: number | null;
  user_origin_name: string | null;
  profile_travel_styles: string[] | null;
  profile_budget_per_person: number | null;
  profile_usual_trip_duration: string | null;
  profile_travel_group: string | null;
  filter_start_date: string | null;
  filter_end_date: string | null;
  filter_budget_eur: number | null;
  filter_vibe: string | null;
  filter_pace: 'chill' | 'balanced' | 'packed' | null;
  /** Phase A: hard ceiling on total travel time the user tolerates */
  filter_max_travel_hours: number | null;
  filter_flight_preference: 'direct_only' | 'any' | 'avoid' | null;
  filter_avoid_early_flights: boolean;
  is_multi_city: boolean;
  /** Ordered list of destinations for multi-city trips */
  destinations: Destination[] | null;
  created_from: 'image' | 'tiktok' | 'cluster' | null;
  status: 'pending_inventory' | 'processing_inventory' | 'completed' | 'failed';
  departure_airport: string | null;
  activities_enabled: boolean;
  passenger_count: number;
  additional_context: string | null;
  booked_activity_ids: string[];
  /** Filled by n8n after flight search */
  transport_departure_time: string | null;
  transport_arrival_time: string | null;
  transport_flight_number: string | null;
  transport_operator: string | null;
  transport_arrival_airport: string | null;
  created_at: string;
}

export interface ActivityItem {
  name: string;
  duration?: string;
  price_eur?: number;
  booking_url?: string;
  description?: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  activities: string[];
  meals?: string[];
  tips?: string;
}

export interface RouteSegment {
  segment_number: number;
  /** 'ground' | 'flight' | 'walking' */
  type: string;
  /** 'bus' | 'train' | 'shuttle' | 'walk' | 'ferry' | 'flight' */
  mode: string;
  from: string;
  to: string;
  departure_time: string;
  arrival_time: string;
  duration_minutes: number;
  price_eur: number;
  operator: string | null;
  flight_number?: string | null;
  booking_url: string | null;
  notes: string | null;
  /** 'estimated' for ground transport, 'confirmed' for flights */
  source: 'estimated' | 'confirmed';
}

export interface RouteSummary {
  total_duration_minutes: number;
  total_ground_cost_eur: number;
  must_leave_home_by: string;
  arrives_hotel_at: string;
  warnings: string[];
}

export interface RoutePlan {
  origin: { name: string; lat: number; lng: number };
  segments: RouteSegment[];
  summary: RouteSummary;
}

export interface RebundleRequest {
  id: string;
  trip_request_id: string;
  user_id: string;
  accommodation_weight: number;
  transport_weight: number;
  activities_weight: number;
  refinement_text: string | null;
  /** 'pending' | 'processing' | 'completed' | 'failed' */
  status: string;
  created_at: string;
}

export interface TripReview {
  id: string;
  user_id: string;
  trip_request_id: string;
  bundle_id: string | null;
  destination_name: string;
  destination_country: string;
  rating: number;
  headline: string | null;
  content: string | null;
  created_at: string;
}

export interface TripBundle {
  id: string;
  trip_request_id: string;
  bundle_type: 'cheapest' | 'best-fit' | 'best-value';
  destination_name: string;
  destination_country: string;
  total_price_eur: number;
  per_person_eur: number;
  transport_provider: string | null;
  transport_title: string | null;
  transport_price_eur: number | null;
  transport_booking_url: string | null;
  transport_flight_number: string | null;
  transport_operator: string | null;
  transport_from_iata: string | null;
  transport_to_iata: string | null;
  transport_departure_datetime: string | null;
  transport_arrival_datetime: string | null;
  transport_stops_count: number | null;
  transport_is_direct: boolean | null;
  transport_layover_airports: string[] | null;
  transport_is_estimated: boolean | null;
  stay_provider: string | null;
  stay_title: string | null;
  stay_price_eur: number | null;
  stay_booking_url: string | null;
  stay_stars: number | null;
  stay_rating: number | null;
  stay_rating_count: number | null;
  stay_image_url: string | null;
  stay_address: string | null;
  stay_distance_from_center_km: number | null;
  stay_checkin_date: string | null;
  stay_checkout_date: string | null;
  stay_room_type: string | null;
  stay_is_free_cancellation: boolean | null;
  stay_breakfast_included: boolean | null;
  stay_property_id: string | null;
  activities_enabled: boolean;
  activities: ActivityItem[] | null;
  score_breakdown: Record<string, number> | null;
  trip_title: string | null;
  trip_summary: string | null;
  why_this_fits: string | null;
  itinerary: ItineraryDay[] | null;
  /** Door-to-door route plan generated by n8n */
  route_plan: RoutePlan | null;
  /** 'pending' | 'calculated' | 'failed' */
  route_status: string | null;
  user_origin_lat: number | null;
  user_origin_lng: number | null;
  user_origin_name: string | null;
  /** Phase A: orchestrator emits an unavailable bundle when no viable option fits */
  is_unavailable: boolean;
  unavailable_reason: string | null;
  created_at: string;
}

