export interface Destination {
  id: string;
  name: string;
  country: string;
  image: string;
  images?: string[];
  rating: number;
  priceRange: string;
  duration: string;
  matchScore: number;
  tags: string[];
  plannedCount: number;
  trending: boolean;
  bestSeason: string;
  description?: string;
  highlights?: string[];
  activities?: string[];
  is_user_contributed?: boolean;
}

export interface DestinationReel {
  id: string;
  thumbnail: string;
  destination: string;
  creator: string;
  views: string;
  duration: string;
  verified: boolean;
  matchScore: number;
}

export interface SavedDestination {
  id: string;
  name: string;
  country: string;
  image: string;
  savedAt: string;
}
