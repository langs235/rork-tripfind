import { StyleSheet, Text, View, Image, TouchableOpacity, Platform, Dimensions, Animated, ScrollView, TextInput, FlatList, PanResponder } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { Search, SlidersHorizontal, Play, Heart, Bookmark, MapPin, Calendar, DollarSign, Star, ChevronRight, Sparkles, TrendingUp, Users, ArrowRight, Layers, Map, X, Info } from "lucide-react-native";
import { useState, useRef, useCallback, useMemo } from "react";
import * as Haptics from 'expo-haptics';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const REEL_WIDTH = (SCREEN_WIDTH - 52) / 2;
const DECK_CARD_WIDTH = SCREEN_WIDTH - 48;
const HEADER_APPROX_HEIGHT = 180;
const ACTIONS_HEIGHT = 100;
const DECK_SPACING = 60;
const DECK_CARD_HEIGHT = SCREEN_HEIGHT - HEADER_APPROX_HEIGHT - ACTIONS_HEIGHT - DECK_SPACING;

type ViewMode = 'feed' | 'deck' | 'map';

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
    bestSeason: 'Apr - Oct',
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
    bestSeason: 'Mar - May',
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
    bestSeason: 'Apr - Oct',
  },
  {
    id: '4',
    name: 'Amalfi Coast',
    country: 'Italy',
    image: 'https://images.unsplash.com/photo-1534113414509-0eec2bfb493f?w=800',
    rating: 4.9,
    priceRange: '$3,500 - $6,000',
    duration: '5-7 days',
    matchScore: 86,
    tags: ['Romantic', 'Food', 'Scenic'],
    plannedCount: 2156,
    trending: true,
    bestSeason: 'May - Sep',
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
    matchScore: 92,
  },
  {
    id: 'r2',
    thumbnail: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400',
    destination: 'Dubai',
    creator: 'Travel Mike',
    views: '89K',
    duration: '0:32',
    matchScore: 85,
  },
  {
    id: 'r3',
    thumbnail: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400',
    destination: 'Kyoto',
    creator: 'Emma J',
    views: '156K',
    duration: '0:58',
    matchScore: 96,
  },
  {
    id: 'r4',
    thumbnail: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400',
    destination: 'Maldives',
    creator: 'Luxury Travel',
    views: '201K',
    duration: '0:41',
    matchScore: 89,
  },
];

export default function DiscoverScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDarkMode } = useAppSettings();
  
  const [viewMode, setViewMode] = useState<ViewMode>('feed');
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [currentDeckIndex, setCurrentDeckIndex] = useState(0);
  
  const [likeAnimating, setLikeAnimating] = useState(false);
  const [showSavedStamp, setShowSavedStamp] = useState(false);
  const [showNopeStamp, setShowNopeStamp] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isEmpty, setIsEmpty] = useState(false);
  
  const deckPosition = useRef(new Animated.ValueXY()).current;
  const heartScale = useRef(new Animated.Value(1)).current;
  const heartOpacity = useRef(new Animated.Value(0)).current;
  const stampOpacity = useRef(new Animated.Value(0)).current;
  const modeTransition = useRef(new Animated.Value(1)).current;
  
  const deckRotation = deckPosition.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ['-10deg', '0deg', '10deg'],
  });

  const swipeOpacitySaved = deckPosition.x.interpolate({
    inputRange: [0, 80],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const swipeOpacityNope = deckPosition.x.interpolate({
    inputRange: [-80, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => viewMode === 'deck',
      onMoveShouldSetPanResponder: (_, gesture) => 
        viewMode === 'deck' && Math.abs(gesture.dx) > 10,
      onPanResponderMove: (_, gesture) => {
        deckPosition.setValue({ x: gesture.dx, y: gesture.dy * 0.3 });
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > 120) {
          handleSwipeRight();
        } else if (gesture.dx < -120) {
          handleSwipeLeft();
        } else {
          Animated.spring(deckPosition, {
            toValue: { x: 0, y: 0 },
            friction: 6,
            tension: 80,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  const triggerSavedStamp = useCallback(() => {
    setShowSavedStamp(true);
    Animated.timing(stampOpacity, {
      toValue: 1,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(stampOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start(() => {
          setShowSavedStamp(false);
        });
      }, 350);
    });
  }, [stampOpacity]);

  const triggerNopeStamp = useCallback(() => {
    setShowNopeStamp(true);
    Animated.timing(stampOpacity, {
      toValue: 1,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(stampOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start(() => {
          setShowNopeStamp(false);
        });
      }, 350);
    });
  }, [stampOpacity]);

  const handleSwipeRight = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    triggerSavedStamp();
    
    Animated.timing(deckPosition, {
      toValue: { x: SCREEN_WIDTH + 100, y: 0 },
      duration: 280,
      useNativeDriver: false,
    }).start(() => {
      deckPosition.setValue({ x: 0, y: 0 });
      setCurrentDeckIndex(prev => (prev + 1) % FEATURED_DESTINATIONS.length);
    });
    console.log('[Discover] Swiped right - saved destination');
  }, [deckPosition, triggerSavedStamp]);

  const handleSwipeLeft = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    triggerNopeStamp();
    
    Animated.timing(deckPosition, {
      toValue: { x: -SCREEN_WIDTH - 100, y: 0 },
      duration: 280,
      useNativeDriver: false,
    }).start(() => {
      deckPosition.setValue({ x: 0, y: 0 });
      setCurrentDeckIndex(prev => (prev + 1) % FEATURED_DESTINATIONS.length);
    });
    console.log('[Discover] Swiped left - passed destination');
  }, [deckPosition, triggerNopeStamp]);

  const handleDoubleTap = useCallback(() => {
    if (likeAnimating) return;
    setLikeAnimating(true);
    
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    
    heartOpacity.setValue(1);
    Animated.sequence([
      Animated.spring(heartScale, {
        toValue: 1.3,
        friction: 3,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.timing(heartScale, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.delay(400),
      Animated.timing(heartOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setLikeAnimating(false);
      handleSwipeRight();
    });
    
    console.log('[Discover] Double-tapped to like');
  }, [likeAnimating, heartScale, heartOpacity, handleSwipeRight]);

  const lastTap = useRef<number>(0);
  const singleTapTimeout = useRef<NodeJS.Timeout | null>(null);
  
  const handleCardTap = useCallback(() => {
    const now = Date.now();
    const timeSinceLastTap = now - lastTap.current;
    
    if (timeSinceLastTap < 300) {
      if (singleTapTimeout.current) {
        clearTimeout(singleTapTimeout.current);
        singleTapTimeout.current = null;
      }
      handleDoubleTap();
    } else {
      singleTapTimeout.current = setTimeout(() => {
        handleCardDetails(currentDeckDestination);
      }, 300);
    }
    lastTap.current = now;
  }, [handleDoubleTap, handleCardDetails, currentDeckDestination]);

  const handleHeartPress = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    Animated.sequence([
      Animated.spring(heartScale, {
        toValue: 1.25,
        friction: 3,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.spring(heartScale, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start(() => {
      handleSwipeRight();
    });
  }, [heartScale, handleSwipeRight]);

  const handlePlanTrip = useCallback((destination: typeof FEATURED_DESTINATIONS[0]) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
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

  const handleViewModeChange = useCallback((mode: ViewMode) => {
    if (mode === viewMode) return;
    
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    if (mode === 'map') {
      router.push('/(tabs)/(map)');
      return;
    }
    
    Animated.timing(modeTransition, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      setViewMode(mode);
      Animated.timing(modeTransition, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
  }, [router, viewMode, modeTransition]);

  const handleCardDetails = useCallback((destination: typeof FEATURED_DESTINATIONS[0]) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push(`/(tabs)/(discover)/${destination.id}`);
  }, [router]);

  const currentDeckDestination = FEATURED_DESTINATIONS[currentDeckIndex];
  const nextDeckDestination = FEATURED_DESTINATIONS[(currentDeckIndex + 1) % FEATURED_DESTINATIONS.length];
  
  const handleRetry = useCallback(() => {
    setHasError(false);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    console.log('[Discover] Retrying data fetch');
  }, []);

  const styles = useMemo(() => createStyles(colors, isDarkMode, insets), [colors, isDarkMode, insets]);

  const renderDestinationCard = ({ item }: { item: typeof FEATURED_DESTINATIONS[0] }) => (
    <TouchableOpacity 
      style={styles.destinationCard}
      activeOpacity={0.95}
      onPress={() => router.push(`/(tabs)/(discover)/${item.id}`)}
    >
      <Image source={{ uri: item.image }} style={styles.cardImage} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.85)']}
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
          <View style={styles.cardTitleContainer}>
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
            {item.plannedCount.toLocaleString()} planned this trip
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
        colors={['transparent', 'rgba(0,0,0,0.75)']}
        style={styles.reelGradient}
      />
      
      <View style={styles.reelPlayButton}>
        <Play size={16} color="#fff" fill="#fff" />
      </View>
      
      <View style={styles.reelMatchBadge}>
        <Text style={styles.reelMatchText}>{item.matchScore}%</Text>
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

  const renderFeedMode = () => (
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
            <ChevronRight size={16} color={colors.primary} />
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
  );

  const renderDeckMode = () => (
    <View style={styles.deckModeContainer}>
      <View style={styles.deckCardsContainer}>
        <View style={[styles.deckCard, styles.deckCardBack]}>
          <Image source={{ uri: nextDeckDestination.image }} style={styles.deckCardImage} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.85)']}
            style={styles.deckCardGradient}
          />
        </View>
        
        <Animated.View
          style={[
            styles.deckCard,
            {
              transform: [
                { translateX: deckPosition.x },
                { translateY: deckPosition.y },
                { rotate: deckRotation },
              ],
            },
          ]}
          {...panResponder.panHandlers}
        >
          <TouchableOpacity 
            activeOpacity={1}
            onPress={handleCardTap}
            style={styles.deckCardTouchable}
          >
            <Image source={{ uri: currentDeckDestination.image }} style={styles.deckCardImage} />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.9)']}
              style={styles.deckCardGradient}
            />
            
            <Animated.View style={[styles.swipeStamp, styles.savedStamp, { opacity: swipeOpacitySaved }]}>
              <Text style={styles.stampText}>SAVED</Text>
            </Animated.View>
            
            <Animated.View style={[styles.swipeStamp, styles.nopeStamp, { opacity: swipeOpacityNope }]}>
              <Text style={[styles.stampText, styles.nopeStampText]}>NOPE</Text>
            </Animated.View>
            
            <Animated.View style={[
              styles.doubleTapHeart,
              {
                opacity: heartOpacity,
                transform: [{ scale: heartScale }],
              }
            ]}>
              <Heart size={80} color="#fff" fill="#fff" />
            </Animated.View>
            
            <View style={styles.deckBadges}>
              <View style={styles.matchBadge}>
                <Sparkles size={12} color="#fff" />
                <Text style={styles.matchText}>{currentDeckDestination.matchScore}% Match</Text>
              </View>
              {currentDeckDestination.trending && (
                <View style={styles.trendingBadge}>
                  <TrendingUp size={12} color="#fff" />
                  <Text style={styles.trendingText}>Trending</Text>
                </View>
              )}
            </View>
            
            <TouchableOpacity 
              style={styles.detailsButton}
              onPress={() => handleCardDetails(currentDeckDestination)}
            >
              <Info size={18} color="#fff" />
            </TouchableOpacity>
            
            <View style={styles.deckCardContent}>
              <Text style={styles.deckCardTitle}>{currentDeckDestination.name}</Text>
              <View style={styles.deckLocationRow}>
                <MapPin size={14} color="rgba(255,255,255,0.8)" />
                <Text style={styles.deckCardCountry}>{currentDeckDestination.country}</Text>
              </View>
              
              <View style={styles.deckMeta}>
                <View style={styles.deckMetaItem}>
                  <Calendar size={14} color="rgba(255,255,255,0.7)" />
                  <Text style={styles.deckMetaText}>Best: {currentDeckDestination.bestSeason}</Text>
                </View>
                <View style={styles.deckMetaItem}>
                  <DollarSign size={14} color="rgba(255,255,255,0.7)" />
                  <Text style={styles.deckMetaText}>{currentDeckDestination.priceRange}</Text>
                </View>
              </View>
              
              <View style={styles.deckTags}>
                {currentDeckDestination.tags.map((tag, idx) => (
                  <View key={idx} style={styles.deckTag}>
                    <Text style={styles.deckTagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      </View>
      
      <View style={styles.deckActions}>
        <TouchableOpacity 
          style={[styles.deckActionButton, styles.deckPassButton]}
          onPress={handleSwipeLeft}
        >
          <X size={26} color="#FF6B6B" strokeWidth={2.5} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.deckActionButton, styles.deckPlanButtonMain]}
          onPress={() => handlePlanTrip(currentDeckDestination)}
        >
          <Text style={styles.deckPlanButtonText}>PLAN</Text>
        </TouchableOpacity>
        
        <Animated.View style={{ transform: [{ scale: heartScale }] }}>
          <TouchableOpacity 
            style={[styles.deckActionButton, styles.deckSaveButton]}
            onPress={handleHeartPress}
          >
            <Heart size={26} color="#10B981" strokeWidth={2.5} />
          </TouchableOpacity>
        </Animated.View>
      </View>
      
      <Text style={styles.deckHint}>Swipe right to save • Double-tap to like • Swipe left to pass</Text>
    </View>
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
          <View style={styles.viewModeToggle}>
            <TouchableOpacity 
              style={[styles.viewModeButton, viewMode === 'feed' && styles.viewModeButtonActive]}
              onPress={() => handleViewModeChange('feed')}
            >
              <Layers size={18} color={viewMode === 'feed' ? '#fff' : colors.textTertiary} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.viewModeButton, viewMode === 'deck' && styles.viewModeButtonActive]}
              onPress={() => handleViewModeChange('deck')}
            >
              <Heart size={18} color={viewMode === 'deck' ? '#fff' : colors.textTertiary} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.viewModeButton, viewMode === 'map' && styles.viewModeButtonActive]}
              onPress={() => handleViewModeChange('map')}
            >
              <Map size={18} color={viewMode === 'map' ? '#fff' : colors.textTertiary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <View style={[styles.searchBox, isSearchFocused && styles.searchBoxFocused]}>
            <Search size={18} color={colors.textTertiary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search destinations, vibes, budgets..."
              placeholderTextColor={colors.textTertiary}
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
            <SlidersHorizontal size={18} color={colors.text} />
          </TouchableOpacity>
        </View>

        {viewMode === 'feed' && (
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
        )}
      </View>

      <Animated.View style={[styles.modeContent, { opacity: modeTransition }]}>
        {isLoading ? (
          <LoadingState message="Finding your perfect destinations..." />
        ) : hasError ? (
          <ErrorState onRetry={handleRetry} />
        ) : isEmpty ? (
          <EmptyState 
            title="No destinations found" 
            message="Try adjusting your filters or search criteria"
            icon="search"
          />
        ) : (
          viewMode === 'deck' ? renderDeckMode() : renderFeedMode()
        )}
      </Animated.View>
    </View>
  );
}

const createStyles = (colors: any, isDarkMode: boolean, insets: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.surface,
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    zIndex: 10,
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
    color: colors.text,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textTertiary,
    marginTop: 2,
  },
  viewModeToggle: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    padding: 4,
  },
  viewModeButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewModeButtonActive: {
    backgroundColor: colors.primary,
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
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  searchBoxFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.backgroundSecondary,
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
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  filterChipActive: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  filterIcon: {
    fontSize: 14,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: colors.textSecondary,
  },
  filterLabelActive: {
    color: colors.textInverse,
  },
  modeContent: {
    flex: 1,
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
    color: colors.text,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: colors.textTertiary,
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
    color: colors.primary,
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
    backgroundColor: colors.backgroundSecondary,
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
  reelMatchBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  reelMatchText: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: '#fff',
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
    backgroundColor: colors.primary,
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
    height: 400,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: colors.backgroundSecondary,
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
  cardTitleContainer: {
    flex: 1,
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
    backgroundColor: colors.primary,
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
  deckModeContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    paddingBottom: insets.bottom + 16,
  },
  deckCardsContainer: {
    width: DECK_CARD_WIDTH,
    height: DECK_CARD_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  deckCard: {
    width: DECK_CARD_WIDTH,
    height: DECK_CARD_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'absolute',
    backgroundColor: colors.backgroundSecondary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  deckCardBack: {
    transform: [{ scale: 0.95 }, { translateY: 10 }],
    opacity: 0.6,
  },
  deckCardTouchable: {
    flex: 1,
  },
  deckCardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  deckCardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '55%',
  },
  swipeStamp: {
    position: 'absolute',
    top: 40,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 3,
    transform: [{ rotate: '-15deg' }],
  },
  savedStamp: {
    left: 20,
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  nopeStamp: {
    right: 20,
    borderColor: '#FF6B6B',
    backgroundColor: 'rgba(255, 107, 107, 0.15)',
    transform: [{ rotate: '15deg' }],
  },
  stampText: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: '#10B981',
    letterSpacing: 2,
  },
  nopeStampText: {
    color: '#FF6B6B',
  },
  doubleTapHeart: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -40,
    marginLeft: -40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  deckBadges: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    gap: 8,
  },
  detailsButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deckCardContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
  },
  deckCardTitle: {
    fontSize: 30,
    fontWeight: '700' as const,
    color: '#fff',
    marginBottom: 4,
  },
  deckLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  deckCardCountry: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.85)',
  },
  deckMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 14,
  },
  deckMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  deckMetaText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  deckTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  deckTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
  },
  deckTagText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#fff',
  },
  deckActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    flexShrink: 0,
  },
  deckActionButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  deckPassButton: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: '#FF6B6B',
  },
  deckPlanButtonMain: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
  },
  deckPlanButtonText: {
    fontSize: 16,
    fontWeight: '800' as const,
    color: '#fff',
    letterSpacing: 1,
  },
  deckSaveButton: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: '#10B981',
  },
  deckHint: {
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 20,
    flexShrink: 0,
  },
  trustSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  trustCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  trustTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: colors.text,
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
    color: colors.text,
  },
  trustStatLabel: {
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: 2,
  },
  trustDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  trustDisclaimer: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 16,
  },
});
