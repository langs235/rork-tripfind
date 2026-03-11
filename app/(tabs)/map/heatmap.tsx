import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { 
  Search, 
  Filter, 
  DollarSign, 
  ChevronDown, 
  Heart, 
  Users,
  MapPin,
  Map,
  List,
  Grid3X3,
  Info,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';
const SIDEBAR_WIDTH = isWeb ? 320 : width;

interface Trip {
  id: string;
  title: string;
  image: string;
  days: string;
  description: string;
  tags: string[];
  rating: number;
  likes: number;
  comments: number;
  pricePerDay: string;
  latitude: number;
  longitude: number;
  markerColor: string;
}

const MOCK_TRIPS: Trip[] = [
  {
    id: '1',
    title: 'Bali Temple Hopping',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400',
    days: '5 days',
    description: 'Cultural immersion',
    tags: ['Cultural', 'Adventure'],
    rating: 4.8,
    likes: 89,
    comments: 23,
    pricePerDay: '$45/day',
    latitude: -8.4095,
    longitude: 115.1889,
    markerColor: '#4CAF50',
  },
  {
    id: '2',
    title: 'Iceland Aurora Chase',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=400',
    days: '6 days',
    description: 'Northern lights',
    tags: ['Nature', 'Photography'],
    rating: 4.9,
    likes: 234,
    comments: 67,
    pricePerDay: '$120/day',
    latitude: 64.9631,
    longitude: -19.0208,
    markerColor: '#9B59B6',
  },
  {
    id: '3',
    title: 'Tokyo Food Adventure',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400',
    days: '7 days',
    description: 'Culinary exploration',
    tags: ['Food', 'Urban'],
    rating: 4.9,
    likes: 156,
    comments: 45,
    pricePerDay: '$85/day',
    latitude: 35.6762,
    longitude: 139.6503,
    markerColor: '#E74C3C',
  },
  {
    id: '4',
    title: 'Thailand Beach Paradise',
    image: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=400',
    days: '8 days',
    description: 'Island hopping',
    tags: ['Beach', 'Relaxing'],
    rating: 4.7,
    likes: 178,
    comments: 52,
    pricePerDay: '$55/day',
    latitude: 7.9519,
    longitude: 98.3381,
    markerColor: '#F39C12',
  },
];

const VIBE_OPTIONS = ['Adventure', 'Relaxing', 'Cultural'];

export default function MapHeatmapScreen() {
  const _router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVibes, setSelectedVibes] = useState<string[]>(['Adventure']);
  const [budgetRange, _setBudgetRange] = useState<[number, number]>([50, 300]);
  const [showDurationDropdown, setShowDurationDropdown] = useState(false);
  const [selectedDuration, _setSelectedDuration] = useState('Any duration');
  const [viewMode, setViewMode] = useState<'map' | 'list' | 'grid'>('map');

  const toggleVibe = useCallback((vibe: string) => {
    setSelectedVibes(prev => 
      prev.includes(vibe) ? prev.filter(v => v !== vibe) : [...prev, vibe]
    );
  }, []);

  const renderTripCard = useCallback((trip: Trip) => (
    <TouchableOpacity key={trip.id} style={styles.tripCard}>
      <View style={styles.tripImageContainer}>
        <Image source={{ uri: trip.image }} style={styles.tripImage} />
        <View style={styles.priceBadge}>
          <Text style={styles.priceBadgeText}>{trip.pricePerDay}</Text>
        </View>
      </View>
      <View style={styles.tripContent}>
        <View style={styles.tripHeader}>
          <Text style={styles.tripTitle} numberOfLines={1}>{trip.title}</Text>
          <Text style={styles.tripRating}>⭐ {trip.rating}</Text>
        </View>
        <Text style={styles.tripDays}>{trip.days} • {trip.description}</Text>
        <View style={styles.tripTags}>
          {trip.tags.map((tag, idx) => (
            <View key={idx} style={[styles.tag, { backgroundColor: getTagColor(tag) }]}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
        <View style={styles.tripStats}>
          <View style={styles.statItem}>
            <Heart size={12} color="#999" />
            <Text style={styles.statText}>{trip.likes}</Text>
          </View>
          <View style={styles.statItem}>
            <Users size={12} color="#999" />
            <Text style={styles.statText}>{trip.comments}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  ), []);

  const renderSidebar = () => (
    <View style={styles.sidebar}>
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>T</Text>
          </View>
          <Text style={styles.brandName}>TripFind</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Search size={16} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search destinations..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.budgetViewBanner}>
        <View style={styles.budgetViewHeader}>
          <DollarSign size={16} color="#4CAF50" />
          <Text style={styles.budgetViewTitle}>Budget View</Text>
          <View style={styles.betaBadge}>
            <Text style={styles.betaText}>BETA</Text>
          </View>
        </View>
        <Text style={styles.budgetViewDescription}>
          View budget-friendly destinations and compare daily costs across locations
        </Text>
      </View>

      <ScrollView style={styles.filtersScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Filters</Text>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Vibe</Text>
          <View style={styles.pillsRow}>
            {VIBE_OPTIONS.map(vibe => (
              <TouchableOpacity
                key={vibe}
                style={[styles.pill, selectedVibes.includes(vibe) && styles.pillSelected]}
                onPress={() => toggleVibe(vibe)}
              >
                <Text style={[styles.pillText, selectedVibes.includes(vibe) && styles.pillTextSelected]}>
                  {vibe}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Budget Range</Text>
          <View style={styles.budgetRow}>
            <View style={[styles.budgetPill, styles.budgetPillSelected]}>
              <Text style={styles.budgetPillText}>${budgetRange[0]}</Text>
            </View>
            <View style={styles.budgetPill}>
              <Text style={styles.budgetPillTextInactive}>${budgetRange[1]}</Text>
            </View>
          </View>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Duration</Text>
          <TouchableOpacity 
            style={styles.dropdown}
            onPress={() => setShowDurationDropdown(!showDurationDropdown)}
          >
            <Text style={styles.dropdownText}>{selectedDuration}</Text>
            <ChevronDown size={16} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.tripsSection}>
          <View style={styles.tripsSectionHeader}>
            <Text style={styles.tripsTitle}>Found 24 trips</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>see all →</Text>
            </TouchableOpacity>
          </View>
          {MOCK_TRIPS.map(renderTripCard)}
        </View>
      </ScrollView>
    </View>
  );

  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);

  const getMarkerPosition = (lat: number, lng: number) => {
    const x = ((lng + 180) / 360) * 100;
    const y = ((90 - lat) / 180) * 100;
    return { left: `${x}%` as const, top: `${y}%` as const };
  };

  const getBudgetColor = (price: string) => {
    const num = parseInt(price.replace(/[^0-9]/g, ''));
    if (num <= 50) return '#4CAF50';
    if (num <= 100) return '#F39C12';
    return '#E74C3C';
  };

  const renderMap = () => (
    <View style={styles.mapContainer}>
      <Image
        source={{ uri: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600' }}
        style={styles.mapImage}
        resizeMode="cover"
      />
      <View style={styles.mapOverlay} />
      
      {MOCK_TRIPS.map(trip => {
        const pos = getMarkerPosition(trip.latitude, trip.longitude);
        const budgetColor = getBudgetColor(trip.pricePerDay);
        return (
          <TouchableOpacity
            key={trip.id}
            style={[styles.mapMarker, { left: pos.left, top: pos.top }]}
            onPress={() => setSelectedTrip(selectedTrip?.id === trip.id ? null : trip)}
          >
            <View style={[styles.markerPulse, { backgroundColor: budgetColor + '40' }]} />
            <View style={[styles.markerDot, { backgroundColor: budgetColor }]}>
              <DollarSign size={10} color="#fff" />
            </View>
            <View style={[styles.priceTag, { backgroundColor: budgetColor }]}>
              <Text style={styles.priceTagText}>{trip.pricePerDay}</Text>
            </View>
          </TouchableOpacity>
        );
      })}

      {selectedTrip && (
        <View style={styles.tripPopup}>
          <Image source={{ uri: selectedTrip.image }} style={styles.popupImage} />
          <View style={styles.popupContent}>
            <Text style={styles.popupTitle}>{selectedTrip.title}</Text>
            <Text style={styles.popupSubtitle}>{selectedTrip.days} • {selectedTrip.description}</Text>
            <View style={styles.popupStats}>
              <Text style={styles.popupRating}>⭐ {selectedTrip.rating}</Text>
              <View style={[styles.popupPriceBadge, { backgroundColor: getBudgetColor(selectedTrip.pricePerDay) }]}>
                <Text style={styles.popupPriceText}>{selectedTrip.pricePerDay}</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      <View style={styles.mapControls}>
        <TouchableOpacity style={styles.mapControlButton}>
          <MapPin size={18} color="#6B4EFF" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.mapControlButton}>
          <Grid3X3 size={18} color="#6B4EFF" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.mapControlButton}>
          <Info size={18} color="#6B4EFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.budgetLegend}>
        <Text style={styles.legendTitle}>Daily Budget</Text>
        <View style={styles.legendItems}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
            <Text style={styles.legendText}>$0-50</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#F39C12' }]} />
            <Text style={styles.legendText}>$50-100</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#E74C3C' }]} />
            <Text style={styles.legendText}>$100+</Text>
          </View>
        </View>
      </View>

      <View style={styles.viewToggle}>
        <TouchableOpacity 
          style={[styles.viewToggleButton, viewMode === 'map' && styles.viewToggleActive]}
          onPress={() => setViewMode('map')}
        >
          <Map size={14} color={viewMode === 'map' ? '#fff' : '#666'} />
          <Text style={[styles.viewToggleText, viewMode === 'map' && styles.viewToggleTextActive]}>Map</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.viewToggleButton, viewMode === 'list' && styles.viewToggleActive]}
          onPress={() => setViewMode('list')}
        >
          <List size={14} color={viewMode === 'list' ? '#fff' : '#666'} />
          <Text style={[styles.viewToggleText, viewMode === 'list' && styles.viewToggleTextActive]}>List</Text>
        </TouchableOpacity>
      </View>


    </View>
  );

  const [showFilters, setShowFilters] = useState(false);

  return (
    <View style={styles.container}>
      {isWeb ? (
        <View style={styles.webLayout}>
          {renderSidebar()}
          {renderMap()}
        </View>
      ) : (
        <View style={styles.mobileLayout}>
          {renderMap()}
          <View style={[styles.mobilePanel, showFilters && styles.mobilePanelExpanded]}>
            <TouchableOpacity 
              style={styles.panelHandle} 
              onPress={() => setShowFilters(!showFilters)}
            >
              <View style={styles.handleBar} />
            </TouchableOpacity>
            <ScrollView 
              style={styles.panelContent} 
              showsVerticalScrollIndicator={false}
              scrollEnabled={showFilters}
            >
              <View style={styles.panelHeader}>
                <View style={styles.panelTitleRow}>
                  <DollarSign size={16} color="#4CAF50" />
                  <Text style={styles.panelTitle}>Budget View</Text>
                  <View style={styles.betaBadgeSmall}>
                    <Text style={styles.betaTextSmall}>BETA</Text>
                  </View>
                </View>
                <TouchableOpacity 
                  style={styles.filterButton}
                  onPress={() => setShowFilters(!showFilters)}
                >
                  <Filter size={14} color="#4CAF50" />
                </TouchableOpacity>
              </View>
              
              {!showFilters && (
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  style={styles.horizontalTrips}
                  contentContainerStyle={styles.horizontalTripsContent}
                >
                  {MOCK_TRIPS.map(trip => (
                    <TouchableOpacity key={trip.id} style={styles.horizontalTripCard}>
                      <Image source={{ uri: trip.image }} style={styles.horizontalTripImage} />
                      <View style={[styles.horizontalPriceBadge, { backgroundColor: getBudgetColor(trip.pricePerDay) }]}>
                        <Text style={styles.horizontalPriceText}>{trip.pricePerDay}</Text>
                      </View>
                      <View style={styles.horizontalTripInfo}>
                        <Text style={styles.horizontalTripTitle} numberOfLines={1}>{trip.title}</Text>
                        <Text style={styles.horizontalTripMeta}>{trip.days} • ⭐ {trip.rating}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
              
              {showFilters && (
                <>
                  <View style={styles.filterSection}>
                    <Text style={styles.filterLabel}>Vibe</Text>
                    <View style={styles.pillsRow}>
                      {VIBE_OPTIONS.map(vibe => (
                        <TouchableOpacity
                          key={vibe}
                          style={[styles.pill, selectedVibes.includes(vibe) && styles.pillSelected]}
                          onPress={() => toggleVibe(vibe)}
                        >
                          <Text style={[styles.pillText, selectedVibes.includes(vibe) && styles.pillTextSelected]}>
                            {vibe}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                  
                  <View style={styles.filterSection}>
                    <Text style={styles.filterLabel}>Budget Range</Text>
                    <View style={styles.budgetRow}>
                      <View style={[styles.budgetPill, styles.budgetPillSelected]}>
                        <Text style={styles.budgetPillText}>${budgetRange[0]}</Text>
                      </View>
                      <View style={styles.budgetPill}>
                        <Text style={styles.budgetPillTextInactive}>${budgetRange[1]}</Text>
                      </View>
                    </View>
                  </View>
                  
                  <View style={styles.tripsSection}>
                    {MOCK_TRIPS.map(renderTripCard)}
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
}

function getTagColor(tag: string): string {
  const colors: Record<string, string> = {
    Cultural: '#E8F5E9',
    Adventure: '#FFF3E0',
    Food: '#FCE4EC',
    Urban: '#E3F2FD',
    Nature: '#E8F5E9',
    Photography: '#F3E5F5',
    Beach: '#E0F7FA',
    Relaxing: '#FFF8E1',
  };
  return colors[tag] || '#F5F5F5';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  webLayout: {
    flex: 1,
    flexDirection: 'row',
  },
  mobileLayout: {
    flex: 1,
    position: 'relative',
  },
  mobilePanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  mobilePanelExpanded: {
    height: '70%',
  },
  panelHandle: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: '#DDD',
    borderRadius: 2,
  },
  panelContent: {
    flex: 1,
    paddingHorizontal: 16,
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  panelTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  panelTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#2E7D32',
  },
  betaBadgeSmall: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
  },
  betaTextSmall: {
    fontSize: 8,
    fontWeight: '700' as const,
    color: '#fff',
  },
  filterButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalTrips: {
    marginHorizontal: -16,
  },
  horizontalTripsContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  horizontalTripCard: {
    width: 140,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F0F0F0',
    position: 'relative',
  },
  horizontalTripImage: {
    width: '100%',
    height: 80,
  },
  horizontalPriceBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  horizontalPriceText: {
    fontSize: 9,
    fontWeight: '600' as const,
    color: '#fff',
  },
  horizontalTripInfo: {
    padding: 8,
  },
  horizontalTripTitle: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#1A1A1A',
    marginBottom: 2,
  },
  horizontalTripMeta: {
    fontSize: 10,
    color: '#666',
  },
  sidebar: {
    width: isWeb ? SIDEBAR_WIDTH : '100%',
    backgroundColor: '#fff',
    borderRightWidth: isWeb ? 1 : 0,
    borderRightColor: '#E5E5E5',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#6B4EFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: '#fff',
    fontWeight: '700' as const,
    fontSize: 16,
  },
  brandName: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1A1A1A',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    margin: 16,
    marginTop: 12,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1A1A1A',
  },
  budgetViewBanner: {
    backgroundColor: '#E8F5E9',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  budgetViewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  budgetViewTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#2E7D32',
  },
  betaBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  betaText: {
    fontSize: 9,
    fontWeight: '700' as const,
    color: '#fff',
  },
  budgetViewDescription: {
    fontSize: 11,
    color: '#4CAF50',
    lineHeight: 16,
  },
  filtersScroll: {
    flex: 1,
  },
  filterSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#666',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
  },
  pillSelected: {
    backgroundColor: '#6B4EFF',
  },
  pillText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500' as const,
  },
  pillTextSelected: {
    color: '#fff',
  },
  budgetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  budgetPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
  },
  budgetPillSelected: {
    backgroundColor: '#E8F5E9',
  },
  budgetPillText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600' as const,
  },
  budgetPillTextInactive: {
    fontSize: 12,
    color: '#999',
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownText: {
    fontSize: 13,
    color: '#1A1A1A',
  },
  tripsSection: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  tripsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tripsTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1A1A1A',
  },
  seeAllText: {
    fontSize: 12,
    color: '#6B4EFF',
  },
  tripCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  tripImageContainer: {
    position: 'relative',
  },
  tripImage: {
    width: 100,
    height: 100,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  priceBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#4CAF50',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priceBadgeText: {
    fontSize: 9,
    color: '#fff',
    fontWeight: '600' as const,
  },
  tripContent: {
    flex: 1,
    padding: 10,
  },
  tripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  tripTitle: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#1A1A1A',
    flex: 1,
  },
  tripRating: {
    fontSize: 11,
    color: '#666',
  },
  tripDays: {
    fontSize: 11,
    color: '#999',
    marginBottom: 6,
  },
  tripTags: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 6,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '500' as const,
    color: '#666',
  },
  tripStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 10,
    color: '#999',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  mobileMapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  mapControls: {
    position: 'absolute',
    top: 16,
    right: 16,
    gap: 8,
  },
  mapControlButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 8,
  },
  budgetLegend: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  legendTitle: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#1A1A1A',
    marginBottom: 8,
  },
  legendItems: {
    gap: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 10,
    color: '#666',
  },
  viewToggle: {
    position: 'absolute',
    bottom: 60,
    right: 16,
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  viewToggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 4,
  },
  viewToggleActive: {
    backgroundColor: '#6B4EFF',
  },
  viewToggleText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500' as const,
  },
  viewToggleTextActive: {
    color: '#fff',
  },

  mapImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  mapOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(76, 175, 80, 0.05)',
  },
  mapMarker: {
    position: 'absolute',
    alignItems: 'center',
    marginLeft: -16,
    marginTop: -16,
    zIndex: 10,
  },
  markerPulse: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    top: 0,
  },
  markerDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  priceTag: {
    marginTop: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  priceTagText: {
    fontSize: 9,
    fontWeight: '700' as const,
    color: '#fff',
  },
  tripPopup: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    flexDirection: 'row',
  },
  popupImage: {
    width: 100,
    height: 100,
  },
  popupContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  popupTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1A1A1A',
    marginBottom: 4,
  },
  popupSubtitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  popupStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  popupRating: {
    fontSize: 12,
    color: '#1A1A1A',
  },
  popupPriceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  popupPriceText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#fff',
  },
});
