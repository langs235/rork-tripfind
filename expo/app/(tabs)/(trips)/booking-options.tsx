import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Star, Check, ChevronRight, Shield, ExternalLink, Wifi, Coffee, Info, Plane, Hotel, Calendar, DollarSign, Activity, Car, Clock } from 'lucide-react-native';

const HOTEL_OPTIONS = [
  {
    id: 'h1',
    name: 'Santorini Heights Resort',
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600',
    rating: 4.8,
    reviews: 2847,
    pricePerNight: '$285',
    totalPrice: '$1,995',
    provider: 'Booking.com',
    providerLogo: 'https://logo.clearbit.com/booking.com',
    bestFor: ['Couples', 'Views', 'Pool'],
    amenities: ['Free WiFi', 'Breakfast', 'Pool', 'Spa'],
    verified: true,
  },
  {
    id: 'h2',
    name: 'Oia Cave Suites',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=600',
    rating: 4.9,
    reviews: 1623,
    pricePerNight: '$420',
    totalPrice: '$2,940',
    provider: 'Expedia',
    providerLogo: 'https://logo.clearbit.com/expedia.com',
    bestFor: ['Luxury', 'Romance', 'Instagram'],
    amenities: ['Free WiFi', 'Breakfast', 'Private Terrace', 'Hot Tub'],
    verified: true,
  },
  {
    id: 'h3',
    name: 'Fira Blue Horizon',
    image: 'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?w=600',
    rating: 4.5,
    reviews: 892,
    pricePerNight: '$165',
    totalPrice: '$1,155',
    provider: 'Hotels.com',
    providerLogo: 'https://logo.clearbit.com/hotels.com',
    bestFor: ['Budget', 'Location', 'Value'],
    amenities: ['Free WiFi', 'AC', 'Kitchen'],
    verified: true,
  },
];

const EXPERIENCE_OPTIONS = [
  {
    id: 'e1',
    name: 'Sunset Catamaran Cruise',
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600',
    rating: 4.9,
    reviews: 3421,
    price: '$125',
    duration: '5 hours',
    provider: 'Viator',
    providerLogo: 'https://logo.clearbit.com/viator.com',
    bestFor: ['Romance', 'Photography', 'Must-Do'],
    includes: ['Dinner', 'Drinks', 'Snorkeling'],
  },
  {
    id: 'e2',
    name: 'Wine Tasting Tour',
    image: 'https://images.unsplash.com/photo-1474722883778-792e7990302f?w=600',
    rating: 4.7,
    reviews: 1847,
    price: '$85',
    duration: '4 hours',
    provider: 'GetYourGuide',
    providerLogo: 'https://logo.clearbit.com/getyourguide.com',
    bestFor: ['Foodies', 'Culture', 'Local'],
    includes: ['5 Wineries', 'Transport', 'Guide'],
  },
];

const FLIGHT_OPTIONS = [
  {
    id: 'f1',
    airline: 'Aegean Airlines',
    image: 'https://images.unsplash.com/photo-1436491865332-7a61a109db05?w=600',
    rating: 4.6,
    reviews: 5240,
    price: '$420',
    route: 'ATH → JTR',
    departure: '08:30',
    arrival: '09:15',
    duration: '45 min',
    stops: 'Direct',
    provider: 'Skyscanner',
    providerLogo: 'https://logo.clearbit.com/skyscanner.com',
    bestFor: ['Direct', 'Reliable', 'Best Value'],
    class: 'Economy',
  },
  {
    id: 'f2',
    airline: 'Olympic Air',
    image: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=600',
    rating: 4.3,
    reviews: 2180,
    price: '$385',
    route: 'ATH → JTR',
    departure: '14:00',
    arrival: '14:50',
    duration: '50 min',
    stops: 'Direct',
    provider: 'Kayak',
    providerLogo: 'https://logo.clearbit.com/kayak.com',
    bestFor: ['Budget', 'Afternoon', 'Flexible'],
    class: 'Economy',
  },
  {
    id: 'f3',
    airline: 'Sky Express',
    image: 'https://images.unsplash.com/photo-1529074963764-98f45c47344b?w=600',
    rating: 4.1,
    reviews: 1340,
    price: '$310',
    route: 'ATH → JTR',
    departure: '19:15',
    arrival: '20:05',
    duration: '50 min',
    stops: 'Direct',
    provider: 'Google Flights',
    providerLogo: 'https://logo.clearbit.com/google.com',
    bestFor: ['Cheapest', 'Evening', 'Quick'],
    class: 'Economy',
  },
];

const TRANSPORT_OPTIONS = [
  {
    id: 't1',
    name: 'Private Airport Transfer',
    image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0afe?w=600',
    rating: 4.8,
    reviews: 1890,
    price: '$45',
    type: 'Private car',
    duration: '20 min',
    provider: 'GetTransfer',
    providerLogo: 'https://logo.clearbit.com/gettransfer.com',
    bestFor: ['Comfort', 'Direct', 'Meet & Greet'],
    includes: ['Door-to-door', 'Luggage included', 'Free cancellation'],
  },
  {
    id: 't2',
    name: 'ATV / Quad Rental',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600',
    rating: 4.6,
    reviews: 2430,
    price: '$35/day',
    type: 'Self-drive',
    duration: 'Full day',
    provider: 'Rentalcars',
    providerLogo: 'https://logo.clearbit.com/rentalcars.com',
    bestFor: ['Freedom', 'Adventure', 'Popular'],
    includes: ['Insurance', 'Helmet', 'Map'],
  },
  {
    id: 't3',
    name: 'Bus Day Pass',
    image: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600',
    rating: 4.2,
    reviews: 980,
    price: '$12/day',
    type: 'Public transport',
    duration: 'Unlimited',
    provider: 'KTEL Santorini',
    providerLogo: 'https://logo.clearbit.com/ktel.org',
    bestFor: ['Budget', 'Easy', 'Scenic'],
    includes: ['All routes', 'Hop on/off', 'No booking needed'],
  },
];

export default function BookingOptionsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tripId?: string; destination?: string; budget?: string; duration?: string }>();
  const [selectedHotel, setSelectedHotel] = useState<string | null>(null);
  const [selectedExperiences, setSelectedExperiences] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'hotels' | 'experiences' | 'flights' | 'transport'>('overview');
  const [selectedFlight, setSelectedFlight] = useState<string | null>(null);
  const [selectedTransport, setSelectedTransport] = useState<string[]>([]);

  const toggleTransport = (id: string) => {
    setSelectedTransport(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const toggleExperience = (id: string) => {
    setSelectedExperiences(prev => 
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    );
  };

  const handleBook = (providerId: string, itemId: string) => {
    router.push({
      pathname: '/(tabs)/(trips)/booking-redirect',
      params: { tripId: params.tripId, providerId, itemId }
    });
  };

  const renderHotelCard = (hotel: typeof HOTEL_OPTIONS[0]) => (
    <TouchableOpacity
      key={hotel.id}
      style={[styles.optionCard, selectedHotel === hotel.id && styles.optionCardSelected]}
      activeOpacity={0.95}
      onPress={() => setSelectedHotel(hotel.id)}
    >
      <Image source={{ uri: hotel.image }} style={styles.optionImage} />
      
      <View style={styles.optionContent}>
        <View style={styles.optionHeader}>
          <View style={styles.optionTitleRow}>
            <Text style={styles.optionName}>{hotel.name}</Text>
            {hotel.verified && (
              <View style={styles.verifiedBadge}>
                <Shield size={10} color="#10B981" />
              </View>
            )}
          </View>
          <View style={styles.ratingRow}>
            <Star size={14} color="#FBBF24" fill="#FBBF24" />
            <Text style={styles.ratingText}>{hotel.rating}</Text>
            <Text style={styles.reviewCount}>({hotel.reviews.toLocaleString()} reviews)</Text>
          </View>
        </View>

        <View style={styles.bestForRow}>
          {hotel.bestFor.map((tag, idx) => (
            <View key={idx} style={styles.bestForTag}>
              <Text style={styles.bestForText}>{tag}</Text>
            </View>
          ))}
        </View>

        <View style={styles.amenitiesRow}>
          {hotel.amenities.slice(0, 4).map((amenity, idx) => (
            <View key={idx} style={styles.amenityItem}>
              {amenity === 'Free WiFi' && <Wifi size={12} color="#6B7280" />}
              {amenity === 'Breakfast' && <Coffee size={12} color="#6B7280" />}
              {amenity === 'Pool' && <Text style={styles.amenityEmoji}>🏊</Text>}
              {amenity === 'Spa' && <Text style={styles.amenityEmoji}>💆</Text>}
              {!['Free WiFi', 'Breakfast', 'Pool', 'Spa'].includes(amenity) && (
                <Check size={12} color="#6B7280" />
              )}
              <Text style={styles.amenityText}>{amenity}</Text>
            </View>
          ))}
        </View>

        <View style={styles.priceRow}>
          <View style={styles.priceInfo}>
            <Text style={styles.pricePerNight}>{hotel.pricePerNight}</Text>
            <Text style={styles.priceLabel}>/night</Text>
          </View>
          <View style={styles.totalPriceInfo}>
            <Text style={styles.totalLabel}>7 nights total:</Text>
            <Text style={styles.totalPrice}>{hotel.totalPrice}</Text>
          </View>
        </View>

        <View style={styles.providerRow}>
          <View style={styles.providerInfo}>
            <Image source={{ uri: hotel.providerLogo }} style={styles.providerLogo} />
            <Text style={styles.providerName}>via {hotel.provider}</Text>
          </View>
          <TouchableOpacity 
            style={styles.bookButton}
            onPress={() => handleBook(hotel.provider, hotel.id)}
          >
            <Text style={styles.bookButtonText}>Book</Text>
            <ExternalLink size={14} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {selectedHotel === hotel.id && (
        <View style={styles.selectedIndicator}>
          <Check size={16} color="#fff" />
        </View>
      )}
    </TouchableOpacity>
  );

  const renderExperienceCard = (exp: typeof EXPERIENCE_OPTIONS[0]) => (
    <TouchableOpacity
      key={exp.id}
      style={[styles.optionCard, selectedExperiences.includes(exp.id) && styles.optionCardSelected]}
      activeOpacity={0.95}
      onPress={() => toggleExperience(exp.id)}
    >
      <Image source={{ uri: exp.image }} style={styles.optionImage} />
      
      <View style={styles.optionContent}>
        <View style={styles.optionHeader}>
          <Text style={styles.optionName}>{exp.name}</Text>
          <View style={styles.ratingRow}>
            <Star size={14} color="#FBBF24" fill="#FBBF24" />
            <Text style={styles.ratingText}>{exp.rating}</Text>
            <Text style={styles.reviewCount}>({exp.reviews.toLocaleString()})</Text>
          </View>
        </View>

        <View style={styles.bestForRow}>
          {exp.bestFor.map((tag, idx) => (
            <View key={idx} style={styles.bestForTag}>
              <Text style={styles.bestForText}>{tag}</Text>
            </View>
          ))}
        </View>

        <View style={styles.includesRow}>
          <Text style={styles.includesLabel}>Includes: </Text>
          <Text style={styles.includesText}>{exp.includes.join(' • ')}</Text>
        </View>

        <View style={styles.priceRow}>
          <View style={styles.priceInfo}>
            <Text style={styles.pricePerNight}>{exp.price}</Text>
            <Text style={styles.priceLabel}>/person • {exp.duration}</Text>
          </View>
        </View>

        <View style={styles.providerRow}>
          <View style={styles.providerInfo}>
            <Image source={{ uri: exp.providerLogo }} style={styles.providerLogo} />
            <Text style={styles.providerName}>via {exp.provider}</Text>
          </View>
          <TouchableOpacity 
            style={styles.bookButton}
            onPress={() => handleBook(exp.provider, exp.id)}
          >
            <Text style={styles.bookButtonText}>Book</Text>
            <ExternalLink size={14} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {selectedExperiences.includes(exp.id) && (
        <View style={styles.selectedIndicator}>
          <Check size={16} color="#fff" />
        </View>
      )}
    </TouchableOpacity>
  );

  const tripTitle = params.destination ?? 'Your Trip';
  const tripBudget = params.budget ?? '$2,500';
  const tripDuration = params.duration ? `${params.duration} days` : '7 days';

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Book My Trip' }} />
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll} contentContainerStyle={styles.tabs}>
        {(['overview', 'hotels', 'experiences', 'flights', 'transport'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'overview' && (
          <View style={styles.overviewSection}>
            <View style={styles.overviewHeader}>
              <Text style={styles.overviewTitle}>{tripTitle}</Text>
              <View style={styles.overviewMeta}>
                <View style={styles.overviewMetaItem}>
                  <Calendar size={14} color="#6B7280" />
                  <Text style={styles.overviewMetaText}>{tripDuration}</Text>
                </View>
                <View style={styles.overviewMetaItem}>
                  <DollarSign size={14} color="#6B7280" />
                  <Text style={styles.overviewMetaText}>{tripBudget} estimated</Text>
                </View>
              </View>
            </View>

            <View style={styles.overviewTotalCard}>
              <Text style={styles.overviewTotalLabel}>Estimated Total</Text>
              <Text style={styles.overviewTotalValue}>{tripBudget}</Text>
            </View>

            <View style={styles.bookingSections}>
              <TouchableOpacity style={styles.bookingCategoryCard} onPress={() => setActiveTab('hotels')} activeOpacity={0.8}>
                <View style={[styles.bookingCategoryIcon, { backgroundColor: '#EFF6FF' }]}>
                  <Hotel size={20} color="#3B82F6" />
                </View>
                <View style={styles.bookingCategoryContent}>
                  <Text style={styles.bookingCategoryTitle}>Accommodation</Text>
                  <Text style={styles.bookingCategoryDesc}>{HOTEL_OPTIONS.length} options available</Text>
                </View>
                <View style={styles.bookingCategoryAction}>
                  <Text style={styles.bookingCategoryPrice}>from $165/night</Text>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.bookingCategoryCard} onPress={() => setActiveTab('experiences')} activeOpacity={0.8}>
                <View style={[styles.bookingCategoryIcon, { backgroundColor: '#FEF3C7' }]}>
                  <Activity size={20} color="#F59E0B" />
                </View>
                <View style={styles.bookingCategoryContent}>
                  <Text style={styles.bookingCategoryTitle}>Activities</Text>
                  <Text style={styles.bookingCategoryDesc}>{EXPERIENCE_OPTIONS.length} experiences</Text>
                </View>
                <View style={styles.bookingCategoryAction}>
                  <Text style={styles.bookingCategoryPrice}>from $85/person</Text>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.bookingCategoryCard} onPress={() => setActiveTab('flights')} activeOpacity={0.8}>
                <View style={[styles.bookingCategoryIcon, { backgroundColor: '#DBEAFE' }]}>
                  <Plane size={20} color="#3B82F6" />
                </View>
                <View style={styles.bookingCategoryContent}>
                  <Text style={styles.bookingCategoryTitle}>Flights</Text>
                  <Text style={styles.bookingCategoryDesc}>{FLIGHT_OPTIONS.length} options available</Text>
                </View>
                <View style={styles.bookingCategoryAction}>
                  <Text style={styles.bookingCategoryPrice}>from $310</Text>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.bookingCategoryCard} onPress={() => setActiveTab('transport')} activeOpacity={0.8}>
                <View style={[styles.bookingCategoryIcon, { backgroundColor: '#FEF3C7' }]}>
                  <Car size={20} color="#D97706" />
                </View>
                <View style={styles.bookingCategoryContent}>
                  <Text style={styles.bookingCategoryTitle}>Local Transport</Text>
                  <Text style={styles.bookingCategoryDesc}>{TRANSPORT_OPTIONS.length} options available</Text>
                </View>
                <View style={styles.bookingCategoryAction}>
                  <Text style={styles.bookingCategoryPrice}>from $12/day</Text>
                  <ChevronRight size={16} color="#9CA3AF" />
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.whatIncludedSection}>
              <Text style={styles.whatIncludedTitle}>What's bookable now</Text>
              <View style={styles.whatIncludedList}>
                <View style={styles.whatIncludedItem}>
                  <Check size={14} color="#10B981" />
                  <Text style={styles.whatIncludedText}>Hotels & accommodation via partners</Text>
                </View>
                <View style={styles.whatIncludedItem}>
                  <Check size={14} color="#10B981" />
                  <Text style={styles.whatIncludedText}>Tours & activities via verified providers</Text>
                </View>
                <View style={styles.whatIncludedItem}>
                  <Check size={14} color="#10B981" />
                  <Text style={styles.whatIncludedText}>Flights via partner search engines</Text>
                </View>
                <View style={styles.whatIncludedItem}>
                  <Check size={14} color="#10B981" />
                  <Text style={styles.whatIncludedText}>Local transport & transfers</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        <View style={styles.trustBanner}>
          <Shield size={16} color="#10B981" />
          <Text style={styles.trustText}>
            All partners are verified. Prices are estimates and may vary.
          </Text>
        </View>

        {activeTab === 'hotels' && (
          <View style={styles.optionsList}>
            {HOTEL_OPTIONS.map(renderHotelCard)}
          </View>
        )}

        {activeTab === 'experiences' && (
          <View style={styles.optionsList}>
            {EXPERIENCE_OPTIONS.map(renderExperienceCard)}
          </View>
        )}

        {activeTab === 'flights' && (
          <View style={styles.optionsList}>
            {FLIGHT_OPTIONS.map((flight) => (
              <TouchableOpacity
                key={flight.id}
                style={[styles.optionCard, selectedFlight === flight.id && styles.optionCardSelected]}
                activeOpacity={0.95}
                onPress={() => setSelectedFlight(flight.id)}
              >
                <Image source={{ uri: flight.image }} style={styles.optionImage} />

                <View style={styles.optionContent}>
                  <View style={styles.optionHeader}>
                    <View style={styles.optionTitleRow}>
                      <Text style={styles.optionName}>{flight.airline}</Text>
                    </View>
                    <View style={styles.ratingRow}>
                      <Star size={14} color="#FBBF24" fill="#FBBF24" />
                      <Text style={styles.ratingText}>{flight.rating}</Text>
                      <Text style={styles.reviewCount}>({flight.reviews.toLocaleString()})</Text>
                    </View>
                  </View>

                  <View style={styles.flightRouteRow}>
                    <View style={styles.flightTimeBlock}>
                      <Text style={styles.flightTime}>{flight.departure}</Text>
                      <Text style={styles.flightRouteLabel}>{flight.route.split(' → ')[0]}</Text>
                    </View>
                    <View style={styles.flightDurationBlock}>
                      <View style={styles.flightLine} />
                      <Plane size={14} color="#6B4EFF" />
                      <View style={styles.flightLine} />
                    </View>
                    <View style={[styles.flightTimeBlock, { alignItems: 'flex-end' as const }]}>
                      <Text style={styles.flightTime}>{flight.arrival}</Text>
                      <Text style={styles.flightRouteLabel}>{flight.route.split(' → ')[1]}</Text>
                    </View>
                  </View>
                  <View style={styles.flightMetaRow}>
                    <View style={styles.flightMetaItem}>
                      <Clock size={12} color="#6B7280" />
                      <Text style={styles.flightMetaText}>{flight.duration}</Text>
                    </View>
                    <Text style={styles.flightMetaDot}>·</Text>
                    <Text style={styles.flightMetaText}>{flight.stops}</Text>
                    <Text style={styles.flightMetaDot}>·</Text>
                    <Text style={styles.flightMetaText}>{flight.class}</Text>
                  </View>

                  <View style={styles.bestForRow}>
                    {flight.bestFor.map((tag, idx) => (
                      <View key={idx} style={styles.bestForTag}>
                        <Text style={styles.bestForText}>{tag}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.priceRow}>
                    <View style={styles.priceInfo}>
                      <Text style={styles.pricePerNight}>{flight.price}</Text>
                      <Text style={styles.priceLabel}>/person round-trip</Text>
                    </View>
                  </View>

                  <View style={styles.providerRow}>
                    <View style={styles.providerInfo}>
                      <Image source={{ uri: flight.providerLogo }} style={styles.providerLogo} />
                      <Text style={styles.providerName}>via {flight.provider}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.bookButton}
                      onPress={() => handleBook(flight.provider, flight.id)}
                    >
                      <Text style={styles.bookButtonText}>Book</Text>
                      <ExternalLink size={14} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>

                {selectedFlight === flight.id && (
                  <View style={styles.selectedIndicator}>
                    <Check size={16} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {activeTab === 'transport' && (
          <View style={styles.optionsList}>
            {TRANSPORT_OPTIONS.map((transport) => (
              <TouchableOpacity
                key={transport.id}
                style={[styles.optionCard, selectedTransport.includes(transport.id) && styles.optionCardSelected]}
                activeOpacity={0.95}
                onPress={() => toggleTransport(transport.id)}
              >
                <Image source={{ uri: transport.image }} style={styles.optionImage} />

                <View style={styles.optionContent}>
                  <View style={styles.optionHeader}>
                    <Text style={styles.optionName}>{transport.name}</Text>
                    <View style={styles.ratingRow}>
                      <Star size={14} color="#FBBF24" fill="#FBBF24" />
                      <Text style={styles.ratingText}>{transport.rating}</Text>
                      <Text style={styles.reviewCount}>({transport.reviews.toLocaleString()})</Text>
                    </View>
                  </View>

                  <View style={styles.bestForRow}>
                    {transport.bestFor.map((tag, idx) => (
                      <View key={idx} style={styles.bestForTag}>
                        <Text style={styles.bestForText}>{tag}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.includesRow}>
                    <Text style={styles.includesLabel}>Includes: </Text>
                    <Text style={styles.includesText}>{transport.includes.join(' • ')}</Text>
                  </View>

                  <View style={styles.flightMetaRow}>
                    <View style={styles.flightMetaItem}>
                      <Car size={12} color="#6B7280" />
                      <Text style={styles.flightMetaText}>{transport.type}</Text>
                    </View>
                    <Text style={styles.flightMetaDot}>·</Text>
                    <View style={styles.flightMetaItem}>
                      <Clock size={12} color="#6B7280" />
                      <Text style={styles.flightMetaText}>{transport.duration}</Text>
                    </View>
                  </View>

                  <View style={styles.priceRow}>
                    <View style={styles.priceInfo}>
                      <Text style={styles.pricePerNight}>{transport.price}</Text>
                    </View>
                  </View>

                  <View style={styles.providerRow}>
                    <View style={styles.providerInfo}>
                      <Image source={{ uri: transport.providerLogo }} style={styles.providerLogo} />
                      <Text style={styles.providerName}>via {transport.provider}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.bookButton}
                      onPress={() => handleBook(transport.provider, transport.id)}
                    >
                      <Text style={styles.bookButtonText}>Book</Text>
                      <ExternalLink size={14} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>

                {selectedTransport.includes(transport.id) && (
                  <View style={styles.selectedIndicator}>
                    <Check size={16} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.disclaimer}>
          <Info size={14} color="#9CA3AF" />
          <Text style={styles.disclaimerText}>
            TripFind may earn a commission from bookings at no extra cost to you. 
            Final prices are confirmed on the provider's website.
          </Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  overviewSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 16,
  },
  overviewHeader: {
    gap: 8,
  },
  overviewTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#1A1A1A',
    letterSpacing: -0.4,
  },
  overviewMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  overviewMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  overviewMetaText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  overviewTotalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  overviewTotalLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  overviewTotalValue: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#1A1A1A',
  },
  bookingSections: {
    gap: 10,
  },
  bookingCategoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 14,
  },
  bookingCategoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookingCategoryContent: {
    flex: 1,
  },
  bookingCategoryTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1A1A1A',
    marginBottom: 2,
  },
  bookingCategoryDesc: {
    fontSize: 12,
    color: '#6B7280',
  },
  bookingCategoryAction: {
    alignItems: 'flex-end',
    gap: 2,
  },
  bookingCategoryPrice: {
    fontSize: 12,
    color: '#6B4EFF',
    fontWeight: '600' as const,
  },
  unavailableBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  unavailableText: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '600' as const,
  },
  whatIncludedSection: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  whatIncludedTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1A1A1A',
    marginBottom: 12,
  },
  whatIncludedList: {
    gap: 8,
  },
  whatIncludedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  whatIncludedText: {
    fontSize: 13,
    color: '#374151',
    flex: 1,
  },
  tabsScroll: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    flexGrow: 0,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#1A1A1A',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  tabTextActive: {
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  trustBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    margin: 20,
    padding: 14,
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  trustText: {
    flex: 1,
    fontSize: 13,
    color: '#065F46',
    lineHeight: 18,
  },
  optionsList: {
    paddingHorizontal: 20,
    gap: 16,
  },
  optionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionCardSelected: {
    borderColor: '#6B4EFF',
  },
  optionImage: {
    width: '100%',
    height: 160,
  },
  optionContent: {
    padding: 16,
  },
  optionHeader: {
    marginBottom: 10,
  },
  optionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  optionName: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: '#1A1A1A',
    flex: 1,
  },
  verifiedBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1A1A1A',
  },
  reviewCount: {
    fontSize: 13,
    color: '#6B7280',
  },
  bestForRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  bestForTag: {
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bestForText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#6B4EFF',
  },
  amenitiesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 14,
  },
  amenityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  amenityEmoji: {
    fontSize: 12,
  },
  amenityText: {
    fontSize: 12,
    color: '#6B7280',
  },
  includesRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  includesLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#1A1A1A',
  },
  includesText: {
    fontSize: 13,
    color: '#6B7280',
    flex: 1,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  priceInfo: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  pricePerNight: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#1A1A1A',
  },
  priceLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginLeft: 4,
  },
  totalPriceInfo: {
    alignItems: 'flex-end',
  },
  totalLabel: {
    fontSize: 11,
    color: '#6B7280',
  },
  totalPrice: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#1A1A1A',
  },
  providerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  providerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  providerLogo: {
    width: 20,
    height: 20,
    borderRadius: 4,
  },
  providerName: {
    fontSize: 13,
    color: '#6B7280',
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#6B4EFF',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  bookButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#fff',
  },
  selectedIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#6B4EFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    margin: 20,
    padding: 14,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
  flightRouteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingVertical: 8,
  },
  flightTimeBlock: {
    alignItems: 'flex-start',
  },
  flightTime: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1A1A1A',
  },
  flightRouteLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  flightDurationBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginHorizontal: 12,
  },
  flightLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#D1D5DB',
  },
  flightMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  flightMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  flightMetaText: {
    fontSize: 12,
    color: '#6B7280',
  },
  flightMetaDot: {
    fontSize: 12,
    color: '#D1D5DB',
  },
});
