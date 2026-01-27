export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  coverImage?: string;
  bio: string;
  location: string;
  website?: string;
  joinedDate: string;
  verified: boolean;
  stats: {
    posts: number;
    followers: number;
    following: number;
    trips: number;
  };
  preferences: {
    travelStyle: string[];
    interests: string[];
    budgetRange: string;
    preferredDuration: string;
  };
}

export interface Trip {
  id: string;
  destination: string;
  country: string;
  image: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  budget: number;
  travelers: number;
}

export interface Review {
  id: string;
  destination: string;
  image: string;
  rating: number;
  text: string;
  date: string;
  likes: number;
}

export interface SavedDestination {
  id: string;
  name: string;
  country: string;
  image: string;
  savedAt: string;
}

const MOCK_PROFILE: UserProfile = {
  id: 'user_1',
  name: 'Alex Morgan',
  username: '@alexmorgan',
  email: 'demo@tripfind.com',
  avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
  coverImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200',
  bio: 'Travel enthusiast 🌍 | Photography lover 📸 | Always exploring',
  location: 'San Francisco, CA',
  website: 'alexmorgan.com',
  joinedDate: '2022-01-15',
  verified: true,
  stats: {
    posts: 156,
    followers: 2847,
    following: 431,
    trips: 23,
  },
  preferences: {
    travelStyle: ['Adventure', 'Culture', 'Photography'],
    interests: ['Food', 'Nature', 'History'],
    budgetRange: '$2000-$5000',
    preferredDuration: '7-14 days',
  },
};

const MOCK_TRIPS: Trip[] = [
  {
    id: 't1',
    destination: 'Tokyo',
    country: 'Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    startDate: '2024-03-15',
    endDate: '2024-03-25',
    status: 'upcoming',
    budget: 4500,
    travelers: 2,
  },
  {
    id: 't2',
    destination: 'Santorini',
    country: 'Greece',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
    startDate: '2023-08-10',
    endDate: '2023-08-17',
    status: 'completed',
    budget: 3200,
    travelers: 2,
  },
  {
    id: 't3',
    destination: 'Bali',
    country: 'Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    startDate: '2023-11-05',
    endDate: '2023-11-19',
    status: 'completed',
    budget: 2800,
    travelers: 1,
  },
];

const MOCK_REVIEWS: Review[] = [
  {
    id: 'r1',
    destination: 'Santorini, Greece',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400',
    rating: 5,
    text: 'Absolutely breathtaking! The sunsets are unmatched.',
    date: '2023-08-20',
    likes: 45,
  },
  {
    id: 'r2',
    destination: 'Bali, Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400',
    rating: 4.5,
    text: 'Perfect for relaxation and culture. Rice terraces are a must-see!',
    date: '2023-11-25',
    likes: 32,
  },
];

const MOCK_SAVED: SavedDestination[] = [
  {
    id: 's1',
    name: 'Iceland',
    country: 'Iceland',
    image: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=400',
    savedAt: '2024-01-10',
  },
  {
    id: 's2',
    name: 'Paris',
    country: 'France',
    image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=400',
    savedAt: '2024-01-15',
  },
];

const simulateDelay = (ms: number = 500) => 
  new Promise(resolve => setTimeout(resolve, ms));

export const profileApi = {
  async getProfile(userId?: string): Promise<UserProfile> {
    console.log('[ProfileAPI] Get profile:', userId || 'current user');
    await simulateDelay();

    return MOCK_PROFILE;
  },

  async updateProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
    console.log('[ProfileAPI] Update profile:', updates);
    await simulateDelay(800);

    return {
      ...MOCK_PROFILE,
      ...updates,
    };
  },

  async getTrips(status?: 'upcoming' | 'ongoing' | 'completed'): Promise<Trip[]> {
    console.log('[ProfileAPI] Get trips, status:', status);
    await simulateDelay();

    if (status) {
      return MOCK_TRIPS.filter(t => t.status === status);
    }

    return MOCK_TRIPS;
  },

  async getReviews(): Promise<Review[]> {
    console.log('[ProfileAPI] Get reviews');
    await simulateDelay();

    return MOCK_REVIEWS;
  },

  async getSavedDestinations(): Promise<SavedDestination[]> {
    console.log('[ProfileAPI] Get saved destinations');
    await simulateDelay();

    return MOCK_SAVED;
  },

  async followUser(userId: string): Promise<{ success: boolean }> {
    console.log('[ProfileAPI] Follow user:', userId);
    await simulateDelay(300);

    return { success: true };
  },

  async unfollowUser(userId: string): Promise<{ success: boolean }> {
    console.log('[ProfileAPI] Unfollow user:', userId);
    await simulateDelay(300);

    return { success: true };
  },

  async updatePreferences(preferences: Partial<UserProfile['preferences']>): Promise<{ success: boolean }> {
    console.log('[ProfileAPI] Update preferences:', preferences);
    await simulateDelay(600);

    return { success: true };
  },
};
