import type { Destination, DestinationReel } from '@/types';

const MOCK_DESTINATIONS: Destination[] = [
  {
    id: '1',
    name: 'Santorini',
    country: 'Greece',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
    images: [
      'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800',
      'https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=800',
      'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800',
    ],
    rating: 4.9,
    priceRange: '$2,500 - $4,000',
    duration: '5-7 days',
    matchScore: 94,
    tags: ['Romantic', 'Beach', 'Photography'],
    plannedCount: 2847,
    trending: true,
    bestSeason: 'Apr - Oct',
    description: 'Stunning sunsets and white-washed buildings',
    highlights: ['Caldera views', 'Blue-domed churches', 'Wine tasting'],
    activities: ['Beach hopping', 'Photography', 'Wine tours'],
  },
  {
    id: '2',
    name: 'Tokyo',
    country: 'Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    images: [
      'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800',
      'https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?w=800',
      'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800',
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800',
    ],
    rating: 4.8,
    priceRange: '$3,000 - $5,000',
    duration: '7-10 days',
    matchScore: 91,
    tags: ['Culture', 'Food', 'Urban'],
    plannedCount: 4123,
    trending: true,
    bestSeason: 'Mar - May',
    description: 'Modern metropolis meets traditional culture',
    highlights: ['Cherry blossoms', 'Street food', 'Ancient temples'],
    activities: ['Temple visits', 'Shopping', 'Food tours'],
  },
  {
    id: '3',
    name: 'Bali',
    country: 'Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    images: [
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
      'https://images.unsplash.com/photo-1573790387438-4da905039392?w=800',
      'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=800',
    ],
    rating: 4.7,
    priceRange: '$1,800 - $3,000',
    duration: '7-14 days',
    matchScore: 88,
    tags: ['Nature', 'Wellness', 'Budget'],
    plannedCount: 3561,
    trending: false,
    bestSeason: 'Apr - Oct',
    description: 'Tropical paradise with rich culture',
    highlights: ['Rice terraces', 'Temples', 'Beaches'],
    activities: ['Surfing', 'Yoga', 'Temple tours'],
  },
  {
    id: '4',
    name: 'Amalfi Coast',
    country: 'Italy',
    image: 'https://images.unsplash.com/photo-1534113414509-0eec2bfb493f?w=800',
    images: [
      'https://images.unsplash.com/photo-1534113414509-0eec2bfb493f?w=800',
      'https://images.unsplash.com/photo-1515859005217-8a1f08870f59?w=800',
      'https://images.unsplash.com/photo-1533606688076-b6683a5f59f1?w=800',
      'https://images.unsplash.com/photo-1455587734955-081b22074882?w=800',
    ],
    rating: 4.9,
    priceRange: '$3,500 - $6,000',
    duration: '5-7 days',
    matchScore: 86,
    tags: ['Romantic', 'Food', 'Scenic'],
    plannedCount: 2156,
    trending: true,
    bestSeason: 'May - Sep',
    description: 'Breathtaking coastline with charming villages',
    highlights: ['Coastal drives', 'Italian cuisine', 'Cliff-side towns'],
    activities: ['Boat tours', 'Hiking', 'Dining'],
  },
];

const MOCK_REELS: DestinationReel[] = [
  {
    id: 'r1',
    thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
    destination: 'Swiss Alps',
    creator: 'Sarah Chen',
    views: '124K',
    duration: '0:45',
    verified: true,
    matchScore: 92,
  },
  {
    id: 'r2',
    thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400',
    destination: 'Maldives',
    creator: 'Alex Turner',
    views: '289K',
    duration: '1:12',
    verified: true,
    matchScore: 95,
  },
  {
    id: 'r3',
    thumbnail: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400',
    destination: 'Iceland',
    creator: 'Mike Johnson',
    views: '156K',
    duration: '0:58',
    verified: false,
    matchScore: 89,
  },
  {
    id: 'r4',
    thumbnail: 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?w=400',
    destination: 'Paris',
    creator: 'Emma Rose',
    views: '201K',
    duration: '1:05',
    verified: true,
    matchScore: 90,
  },
];

const simulateDelay = (ms: number = 600) => 
  new Promise(resolve => setTimeout(resolve, ms));

export const discoverApi = {
  async getDestinations(filter?: string): Promise<Destination[]> {
    console.log('[DiscoverAPI] Get destinations, filter:', filter);
    await simulateDelay();

    if (filter && filter !== 'all') {
      return MOCK_DESTINATIONS.filter(d => 
        d.tags.some(tag => tag.toLowerCase().includes(filter.toLowerCase()))
      );
    }

    return MOCK_DESTINATIONS;
  },

  async getDestinationById(id: string): Promise<Destination> {
    console.log('[DiscoverAPI] Get destination:', id);
    await simulateDelay(400);

    const destination = MOCK_DESTINATIONS.find(d => d.id === id);
    if (!destination) {
      throw new Error('Destination not found');
    }

    return destination;
  },

  async getDestinationReels(): Promise<DestinationReel[]> {
    console.log('[DiscoverAPI] Get destination reels');
    await simulateDelay(500);

    return MOCK_REELS;
  },

  async likeDestination(destinationId: string): Promise<{ success: boolean }> {
    console.log('[DiscoverAPI] Like destination:', destinationId);
    await simulateDelay(200);

    return { success: true };
  },

  async dislikeDestination(destinationId: string): Promise<{ success: boolean }> {
    console.log('[DiscoverAPI] Dislike destination:', destinationId);
    await simulateDelay(200);

    return { success: true };
  },

  async saveDestination(destinationId: string): Promise<{ success: boolean }> {
    console.log('[DiscoverAPI] Save destination:', destinationId);
    await simulateDelay(200);

    return { success: true };
  },

  async planTrip(destinationId: string): Promise<{ success: boolean; tripId: string }> {
    console.log('[DiscoverAPI] Plan trip to:', destinationId);
    await simulateDelay(800);

    return { 
      success: true, 
      tripId: `trip_${Date.now()}` 
    };
  },
};
