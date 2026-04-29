import type { Destination, DestinationReel } from '@/types';
import { supabase } from '@/lib/supabase';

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
    ],
    rating: 4.9, priceRange: '€2,500 - €4,000', duration: '5-7 days', matchScore: 94,
    tags: ['Romantic', 'Beach', 'Scenic'], plannedCount: 2847, trending: true,
    bestSeason: 'Apr - Oct', description: 'Stunning sunsets and white-washed buildings',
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
    ],
    rating: 4.8, priceRange: '€3,000 - €5,000', duration: '7-10 days', matchScore: 91,
    tags: ['Culture', 'Food', 'Urban'], plannedCount: 4123, trending: true,
    bestSeason: 'Mar - May', description: 'Modern metropolis meets traditional culture',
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
    ],
    rating: 4.7, priceRange: '€1,800 - €3,000', duration: '7-14 days', matchScore: 88,
    tags: ['Nature', 'Wellness', 'Budget'], plannedCount: 3561, trending: false,
    bestSeason: 'Apr - Oct', description: 'Tropical paradise with rich culture',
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
    ],
    rating: 4.9, priceRange: '€3,500 - €6,000', duration: '5-7 days', matchScore: 86,
    tags: ['Romantic', 'Food', 'Scenic'], plannedCount: 2156, trending: true,
    bestSeason: 'May - Sep', description: 'Breathtaking coastline with charming villages',
    highlights: ['Coastal drives', 'Italian cuisine', 'Cliff-side towns'],
    activities: ['Boat tours', 'Hiking', 'Dining'],
  },
  {
    id: '5',
    name: 'Barcelona',
    country: 'Spain',
    image: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800',
    images: [
      'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800',
      'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800',
    ],
    rating: 4.7, priceRange: '€1,500 - €2,800', duration: '4-7 days', matchScore: 89,
    tags: ['Urban', 'Food', 'Beach', 'Culture'], plannedCount: 3820, trending: true,
    bestSeason: 'May - Oct', description: 'Gaudí architecture meets vibrant beach culture',
    highlights: ['Sagrada Família', 'Gothic Quarter', 'Barceloneta Beach'],
    activities: ['Architecture tours', 'Tapas crawl', 'Beach'],
  },
  {
    id: '6',
    name: 'Iceland',
    country: 'Iceland',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800',
    images: [
      'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800',
      'https://images.unsplash.com/photo-1520769945061-0a448c463865?w=800',
    ],
    rating: 4.8, priceRange: '€3,000 - €5,500', duration: '7-10 days', matchScore: 85,
    tags: ['Adventure', 'Nature', 'Scenic'], plannedCount: 1940, trending: true,
    bestSeason: 'Jun - Aug', description: 'Land of fire and ice with midnight sun',
    highlights: ['Northern Lights', 'Blue Lagoon', 'Glaciers'],
    activities: ['Glacier hiking', 'Whale watching', 'Hot springs'],
  },
  {
    id: '7',
    name: 'Maldives',
    country: 'Maldives',
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800',
    images: [
      'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800',
      'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800',
    ],
    rating: 4.9, priceRange: '€5,000 - €12,000', duration: '7-10 days', matchScore: 92,
    tags: ['Beach', 'Romantic', 'Wellness'], plannedCount: 2234, trending: false,
    bestSeason: 'Nov - Apr', description: 'Overwater bungalows in crystal-clear lagoons',
    highlights: ['Overwater villas', 'Snorkeling', 'Dolphin cruises'],
    activities: ['Snorkeling', 'Diving', 'Sunset cruises'],
  },
  {
    id: '8',
    name: 'Paris',
    country: 'France',
    image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800',
    images: [
      'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800',
      'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
    ],
    rating: 4.7, priceRange: '€2,000 - €4,500', duration: '4-7 days', matchScore: 90,
    tags: ['Romantic', 'Culture', 'Food', 'Urban'], plannedCount: 5102, trending: false,
    bestSeason: 'Apr - Jun', description: 'The city of light, love and haute cuisine',
    highlights: ['Eiffel Tower', 'Louvre', 'Montmartre'],
    activities: ['Museum visits', 'Seine river cruise', 'Patisserie tours'],
  },
  {
    id: '9',
    name: 'Lisbon',
    country: 'Portugal',
    image: 'https://images.unsplash.com/photo-1558370781-d6196949e317?w=800',
    images: [
      'https://images.unsplash.com/photo-1558370781-d6196949e317?w=800',
      'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800',
    ],
    rating: 4.6, priceRange: '€1,200 - €2,200', duration: '4-6 days', matchScore: 83,
    tags: ['Culture', 'Food', 'Budget', 'Scenic'], plannedCount: 2670, trending: true,
    bestSeason: 'Mar - Oct', description: 'Charming trams, fado music and pastel views',
    highlights: ['Belém Tower', 'Alfama district', 'Time Out Market'],
    activities: ['Tram rides', 'Fado shows', 'Pastéis de Nata tasting'],
  },
  {
    id: '10',
    name: 'Kyoto',
    country: 'Japan',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800',
    images: [
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800',
      'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800',
    ],
    rating: 4.8, priceRange: '€2,000 - €3,500', duration: '5-7 days', matchScore: 87,
    tags: ['Culture', 'Nature', 'Wellness'], plannedCount: 3100, trending: false,
    bestSeason: 'Mar - May', description: 'Ancient temples, geisha culture and bamboo forests',
    highlights: ['Fushimi Inari', 'Arashiyama', 'Gion district'],
    activities: ['Temple hopping', 'Tea ceremony', 'Bamboo grove walks'],
  },
  {
    id: '11',
    name: 'Dubrovnik',
    country: 'Croatia',
    image: 'https://images.unsplash.com/photo-1555990538-c4e42f90a7f5?w=800',
    images: [
      'https://images.unsplash.com/photo-1555990538-c4e42f90a7f5?w=800',
      'https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=800',
    ],
    rating: 4.7, priceRange: '€1,800 - €3,200', duration: '5-7 days', matchScore: 84,
    tags: ['Beach', 'Culture', 'Scenic'], plannedCount: 1890, trending: false,
    bestSeason: 'May - Sep', description: 'The Pearl of the Adriatic with stunning city walls',
    highlights: ['Old Town walls', 'Lokrum Island', 'Cable car views'],
    activities: ['Wall walks', 'Kayaking', 'Island hopping'],
  },
  {
    id: '12',
    name: 'Marrakech',
    country: 'Morocco',
    image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800',
    images: [
      'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800',
      'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=800',
    ],
    rating: 4.5, priceRange: '€900 - €1,800', duration: '4-6 days', matchScore: 80,
    tags: ['Culture', 'Adventure', 'Budget', 'Food'], plannedCount: 2010, trending: false,
    bestSeason: 'Oct - Apr', description: 'A sensory explosion of souks, spices and riads',
    highlights: ['Jemaa el-Fna', 'Majorelle Garden', 'Medina souks'],
    activities: ['Souk shopping', 'Hammam spa', 'Sahara day trip'],
  },
  {
    id: '13',
    name: 'Phuket',
    country: 'Thailand',
    image: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800',
    images: [
      'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800',
      'https://images.unsplash.com/photo-1506665531195-3566af2b4dfa?w=800',
    ],
    rating: 4.5, priceRange: '€1,200 - €2,500', duration: '7-10 days', matchScore: 82,
    tags: ['Beach', 'Budget', 'Food', 'Nature'], plannedCount: 3340, trending: false,
    bestSeason: 'Nov - Apr', description: 'Turquoise bays, street food and vibrant nightlife',
    highlights: ['Phi Phi Islands', 'Old Town', 'Big Buddha'],
    activities: ['Island tours', 'Elephant sanctuary', 'Thai cooking class'],
  },
  {
    id: '14',
    name: 'New York City',
    country: 'USA',
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800',
    images: [
      'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800',
      'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800',
    ],
    rating: 4.6, priceRange: '€3,000 - €6,000', duration: '5-8 days', matchScore: 85,
    tags: ['Urban', 'Culture', 'Food'], plannedCount: 4820, trending: false,
    bestSeason: 'Sep - Nov', description: 'The city that never sleeps — culture, food and skyline',
    highlights: ['Central Park', 'Brooklyn Bridge', 'Times Square'],
    activities: ['Broadway shows', 'Museum visits', 'Food tours'],
  },
  {
    id: '15',
    name: 'Tulum',
    country: 'Mexico',
    image: 'https://images.unsplash.com/photo-1552558636-7a6e06f9e6fb?w=800',
    images: [
      'https://images.unsplash.com/photo-1552558636-7a6e06f9e6fb?w=800',
      'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=800',
    ],
    rating: 4.6, priceRange: '€2,000 - €4,000', duration: '7-10 days', matchScore: 86,
    tags: ['Beach', 'Wellness', 'Nature', 'Romantic'], plannedCount: 2560, trending: true,
    bestSeason: 'Dec - Apr', description: 'Bohemian beach town with Mayan ruins and cenotes',
    highlights: ['Mayan ruins', 'Cenote swimming', 'Eco-chic resorts'],
    activities: ['Cenote diving', 'Yoga retreats', 'Ruins exploration'],
  },
  {
    id: '16',
    name: 'Swiss Alps',
    country: 'Switzerland',
    image: 'https://images.unsplash.com/photo-1531310197839-ccf54634509e?w=800',
    images: [
      'https://images.unsplash.com/photo-1531310197839-ccf54634509e?w=800',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    ],
    rating: 4.8, priceRange: '€4,000 - €8,000', duration: '5-8 days', matchScore: 88,
    tags: ['Adventure', 'Scenic', 'Nature'], plannedCount: 1750, trending: false,
    bestSeason: 'Dec - Mar', description: 'World-class skiing and breathtaking mountain scenery',
    highlights: ['Matterhorn', 'Jungfraujoch', 'Lake Geneva'],
    activities: ['Skiing', 'Hiking', 'Train journeys'],
  },
  {
    id: '17',
    name: 'Ha Long Bay',
    country: 'Vietnam',
    image: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800',
    images: [
      'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800',
      'https://images.unsplash.com/photo-1573270689103-d7a4e42b609a?w=800',
    ],
    rating: 4.7, priceRange: '€800 - €1,800', duration: '7-12 days', matchScore: 79,
    tags: ['Nature', 'Budget', 'Adventure', 'Scenic'], plannedCount: 2120, trending: false,
    bestSeason: 'Oct - Apr', description: 'Thousands of limestone islands rising from emerald waters',
    highlights: ['Cruise tours', 'Kayaking caves', 'Floating villages'],
    activities: ['Overnight cruises', 'Cave exploration', 'Kayaking'],
  },
  {
    id: '18',
    name: 'Machu Picchu',
    country: 'Peru',
    image: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800',
    images: [
      'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800',
      'https://images.unsplash.com/photo-1580619305218-8423a7ef79b4?w=800',
    ],
    rating: 4.9, priceRange: '€2,500 - €4,500', duration: '8-12 days', matchScore: 88,
    tags: ['Adventure', 'Culture', 'Nature', 'Scenic'], plannedCount: 1980, trending: false,
    bestSeason: 'May - Sep', description: 'The lost city of the Incas high in the Andes',
    highlights: ['Inca citadel', 'Inca Trail hike', 'Sacred Valley'],
    activities: ['Hiking', 'Archaeology tours', 'Train rides'],
  },
  {
    id: '19',
    name: 'Amsterdam',
    country: 'Netherlands',
    image: 'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=800',
    images: [
      'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=800',
      'https://images.unsplash.com/photo-1576924542622-772281b13aa6?w=800',
    ],
    rating: 4.5, priceRange: '€1,500 - €2,800', duration: '3-5 days', matchScore: 81,
    tags: ['Urban', 'Culture', 'Food'], plannedCount: 3210, trending: false,
    bestSeason: 'Apr - Sep', description: 'Canal houses, world-class museums and cycling culture',
    highlights: ['Rijksmuseum', 'Canal ring', 'Anne Frank House'],
    activities: ['Canal cruise', 'Cycling', 'Museum visits'],
  },
  {
    id: '20',
    name: 'Sydney',
    country: 'Australia',
    image: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800',
    images: [
      'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800',
      'https://images.unsplash.com/photo-1524293581917-878a6d017c71?w=800',
    ],
    rating: 4.7, priceRange: '€3,500 - €6,000', duration: '7-10 days', matchScore: 84,
    tags: ['Beach', 'Urban', 'Nature'], plannedCount: 2430, trending: false,
    bestSeason: 'Sep - Nov', description: 'Iconic harbour, golden beaches and outdoor lifestyle',
    highlights: ['Opera House', 'Bondi Beach', 'Blue Mountains'],
    activities: ['Coastal walks', 'Harbour cruise', 'Wildlife tours'],
  },
  {
    id: '21',
    name: 'Queenstown',
    country: 'New Zealand',
    image: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=800',
    images: [
      'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=800',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800',
    ],
    rating: 4.8, priceRange: '€3,000 - €5,500', duration: '7-12 days', matchScore: 86,
    tags: ['Adventure', 'Scenic', 'Nature'], plannedCount: 1630, trending: false,
    bestSeason: 'Dec - Feb', description: 'Adventure capital of the world with epic fjords',
    highlights: ['Bungee jumping', 'Milford Sound', 'Remarkables ski field'],
    activities: ['Bungee jumping', 'Skydiving', 'Fjord cruises'],
  },
  {
    id: '22',
    name: 'Dubai',
    country: 'UAE',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800',
    images: [
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800',
      'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=800',
    ],
    rating: 4.5, priceRange: '€2,500 - €6,000', duration: '5-7 days', matchScore: 80,
    tags: ['Urban', 'Adventure', 'Food'], plannedCount: 3010, trending: false,
    bestSeason: 'Nov - Mar', description: 'Futuristic skyline meets desert dunes and luxury',
    highlights: ['Burj Khalifa', 'Desert safari', 'Dubai Mall'],
    activities: ['Desert safari', 'Skydiving', 'Dhow cruise'],
  },
  {
    id: '23',
    name: 'Rajasthan',
    country: 'India',
    image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800',
    images: [
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800',
      'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800',
    ],
    rating: 4.6, priceRange: '€900 - €2,000', duration: '8-14 days', matchScore: 78,
    tags: ['Culture', 'Food', 'Budget', 'Adventure'], plannedCount: 1820, trending: false,
    bestSeason: 'Oct - Mar', description: 'Maharaja palaces, desert landscapes and vibrant bazaars',
    highlights: ['Taj Mahal', 'Jaipur palaces', 'Thar Desert'],
    activities: ['Camel safari', 'Palace tours', 'Cooking classes'],
  },
  {
    id: '24',
    name: 'Algarve',
    country: 'Portugal',
    image: 'https://images.unsplash.com/photo-1548797923-0c5e46c0a9de?w=800',
    images: [
      'https://images.unsplash.com/photo-1548797923-0c5e46c0a9de?w=800',
      'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800',
    ],
    rating: 4.6, priceRange: '€1,200 - €2,500', duration: '5-8 days', matchScore: 82,
    tags: ['Beach', 'Budget', 'Scenic', 'Food'], plannedCount: 2100, trending: false,
    bestSeason: 'May - Sep', description: 'Golden cliffs, hidden sea caves and charming fishing towns',
    highlights: ['Ponta da Piedade', 'Lagos Old Town', 'Benagil Cave'],
    activities: ['Boat caves tour', 'Surfing', 'Fresh seafood'],
  },
  {
    id: '25',
    name: 'Tuscany',
    country: 'Italy',
    image: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=800',
    images: [
      'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=800',
      'https://images.unsplash.com/photo-1534113414509-0eec2bfb493f?w=800',
    ],
    rating: 4.8, priceRange: '€2,000 - €4,000', duration: '6-9 days', matchScore: 87,
    tags: ['Food', 'Scenic', 'Romantic', 'Culture'], plannedCount: 2780, trending: false,
    bestSeason: 'Apr - Oct', description: 'Rolling hills, vineyards, Renaissance art and fine dining',
    highlights: ['Florence Duomo', 'Chianti wine road', 'Siena Piazza'],
    activities: ['Wine tasting', 'Cooking classes', 'Art museums'],
  },
];

const MOCK_REELS: DestinationReel[] = [
  {
    id: 'r1',
    thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
    destination: 'Swiss Alps',
    creator: 'Marco Rossi',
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
    creator: 'Lena Berg',
    views: '156K',
    duration: '0:58',
    verified: false,
    matchScore: 89,
  },
  {
    id: 'r4',
    thumbnail: 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?w=400',
    destination: 'Paris',
    creator: 'Emma Dupont',
    views: '201K',
    duration: '1:05',
    verified: true,
    matchScore: 90,
  },
];

const simulateDelay = (ms: number = 600) =>
  new Promise(resolve => setTimeout(resolve, ms));

async function fetchApprovedUserPlaces(): Promise<Destination[]> {
  try {
    const { data, error } = await supabase
      .from('user_places')
      .select('id, name, city, country, photo_url, description, category')
      .eq('status', 'approved');
    if (error || !data) return [];
    return data.map((p): Destination => ({
      id: `ugc-${p.id}`,
      name: p.name,
      country: p.country ?? '',
      image: p.photo_url ?? 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
      rating: 4.5,
      priceRange: '',
      duration: '',
      matchScore: 75,
      tags: [p.category ?? 'Activity'],
      plannedCount: 0,
      trending: false,
      bestSeason: '',
      description: p.description ?? '',
      activities: p.description ? [p.description] : [p.name],
      highlights: [],
      is_user_contributed: true,
    }));
  } catch {
    return [];
  }
}

export const discoverApi = {
  async getDestinations(filter?: string): Promise<Destination[]> {
    await simulateDelay();
    const [userPlaces] = await Promise.all([fetchApprovedUserPlaces()]);
    const combined = [...MOCK_DESTINATIONS, ...userPlaces];
    if (filter && filter !== 'all') {
      return combined.filter(d =>
        d.tags.some(tag => tag.toLowerCase().includes(filter.toLowerCase()))
      );
    }
    return combined;
  },

  async getDestinationById(id: string): Promise<Destination> {
    await simulateDelay(400);
    const destination = MOCK_DESTINATIONS.find(d => d.id === id);
    if (!destination) throw new Error('Destination not found');
    return destination;
  },

  async getDestinationReels(): Promise<DestinationReel[]> {
    await simulateDelay(500);
    return MOCK_REELS;
  },

  async likeDestination(_destinationId: string): Promise<{ success: boolean }> {
    return { success: true };
  },

  async dislikeDestination(_destinationId: string): Promise<{ success: boolean }> {
    return { success: true };
  },

  async saveDestination(_destinationId: string): Promise<{ success: boolean }> {
    return { success: true };
  },

  async planTrip(_destinationId: string): Promise<{ success: boolean; tripId: string }> {
    await simulateDelay(800);
    return { success: true, tripId: `trip_${Date.now()}` };
  },
};
