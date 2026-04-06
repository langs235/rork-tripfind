// Database row types matching the Supabase schema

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
  created_at: string;
}

export interface TripRequest {
  id: string;
  user_id: string;
  destination_name: string;
  destination_country: string;
  destination_lat: number | null;
  destination_lng: number | null;
  profile_travel_styles: string[] | null;
  profile_budget_per_person: number | null;
  profile_usual_trip_duration: string | null;
  profile_travel_group: string | null;
  filter_start_date: string | null;
  filter_end_date: string | null;
  filter_budget_eur: number | null;
  filter_vibe: string | null;
  filter_pace: 'chill' | 'balanced' | 'packed' | null;
  created_from: 'image' | 'tiktok' | null;
  status: 'pending_inventory' | 'processing_inventory' | 'completed' | 'failed';
  departure_airport: string | null;
  activities_enabled: boolean;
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
  stay_provider: string | null;
  stay_title: string | null;
  stay_price_eur: number | null;
  stay_booking_url: string | null;
  activities_enabled: boolean;
  activities: ActivityItem[] | null;
  score_breakdown: Record<string, number> | null;
  trip_title: string | null;
  trip_summary: string | null;
  why_this_fits: string | null;
  itinerary: ItineraryDay[] | null;
  created_at: string;
}
