export interface TripItineraryDay {
  day: number;
  date: string;
  title: string;
  summary: string;
  activities: TripActivity[];
  totalCost: number;
  weather?: {
    condition: string;
    tempHigh: number;
    tempLow: number;
    icon: string;
  };
}

export interface TripActivity {
  id: string;
  time: string;
  title: string;
  description: string;
  location: string;
  duration: string;
  cost: number;
  type: 'transport' | 'activity' | 'food' | 'accommodation' | 'free-time';
  icon: string;
  image?: string;
  tips?: string[];
  bookingRequired?: boolean;
}

export interface TripReview {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  date: string;
  title: string;
  content: string;
  images?: string[];
  helpful: number;
  tripType: string;
  verified: boolean;
}

export interface CommunityReel {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  thumbnailUrl: string;
  duration: string;
  views: number;
  likes: number;
  caption: string;
}

export interface SimilarTrip {
  id: string;
  name: string;
  location: string;
  image: string;
  price: number;
  duration: number;
  rating: number;
  reviewCount: number;
  matchScore: number;
  tags: string[];
}

export interface CostComparison {
  averageCost: number;
  lowestCost: number;
  highestCost: number;
  percentile: number;
  comparedTrips: number;
  seasonalTrend: 'rising' | 'falling' | 'stable';
  bestTimeToBook: string;
}

export interface TripDetailData {
  id: string;
  name: string;
  location: string;
  country: string;
  distance: string;
  description: string;
  longDescription: string;
  images: string[];
  rating: number;
  reviewCount: number;
  duration: number;
  bestSeason: string;
  language: string;
  currency: string;
  timezone: string;
  itinerary: TripItineraryDay[];
  reviews: TripReview[];
  communityReels: CommunityReel[];
  similarTrips: SimilarTrip[];
  costComparison: CostComparison;
  highlights: {
    id: string;
    icon: string;
    title: string;
    description: string;
  }[];
  tags: string[];
}

const MOCK_ITINERARY: TripItineraryDay[] = [
  {
    day: 1,
    date: 'Day 1',
    title: 'Arrival & Fira Exploration',
    summary: 'Arrive in Santorini, settle into your accommodation, and explore the charming capital of Fira.',
    totalCost: 180,
    weather: { condition: 'Sunny', tempHigh: 28, tempLow: 22, icon: '☀️' },
    activities: [
      {
        id: 'a1',
        time: '10:00 AM',
        title: 'Airport Arrival',
        description: 'Land at Santorini International Airport and meet your private transfer.',
        location: 'Santorini Airport (JTR)',
        duration: '30 min',
        cost: 45,
        type: 'transport',
        icon: '✈️',
        tips: ['Book transfer in advance', 'Have hotel address ready'],
      },
      {
        id: 'a2',
        time: '11:00 AM',
        title: 'Hotel Check-in',
        description: 'Check into your caldera-view hotel and freshen up.',
        location: 'Fira Town',
        duration: '1 hour',
        cost: 0,
        type: 'accommodation',
        icon: '🏨',
        image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400',
      },
      {
        id: 'a3',
        time: '1:00 PM',
        title: 'Lunch at Argo Restaurant',
        description: 'Enjoy traditional Greek cuisine with stunning caldera views.',
        location: 'Fira Main Square',
        duration: '1.5 hours',
        cost: 45,
        type: 'food',
        icon: '🍽️',
        image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400',
        tips: ['Try the moussaka', 'Reserve a terrace table'],
      },
      {
        id: 'a4',
        time: '3:00 PM',
        title: 'Fira Walking Tour',
        description: 'Explore the cobblestone streets, boutiques, and the Orthodox Metropolitan Cathedral.',
        location: 'Fira Town Center',
        duration: '3 hours',
        cost: 0,
        type: 'activity',
        icon: '🚶',
        image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400',
      },
      {
        id: 'a5',
        time: '7:00 PM',
        title: 'Sunset Dinner',
        description: 'Watch the famous Santorini sunset while enjoying local wine and seafood.',
        location: 'Fira Caldera Edge',
        duration: '2.5 hours',
        cost: 90,
        type: 'food',
        icon: '🌅',
        tips: ['Arrive 30 min early for best seats'],
      },
    ],
  },
  {
    day: 2,
    date: 'Day 2',
    title: 'Oia & Wine Tasting',
    summary: 'Visit the iconic village of Oia and experience world-class Santorini wines.',
    totalCost: 220,
    weather: { condition: 'Sunny', tempHigh: 29, tempLow: 23, icon: '☀️' },
    activities: [
      {
        id: 'b1',
        time: '9:00 AM',
        title: 'Breakfast at Hotel',
        description: 'Start your day with a traditional Greek breakfast.',
        location: 'Hotel',
        duration: '1 hour',
        cost: 0,
        type: 'food',
        icon: '🥐',
      },
      {
        id: 'b2',
        time: '10:30 AM',
        title: 'Transfer to Oia',
        description: 'Scenic bus ride along the caldera rim to Oia village.',
        location: 'Fira to Oia',
        duration: '30 min',
        cost: 5,
        type: 'transport',
        icon: '🚌',
      },
      {
        id: 'b3',
        time: '11:00 AM',
        title: 'Oia Exploration',
        description: 'Wander through blue-domed churches, art galleries, and luxury boutiques.',
        location: 'Oia Village',
        duration: '3 hours',
        cost: 0,
        type: 'activity',
        icon: '📸',
        image: 'https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=400',
        tips: ['Visit the famous Three Bells of Fira church', 'Best photos in morning light'],
      },
      {
        id: 'b4',
        time: '2:00 PM',
        title: 'Lunch at Ammoudi Bay',
        description: 'Descend 300 steps to enjoy fresh seafood at the fishing port.',
        location: 'Ammoudi Bay',
        duration: '2 hours',
        cost: 65,
        type: 'food',
        icon: '🦞',
        image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=400',
      },
      {
        id: 'b5',
        time: '5:00 PM',
        title: 'Santo Wines Tasting',
        description: 'Sample Assyrtiko and Vinsanto wines with panoramic caldera views.',
        location: 'Pyrgos Village',
        duration: '2 hours',
        cost: 50,
        type: 'activity',
        icon: '🍷',
        image: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=400',
        bookingRequired: true,
      },
      {
        id: 'b6',
        time: '8:00 PM',
        title: 'Dinner in Pyrgos',
        description: 'Dine at a traditional taverna in this medieval hilltop village.',
        location: 'Pyrgos Village',
        duration: '2 hours',
        cost: 55,
        type: 'food',
        icon: '🍽️',
      },
      {
        id: 'b7',
        time: '10:30 PM',
        title: 'Return to Fira',
        description: 'Taxi back to your hotel.',
        location: 'Pyrgos to Fira',
        duration: '20 min',
        cost: 25,
        type: 'transport',
        icon: '🚕',
      },
    ],
  },
  {
    day: 3,
    date: 'Day 3',
    title: 'Catamaran Cruise & Hot Springs',
    summary: 'Full-day sailing adventure around the caldera with swimming, hot springs, and BBQ.',
    totalCost: 280,
    weather: { condition: 'Partly Cloudy', tempHigh: 27, tempLow: 22, icon: '⛅' },
    activities: [
      {
        id: 'c1',
        time: '9:00 AM',
        title: 'Cruise Departure',
        description: 'Board your luxury catamaran at Vlychada Marina.',
        location: 'Vlychada Marina',
        duration: '30 min',
        cost: 0,
        type: 'transport',
        icon: '⛵',
        bookingRequired: true,
      },
      {
        id: 'c2',
        time: '10:00 AM',
        title: 'Red Beach Stop',
        description: 'Swimming and snorkeling at the dramatic red volcanic cliffs.',
        location: 'Red Beach',
        duration: '1.5 hours',
        cost: 0,
        type: 'activity',
        icon: '🏊',
        image: 'https://images.unsplash.com/photo-1504512485720-7d83a16ee930?w=400',
        tips: ['Bring underwater camera', 'Snorkel equipment provided'],
      },
      {
        id: 'c3',
        time: '12:00 PM',
        title: 'White Beach',
        description: 'Crystal-clear waters surrounded by white pumice cliffs.',
        location: 'White Beach',
        duration: '1 hour',
        cost: 0,
        type: 'activity',
        icon: '🏖️',
      },
      {
        id: 'c4',
        time: '1:30 PM',
        title: 'BBQ Lunch on Board',
        description: 'Fresh grilled seafood and Greek salad served on the catamaran.',
        location: 'On Board',
        duration: '1.5 hours',
        cost: 0,
        type: 'food',
        icon: '🍖',
      },
      {
        id: 'c5',
        time: '3:30 PM',
        title: 'Hot Springs Swim',
        description: 'Swim in the therapeutic volcanic hot springs near Nea Kameni.',
        location: 'Palea Kameni',
        duration: '1 hour',
        cost: 0,
        type: 'activity',
        icon: '♨️',
        tips: ['Water stains white swimsuits', 'Very warm water'],
      },
      {
        id: 'c6',
        time: '5:30 PM',
        title: 'Sunset Sailing',
        description: 'Sail along the caldera as the sun sets over the Aegean.',
        location: 'Santorini Caldera',
        duration: '2 hours',
        cost: 0,
        type: 'activity',
        icon: '🌅',
        image: 'https://images.unsplash.com/photo-1580502304784-8985b7eb7260?w=400',
      },
      {
        id: 'c7',
        time: '8:00 PM',
        title: 'Return to Marina',
        description: 'Disembark and transfer back to hotel.',
        location: 'Vlychada Marina',
        duration: '30 min',
        cost: 0,
        type: 'transport',
        icon: '🚐',
      },
    ],
  },
  {
    day: 4,
    date: 'Day 4',
    title: 'Ancient History & Beach Day',
    summary: 'Explore the ancient Minoan city of Akrotiri, then relax at the famous beaches.',
    totalCost: 150,
    weather: { condition: 'Sunny', tempHigh: 30, tempLow: 24, icon: '☀️' },
    activities: [
      {
        id: 'd1',
        time: '9:00 AM',
        title: 'Akrotiri Archaeological Site',
        description: 'Walk through the preserved streets of this 3,600-year-old Minoan city.',
        location: 'Akrotiri',
        duration: '2.5 hours',
        cost: 15,
        type: 'activity',
        icon: '🏛️',
        image: 'https://images.unsplash.com/photo-1555993539-1732b0258235?w=400',
        bookingRequired: true,
        tips: ['Hire an audio guide', 'Morning is less crowded'],
      },
      {
        id: 'd2',
        time: '12:00 PM',
        title: 'Red Beach Relaxation',
        description: 'Sunbathe on the famous red volcanic sand beach.',
        location: 'Red Beach, Akrotiri',
        duration: '2 hours',
        cost: 10,
        type: 'activity',
        icon: '🏖️',
        tips: ['Bring water shoes', 'Limited shade available'],
      },
      {
        id: 'd3',
        time: '2:30 PM',
        title: 'Beach Taverna Lunch',
        description: 'Fresh fish and cold drinks at a beachside restaurant.',
        location: 'Red Beach',
        duration: '1.5 hours',
        cost: 40,
        type: 'food',
        icon: '🐟',
      },
      {
        id: 'd4',
        time: '4:30 PM',
        title: 'Perissa Black Beach',
        description: 'Visit the striking black sand beach backed by Mesa Vouno mountain.',
        location: 'Perissa',
        duration: '3 hours',
        cost: 15,
        type: 'activity',
        icon: '🖤',
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400',
      },
      {
        id: 'd5',
        time: '8:00 PM',
        title: 'Beachfront Dinner',
        description: 'Casual dinner at one of Perissa\'s lively beach bars.',
        location: 'Perissa Beach',
        duration: '2 hours',
        cost: 50,
        type: 'food',
        icon: '🍹',
      },
      {
        id: 'd6',
        time: '10:30 PM',
        title: 'Return to Fira',
        description: 'Bus back to Fira.',
        location: 'Perissa to Fira',
        duration: '30 min',
        cost: 5,
        type: 'transport',
        icon: '🚌',
      },
    ],
  },
  {
    day: 5,
    date: 'Day 5',
    title: 'Departure Day',
    summary: 'Last morning in paradise before heading to the airport.',
    totalCost: 95,
    weather: { condition: 'Sunny', tempHigh: 28, tempLow: 22, icon: '☀️' },
    activities: [
      {
        id: 'e1',
        time: '8:00 AM',
        title: 'Sunrise Photography',
        description: 'Capture the morning light over the caldera one last time.',
        location: 'Hotel Terrace',
        duration: '1 hour',
        cost: 0,
        type: 'free-time',
        icon: '📷',
      },
      {
        id: 'e2',
        time: '9:00 AM',
        title: 'Farewell Breakfast',
        description: 'Leisurely final breakfast with caldera views.',
        location: 'Hotel',
        duration: '1.5 hours',
        cost: 0,
        type: 'food',
        icon: '☕',
      },
      {
        id: 'e3',
        time: '11:00 AM',
        title: 'Last Minute Shopping',
        description: 'Pick up souvenirs and local products in Fira.',
        location: 'Fira Town',
        duration: '1.5 hours',
        cost: 50,
        type: 'activity',
        icon: '🛍️',
        tips: ['Buy volcanic soap', 'Santo wines make great gifts'],
      },
      {
        id: 'e4',
        time: '1:00 PM',
        title: 'Hotel Check-out',
        description: 'Check out and collect your luggage.',
        location: 'Hotel',
        duration: '30 min',
        cost: 0,
        type: 'accommodation',
        icon: '🧳',
      },
      {
        id: 'e5',
        time: '2:00 PM',
        title: 'Airport Transfer',
        description: 'Private transfer to Santorini Airport.',
        location: 'Fira to Airport',
        duration: '30 min',
        cost: 45,
        type: 'transport',
        icon: '🚐',
      },
      {
        id: 'e6',
        time: '3:30 PM',
        title: 'Flight Departure',
        description: 'Board your flight home with unforgettable memories.',
        location: 'Santorini Airport',
        duration: '',
        cost: 0,
        type: 'transport',
        icon: '✈️',
      },
    ],
  },
];

const MOCK_REVIEWS: TripReview[] = [
  {
    id: 'r1',
    userId: 'u1',
    userName: 'Emma Thompson',
    userAvatar: 'https://i.pravatar.cc/150?img=5',
    rating: 5,
    date: '2 weeks ago',
    title: 'Absolutely magical experience!',
    content: 'Santorini exceeded all our expectations. The sunsets in Oia are truly as stunning as everyone says. Our hotel had the most incredible caldera view, and the wine tasting tour was a highlight. The catamaran cruise was worth every penny!',
    images: [
      'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=200',
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=200',
    ],
    helpful: 47,
    tripType: 'Couple',
    verified: true,
  },
  {
    id: 'r2',
    userId: 'u2',
    userName: 'James Wilson',
    userAvatar: 'https://i.pravatar.cc/150?img=8',
    rating: 5,
    date: '1 month ago',
    title: 'Perfect honeymoon destination',
    content: 'We spent 5 days here for our honeymoon and it was perfection. The island is incredibly romantic. Pro tip: book restaurants with sunset views well in advance, especially in peak season.',
    helpful: 32,
    tripType: 'Honeymoon',
    verified: true,
  },
  {
    id: 'r3',
    userId: 'u3',
    userName: 'Sofia Martinez',
    userAvatar: 'https://i.pravatar.cc/150?img=9',
    rating: 4,
    date: '1 month ago',
    title: 'Beautiful but crowded',
    content: 'The views are unreal and the food is amazing. However, if you\'re going in July/August, be prepared for crowds. I\'d recommend visiting in shoulder season (May or October) for a more relaxed experience.',
    images: [
      'https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=200',
    ],
    helpful: 28,
    tripType: 'Solo',
    verified: true,
  },
  {
    id: 'r4',
    userId: 'u4',
    userName: 'Michael Chen',
    userAvatar: 'https://i.pravatar.cc/150?img=11',
    rating: 5,
    date: '2 months ago',
    title: 'A photographer\'s dream',
    content: 'As a travel photographer, Santorini is absolutely incredible. Every corner is photogenic. The blue domes, white walls, and dramatic cliffs create endless opportunities. Golden hour is pure magic here.',
    images: [
      'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=200',
      'https://images.unsplash.com/photo-1504512485720-7d83a16ee930?w=200',
      'https://images.unsplash.com/photo-1580502304784-8985b7eb7260?w=200',
    ],
    helpful: 56,
    tripType: 'Solo',
    verified: true,
  },
];

const MOCK_COMMUNITY_REELS: CommunityReel[] = [
  {
    id: 'cr1',
    userId: 'u1',
    userName: 'travel_emma',
    userAvatar: 'https://i.pravatar.cc/150?img=5',
    thumbnailUrl: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=300',
    duration: '0:45',
    views: 12400,
    likes: 892,
    caption: 'Sunset in Oia 🌅',
  },
  {
    id: 'cr2',
    userId: 'u2',
    userName: 'wanderlust_james',
    userAvatar: 'https://i.pravatar.cc/150?img=8',
    thumbnailUrl: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=300',
    duration: '1:20',
    views: 8700,
    likes: 654,
    caption: 'Blue domes & white walls ✨',
  },
  {
    id: 'cr3',
    userId: 'u3',
    userName: 'sofia.travels',
    userAvatar: 'https://i.pravatar.cc/150?img=9',
    thumbnailUrl: 'https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=300',
    duration: '0:32',
    views: 15200,
    likes: 1243,
    caption: 'Catamaran day trip 🛥️',
  },
  {
    id: 'cr4',
    userId: 'u4',
    userName: 'mike_photos',
    userAvatar: 'https://i.pravatar.cc/150?img=11',
    thumbnailUrl: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=300',
    duration: '0:58',
    views: 9800,
    likes: 721,
    caption: 'Wine tasting with a view 🍷',
  },
  {
    id: 'cr5',
    userId: 'u5',
    userName: 'adventure_alex',
    userAvatar: 'https://i.pravatar.cc/150?img=12',
    thumbnailUrl: 'https://images.unsplash.com/photo-1504512485720-7d83a16ee930?w=300',
    duration: '1:05',
    views: 6500,
    likes: 432,
    caption: 'Red Beach is unreal 🔴',
  },
];

const MOCK_SIMILAR_TRIPS: SimilarTrip[] = [
  {
    id: 'st1',
    name: 'Mykonos',
    location: 'Cyclades, Greece',
    image: 'https://images.unsplash.com/photo-1601581875039-e899893d520c?w=400',
    price: 1800,
    duration: 5,
    rating: 4.7,
    reviewCount: 1234,
    matchScore: 92,
    tags: ['Beach', 'Nightlife', 'Luxury'],
  },
  {
    id: 'st2',
    name: 'Amalfi Coast',
    location: 'Campania, Italy',
    image: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?w=400',
    price: 2200,
    duration: 6,
    rating: 4.8,
    reviewCount: 2156,
    matchScore: 88,
    tags: ['Coastal', 'Romantic', 'Food'],
  },
  {
    id: 'st3',
    name: 'Dubrovnik',
    location: 'Dalmatia, Croatia',
    image: 'https://images.unsplash.com/photo-1555990538-b1a58a36a8f4?w=400',
    price: 1400,
    duration: 4,
    rating: 4.6,
    reviewCount: 987,
    matchScore: 85,
    tags: ['Historic', 'Coastal', 'Adventure'],
  },
  {
    id: 'st4',
    name: 'Cinque Terre',
    location: 'Liguria, Italy',
    image: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400',
    price: 1600,
    duration: 4,
    rating: 4.7,
    reviewCount: 1567,
    matchScore: 82,
    tags: ['Hiking', 'Coastal', 'Photography'],
  },
];

const MOCK_COST_COMPARISON: CostComparison = {
  averageCost: 2100,
  lowestCost: 1400,
  highestCost: 3500,
  percentile: 35,
  comparedTrips: 847,
  seasonalTrend: 'rising',
  bestTimeToBook: 'Book 8-12 weeks in advance for best rates',
};

export async function fetchTripDetail(destinationId: string): Promise<TripDetailData> {
  console.log('[TripDetail] Fetching details for:', destinationId);
  
  await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 400));

  return {
    id: destinationId,
    name: 'Santorini',
    location: 'Cyclades Islands',
    country: 'Greece',
    distance: '5,487 km away',
    description: 'A stunning Greek island renowned for dramatic cliffs, iconic white-washed buildings, and breathtaking sunsets.',
    longDescription: 'Santorini is a stunning Greek island in the Aegean Sea, renowned for its dramatic cliffs, iconic white-washed buildings with blue-domed churches, and breathtaking sunsets. This volcanic island offers a perfect blend of natural beauty, rich history and Mediterranean cuisine.',
    images: [
      'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800',
      'https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=800',
      'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800',
      'https://images.unsplash.com/photo-1504512485720-7d83a16ee930?w=800',
      'https://images.unsplash.com/photo-1580502304784-8985b7eb7260?w=800',
    ],
    rating: 4.8,
    reviewCount: 3247,
    duration: 5,
    bestSeason: 'May - October',
    language: 'Greek',
    currency: 'EUR (€)',
    timezone: 'GMT+3',
    itinerary: MOCK_ITINERARY,
    reviews: MOCK_REVIEWS,
    communityReels: MOCK_COMMUNITY_REELS,
    similarTrips: MOCK_SIMILAR_TRIPS,
    costComparison: MOCK_COST_COMPARISON,
    highlights: [
      { id: 'h1', icon: '🌅', title: 'Oia Sunset', description: 'Catch famous sunset views from the charming village of Oia.' },
      { id: 'h2', icon: '🏛️', title: 'Ancient Akrotiri', description: 'Explore the preserved ancient Minoan Bronze Age settlement.' },
      { id: 'h3', icon: '🍷', title: 'Wine Tasting', description: 'Discover local wineries with stunning caldera views.' },
      { id: 'h4', icon: '⛵', title: 'Catamaran Cruise', description: 'Sail around the caldera and swim in hot springs.' },
    ],
    tags: ['Beach', 'Romantic', 'Photography', 'Wine', 'History'],
  };
}

export function formatViewCount(views: number): string {
  if (views >= 1000000) {
    return `${(views / 1000000).toFixed(1)}M`;
  }
  if (views >= 1000) {
    return `${(views / 1000).toFixed(1)}K`;
  }
  return views.toString();
}
