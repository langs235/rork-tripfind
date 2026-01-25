export interface TransportOption {
  id: string;
  type: 'flight' | 'train' | 'bus' | 'ferry' | 'car' | 'transfer';
  provider: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  duration: number;
  price: number;
  currency: string;
  carbonEmission: number;
  class?: string;
  stops?: number;
  amenities?: string[];
}

export interface RouteSegment {
  from: { name: string; coordinates: { lat: number; lng: number } };
  to: { name: string; coordinates: { lat: number; lng: number } };
  transportOptions: TransportOption[];
  recommendedOption: TransportOption;
  distance: number;
}

export interface OptimizedRoute {
  id: string;
  name: string;
  segments: RouteSegment[];
  totalDuration: number;
  totalPrice: number;
  totalCarbonEmission: number;
  optimizationType: 'fastest' | 'cheapest' | 'balanced' | 'eco-friendly';
  savings?: { time?: number; money?: number; carbon?: number };
}

export interface RouteOptimizationResult {
  routes: OptimizedRoute[];
  recommendedRoute: OptimizedRoute;
  optimizationNotes: string[];
  generatedAt: number;
}

const MOCK_TRANSPORT_OPTIONS: Record<string, TransportOption[]> = {
  'airport-city': [
    {
      id: 'transfer-1',
      type: 'transfer',
      provider: 'Airport Express',
      from: 'Airport',
      to: 'City Center',
      departureTime: '10:00',
      arrivalTime: '10:35',
      duration: 35,
      price: 25,
      currency: 'USD',
      carbonEmission: 2.5,
      amenities: ['WiFi', 'AC', 'Luggage'],
    },
    {
      id: 'transfer-2',
      type: 'bus',
      provider: 'Public Bus',
      from: 'Airport',
      to: 'City Center',
      departureTime: '10:15',
      arrivalTime: '11:30',
      duration: 75,
      price: 8,
      currency: 'USD',
      carbonEmission: 1.2,
      stops: 5,
    },
    {
      id: 'transfer-3',
      type: 'train',
      provider: 'Metro Rail',
      from: 'Airport',
      to: 'City Center',
      departureTime: '10:10',
      arrivalTime: '10:50',
      duration: 40,
      price: 12,
      currency: 'USD',
      carbonEmission: 0.8,
      amenities: ['AC'],
    },
  ],
  'intercity': [
    {
      id: 'flight-1',
      type: 'flight',
      provider: 'National Airlines',
      from: 'Origin City',
      to: 'Destination',
      departureTime: '08:00',
      arrivalTime: '10:30',
      duration: 150,
      price: 280,
      currency: 'USD',
      carbonEmission: 85,
      class: 'Economy',
      stops: 0,
      amenities: ['Meals', 'Entertainment'],
    },
    {
      id: 'flight-2',
      type: 'flight',
      provider: 'Budget Air',
      from: 'Origin City',
      to: 'Destination',
      departureTime: '06:30',
      arrivalTime: '09:45',
      duration: 195,
      price: 150,
      currency: 'USD',
      carbonEmission: 90,
      class: 'Economy',
      stops: 1,
    },
    {
      id: 'train-1',
      type: 'train',
      provider: 'High-Speed Rail',
      from: 'Origin City',
      to: 'Destination',
      departureTime: '07:00',
      arrivalTime: '12:30',
      duration: 330,
      price: 95,
      currency: 'USD',
      carbonEmission: 15,
      class: 'Standard',
      amenities: ['WiFi', 'Power', 'Cafe'],
    },
    {
      id: 'bus-1',
      type: 'bus',
      provider: 'Express Coach',
      from: 'Origin City',
      to: 'Destination',
      departureTime: '06:00',
      arrivalTime: '14:00',
      duration: 480,
      price: 45,
      currency: 'USD',
      carbonEmission: 25,
      amenities: ['WiFi', 'AC', 'Restroom'],
      stops: 3,
    },
  ],
  'local': [
    {
      id: 'local-1',
      type: 'bus',
      provider: 'City Bus',
      from: 'Hotel',
      to: 'Attraction',
      departureTime: '09:00',
      arrivalTime: '09:30',
      duration: 30,
      price: 3,
      currency: 'USD',
      carbonEmission: 0.5,
    },
    {
      id: 'local-2',
      type: 'transfer',
      provider: 'Taxi/Rideshare',
      from: 'Hotel',
      to: 'Attraction',
      departureTime: '09:00',
      arrivalTime: '09:15',
      duration: 15,
      price: 18,
      currency: 'USD',
      carbonEmission: 2.0,
    },
  ],
};

function selectRecommendedOption(
  options: TransportOption[],
  optimizationType: 'fastest' | 'cheapest' | 'balanced' | 'eco-friendly'
): TransportOption {
  switch (optimizationType) {
    case 'fastest':
      return options.reduce((min, opt) => opt.duration < min.duration ? opt : min);
    case 'cheapest':
      return options.reduce((min, opt) => opt.price < min.price ? opt : min);
    case 'eco-friendly':
      return options.reduce((min, opt) => opt.carbonEmission < min.carbonEmission ? opt : min);
    case 'balanced':
    default:
      return options.reduce((best, opt) => {
        const bestScore = best.price * 0.4 + best.duration * 0.4 + best.carbonEmission * 0.2;
        const optScore = opt.price * 0.4 + opt.duration * 0.4 + opt.carbonEmission * 0.2;
        return optScore < bestScore ? opt : best;
      });
  }
}

export async function optimizeRoute(
  origin: { name: string; coordinates: { lat: number; lng: number } },
  destination: { name: string; coordinates: { lat: number; lng: number } },
  optimizationType: 'fastest' | 'cheapest' | 'balanced' | 'eco-friendly' = 'balanced'
): Promise<RouteOptimizationResult> {
  console.log('[RouteOptimization] Optimizing route:', origin.name, '->', destination.name);
  console.log('[RouteOptimization] Optimization type:', optimizationType);

  await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 400));

  const intercityOptions = MOCK_TRANSPORT_OPTIONS['intercity'].map(opt => ({
    ...opt,
    from: origin.name,
    to: destination.name,
    price: Math.round(opt.price * (0.8 + Math.random() * 0.4)),
  }));

  const airportTransferOptions = MOCK_TRANSPORT_OPTIONS['airport-city'].map(opt => ({
    ...opt,
    from: `${destination.name} Airport`,
    to: `${destination.name} Center`,
  }));

  const segments: RouteSegment[] = [
    {
      from: origin,
      to: { name: `${destination.name} Airport`, coordinates: destination.coordinates },
      transportOptions: intercityOptions,
      recommendedOption: selectRecommendedOption(intercityOptions, optimizationType),
      distance: calculateDistance(origin.coordinates, destination.coordinates),
    },
    {
      from: { name: `${destination.name} Airport`, coordinates: destination.coordinates },
      to: destination,
      transportOptions: airportTransferOptions,
      recommendedOption: selectRecommendedOption(airportTransferOptions, optimizationType),
      distance: 25,
    },
  ];

  const createRoute = (type: 'fastest' | 'cheapest' | 'balanced' | 'eco-friendly'): OptimizedRoute => {
    const routeSegments = segments.map(seg => ({
      ...seg,
      recommendedOption: selectRecommendedOption(seg.transportOptions, type),
    }));

    const totalDuration = routeSegments.reduce((sum, seg) => sum + seg.recommendedOption.duration, 0);
    const totalPrice = routeSegments.reduce((sum, seg) => sum + seg.recommendedOption.price, 0);
    const totalCarbonEmission = routeSegments.reduce((sum, seg) => sum + seg.recommendedOption.carbonEmission, 0);

    return {
      id: `route-${type}`,
      name: type === 'fastest' ? 'Fastest Route' : 
            type === 'cheapest' ? 'Budget Route' :
            type === 'eco-friendly' ? 'Eco Route' : 'Recommended Route',
      segments: routeSegments,
      totalDuration,
      totalPrice,
      totalCarbonEmission,
      optimizationType: type,
    };
  };

  const routes = [
    createRoute('balanced'),
    createRoute('fastest'),
    createRoute('cheapest'),
    createRoute('eco-friendly'),
  ];

  const recommendedRoute = routes.find(r => r.optimizationType === optimizationType) || routes[0];

  const fastestRoute = routes.find(r => r.optimizationType === 'fastest')!;
  const cheapestRoute = routes.find(r => r.optimizationType === 'cheapest')!;

  recommendedRoute.savings = {
    time: recommendedRoute.optimizationType !== 'fastest' 
      ? fastestRoute.totalDuration - recommendedRoute.totalDuration 
      : undefined,
    money: recommendedRoute.optimizationType !== 'cheapest'
      ? recommendedRoute.totalPrice - cheapestRoute.totalPrice
      : cheapestRoute.totalPrice,
  };

  const optimizationNotes: string[] = [
    `${routes.length} route options analyzed`,
    `Best value: Save $${Math.abs(routes[0].totalPrice - cheapestRoute.totalPrice)} vs budget option`,
    `Eco option saves ${Math.round(fastestRoute.totalCarbonEmission - routes[3].totalCarbonEmission)}kg CO₂`,
  ];

  console.log('[RouteOptimization] Routes generated:', routes.length);

  return {
    routes,
    recommendedRoute,
    optimizationNotes,
    generatedAt: Date.now(),
  };
}

function calculateDistance(
  coord1: { lat: number; lng: number },
  coord2: { lat: number; lng: number }
): number {
  const R = 6371;
  const dLat = toRad(coord2.lat - coord1.lat);
  const dLon = toRad(coord2.lng - coord1.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coord1.lat)) * Math.cos(toRad(coord2.lat)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}min`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function getTransportIcon(type: TransportOption['type']): string {
  switch (type) {
    case 'flight': return '✈️';
    case 'train': return '🚄';
    case 'bus': return '🚌';
    case 'ferry': return '⛴️';
    case 'car': return '🚗';
    case 'transfer': return '🚐';
    default: return '🚀';
  }
}
