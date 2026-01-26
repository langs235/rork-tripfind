import React, { useState, useCallback, useRef, useMemo } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Marker, Region, PROVIDER_DEFAULT } from 'react-native-maps';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  Search, 
  Filter, 
  Heart, 
  MapPin,
  X,
  Navigation,
  Minus,
  Plus,
  Star,
  Calendar,
  DollarSign,
  ArrowRight,
  ChevronDown,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAppSettings } from '@/contexts/AppSettingsContext';

const { height } = Dimensions.get('window');

const PANEL_COLLAPSED = 140;
const PANEL_HALF = height * 0.45;
const PANEL_EXPANDED = height * 0.75;

interface Destination {
  id: string;
  title: string;
  country: string;
  image: string;
  days: string;
  description: string;
  tags: string[];
  rating: number;
  likes: number;
  pricePerDay: string;
  latitude: number;
  longitude: number;
  markerColor: string;
}

const DESTINATIONS: Destination[] = [
  {
    id: '1',
    title: 'Bali Temple Hopping',
    country: 'Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400',
    days: '5 days',
    description: 'Cultural immersion',
    tags: ['Cultural', 'Adventure'],
    rating: 4.8,
    likes: 89,
    pricePerDay: '$45/day',
    latitude: -8.4095,
    longitude: 115.1889,
    markerColor: '#FF6B6B',
  },
  {
    id: '2',
    title: 'Tokyo Food Adventure',
    country: 'Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400',
    days: '7 days',
    description: 'Culinary exploration',
    tags: ['Food', 'Urban'],
    rating: 4.9,
    likes: 156,
    pricePerDay: '$85/day',
    latitude: 35.6762,
    longitude: 139.6503,
    markerColor: '#4ECDC4',
  },
  {
    id: '3',
    title: 'Iceland Aurora Chase',
    country: 'Iceland',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=400',
    days: '6 days',
    description: 'Chasing northern lights',
    tags: ['Nature', 'Photography'],
    rating: 4.9,
    likes: 234,
    pricePerDay: '$120/day',
    latitude: 64.9631,
    longitude: -19.0208,
    markerColor: '#9B59B6',
  },
  {
    id: '4',
    title: 'Santorini Romance',
    country: 'Greece',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400',
    days: '5 days',
    description: 'Romantic getaway',
    tags: ['Romantic', 'Beach'],
    rating: 4.7,
    likes: 178,
    pricePerDay: '$95/day',
    latitude: 36.3932,
    longitude: 25.4615,
    markerColor: '#E74C3C',
  },
  {
    id: '5',
    title: 'Great Barrier Reef Dive',
    country: 'Australia',
    image: 'https://images.unsplash.com/photo-1582967788606-a171c1080cb0?w=400',
    days: '4 days',
    description: 'Underwater adventure',
    tags: ['Adventure', 'Nature'],
    rating: 4.8,
    likes: 145,
    pricePerDay: '$110/day',
    latitude: -18.2871,
    longitude: 147.6992,
    markerColor: '#F39C12',
  },
  {
    id: '6',
    title: 'Paris Art & Culture',
    country: 'France',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400',
    days: '6 days',
    description: 'Art and history',
    tags: ['Culture', 'Food'],
    rating: 4.8,
    likes: 198,
    pricePerDay: '$90/day',
    latitude: 48.8566,
    longitude: 2.3522,
    markerColor: '#3498DB',
  },
];

const INITIAL_REGION: Region = {
  latitude: 30,
  longitude: 20,
  latitudeDelta: 80,
  longitudeDelta: 80,
};

const lightMapStyle = [
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#e9e9e9' }, { lightness: 17 }],
  },
];

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#17263c' }] },
];

export default function MapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDarkMode } = useAppSettings();
  const mapRef = useRef<MapView>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null);
  const [region, setRegion] = useState<Region>(INITIAL_REGION);
  const [panelExpanded, setPanelExpanded] = useState(false);

  const panelHeight = useRef(new Animated.Value(PANEL_COLLAPSED)).current;
  const lastPanelHeight = useRef(PANEL_COLLAPSED);

  const styles = useMemo(() => createStyles(colors, isDarkMode, insets), [colors, isDarkMode, insets]);

  const panelPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dy) > 5,
      onPanResponderGrant: () => {
        panelHeight.stopAnimation();
      },
      onPanResponderMove: (_, gestureState) => {
        const newHeight = lastPanelHeight.current - gestureState.dy;
        const clampedHeight = Math.max(PANEL_COLLAPSED, Math.min(PANEL_EXPANDED, newHeight));
        panelHeight.setValue(clampedHeight);
      },
      onPanResponderRelease: (_, gestureState) => {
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
        setPanelExpanded(snapPoint > PANEL_COLLAPSED);
        
        Animated.spring(panelHeight, {
          toValue: snapPoint,
          useNativeDriver: false,
          tension: 100,
          friction: 12,
        }).start();
      },
    })
  ).current;

  const handleMarkerPress = useCallback((destination: Destination) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedDestination(destination);
    
    mapRef.current?.animateToRegion({
      latitude: destination.latitude,
      longitude: destination.longitude,
      latitudeDelta: 5,
      longitudeDelta: 5,
    }, 500);
    
    Animated.spring(panelHeight, {
      toValue: PANEL_HALF,
      useNativeDriver: false,
      tension: 100,
      friction: 12,
    }).start();
    lastPanelHeight.current = PANEL_HALF;
    setPanelExpanded(true);
    
    console.log('[Map] Selected destination:', destination.title);
  }, [panelHeight]);

  const handleDestinationCardPress = useCallback((destination: Destination) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedDestination(destination);
    
    mapRef.current?.animateToRegion({
      latitude: destination.latitude,
      longitude: destination.longitude,
      latitudeDelta: 5,
      longitudeDelta: 5,
    }, 500);
  }, []);

  const handlePlanTrip = useCallback((destination: Destination) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push({
      pathname: '/(tabs)/(trips)/generate-trip',
      params: { 
        destinationName: destination.title.split(' ')[0],
        country: destination.country,
      }
    });
  }, [router]);

  const handleLocateMe = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    mapRef.current?.animateToRegion(INITIAL_REGION, 500);
    console.log('[Map] Reset to initial region');
  }, []);

  const handleZoomIn = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    mapRef.current?.animateToRegion({
      ...region,
      latitudeDelta: region.latitudeDelta / 2,
      longitudeDelta: region.longitudeDelta / 2,
    }, 300);
  }, [region]);

  const handleZoomOut = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    mapRef.current?.animateToRegion({
      ...region,
      latitudeDelta: Math.min(region.latitudeDelta * 2, 150),
      longitudeDelta: Math.min(region.longitudeDelta * 2, 150),
    }, 300);
  }, [region]);

  const handleCloseSelection = useCallback(() => {
    setSelectedDestination(null);
    Animated.spring(panelHeight, {
      toValue: PANEL_COLLAPSED,
      useNativeDriver: false,
      tension: 100,
      friction: 12,
    }).start();
    lastPanelHeight.current = PANEL_COLLAPSED;
    setPanelExpanded(false);
  }, [panelHeight]);

  const openFiltersModal = useCallback(() => {
    router.push('/(tabs)/(map)/filters');
  }, [router]);

  const renderDestinationCard = useCallback((destination: Destination, isSelected: boolean) => (
    <TouchableOpacity 
      key={destination.id} 
      style={[styles.destinationCard, isSelected && styles.destinationCardSelected]}
      onPress={() => handleDestinationCardPress(destination)}
      activeOpacity={0.9}
    >
      <Image source={{ uri: destination.image }} style={styles.cardImage} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.8)']}
        style={styles.cardGradient}
      />
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle} numberOfLines={1}>{destination.title}</Text>
          <View style={styles.ratingBadge}>
            <Star size={10} color="#FBBF24" fill="#FBBF24" />
            <Text style={styles.ratingText}>{destination.rating}</Text>
          </View>
        </View>
        <Text style={styles.cardCountry}>{destination.country}</Text>
        <View style={styles.cardMeta}>
          <View style={styles.metaItem}>
            <Calendar size={10} color="rgba(255,255,255,0.7)" />
            <Text style={styles.metaText}>{destination.days}</Text>
          </View>
          <View style={styles.metaItem}>
            <DollarSign size={10} color="rgba(255,255,255,0.7)" />
            <Text style={styles.metaText}>{destination.pricePerDay}</Text>
          </View>
        </View>
        <View style={styles.cardTags}>
          {destination.tags.slice(0, 2).map((tag, idx) => (
            <View key={idx} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  ), [styles, handleDestinationCardPress]);

  const renderSelectedDestinationDetail = () => {
    if (!selectedDestination) return null;
    
    return (
      <View style={styles.selectedDetailContainer}>
        <View style={styles.selectedDetailHeader}>
          <Image source={{ uri: selectedDestination.image }} style={styles.selectedImage} />
          <View style={styles.selectedInfo}>
            <Text style={styles.selectedTitle}>{selectedDestination.title}</Text>
            <View style={styles.selectedLocation}>
              <MapPin size={12} color={colors.textTertiary} />
              <Text style={styles.selectedCountry}>{selectedDestination.country}</Text>
            </View>
            <View style={styles.selectedStats}>
              <View style={styles.selectedStat}>
                <Star size={12} color="#FBBF24" fill="#FBBF24" />
                <Text style={styles.selectedStatText}>{selectedDestination.rating}</Text>
              </View>
              <View style={styles.selectedStat}>
                <Heart size={12} color={colors.textTertiary} />
                <Text style={styles.selectedStatText}>{selectedDestination.likes}</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.closeButton} onPress={handleCloseSelection}>
            <X size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>
        
        <View style={styles.selectedMeta}>
          <View style={styles.selectedMetaItem}>
            <Calendar size={14} color={colors.primary} />
            <Text style={styles.selectedMetaLabel}>{selectedDestination.days}</Text>
          </View>
          <View style={styles.selectedMetaDivider} />
          <View style={styles.selectedMetaItem}>
            <DollarSign size={14} color={colors.primary} />
            <Text style={styles.selectedMetaLabel}>{selectedDestination.pricePerDay}</Text>
          </View>
        </View>
        
        <View style={styles.selectedTags}>
          {selectedDestination.tags.map((tag, idx) => (
            <View key={idx} style={styles.selectedTag}>
              <Text style={styles.selectedTagText}>{tag}</Text>
            </View>
          ))}
        </View>
        
        <TouchableOpacity 
          style={styles.planTripButton}
          onPress={() => handlePlanTrip(selectedDestination)}
        >
          <Text style={styles.planTripButtonText}>Plan This Trip</Text>
          <ArrowRight size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    );
  };

  const renderWebFallback = () => (
    <View style={styles.webFallback}>
      <View style={styles.webFallbackContent}>
        <MapPin size={48} color={colors.primary} />
        <Text style={styles.webFallbackTitle}>Map View</Text>
        <Text style={styles.webFallbackText}>
          Interactive map is available on iOS and Android devices.
        </Text>
        <Text style={styles.webFallbackSubtext}>
          Browse destinations below or switch to Feed mode.
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.mapContainer}>
        {Platform.OS === 'web' ? (
          renderWebFallback()
        ) : (
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={PROVIDER_DEFAULT}
            initialRegion={INITIAL_REGION}
            onRegionChangeComplete={setRegion}
            customMapStyle={isDarkMode ? darkMapStyle : lightMapStyle}
            showsUserLocation={false}
            showsCompass={false}
            showsScale={false}
            rotateEnabled={false}
            pitchEnabled={false}
          >
            {DESTINATIONS.map((destination) => (
              <Marker
                key={destination.id}
                coordinate={{
                  latitude: destination.latitude,
                  longitude: destination.longitude,
                }}
                onPress={() => handleMarkerPress(destination)}
              >
                <View style={[
                  styles.customMarker,
                  selectedDestination?.id === destination.id && styles.customMarkerSelected,
                  { borderColor: destination.markerColor }
                ]}>
                  <View style={[styles.markerInner, { backgroundColor: destination.markerColor }]}>
                    <MapPin size={14} color="#fff" />
                  </View>
                </View>
              </Marker>
            ))}
          </MapView>
        )}

        <View style={[styles.searchOverlay, { top: insets.top + 12 }]}>
          <View style={styles.searchBox}>
            <Search size={18} color={colors.textTertiary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search destinations..."
              placeholderTextColor={colors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity style={styles.filterButtonMap} onPress={openFiltersModal}>
            <Filter size={18} color={colors.text} />
          </TouchableOpacity>
        </View>

        {Platform.OS !== 'web' && (
          <View style={styles.mapControls}>
            <TouchableOpacity style={styles.mapControlButton} onPress={handleLocateMe}>
              <Navigation size={18} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.mapControlButton} onPress={handleZoomIn}>
              <Plus size={18} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.mapControlButton} onPress={handleZoomOut}>
              <Minus size={18} color={colors.primary} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      <Animated.View style={[styles.bottomSheet, { height: panelHeight }]}>
        <View 
          style={styles.sheetHandle}
          {...panelPanResponder.panHandlers}
        >
          <View style={styles.handleBar} />
        </View>
        
        <View style={styles.sheetHeader}>
          <View>
            <Text style={styles.sheetTitle}>
              {selectedDestination ? selectedDestination.title : `Found ${DESTINATIONS.length} trips`}
            </Text>
            {!selectedDestination && (
              <Text style={styles.sheetSubtitle}>Explore destinations on the map</Text>
            )}
          </View>
          <TouchableOpacity style={styles.filterChip} onPress={openFiltersModal}>
            <Filter size={14} color={colors.primary} />
            <Text style={styles.filterChipText}>Filters</Text>
            <ChevronDown size={14} color={colors.primary} />
          </TouchableOpacity>
        </View>
        
        <ScrollView 
          style={styles.sheetContent}
          showsVerticalScrollIndicator={false}
          scrollEnabled={panelExpanded}
        >
          {selectedDestination ? (
            renderSelectedDestinationDetail()
          ) : (
            <>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalCards}
              >
                {DESTINATIONS.map((dest) => renderDestinationCard(dest, false))}
              </ScrollView>
              
              {panelExpanded && (
                <View style={styles.allDestinations}>
                  <Text style={styles.allDestinationsTitle}>All Destinations</Text>
                  {DESTINATIONS.map((dest) => (
                    <TouchableOpacity 
                      key={dest.id}
                      style={styles.listCard}
                      onPress={() => handleDestinationCardPress(dest)}
                    >
                      <Image source={{ uri: dest.image }} style={styles.listCardImage} />
                      <View style={styles.listCardContent}>
                        <Text style={styles.listCardTitle}>{dest.title}</Text>
                        <Text style={styles.listCardCountry}>{dest.country}</Text>
                        <View style={styles.listCardMeta}>
                          <Text style={styles.listCardDays}>{dest.days}</Text>
                          <View style={styles.listCardRating}>
                            <Star size={10} color="#FBBF24" fill="#FBBF24" />
                            <Text style={styles.listCardRatingText}>{dest.rating}</Text>
                          </View>
                          <Text style={styles.listCardPrice}>{dest.pricePerDay}</Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </>
          )}
          
          <View style={{ height: insets.bottom + 100 }} />
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const createStyles = (colors: any, isDarkMode: boolean, insets: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  webFallback: {
    flex: 1,
    backgroundColor: isDarkMode ? '#1a1a2e' : '#e8eaf6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webFallbackContent: {
    alignItems: 'center',
    padding: 40,
  },
  webFallbackTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  webFallbackText: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  webFallbackSubtext: {
    fontSize: 13,
    color: colors.textTertiary,
    textAlign: 'center',
  },
  searchOverlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  filterButtonMap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  mapControls: {
    position: 'absolute',
    right: 16,
    top: insets.top + 80,
    gap: 8,
  },
  mapControlButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  customMarker: {
    padding: 3,
    borderRadius: 20,
    borderWidth: 2,
    backgroundColor: colors.surface,
  },
  customMarkerSelected: {
    transform: [{ scale: 1.2 }],
  },
  markerInner: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
  },
  sheetHandle: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
  },
  sheetSubtitle: {
    fontSize: 13,
    color: colors.textTertiary,
    marginTop: 2,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: isDarkMode ? 'rgba(107,78,255,0.15)' : '#F5F3FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: colors.primary,
  },
  sheetContent: {
    flex: 1,
  },
  horizontalCards: {
    paddingHorizontal: 20,
    gap: 12,
    paddingBottom: 16,
  },
  destinationCard: {
    width: 180,
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.backgroundSecondary,
  },
  destinationCardSelected: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  cardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '70%',
  },
  cardContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#fff',
    flex: 1,
    marginRight: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#fff',
  },
  cardCountry: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 6,
  },
  cardMeta: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
  },
  cardTags: {
    flexDirection: 'row',
    gap: 4,
  },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '500' as const,
    color: '#fff',
  },
  selectedDetailContainer: {
    paddingHorizontal: 20,
  },
  selectedDetailHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  selectedImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  selectedInfo: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  selectedTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 4,
  },
  selectedLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  selectedCountry: {
    fontSize: 13,
    color: colors.textTertiary,
  },
  selectedStats: {
    flexDirection: 'row',
    gap: 12,
  },
  selectedStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  selectedStatText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  selectedMetaItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  selectedMetaDivider: {
    width: 1,
    height: 24,
    backgroundColor: colors.border,
  },
  selectedMetaLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.text,
  },
  selectedTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  selectedTag: {
    backgroundColor: isDarkMode ? 'rgba(107,78,255,0.15)' : '#F5F3FF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  selectedTagText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: colors.primary,
  },
  planTripButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
  },
  planTripButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
  },
  allDestinations: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  allDestinationsTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 14,
  },
  listCard: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
  },
  listCardImage: {
    width: 90,
    height: 90,
  },
  listCardContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  listCardTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: colors.text,
    marginBottom: 2,
  },
  listCardCountry: {
    fontSize: 12,
    color: colors.textTertiary,
    marginBottom: 6,
  },
  listCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  listCardDays: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  listCardRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  listCardRatingText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  listCardPrice: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: colors.accent,
  },
});
