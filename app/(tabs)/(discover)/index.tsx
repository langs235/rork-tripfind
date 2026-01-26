import { StyleSheet, Text, View, Image, TouchableOpacity, Platform, Dimensions, Animated, ScrollView, TextInput, FlatList, ActivityIndicator } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { Search, SlidersHorizontal, Play, Heart, Bookmark, MapPin, Calendar, DollarSign, Star, ChevronRight, Sparkles, TrendingUp, Users, Clock, ArrowRight } from "lucide-react-native";
import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import * as Haptics from 'expo-haptics';
import { useQuery } from '@tanstack/react-query';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 40;
const REEL_WIDTH = (SCREEN_WIDTH - 52) / 2;

const QUICK_FILTERS = [
  { id: 'all', label: 'For You', icon: '✨' },
  { id: 'budget', label: 'Budget-Friendly', icon: '💰' },
  { id: 'romantic', label: 'Romantic', icon: '💕' },
  { id: 'adventure', label: 'Adventure', icon: '🏔️' },
  { id: 'beach', label: 'Beach', icon: '🏖️' },
  { id: 'city', label: 'City Break', icon: '🌆' },
  { id: 'nature', label: 'Nature', icon: '🌿' },
];

const FEATURED_DESTINATIONS = [
  {
    id: '1',
    name: 'Santorini',
    country: 'Greece',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
    rating: 4.9,
    priceRange: '$2,500 - $4,000',
    duration: '5-7 days',
    matchScore: 94,
    tags: ['Romantic', 'Beach', 'Photography'],
    plannedCount: 2847,
    trending: true,
  },
  {
    id: '2',
    name: 'Tokyo',
    country: 'Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    rating: 4.8,
    priceRange: '$3,000 - $5,000',
    duration: '7-10 days',
    matchScore: 91,
    tags: ['Culture', 'Food', 'Urban'],
    plannedCount: 4123,
    trending: true,
  },
  {
    id: '3',
    name: 'Bali',
    country: 'Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    rating: 4.7,
    priceRange: '$1,800 - $3,000',
    duration: '7-14 days',
    matchScore: 88,
    tags: ['Nature', 'Wellness', 'Budget'],
    plannedCount: 3561,
    trending: false,
  },
];

const REELS_DATA = [
  {
    id: 'r1',
    thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
    destination: 'Swiss Alps',
    creator: 'Sarah Chen',
    views: '124K',
    duration: '0:45',
  },
  {
    id: 'r2',
    thumbnail: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400',
    destination: 'Dubai',
    creator: 'Travel Mike',
    views: '89K',
    duration: '0:32',
  },
  {
    id: 'r3',
    thumbnail: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400',
    destination: 'Kyoto',
    creator: 'Emma J',
    views: '156K',
    duration: '0:58',
  },
  {
    id: 'r4',
    thumbnail: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400',
    destination: 'Maldives',
    creator: 'Luxury Travel',
    views: '201K',
    duration: '0:41',
  },
];

export default function DiscoverScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { preferences } = useUserPreferences();
  
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  const handlePlanTrip = useCallback((destination: typeof FEATURED_DESTINATIONS[0]) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    console.log('[Discover] Planning trip to:', destination.name);
    router.push({
      pathname: '/(tabs)/(trips)/generate-trip',
      params: { 
        destinationId: destination.id,
        destinationName: destination.name,
        country: destination.country,
      }
    });
  }, [router]);

  const handleReelPress = useCallback((reel: typeof REELS_DATA[0]) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push({
      pathname: '/(tabs)/(reels)',
      params: { reelId: reel.id }
    });
  }, [router]);

  const handleReelPlan = useCallback((reel: typeof REELS_DATA[0]) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push({
      pathname: '/(tabs)/(trips)/generate-trip',
      params: { 
        destinationName: reel.destination,
        fromReel: 'true',
        reelId: reel.id,
      }
    });
  }, [router]);

  const renderDestinationCard = ({ item }: { item: typeof FEATURED_DESTINATIONS[0] }) => (
    <TouchableOpacity 
      style={styles.destinationCard}
      activeOpacity={0.95}
      onPress={() => router.push(`/(tabs)/(discover)/${item.id}`)}
    >
      <Image source={{ uri: item.image }} style={styles.cardImage} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.8)']}
        style={styles.cardGradient}
      />
      
      <View style={styles.cardBadges}>
        <View style={styles.matchBadge}>
          <Sparkles size={10} color="#fff" />
          <Text style={styles.matchText}>{item.matchScore}% Match</Text>
        </View>
        {item.trending && (
          <View style={styles.trendingBadge}>
            <TrendingUp size={10} color="#fff" />
            <Text style={styles.trendingText}>Trending</Text>
          </View>
        )}
      </View>

      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <View style={styles.locationRow}>
              <MapPin size={12} color="rgba(255,255,255,0.8)" />
              <Text style={styles.cardCountry}>{item.country}</Text>
            </View>
          </View>
          <View style={styles.ratingBadge}>
            <Star size={12} color="#FBBF24" fill="#FBBF24" />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>

        <View style={styles.cardMeta}>
          <View style={styles.metaItem}>
            <DollarSign size={12} color="rgba(255,255,255,0.7)" />
            <Text style={styles.metaText}>{item.priceRange}</Text>
          </View>
          <View style={styles.metaDot} />
          <View style={styles.metaItem}>
            <Calendar size={12} color="rgba(255,255,255,0.7)" />
            <Text style={styles.metaText}>{item.duration}</Text>
          </View>
        </View>

        <View style={styles.cardTags}>
          {item.tags.slice(0, 3).map((tag, idx) => (
            <View key={idx} style={styles.cardTag}>
              <Text style={styles.cardTagText}>{tag}</Text>
            </View>
          ))}
        </View>

        <View style={styles.socialProof}>
          <Users size={12} color="rgba(255,255,255,0.6)" />
          <Text style={styles.socialProofText}>
            {item.plannedCount.toLocaleString()} people planned this trip
          </Text>
        </View>

        <View style={styles.cardActions}>
          <TouchableOpacity 
            style={styles.planButton}
            onPress={() => handlePlanTrip(item)}
          >
            <Text style={styles.planButtonText}>Plan Trip</Text>
            <ArrowRight size={16} color="#fff" />
          </TouchableOpacity>
          <View style={styles.secondaryActions}>
            <TouchableOpacity style={styles.iconButton}>
              <Heart size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Bookmark size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderReelCard = ({ item }: { item: typeof REELS_DATA[0] }) => (
    <TouchableOpacity 
      style={styles.reelCard}
      activeOpacity={0.9}
      onPress={() => handleReelPress(item)}
    >
      <Image source={{ uri: item.thumbnail }} style={styles.reelImage} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.7)']}
        style={styles.reelGradient}
      />
      
      <View style={styles.reelPlayButton}>
        <Play size={16} color="#fff" fill="#fff" />
      </View>
      
      <View style={styles.reelDuration}>
        <Text style={styles.reelDurationText}>{item.duration}</Text>
      </View>
      
      <View style={styles.reelContent}>
        <Text style={styles.reelDestination}>{item.destination}</Text>
        <Text style={styles.reelCreator}>@{item.creator}</Text>
        <View style={styles.reelViews}>
          <Play size={10} color="rgba(255,255,255,0.7)" />
          <Text style={styles.reelViewsText}>{item.views}</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.reelPlanButton}
        onPress={() => handleReelPlan(item)}
      >
        <Text style={styles.reelPlanText}>Plan</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Discover</Text>
            <Text style={styles.headerSubtitle}>Find your next adventure</Text>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <View style={[styles.searchBox, isSearchFocused && styles.searchBoxFocused]}>
            <Search size={18} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search destinations, vibes, budgets..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
            />
          </View>
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => router.push('/(tabs)/(discover)/filters')}
          >
            <SlidersHorizontal size={18} color="#1A1A1A" />
          </TouchableOpacity>
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          {QUICK_FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter.id}
              style={[
                styles.filterChip,
                activeFilter === filter.id && styles.filterChipActive
              ]}
              onPress={() => setActiveFilter(filter.id)}
            >
              <Text style={styles.filterIcon}>{filter.icon}</Text>
              <Text style={[
                styles.filterLabel,
                activeFilter === filter.id && styles.filterLabelActive
              ]}>{filter.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Trending Reels</Text>
              <Text style={styles.sectionSubtitle}>Watch & plan in one tap</Text>
            </View>
            <TouchableOpacity 
              style={styles.seeAllButton}
              onPress={() => router.push('/(tabs)/(reels)')}
            >
              <Text style={styles.seeAllText}>See All</Text>
              <ChevronRight size={16} color="#6B4EFF" />
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={REELS_DATA}
            renderItem={renderReelCard}
            keyExtractor={item => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.reelsList}
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Recommended For You</Text>
              <Text style={styles.sectionSubtitle}>Based on your travel style</Text>
            </View>
          </View>

          {FEATURED_DESTINATIONS.map((destination) => (
            <View key={destination.id} style={styles.cardWrapper}>
              {renderDestinationCard({ item: destination })}
            </View>
          ))}
        </View>

        <View style={styles.trustSection}>
          <View style={styles.trustCard}>
            <Text style={styles.trustTitle}>Trusted by Travelers</Text>
            <View style={styles.trustStats}>
              <View style={styles.trustStat}>
                <Text style={styles.trustStatNumber}>50K+</Text>
                <Text style={styles.trustStatLabel}>Trips Planned</Text>
              </View>
              <View style={styles.trustDivider} />
              <View style={styles.trustStat}>
                <Text style={styles.trustStatNumber}>4.8★</Text>
                <Text style={styles.trustStatLabel}>Avg Rating</Text>
              </View>
              <View style={styles.trustDivider} />
              <View style={styles.trustStat}>
                <Text style={styles.trustStatNumber}>98%</Text>
                <Text style={styles.trustStatLabel}>Happy Travelers</Text>
              </View>
            </View>
            <Text style={styles.trustDisclaimer}>
              Price estimates are based on average costs and may vary. We partner with trusted booking providers.
            </Text>
          </View>
        </View>

        <View style={{ height: insets.bottom + 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#1A1A1A',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  searchContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  searchBoxFocused: {
    borderColor: '#6B4EFF',
    backgroundColor: '#fff',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1A1A1A',
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filtersContainer: {
    paddingRight: 20,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 6,
  },
  filterChipActive: {
    backgroundColor: '#1A1A1A',
    borderColor: '#1A1A1A',
  },
  filterIcon: {
    fontSize: 14,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#4B5563',
  },
  filterLabelActive: {
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 20,
  },
  section: {
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1A1A1A',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B4EFF',
  },
  reelsList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  reelCard: {
    width: REEL_WIDTH,
    height: REEL_WIDTH * 1.4,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
    marginRight: 12,
  },
  reelImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  reelGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
  },
  reelPlayButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -20,
    marginLeft: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reelDuration: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  reelDurationText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#fff',
  },
  reelContent: {
    position: 'absolute',
    bottom: 50,
    left: 12,
    right: 12,
  },
  reelDestination: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#fff',
    marginBottom: 2,
  },
  reelCreator: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  reelViews: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reelViewsText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
  },
  reelPlanButton: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    backgroundColor: '#6B4EFF',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  reelPlanText: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: '#fff',
  },
  cardWrapper: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  destinationCard: {
    width: '100%',
    height: 420,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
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
    height: '65%',
  },
  cardBadges: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    gap: 8,
  },
  matchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  matchText: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: '#fff',
  },
  trendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  trendingText: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: '#fff',
  },
  cardContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 18,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#fff',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardCountry: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: '#fff',
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
  },
  metaDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.4)',
    marginHorizontal: 10,
  },
  cardTags: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  cardTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  cardTagText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#fff',
  },
  socialProof: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  socialProofText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  planButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6B4EFF',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    marginRight: 12,
  },
  planButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  trustCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  trustTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 16,
  },
  trustStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  trustStat: {
    alignItems: 'center',
  },
  trustStatNumber: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#1A1A1A',
  },
  trustStatLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  trustDivider: {
    width: 1,
    backgroundColor: '#E5E7EB',
  },
  trustDisclaimer: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 16,
  },
});
