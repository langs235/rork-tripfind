import { TravelPreferences, UserAction } from '@/contexts/UserPreferencesContext';

export interface PersonalizedDestination {
  id: string;
  name: string;
  country: string;
  image: string;
  thumbnails: string[];
  rating: number;
  trending: boolean;
  tags: { icon: string; label: string }[];
  budget: string;
  budgetValue: number;
  bestTime: string;
  duration: string;
  description: string;
  matchScore: number;
  matchReasons: string[];
  coordinates: { lat: number; lng: number };
}

export interface RecommendationResponse {
  destinations: PersonalizedDestination[];
  totalCount: number;
  basedOn: string[];
  refreshedAt: number;
}

const DESTINATION_DATABASE: PersonalizedDestination[] = [
  {
    id: 'santorini',
    name: 'Santorini',
    country: 'Greece',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=200',
      'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=200',
    ],
    rating: 4.8,
    trending: true,
    tags: [
      { icon: '🇬🇷', label: 'Greek Paradise' },
      { icon: '📸', label: 'Photography' },
      { icon: '💕', label: 'Romantic' },
    ],
    budget: '$$$',
    budgetValue: 3500,
    bestTime: 'Apr-Oct',
    duration: '4-8 days',
    description: 'Experience iconic white-washed buildings, stunning sunsets, and crystal-clear waters.',
    matchScore: 0,
    matchReasons: [],
    coordinates: { lat: 36.3932, lng: 25.4615 },
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=200',
      'https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?w=200',
    ],
    rating: 4.9,
    trending: true,
    tags: [
      { icon: '🇯🇵', label: 'Japan Culture' },
      { icon: '🍜', label: 'Foodie' },
      { icon: '🏙️', label: 'Urban' },
    ],
    budget: '$$',
    budgetValue: 2200,
    bestTime: 'Mar-May',
    duration: '7-14 days',
    description: 'Ancient traditions meet cutting-edge technology in this captivating metropolis.',
    matchScore: 0,
    matchReasons: [],
    coordinates: { lat: 35.6762, lng: 139.6503 },
  },
  {
    id: 'bali',
    name: 'Bali',
    country: 'Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=200',
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=200',
    ],
    rating: 4.7,
    trending: false,
    tags: [
      { icon: '🧘', label: 'Relaxation' },
      { icon: '🌴', label: 'Nature' },
      { icon: '💰', label: 'Budget Friendly' },
    ],
    budget: '$',
    budgetValue: 800,
    bestTime: 'Apr-Oct',
    duration: '10-14 days',
    description: 'Find your zen among lush rice terraces, sacred temples, and pristine beaches.',
    matchScore: 0,
    matchReasons: [],
    coordinates: { lat: -8.3405, lng: 115.0920 },
  },
  {
    id: 'iceland',
    name: 'Reykjavik',
    country: 'Iceland',
    image: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1520769945061-0a448c463865?w=200',
      'https://images.unsplash.com/photo-1509225770129-fbcf8a696c0b?w=200',
    ],
    rating: 4.8,
    trending: true,
    tags: [
      { icon: '🌌', label: 'Adventure' },
      { icon: '🏔️', label: 'Nature' },
      { icon: '♨️', label: 'Relaxation' },
    ],
    budget: '$$$$',
    budgetValue: 5000,
    bestTime: 'Sep-Mar',
    duration: '5-10 days',
    description: 'Witness otherworldly landscapes of glaciers, volcanoes, and the Northern Lights.',
    matchScore: 0,
    matchReasons: [],
    coordinates: { lat: 64.1466, lng: -21.9426 },
  },
  {
    id: 'marrakech',
    name: 'Marrakech',
    country: 'Morocco',
    image: 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=200',
      'https://images.unsplash.com/photo-1518976024611-28bf4b48222e?w=200',
    ],
    rating: 4.5,
    trending: false,
    tags: [
      { icon: '🕌', label: 'Culture' },
      { icon: '🛍️', label: 'Shopping' },
      { icon: '🍵', label: 'Foodie' },
    ],
    budget: '$$',
    budgetValue: 1200,
    bestTime: 'Mar-May',
    duration: '4-7 days',
    description: 'Lose yourself in vibrant souks, stunning palaces, and aromatic gardens.',
    matchScore: 0,
    matchReasons: [],
    coordinates: { lat: 31.6295, lng: -7.9811 },
  },
  {
    id: 'barcelona',
    name: 'Barcelona',
    country: 'Spain',
    image: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=200',
      'https://images.unsplash.com/photo-1523531294919-4bcd7c65e216?w=200',
    ],
    rating: 4.7,
    trending: true,
    tags: [
      { icon: '🏛️', label: 'Culture' },
      { icon: '🏖️', label: 'Beach' },
      { icon: '🎉', label: 'Nightlife' },
    ],
    budget: '$$',
    budgetValue: 1800,
    bestTime: 'May-Sep',
    duration: '5-7 days',
    description: 'Gaudi architecture, Mediterranean beaches, and world-class nightlife await.',
    matchScore: 0,
    matchReasons: [],
    coordinates: { lat: 41.3851, lng: 2.1734 },
  },
  {
    id: 'rome',
    name: 'Rome',
    country: 'Italy',
    image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1529260830199-42c24126f198?w=200',
      'https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=200',
    ],
    rating: 4.8,
    trending: false,
    tags: [
      { icon: '🏛️', label: 'Culture' },
      { icon: '🍝', label: 'Foodie' },
      { icon: '💕', label: 'Romantic' },
    ],
    budget: '$$',
    budgetValue: 2000,
    bestTime: 'Apr-Jun',
    duration: '4-6 days',
    description: 'The Eternal City offers ancient wonders, incredible cuisine, and timeless romance.',
    matchScore: 0,
    matchReasons: [],
    coordinates: { lat: 41.9028, lng: 12.4964 },
  },
  {
    id: 'new-zealand',
    name: 'Queenstown',
    country: 'New Zealand',
    image: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1469521669194-babb45599def?w=200',
      'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=200',
    ],
    rating: 4.9,
    trending: true,
    tags: [
      { icon: '🏔️', label: 'Adventure' },
      { icon: '🌿', label: 'Nature' },
      { icon: '🎿', label: 'Sports' },
    ],
    budget: '$$$',
    budgetValue: 3200,
    bestTime: 'Dec-Mar',
    duration: '10-14 days',
    description: 'Adventure capital of the world with stunning landscapes and thrilling activities.',
    matchScore: 0,
    matchReasons: [],
    coordinates: { lat: -45.0312, lng: 168.6626 },
  },
  {
    id: 'maldives',
    name: 'Maldives',
    country: 'Maldives',
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=200',
      'https://images.unsplash.com/photo-1540202404-a2f29016b523?w=200',
    ],
    rating: 4.9,
    trending: true,
    tags: [
      { icon: '🏝️', label: 'Beach' },
      { icon: '💕', label: 'Romantic' },
      { icon: '👑', label: 'Luxury' },
    ],
    budget: '$$$$',
    budgetValue: 6000,
    bestTime: 'Nov-Apr',
    duration: '5-10 days',
    description: 'Paradise overwater bungalows, pristine beaches, and world-class diving.',
    matchScore: 0,
    matchReasons: [],
    coordinates: { lat: 3.2028, lng: 73.2207 },
  },
  {
    id: 'vietnam',
    name: 'Hanoi',
    country: 'Vietnam',
    image: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=200',
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=200',
    ],
    rating: 4.6,
    trending: false,
    tags: [
      { icon: '🍜', label: 'Foodie' },
      { icon: '🏛️', label: 'Culture' },
      { icon: '💰', label: 'Budget Friendly' },
    ],
    budget: '$',
    budgetValue: 600,
    bestTime: 'Oct-Apr',
    duration: '7-14 days',
    description: 'Street food paradise with rich history and stunning natural landscapes.',
    matchScore: 0,
    matchReasons: [],
    coordinates: { lat: 21.0285, lng: 105.8542 },
  },
];

const STYLE_TAG_MAPPING: Record<string, string[]> = {
  adventure: ['Adventure', 'Sports', 'Nature'],
  relaxation: ['Relaxation', 'Beach', 'Luxury'],
  culture: ['Culture', 'Photography'],
  nightlife: ['Nightlife', 'Urban'],
  foodie: ['Foodie'],
  nature: ['Nature', 'Adventure'],
  romance: ['Romantic', 'Beach', 'Luxury'],
  urban: ['Urban', 'Culture', 'Shopping'],
  luxury: ['Luxury', 'Romantic'],
  photography: ['Photography', 'Nature', 'Culture'],
  beach: ['Beach', 'Relaxation'],
  shopping: ['Shopping', 'Urban', 'Culture'],
};

const TRIP_TYPE_PREFERENCES: Record<string, string[]> = {
  solo: ['Adventure', 'Culture', 'Budget Friendly', 'Urban'],
  couple: ['Romantic', 'Beach', 'Luxury', 'Foodie'],
  friends: ['Nightlife', 'Adventure', 'Beach', 'Urban'],
  family: ['Nature', 'Beach', 'Culture', 'Budget Friendly'],
};

function calculateMatchScore(
  destination: PersonalizedDestination,
  preferences: TravelPreferences,
  likedTags: string[],
  dislikedTags: string[]
): { score: number; reasons: string[] } {
  let score = 50;
  const reasons: string[] = [];

  const preferredTags = preferences.travelStyles.flatMap(
    style => STYLE_TAG_MAPPING[style] || []
  );
  const destTags = destination.tags.map(t => t.label);
  
  const matchingStyleTags = destTags.filter(tag => preferredTags.includes(tag));
  if (matchingStyleTags.length > 0) {
    score += matchingStyleTags.length * 10;
    reasons.push(`Matches your style: ${matchingStyleTags.join(', ')}`);
  }

  if (preferences.tripType && TRIP_TYPE_PREFERENCES[preferences.tripType]) {
    const tripTypeTags = TRIP_TYPE_PREFERENCES[preferences.tripType];
    const matchingTripTags = destTags.filter(tag => tripTypeTags.includes(tag));
    if (matchingTripTags.length > 0) {
      score += matchingTripTags.length * 8;
      reasons.push(`Great for ${preferences.tripType} travel`);
    }
  }

  const budgetDiff = Math.abs(destination.budgetValue - preferences.budget);
  const budgetTolerance = preferences.budget * 0.3;
  if (budgetDiff <= budgetTolerance) {
    score += 15;
    reasons.push('Within your budget');
  } else if (destination.budgetValue < preferences.budget) {
    score += 10;
    reasons.push('Under budget - save more!');
  } else if (budgetDiff <= preferences.budget * 0.5) {
    score += 5;
  }

  const likedMatches = destTags.filter(tag => likedTags.includes(tag));
  score += likedMatches.length * 5;
  if (likedMatches.length > 0) {
    reasons.push('Based on destinations you liked');
  }

  const dislikedMatches = destTags.filter(tag => dislikedTags.includes(tag));
  score -= dislikedMatches.length * 3;

  if (destination.trending) {
    score += 5;
  }

  score += (destination.rating - 4) * 10;

  return { 
    score: Math.min(100, Math.max(0, score)), 
    reasons: reasons.slice(0, 3) 
  };
}

export async function fetchPersonalizedRecommendations(
  preferences: TravelPreferences,
  userActions: UserAction[],
  likedTags: string[],
  dislikedTags: string[]
): Promise<RecommendationResponse> {
  console.log('[AIPersonalization] Fetching recommendations...');
  console.log('[AIPersonalization] Preferences:', preferences);
  console.log('[AIPersonalization] Liked tags:', likedTags);
  console.log('[AIPersonalization] Action count:', userActions.length);

  await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 700));

  if (Math.random() < 0.05) {
    throw new Error('Failed to fetch recommendations. Please try again.');
  }

  const scoredDestinations = DESTINATION_DATABASE.map(dest => {
    const { score, reasons } = calculateMatchScore(dest, preferences, likedTags, dislikedTags);
    return {
      ...dest,
      matchScore: score,
      matchReasons: reasons,
    };
  });

  const sortedDestinations = scoredDestinations.sort((a, b) => b.matchScore - a.matchScore);

  const basedOn: string[] = [];
  if (preferences.travelStyles.length > 0) {
    basedOn.push(`Travel style: ${preferences.travelStyles.slice(0, 2).join(', ')}`);
  }
  if (preferences.tripType) {
    basedOn.push(`Trip type: ${preferences.tripType}`);
  }
  if (likedTags.length > 0) {
    basedOn.push(`Your preferences: ${likedTags.slice(0, 2).join(', ')}`);
  }
  basedOn.push(`Budget: $${preferences.budget.toLocaleString()}`);

  console.log('[AIPersonalization] Recommendations generated:', sortedDestinations.length);

  return {
    destinations: sortedDestinations,
    totalCount: sortedDestinations.length,
    basedOn,
    refreshedAt: Date.now(),
  };
}

export async function refreshRecommendations(
  currentDestinations: PersonalizedDestination[],
  preferences: TravelPreferences,
  likedTags: string[],
  dislikedTags: string[]
): Promise<PersonalizedDestination[]> {
  console.log('[AIPersonalization] Refreshing recommendations with updated learning...');
  
  await new Promise(resolve => setTimeout(resolve, 500));

  const rescored = currentDestinations.map(dest => {
    const { score, reasons } = calculateMatchScore(dest, preferences, likedTags, dislikedTags);
    return {
      ...dest,
      matchScore: score,
      matchReasons: reasons,
    };
  });

  return rescored.sort((a, b) => b.matchScore - a.matchScore);
}

export function getMatchScoreLabel(score: number): { label: string; color: string } {
  if (score >= 85) return { label: 'Perfect Match', color: '#10B981' };
  if (score >= 70) return { label: 'Great Match', color: '#3B82F6' };
  if (score >= 55) return { label: 'Good Match', color: '#F59E0B' };
  return { label: 'Explore', color: '#6B7280' };
}
