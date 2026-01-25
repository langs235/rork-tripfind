import React, { useState, useCallback, useRef } from 'react';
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
  Animated,
  PanResponder,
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
  X,
  Map,
  List,
  Grid3X3,
  Star,
} from 'lucide-react-native';

const { width, height } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';
const SIDEBAR_WIDTH = isWeb ? 320 : width;

const PANEL_COLLAPSED = 180;
const PANEL_HALF = height * 0.45;
const PANEL_EXPANDED = height * 0.75;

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
  pricePerDay?: string;
  isPinned?: boolean;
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
    markerColor: '#FF6B6B',
  },
  {
    id: '2',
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
    markerColor: '#4ECDC4',
  },
  {
    id: '3',
    title: 'Iceland Aurora Chase',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=400',
    days: '6 days',
    description: 'Chasing northern lights',
    tags: ['Nature', 'Photography'],
    rating: 4.9,
    likes: 234,
    comments: 67,
    pricePerDay: '$120/day',
    isPinned: true,
    latitude: 64.9631,
    longitude: -19.0208,
    markerColor: '#9B59B6',
  },
  {
    id: '4',
    title: 'Santorini Romance',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400',
    days: '5 days',
    description: 'Romantic getaway',
    tags: ['Romantic', 'Beach'],
    rating: 4.7,
    likes: 178,
    comments: 52,
    pricePerDay: '$95/day',
    latitude: 36.3932,
    longitude: 25.4615,
    markerColor: '#E74C3C',
  },
  {
    id: '5',
    title: 'Great Barrier Reef Dive',
    image: 'https://images.unsplash.com/photo-1582967788606-a171c1080cb0?w=400',
    days: '4 days',
    description: 'Underwater adventure',
    tags: ['Adventure', 'Nature'],
    rating: 4.8,
    likes: 145,
    comments: 38,
    pricePerDay: '$110/day',
    latitude: -18.2871,
    longitude: 147.6992,
    markerColor: '#F39C12',
  },
];

const VIBE_OPTIONS = ['Adventure', 'Relaxing', 'Cultural', 'Nature'];
const TRAVEL_STYLES = ['Solo', 'Couple', 'Group', 'Family'];
const SEASONS = ['Summer', 'Winter', 'Spring', 'Fall'];

export default function MapSearchScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'filters' | 'budget'>('filters');
  const [selectedVibes, setSelectedVibes] = useState<string[]>(['Adventure']);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [selectedSeasons, setSelectedSeasons] = useState<string[]>([]);
  const [budgetRange, setBudgetRange] = useState<[number, number]>([50, 300]);
  const [showDurationDropdown, setShowDurationDropdown] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState('Any duration');
  const [viewMode, setViewMode] = useState<'map' | 'list' | 'grid'>('map');
  const [showActiveFilters, setShowActiveFilters] = useState(true);

  const toggleVibe = useCallback((vibe: string) => {
    setSelectedVibes(prev => 
      prev.includes(vibe) ? prev.filter(v => v !== vibe) : [...prev, vibe]
    );
  }, []);

  const toggleStyle = useCallback((style: string) => {
    setSelectedStyles(prev => 
      prev.includes(style) ? prev.filter(s => s !== style) : [...prev, style]
    );
  }, []);

  const toggleSeason = useCallback((season: string) => {
    setSelectedSeasons(prev => 
      prev.includes(season) ? prev.filter(s => s !== season) : [...prev, season]
    );
  }, []);

  const clearFilters = useCallback(() => {
    setSelectedVibes([]);
    setSelectedStyles([]);
    setSelectedSeasons([]);
    setBudgetRange([50, 300]);
    setSelectedDuration('Any duration');
  }, []);

  const openFiltersModal = useCallback(() => {
    router.push('/(tabs)/(map)/filters');
  }, [router]);

  const renderTripCard = useCallback((trip: Trip) => (
    <TouchableOpacity key={trip.id} style={styles.tripCard}>
      <View style={styles.tripImageContainer}>
        <Image source={{ uri: trip.image }} style={styles.tripImage} />
        {trip.isPinned && (
          <View style={styles.pinnedBadge}>
            <Text style={styles.pinnedText}>Pinned</Text>
          </View>
        )}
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
          {trip.pricePerDay && (
            <Text style={styles.priceText}>{trip.pricePerDay}</Text>
          )}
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

      <View style={styles.tabRow}>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'filters' && styles.activeTab]}
          onPress={() => setActiveTab('filters')}
        >
          <Filter size={14} color={activeTab === 'filters' ? '#fff' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'filters' && styles.activeTabText]}>Filters</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'budget' && styles.activeTab]}
          onPress={() => setActiveTab('budget')}
        >
          <DollarSign size={14} color={activeTab === 'budget' ? '#fff' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'budget' && styles.activeTabText]}>Budget</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.moreButton} onPress={openFiltersModal}>
          <Grid3X3 size={16} color="#666" />
        </TouchableOpacity>
      </View>

      {showActiveFilters && (selectedVibes.length > 0 || selectedStyles.length > 0) && (
        <View style={styles.activeFiltersSection}>
          <View style={styles.activeFiltersHeader}>
            <Text style={styles.sectionTitle}>Active Filters</Text>
            <TouchableOpacity onPress={clearFilters}>
              <Text style={styles.clearText}>clear all</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView style={styles.filtersScroll} showsVerticalScrollIndicator={false}>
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
          {showDurationDropdown && (
            <View style={styles.dropdownMenu}>
              {['Any duration', '1-3 days', '4-7 days', '1-2 weeks', '2+ weeks'].map(option => (
                <TouchableOpacity
                  key={option}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setSelectedDuration(option);
                    setShowDurationDropdown(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Travel Style</Text>
          <View style={styles.pillsRow}>
            {TRAVEL_STYLES.map(style => (
              <TouchableOpacity
                key={style}
                style={[styles.pill, selectedStyles.includes(style) && styles.pillSelected]}
                onPress={() => toggleStyle(style)}
              >
                <Text style={[styles.pillText, selectedStyles.includes(style) && styles.pillTextSelected]}>
                  {style}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Seasons</Text>
          <View style={styles.pillsRow}>
            {SEASONS.map(season => (
              <TouchableOpacity
                key={season}
                style={[styles.pill, selectedSeasons.includes(season) && styles.pillSelected]}
                onPress={() => toggleSeason(season)}
              >
                <Text style={[styles.pillText, selectedSeasons.includes(season) && styles.pillTextSelected]}>
                  {season}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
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
    return { left: `${x}%`, top: `${y}%` };
  };

  const renderMap = () => (
    <View style={styles.mapContainer}>
      <Animated.View
        style={[
          styles.mapPanContainer,
          {
            transform: [
              { translateX: mapPan.x },
              { translateY: mapPan.y },
            ],
          },
        ]}
        {...mapPanResponder.panHandlers}
      >
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1600' }}
          style={styles.mapImageInner}
          resizeMode="cover"
        />
        <View style={styles.mapOverlayInner} />
        
        {MOCK_TRIPS.map(trip => {
          const pos = getMarkerPosition(trip.latitude, trip.longitude);
          return (
            <TouchableOpacity
              key={trip.id}
              style={[styles.mapMarker, { left: pos.left, top: pos.top }]}
              onPress={() => setSelectedTrip(selectedTrip?.id === trip.id ? null : trip)}
            >
              <View style={[styles.markerPulse, { backgroundColor: trip.markerColor + '40' }]} />
              <View style={[styles.markerDot, { backgroundColor: trip.markerColor }]}>
                <MapPin size={12} color="#fff" />
              </View>
            </TouchableOpacity>
          );
        })}
      </Animated.View>

      {selectedTrip && (
        <View style={styles.tripPopup}>
          <TouchableOpacity style={styles.popupClose} onPress={() => setSelectedTrip(null)}>
            <X size={14} color="#666" />
          </TouchableOpacity>
          <Image source={{ uri: selectedTrip.image }} style={styles.popupImage} />
          <View style={styles.popupContent}>
            <Text style={styles.popupTitle}>{selectedTrip.title}</Text>
            <Text style={styles.popupSubtitle}>{selectedTrip.days} • {selectedTrip.description}</Text>
            <View style={styles.popupStats}>
              <Text style={styles.popupRating}>⭐ {selectedTrip.rating}</Text>
              <Text style={styles.popupPrice}>{selectedTrip.pricePerDay}</Text>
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
          <Star size={18} color="#6B4EFF" />
        </TouchableOpacity>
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
        <TouchableOpacity 
          style={[styles.viewToggleButton, viewMode === 'grid' && styles.viewToggleActive]}
          onPress={() => setViewMode('grid')}
        >
          <Grid3X3 size={14} color={viewMode === 'grid' ? '#fff' : '#666'} />
          <Text style={[styles.viewToggleText, viewMode === 'grid' && styles.viewToggleTextActive]}>Grid</Text>
        </TouchableOpacity>
      </View>


    </View>
  );

  const [showFilters, setShowFilters] = useState(false);

  const mapPan = useRef(new Animated.ValueXY()).current;
  const lastMapPan = useRef({ x: 0, y: 0 });

  const mapPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        mapPan.setOffset({
          x: lastMapPan.current.x,
          y: lastMapPan.current.y,
        });
        mapPan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: mapPan.x, dy: mapPan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, gestureState) => {
        mapPan.flattenOffset();
        lastMapPan.current = {
          x: lastMapPan.current.x + gestureState.dx,
          y: lastMapPan.current.y + gestureState.dy,
        };
      },
    })
  ).current;

  const panelHeight = useRef(new Animated.Value(PANEL_COLLAPSED)).current;
  const lastPanelHeight = useRef(PANEL_COLLAPSED);

  const panelPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dy) > 5,
      onPanResponderGrant: () => {
        panelHeight.setOffset(lastPanelHeight.current);
        panelHeight.setValue(0);
      },
      onPanResponderMove: (_, gestureState) => {
        panelHeight.setValue(-gestureState.dy);
      },
      onPanResponderRelease: (_, gestureState) => {
        panelHeight.flattenOffset();
        const currentHeight = lastPanelHeight.current - gestureState.dy;
        const velocity = gestureState.vy;
        
        let snapPoint = PANEL_COLLAPSED;
        
        if (velocity < -0.5) {
          if (currentHeight < PANEL_HALF) snapPoint = PANEL_HALF;
          else snapPoint = PANEL_EXPANDED;
        } else if (velocity > 0.5) {
          if (currentHeight > PANEL_HALF) snapPoint = PANEL_HALF;
          else snapPoint = PANEL_COLLAPSED;
        } else {
          const distToCollapsed = Math.abs(currentHeight - PANEL_COLLAPSED);
          const distToHalf = Math.abs(currentHeight - PANEL_HALF);
          const distToExpanded = Math.abs(currentHeight - PANEL_EXPANDED);
          const minDist = Math.min(distToCollapsed, distToHalf, distToExpanded);
          if (minDist === distToCollapsed) snapPoint = PANEL_COLLAPSED;
          else if (minDist === distToHalf) snapPoint = PANEL_HALF;
          else snapPoint = PANEL_EXPANDED;
        }
        
        lastPanelHeight.current = snapPoint;
        setShowFilters(snapPoint > PANEL_COLLAPSED);
        
        Animated.spring(panelHeight, {
          toValue: snapPoint,
          useNativeDriver: false,
          tension: 100,
          friction: 12,
        }).start();
      },
    })
  ).current;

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
          <Animated.View style={[styles.mobilePanel, { height: panelHeight }]}>
            <View 
              style={styles.panelHandle} 
              {...panelPanResponder.panHandlers}
            >
              <View style={styles.handleBar} />
            </View>
            <ScrollView 
              style={styles.panelContent} 
              showsVerticalScrollIndicator={false}
              scrollEnabled={showFilters}
            >
              <View style={styles.panelHeader}>
                <Text style={styles.panelTitle}>Found 24 trips</Text>
                <TouchableOpacity 
                  style={styles.filterButton}
                  onPress={openFiltersModal}
                >
                  <Filter size={14} color="#6B4EFF" />
                  <Text style={styles.filterButtonText}>Filters</Text>
                </TouchableOpacity>
              </View>
              
              {!showFilters && (
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  style={styles.horizontalTrips}
                  contentContainerStyle={styles.horizontalTripsContent}
                >
                  {MOCK_TRIPS.slice(0, 3).map(trip => (
                    <TouchableOpacity key={trip.id} style={styles.horizontalTripCard}>
                      <Image source={{ uri: trip.image }} style={styles.horizontalTripImage} />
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
                  
                  <View style={styles.tripsSection}>
                    {MOCK_TRIPS.map(renderTripCard)}
                  </View>
                </>
              )}
            </ScrollView>
          </Animated.View>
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
    Romantic: '#FCE4EC',
    Beach: '#E0F7FA',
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
    minHeight: PANEL_COLLAPSED,
    maxHeight: PANEL_EXPANDED,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  panelHandle: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  handleBar: {
    width: 48,
    height: 5,
    backgroundColor: '#D0D0D0',
    borderRadius: 3,
  },
  panelContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1A1A1A',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0EDFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  filterButtonText: {
    fontSize: 12,
    color: '#6B4EFF',
    fontWeight: '500' as const,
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
  },
  horizontalTripImage: {
    width: '100%',
    height: 80,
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
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    gap: 6,
  },
  activeTab: {
    backgroundColor: '#6B4EFF',
  },
  tabText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500' as const,
  },
  activeTabText: {
    color: '#fff',
  },
  moreButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeFiltersSection: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  activeFiltersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#1A1A1A',
  },
  clearText: {
    fontSize: 12,
    color: '#6B4EFF',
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
  dropdownMenu: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dropdownItemText: {
    fontSize: 13,
    color: '#1A1A1A',
  },
  tripsSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 200,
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
  pinnedBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#6B4EFF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pinnedText: {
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
  priceText: {
    fontSize: 11,
    color: '#4CAF50',
    fontWeight: '600' as const,
    marginLeft: 'auto',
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

  mapPanContainer: {
    width: '150%',
    height: '150%',
    position: 'absolute',
    left: '-25%',
    top: '-25%',
  },
  mapImageInner: {
    width: '100%',
    height: '100%',
  },
  mapOverlayInner: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(107, 78, 255, 0.08)',
  },
  mapMarker: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -16,
    marginTop: -16,
    zIndex: 10,
  },
  markerPulse: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  markerDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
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
  popupClose: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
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
  popupPrice: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600' as const,
  },
});
