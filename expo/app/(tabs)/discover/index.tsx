import { StyleSheet, Text, View, Image, TouchableOpacity, Platform, Dimensions, Animated, TextInput, ScrollView, Modal, KeyboardAvoidingView, PanResponder } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { Heart, Bookmark, MapPin, Calendar, DollarSign, Star, Sparkles, TrendingUp, X, Info, ArrowRight, Search, Clock, ChevronLeft, Users, ChevronDown, Filter, Globe, Compass, Mountain, Utensils, Palette, Waves, TreePine, SlidersHorizontal } from "lucide-react-native";
import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { useQuery } from '@tanstack/react-query';
import { discoverApi } from '@/api/discover';
import * as Haptics from 'expo-haptics';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';
import { useAuth } from '@/contexts/AuthContext';
import { toggleSavedDestination, isDestinationSaved } from '@/lib/savedDestinations';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import type { Destination } from '@/types/destination';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const VIBE_FILTERS = [
  { id: 'all', label: 'All', icon: Globe },
  { id: 'romantic', label: 'Romantic', icon: Heart },
  { id: 'beach', label: 'Beach', icon: Waves },
  { id: 'culture', label: 'Culture', icon: Palette },
  { id: 'nature', label: 'Nature', icon: TreePine },
  { id: 'food', label: 'Food', icon: Utensils },
  { id: 'adventure', label: 'Adventure', icon: Mountain },
  { id: 'urban', label: 'Urban', icon: Compass },
  { id: 'wellness', label: 'Wellness', icon: Sparkles },
  { id: 'budget', label: 'Budget', icon: DollarSign },
  { id: 'scenic', label: 'Scenic', icon: Mountain },
] as const;

const SORT_OPTIONS = [
  { id: 'match', label: 'Best Match' },
  { id: 'trending', label: 'Trending' },
  { id: 'rating', label: 'Top Rated' },
  { id: 'price-low', label: 'Price: Low to High' },
  { id: 'price-high', label: 'Price: High to Low' },
] as const;

export default function DiscoverScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDarkMode } = useAppSettings();
  const { getLikedTags, getDislikedTags, recordUserAction } = useUserPreferences();
  const { user } = useAuth();

  const [currentDeckIndex, setCurrentDeckIndex] = useState(0);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showFullDetailsModal, setShowFullDetailsModal] = useState(false);
  const [infoDestination, setInfoDestination] = useState<Destination | null>(null);
  const [fullDetailsDestination, setFullDetailsDestination] = useState<Destination | null>(null);
  const [planDestination, setPlanDestination] = useState<Destination | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVibe, setSelectedVibe] = useState('all');
  const [selectedSort, setSelectedSort] = useState('match');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [fullDetailsPhotoIndex, setFullDetailsPhotoIndex] = useState(0);
  const [showTripInsightModal, setShowTripInsightModal] = useState(false);
  const [savedDestIds, setSavedDestIds] = useState<Set<string>>(new Set());

  const currentDestRef = useRef<Destination | null>(null);

  const { data: destinations = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['destinations'],
    queryFn: () => discoverApi.getDestinations(),
    staleTime: 30000,
  });

  const filteredDestinations = useMemo(() => {
    let results = destinations;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      results = results.filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (selectedVibe !== 'all') {
      results = results.filter(d =>
        d.tags.some(t => t.toLowerCase().includes(selectedVibe.toLowerCase()))
      );
    }

    switch (selectedSort) {
      case 'trending':
        results = [...results].sort((a, b) => (b.trending ? 1 : 0) - (a.trending ? 1 : 0));
        break;
      case 'rating':
        results = [...results].sort((a, b) => b.rating - a.rating);
        break;
      case 'price-low':
        results = [...results].sort((a, b) => a.priceRange.localeCompare(b.priceRange));
        break;
      case 'price-high':
        results = [...results].sort((a, b) => b.priceRange.localeCompare(a.priceRange));
        break;
      case 'match':
      default: {
        const likedTags = getLikedTags;
        const dislikedTags = getDislikedTags;
        if (likedTags.length === 0) {
          results = [...results].sort((a, b) => b.matchScore - a.matchScore);
        } else {
          results = [...results].sort((a, b) => {
            const personalScore = (dest: Destination) =>
              dest.tags.reduce((score, tag) => {
                const liIdx = likedTags.indexOf(tag);
                const diIdx = dislikedTags.indexOf(tag);
                if (liIdx !== -1) score += (likedTags.length - liIdx) * 2;
                if (diIdx !== -1) score -= (dislikedTags.length - diIdx) * 1.5;
                return score;
              }, dest.matchScore);
            return personalScore(b) - personalScore(a);
          });
        }
        break;
      }
    }

    return results;
  }, [destinations, searchQuery, selectedVibe, selectedSort, getLikedTags, getDislikedTags]);

  useEffect(() => {
    currentDestRef.current = filteredDestinations[currentDeckIndex] ?? null;
  }, [filteredDestinations, currentDeckIndex]);

  const deckPosition = useRef(new Animated.ValueXY()).current;
  const heartScale = useRef(new Animated.Value(1)).current;
  const heartOpacity = useRef(new Animated.Value(0)).current;
  const swipeGestureActive = useRef(false);
  const swipeRightRef = useRef<() => void>(() => {});
  const swipeLeftRef = useRef<() => void>(() => {});

  const deckRotation = deckPosition.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ['-8deg', '0deg', '8deg'],
  });

  const swipeOpacitySaved = deckPosition.x.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const swipeOpacityNope = deckPosition.x.interpolate({
    inputRange: [-100, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const nextCardScale = deckPosition.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: [1, 0.92, 1],
    extrapolate: 'clamp',
  });

  const nextCardOpacity = deckPosition.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: [1, 0.5, 1],
    extrapolate: 'clamp',
  });

  const SWIPE_THRESHOLD = 120;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        const isHorizontal = Math.abs(gestureState.dx) > Math.abs(gestureState.dy) * 1.5;
        const hasMoved = Math.abs(gestureState.dx) > 10;
        return isHorizontal && hasMoved;
      },
      onPanResponderGrant: () => {
        swipeGestureActive.current = true;
        console.log('[Discover] Swipe gesture started');
      },
      onPanResponderMove: (_, gestureState) => {
        deckPosition.setValue({ x: gestureState.dx, y: gestureState.dy * 0.3 });
      },
      onPanResponderRelease: (_, gestureState) => {
        swipeGestureActive.current = false;
        if (gestureState.dx > SWIPE_THRESHOLD) {
          console.log('[Discover] Swipe right detected');
          swipeRightRef.current();
        } else if (gestureState.dx < -SWIPE_THRESHOLD) {
          console.log('[Discover] Swipe left detected');
          swipeLeftRef.current();
        } else {
          Animated.spring(deckPosition, {
            toValue: { x: 0, y: 0 },
            friction: 6,
            tension: 80,
            useNativeDriver: false,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        swipeGestureActive.current = false;
        Animated.spring(deckPosition, {
          toValue: { x: 0, y: 0 },
          friction: 6,
          tension: 80,
          useNativeDriver: false,
        }).start();
      },
    })
  ).current;

  const advanceDeck = useCallback(() => {
    deckPosition.setValue({ x: 0, y: 0 });
    setCurrentPhotoIndex(0);
    setCurrentDeckIndex(prev => {
      const len = destinations.length;
      if (len === 0) return 0;
      const next = prev + 1;
      return next >= len ? 0 : next;
    });
    console.log('[Discover] Deck advanced to next card');
  }, [deckPosition, destinations.length]);

  const handleSwipeRight = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    const dest = currentDestRef.current;
    if (dest) {
      void recordUserAction({ type: 'swipe_right', destinationId: dest.id, destinationTags: dest.tags });
    }
    Animated.timing(deckPosition, {
      toValue: { x: SCREEN_WIDTH + 100, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => advanceDeck());
  }, [deckPosition, advanceDeck, recordUserAction]);

  const handleSwipeLeft = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    const dest = currentDestRef.current;
    if (dest) {
      void recordUserAction({ type: 'swipe_left', destinationId: dest.id, destinationTags: dest.tags });
    }
    Animated.timing(deckPosition, {
      toValue: { x: -SCREEN_WIDTH - 100, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => advanceDeck());
  }, [deckPosition, advanceDeck, recordUserAction]);

  useEffect(() => {
    swipeRightRef.current = handleSwipeRight;
    swipeLeftRef.current = handleSwipeLeft;
  }, [handleSwipeRight, handleSwipeLeft]);

  const handleHeartPress = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    Animated.sequence([
      Animated.spring(heartScale, {
        toValue: 1.3,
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

  const handleBookmark = useCallback(async (dest: Destination) => {
    if (!user) return;
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    const nowSaved = await toggleSavedDestination(user.id, {
      id: dest.id,
      name: dest.name,
      country: dest.country,
      image: dest.image,
      tags: dest.tags,
      rating: dest.rating,
      priceRange: dest.priceRange,
    });
    setSavedDestIds(prev => {
      const next = new Set(prev);
      if (nowSaved) next.add(dest.id); else next.delete(dest.id);
      return next;
    });
  }, [user]);

  // Load saved destination IDs when destinations load
  useEffect(() => {
    if (!user || destinations.length === 0) return;
    const load = async () => {
      const checks = await Promise.all(
        destinations.map(d => isDestinationSaved(user.id, d.id).then(saved => saved ? d.id : null))
      );
      setSavedDestIds(new Set(checks.filter(Boolean) as string[]));
    };
    void load();
  }, [user, destinations]);

  const handlePlanTrip = useCallback((destination: Destination) => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    setPlanDestination(destination);
    setStartDate('');
    setEndDate('');
    setShowPlanModal(true);
    console.log('[Discover] Opening plan modal for:', destination.name);
  }, []);

  const handleConfirmPlan = useCallback(() => {
    if (!planDestination) return;
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    setShowPlanModal(false);
    router.push({
      pathname: '/(tabs)/(trips)/trip-filters',
      params: {
        destinationName: planDestination.name,
        destinationCountry: planDestination.country,
        source: 'discover',
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      }
    });
  }, [planDestination, startDate, endDate, router]);

  const handleShowInfo = useCallback((destination: Destination) => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setInfoDestination(destination);
    setShowInfoModal(true);
    console.log('[Discover] Showing info modal for:', destination.name);
  }, []);

  const handleViewFullDetails = useCallback((destination: Destination) => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setShowInfoModal(false);
    setFullDetailsDestination(destination);
    setFullDetailsPhotoIndex(0);
    setShowFullDetailsModal(true);
    console.log('[Discover] Opening full details for:', destination.name);
  }, []);

  const handleTinderPhotoTap = useCallback((side: 'left' | 'right', destination: Destination) => {
    const photos = destination.images ?? [destination.image];
    if (photos.length <= 1) return;

    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setCurrentPhotoIndex(prev => {
      if (side === 'right') {
        return prev < photos.length - 1 ? prev + 1 : prev;
      } else {
        return prev > 0 ? prev - 1 : prev;
      }
    });
    console.log('[Discover] Photo tap:', side);
  }, []);

  useEffect(() => {
    if (destinations.length > 0 && currentDeckIndex >= destinations.length) {
      setCurrentDeckIndex(0);
    }
  }, [destinations.length, currentDeckIndex]);

  const safeIndex = destinations.length > 0 ? currentDeckIndex % destinations.length : 0;
  const currentDestination = destinations.length > 0 ? destinations[safeIndex] : undefined;
  const nextDestination = destinations.length > 1 ? destinations[(safeIndex + 1) % destinations.length] : currentDestination;

  const handleRetry = useCallback(() => {
    void refetch();
    console.log('[Discover] Retrying data fetch');
  }, [refetch]);

  const handleEnterTinderMode = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push('/(tabs)/discover/swipe-mode');
    console.log('[Discover] Opening Swipe Mode screen');
  }, [router]);

  const handleExitTinderMode = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
    console.log('[Discover] Exiting Tinder mode');
  }, [router]);

  const styles = useMemo(() => createStyles(colors, isDarkMode, insets), [colors, isDarkMode, insets]);


  const _renderBaselineDestinationCard = useCallback(({ item }: { item: Destination }) => {
    const photos = item.images ?? [item.image];
    return (
      <TouchableOpacity
        style={styles.browseCard}
        activeOpacity={0.9}
        onPress={() => handleShowInfo(item)}
        testID={`discover-card-${item.id}`}
      >
        <View style={styles.browseCardImageContainer}>
          <Image source={{ uri: photos[0] }} style={styles.browseCardImage} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.04)']}
            style={styles.browseCardImageOverlay}
          />
          {item.trending && (
            <View style={styles.browseCardTrending}>
              <TrendingUp size={9} color="#fff" />
              <Text style={styles.browseCardTrendingText}>Trending</Text>
            </View>
          )}
          <View style={styles.browseCardMatchBadge}>
            <Sparkles size={9} color="#fff" />
            <Text style={styles.browseCardMatchText}>{item.matchScore}%</Text>
          </View>
        </View>
        <View style={styles.browseCardContent}>
          <Text style={styles.browseCardName} numberOfLines={1}>{item.name}</Text>
          <View style={styles.browseCardLocationRow}>
            <MapPin size={11} color={colors.textTertiary} />
            <Text style={styles.browseCardCountry} numberOfLines={1}>{item.country}</Text>
            <View style={styles.browseCardRating}>
              <Star size={10} color="#FBBF24" fill="#FBBF24" />
              <Text style={styles.browseCardRatingText}>{item.rating}</Text>
            </View>
          </View>
          {item.tags.length > 0 && (
            <View style={styles.browseCardTagRow}>
              {item.tags.slice(0, 2).map((tag, idx) => (
                <View key={idx} style={styles.browseCardTag}>
                  <Text style={styles.browseCardTagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}
          <View style={styles.browseCardFooter}>
            <Text style={styles.browseCardPrice}>{item.priceRange}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [styles, handleShowInfo, colors.textTertiary]);

  const _renderVibeFilters = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.vibeFilterScroll}
      style={styles.vibeFilterContainer}
    >
      {VIBE_FILTERS.map((vibe) => {
        const isActive = selectedVibe === vibe.id;
        const IconComp = vibe.icon;
        return (
          <TouchableOpacity
            key={vibe.id}
            style={[styles.vibeChip, isActive && styles.vibeChipActive]}
            onPress={() => {
              setSelectedVibe(vibe.id);
              if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            activeOpacity={0.7}
          >
            <IconComp size={14} color={isActive ? '#fff' : colors.textSecondary} />
            <Text style={[styles.vibeChipText, isActive && styles.vibeChipTextActive]}>{vibe.label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );

  const _renderSortDropdown = () => (
    <View style={styles.sortContainer}>
      <TouchableOpacity
        style={styles.sortButton}
        onPress={() => setShowSortDropdown(!showSortDropdown)}
        activeOpacity={0.7}
      >
        <Filter size={14} color={colors.textSecondary} />
        <Text style={styles.sortButtonText}>
          {SORT_OPTIONS.find(s => s.id === selectedSort)?.label ?? 'Best Match'}
        </Text>
        <ChevronDown size={14} color={colors.textSecondary} />
      </TouchableOpacity>

      {showSortDropdown && (
        <View style={styles.sortDropdown}>
          {SORT_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[styles.sortOption, selectedSort === option.id && styles.sortOptionActive]}
              onPress={() => {
                setSelectedSort(option.id);
                setShowSortDropdown(false);
                if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
            >
              <Text style={[styles.sortOptionText, selectedSort === option.id && styles.sortOptionTextActive]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  const renderPhotoIndicators = (destination: Destination, activeIndex: number) => {
    const photos = destination.images ?? [destination.image];
    if (photos.length <= 1) return null;

    return (
      <View style={styles.photoIndicatorContainer}>
        {photos.map((_, idx) => (
          <View
            key={idx}
            style={[
              styles.photoIndicatorBar,
              idx === activeIndex && styles.photoIndicatorBarActive,
              { flex: 1 },
            ]}
          />
        ))}
      </View>
    );
  };

  const renderImmersiveCard = (destination: Destination, isTop: boolean) => {
    const photos = destination.images ?? [destination.image];
    const safePhotoIdx = isTop ? Math.min(currentPhotoIndex, photos.length - 1) : 0;
    const currentPhoto = photos[safePhotoIdx] ?? destination.image;

    return (
      <View style={styles.immersiveCard}>
        <Image source={{ uri: currentPhoto }} style={styles.immersiveImage} />

        {isTop && photos.length > 1 && (
          <View style={styles.photoTapZones} pointerEvents="box-none">
            <TouchableOpacity
              style={styles.photoTapLeft}
              activeOpacity={1}
              onPress={() => handleTinderPhotoTap('left', destination)}
            />
            <TouchableOpacity
              style={styles.photoTapRight}
              activeOpacity={1}
              onPress={() => handleTinderPhotoTap('right', destination)}
            />
          </View>
        )}

        <LinearGradient
          colors={['transparent', 'transparent', 'rgba(0,0,0,0.55)']}
          locations={[0, 0.5, 1]}
          style={styles.immersiveGradient}
          pointerEvents="none"
        />

        {isTop && renderPhotoIndicators(destination, safePhotoIdx)}

        {isTop && (
          <>
            <Animated.View style={[styles.swipeStamp, styles.savedStamp, { opacity: swipeOpacitySaved }]} pointerEvents="none">
              <Text style={styles.savedStampText}>SAVED</Text>
            </Animated.View>
            <Animated.View style={[styles.swipeStamp, styles.nopeStamp, { opacity: swipeOpacityNope }]} pointerEvents="none">
              <Text style={styles.nopeStampText}>NOPE</Text>
            </Animated.View>
            <Animated.View style={[
              styles.doubleTapHeart,
              { opacity: heartOpacity, transform: [{ scale: heartScale }] }
            ]} pointerEvents="none">
              <Heart size={80} color="#fff" fill="#fff" />
            </Animated.View>
          </>
        )}

        <View style={styles.cardBadgeRow} pointerEvents="none">
          <View style={styles.matchBadge}>
            <Sparkles size={11} color="#fff" />
            <Text style={styles.matchBadgeText}>{destination.matchScore}% Match</Text>
          </View>
          {destination.trending && (
            <View style={styles.trendingBadge}>
              <TrendingUp size={11} color="#fff" />
              <Text style={styles.trendingBadgeText}>Trending</Text>
            </View>
          )}
        </View>

        {isTop && (
          <TouchableOpacity
            style={styles.cardInfoButton}
            onPress={() => {
              if (currentDestination) {
                console.log('[Discover] Info button pressed for:', currentDestination.name);
                setFullDetailsDestination(currentDestination);
                setFullDetailsPhotoIndex(0);
                setShowFullDetailsModal(true);
                if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
            }}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Info size={20} color="#fff" strokeWidth={2} />
          </TouchableOpacity>
        )}

        <View style={[styles.overlayContent, { paddingBottom: isTop ? 0 : 20 }]} pointerEvents="box-none">
          <View style={styles.destinationInfo} pointerEvents="none">
            <Text style={styles.destinationName}>{destination.name}</Text>
            <View style={styles.locationRow}>
              <MapPin size={14} color="rgba(255,255,255,0.85)" />
              <Text style={styles.countryText}>{destination.country}</Text>
              <View style={styles.ratingPill}>
                <Star size={12} color="#FBBF24" fill="#FBBF24" />
                <Text style={styles.ratingText}>{destination.rating}</Text>
              </View>
            </View>
          </View>

          {destination.description && (
            <Text style={styles.hookText} numberOfLines={1} pointerEvents="none">{destination.description}</Text>
          )}

          <View style={styles.cardInfoRow} pointerEvents="none">
            <View style={styles.metaPill}>
              <DollarSign size={13} color="rgba(255,255,255,0.9)" />
              <Text style={styles.metaPillText}>{destination.priceRange}</Text>
            </View>
            {destination.tags.slice(0, 2).map((tag, idx) => (
              <View key={idx} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          {isTop && (
            <View style={[styles.bottomActions, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
              <TouchableOpacity
                style={styles.dockButtonSecondary}
                onPress={() => {
                  const dest = filteredDestinations[currentDeckIndex];
                  if (dest) void handleBookmark(dest);
                }}
                activeOpacity={0.7}
                testID="tinder-save"
              >
                <Bookmark
                  size={19}
                  color="#fff"
                  strokeWidth={2}
                  fill={filteredDestinations[currentDeckIndex] && savedDestIds.has(filteredDestinations[currentDeckIndex].id) ? '#fff' : 'transparent'}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dockButtonPass}
                onPress={handleSwipeLeft}
                activeOpacity={0.7}
                testID="tinder-pass"
              >
                <X size={22} color="#FF6B6B" strokeWidth={2.5} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dockPlanButton}
                onPress={() => {
                  if (currentDestination) {
                    handlePlanTrip(currentDestination);
                    console.log('[Discover] Plan pressed');
                  }
                }}
                activeOpacity={0.8}
                testID="tinder-plan"
              >
                <ArrowRight size={18} color="#fff" strokeWidth={2.5} />
                <Text style={styles.dockPlanText}>Plan</Text>
              </TouchableOpacity>

              <Animated.View style={{ transform: [{ scale: heartScale }] }}>
                <TouchableOpacity
                  style={styles.dockButtonLike}
                  onPress={handleHeartPress}
                  activeOpacity={0.7}
                  testID="tinder-like"
                >
                  <Heart size={22} color="#10B981" strokeWidth={2.5} />
                </TouchableOpacity>
              </Animated.View>
            </View>
          )}
        </View>
      </View>
    );
  };

  const _renderTinderMode = () => {
    if (!currentDestination) return null;
    const bgPhoto = (currentDestination.images ?? [currentDestination.image])[0];

    return (
      <View style={styles.tinderContainer}>
        <Image source={{ uri: bgPhoto }} style={styles.tinderBgImage} blurRadius={40} />
        <View style={styles.tinderBgOverlay} />

        <View style={[styles.tinderHeader, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity
            style={styles.tinderBackButton}
            onPress={handleExitTinderMode}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ChevronLeft size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.tinderHeaderTitle}>Swipe Destinations</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.cardStack}>
          {nextDestination && nextDestination.id !== currentDestination.id && (
            <Animated.View style={[
              styles.backCard,
              { transform: [{ scale: nextCardScale }], opacity: nextCardOpacity },
            ]}>
              {renderImmersiveCard(nextDestination, false)}
            </Animated.View>
          )}

          <Animated.View
            style={[
              styles.frontCard,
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
            {renderImmersiveCard(currentDestination, true)}
          </Animated.View>
        </View>
      </View>
    );
  };

  const renderBaselineScreen = () => (
    <View style={styles.baselineContainer}>
      <View style={[styles.baselineHeader, { paddingTop: insets.top + 8 }]}>
        <View>
          <Text style={styles.baselineTitle}>Discover</Text>
          <Text style={styles.baselineSubtitle}>Browse destinations</Text>
        </View>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBarRow}>
          <View style={styles.searchBar}>
            <Search size={18} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search destinations, vibes..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              testID="discover-search"
            />
          </View>
          <TouchableOpacity
            style={styles.filtersButton}
            onPress={() => router.push('/(tabs)/discover/wishlist')}
            activeOpacity={0.7}
            testID="discover-wishlist-button"
          >
            <Bookmark size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.filtersButton}
            onPress={() => router.push('/(tabs)/discover/filters')}
            activeOpacity={0.7}
            testID="discover-filters-button"
          >
            <SlidersHorizontal size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {_renderVibeFilters()}

      <ScrollView
        style={styles.baselineScroll}
        contentContainerStyle={styles.baselineScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.swipeEntryRow}
          onPress={handleEnterTinderMode}
          activeOpacity={0.7}
          testID="enter-tinder-mode"
        >
          <View style={styles.swipeEntryIconWrap}>
            <Heart size={13} color={colors.primary} />
          </View>
          <Text style={styles.swipeEntryTitle}>Swipe Mode</Text>
          <ChevronDown size={14} color={colors.textMuted} style={{ transform: [{ rotate: '-90deg' }] }} />
        </TouchableOpacity>

        {filteredDestinations.length > 0 && (
          <View style={styles.featuredSection}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Destinations</Text>
              {_renderSortDropdown()}
            </View>

            {filteredDestinations.slice(0, 8).map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.compactCard}
                activeOpacity={0.85}
                onPress={() => handleShowInfo(item)}
                testID={`discover-card-${item.id}`}
              >
                <Image source={{ uri: (item.images ?? [item.image])[0] }} style={styles.compactCardImage} />
                <View style={styles.compactCardContent}>
                  <Text style={styles.compactCardName} numberOfLines={1}>{item.name}</Text>
                  <View style={styles.compactCardRow}>
                    <MapPin size={11} color={colors.textTertiary} />
                    <Text style={styles.compactCardCountry} numberOfLines={1}>{item.country}</Text>
                    <Star size={10} color="#FBBF24" fill="#FBBF24" />
                    <Text style={styles.compactCardRating}>{item.rating}</Text>
                  </View>
                  <View style={styles.compactCardMeta}>
                    <Text style={styles.compactCardPrice}>{item.priceRange}</Text>
                    {item.tags.length > 0 && (
                      <View style={styles.compactCardTag}>
                        <Text style={styles.compactCardTagText}>{item.tags[0]}</Text>
                      </View>
                    )}
                  </View>
                </View>
                {item.matchScore > 0 && (
                  <View style={styles.compactCardMatch}>
                    <Sparkles size={10} color="#fff" />
                    <Text style={styles.compactCardMatchText}>{item.matchScore}%</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {filteredDestinations.length === 0 && !isLoading && (
          <View style={styles.noResults}>
            <Search size={40} color={colors.textMuted} />
            <Text style={styles.noResultsTitle}>No destinations found</Text>
            <Text style={styles.noResultsText}>Try a different search or vibe</Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );

  const renderInfoModal = () => (
    <Modal
      visible={showInfoModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowInfoModal(false)}
    >
      <View style={styles.infoModalOverlay}>
        <TouchableOpacity
          style={styles.infoModalBackdrop}
          activeOpacity={1}
          onPress={() => setShowInfoModal(false)}
        />
        <View style={[styles.infoModalSheet, { paddingBottom: Math.max(insets.bottom, 16) + 16 }]}>
          <View style={styles.modalHandle} />

          {infoDestination && (
            <ScrollView showsVerticalScrollIndicator={false} style={styles.infoModalScroll}>
              <Image
                source={{ uri: (infoDestination.images ?? [infoDestination.image])[0] }}
                style={styles.infoModalImage}
              />

              <View style={styles.infoModalContent}>
                <View style={styles.infoModalTitleRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.infoModalName}>{infoDestination.name}</Text>
                    <View style={styles.infoModalLocationRow}>
                      <MapPin size={14} color={colors.textTertiary} />
                      <Text style={styles.infoModalCountry}>{infoDestination.country}</Text>
                      <Star size={13} color="#FBBF24" fill="#FBBF24" />
                      <Text style={styles.infoModalRating}>{infoDestination.rating}</Text>
                    </View>
                  </View>
                  <View style={styles.infoModalMatchPill}>
                    <Sparkles size={12} color="#fff" />
                    <Text style={styles.infoModalMatchText}>{infoDestination.matchScore}%</Text>
                  </View>
                </View>

                {infoDestination.description && (
                  <Text style={styles.infoModalDescription}>{infoDestination.description}</Text>
                )}

                <View style={styles.infoModalStatsRow}>
                  <View style={styles.infoModalStat}>
                    <DollarSign size={16} color={colors.primary} />
                    <Text style={styles.infoModalStatLabel}>Price</Text>
                    <Text style={styles.infoModalStatValue}>{infoDestination.priceRange}</Text>
                  </View>
                  <View style={styles.infoModalStatDivider} />
                  <View style={styles.infoModalStat}>
                    <Calendar size={16} color={colors.primary} />
                    <Text style={styles.infoModalStatLabel}>Duration</Text>
                    <Text style={styles.infoModalStatValue}>{infoDestination.duration}</Text>
                  </View>
                  <View style={styles.infoModalStatDivider} />
                  <View style={styles.infoModalStat}>
                    <Clock size={16} color={colors.primary} />
                    <Text style={styles.infoModalStatLabel}>Best Time</Text>
                    <Text style={styles.infoModalStatValue}>{infoDestination.bestSeason}</Text>
                  </View>
                </View>

                <View style={styles.infoModalTags}>
                  {infoDestination.tags.map((tag, idx) => (
                    <View key={idx} style={styles.infoModalTag}>
                      <Text style={styles.infoModalTagText}>{tag}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.infoModalPlannedRow}>
                  <Users size={14} color={colors.textTertiary} />
                  <Text style={styles.infoModalPlannedText}>{infoDestination.plannedCount.toLocaleString()} travelers planned this</Text>
                </View>
              </View>

              <View style={styles.infoModalActions}>
                <TouchableOpacity
                  style={styles.infoModalViewFull}
                  onPress={() => handleViewFullDetails(infoDestination)}
                >
                  <Text style={styles.infoModalViewFullText}>View Full Details</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.infoModalPlanButton}
                  onPress={() => {
                    setShowInfoModal(false);
                    handlePlanTrip(infoDestination);
                  }}
                >
                  <ArrowRight size={18} color="#fff" />
                  <Text style={styles.infoModalPlanText}>Plan This Trip</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderFullDetailsModal = () => {
    if (!fullDetailsDestination) return null;
    const photos = fullDetailsDestination.images ?? [fullDetailsDestination.image];
    const safeIdx = Math.min(fullDetailsPhotoIndex, photos.length - 1);

    return (
      <Modal
        visible={showFullDetailsModal}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowFullDetailsModal(false)}
      >
        <View style={[styles.fullDetailsContainer, { paddingTop: insets.top }]}>
          <View style={styles.fullDetailsHeader}>
            <TouchableOpacity
              style={styles.fullDetailsCloseButton}
              onPress={() => setShowFullDetailsModal(false)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <ChevronLeft size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.fullDetailsHeaderTitle} numberOfLines={1}>{fullDetailsDestination.name}</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.fullDetailsScrollContent}
          >
            <View style={styles.fullDetailsGallery}>
              <ScrollView
                horizontal
                pagingEnabled={Platform.OS !== 'web'}
                snapToInterval={Platform.OS === 'web' ? SCREEN_WIDTH : undefined}
                decelerationRate={Platform.OS === 'web' ? 'fast' : undefined}
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(e) => {
                  const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
                  setFullDetailsPhotoIndex(idx);
                }}
              >
                {photos.map((photo, idx) => (
                  <Image
                    key={idx}
                    source={{ uri: photo }}
                    style={styles.fullDetailsHeroImage}
                    resizeMode="cover"
                  />
                ))}
              </ScrollView>
              {photos.length > 1 && (
                <View style={styles.fullDetailsPhotoIndicators}>
                  {photos.map((_, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.fullDetailsPhotoDot,
                        idx === safeIdx && styles.fullDetailsPhotoDotActive,
                      ]}
                    />
                  ))}
                </View>
              )}
            </View>

            <View style={styles.fullDetailsBody}>
              <View style={styles.fullDetailsCompactTitle}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fullDetailsName}>{fullDetailsDestination.name}</Text>
                  <View style={styles.fullDetailsLocationRow}>
                    <MapPin size={14} color={colors.textTertiary} />
                    <Text style={styles.fullDetailsCountry}>{fullDetailsDestination.country}</Text>
                    <Star size={13} color="#FBBF24" fill="#FBBF24" />
                    <Text style={styles.fullDetailsRatingInline}>{fullDetailsDestination.rating}</Text>
                  </View>
                </View>
                <View style={styles.fullDetailsMatchRow}>
                  <Sparkles size={12} color="#fff" />
                  <Text style={styles.fullDetailsMatchText}>{fullDetailsDestination.matchScore}%</Text>
                </View>
              </View>

              <View style={styles.fullDetailsStatsGrid}>
                <View style={styles.fullDetailsStat}>
                  <DollarSign size={18} color={colors.primary} />
                  <Text style={styles.fullDetailsStatLabel}>Price Range</Text>
                  <Text style={styles.fullDetailsStatValue}>{fullDetailsDestination.priceRange}</Text>
                </View>
                <View style={styles.fullDetailsStat}>
                  <Calendar size={18} color={colors.primary} />
                  <Text style={styles.fullDetailsStatLabel}>Duration</Text>
                  <Text style={styles.fullDetailsStatValue}>{fullDetailsDestination.duration}</Text>
                </View>
                <View style={styles.fullDetailsStat}>
                  <Clock size={18} color={colors.primary} />
                  <Text style={styles.fullDetailsStatLabel}>Best Season</Text>
                  <Text style={styles.fullDetailsStatValue}>{fullDetailsDestination.bestSeason}</Text>
                </View>
              </View>

              {fullDetailsDestination.description && (
                <View style={styles.fullDetailsSection}>
                  <Text style={styles.fullDetailsSectionTitle}>About</Text>
                  <Text style={styles.fullDetailsDescription}>{fullDetailsDestination.description}</Text>
                </View>
              )}

              {fullDetailsDestination.highlights && fullDetailsDestination.highlights.length > 0 && (
                <View style={styles.fullDetailsSection}>
                  <Text style={styles.fullDetailsSectionTitle}>Highlights</Text>
                  {fullDetailsDestination.highlights.map((h, idx) => (
                    <View key={idx} style={styles.fullDetailsListItem}>
                      <View style={styles.fullDetailsListDot} />
                      <Text style={styles.fullDetailsListText}>{h}</Text>
                    </View>
                  ))}
                </View>
              )}

              {fullDetailsDestination.activities && fullDetailsDestination.activities.length > 0 && (
                <View style={styles.fullDetailsSection}>
                  <Text style={styles.fullDetailsSectionTitle}>Activities & Experiences</Text>
                  {fullDetailsDestination.activities.map((a, idx) => (
                    <View key={idx} style={styles.fullDetailsListItem}>
                      <View style={[styles.fullDetailsListDot, { backgroundColor: colors.accent ?? '#10B981' }]} />
                      <Text style={styles.fullDetailsListText}>{a}</Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.fullDetailsSection}>
                <Text style={styles.fullDetailsSectionTitle}>Vibes</Text>
                <View style={styles.fullDetailsTags}>
                  {fullDetailsDestination.tags.map((tag, idx) => (
                    <View key={idx} style={styles.fullDetailsTag}>
                      <Text style={styles.fullDetailsTagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.fullDetailsSection}>
                <Text style={styles.fullDetailsSectionTitle}>Practical Info</Text>
                <View style={styles.fullDetailsPracticalGrid}>
                  <View style={styles.fullDetailsPracticalItem}>
                    <Clock size={16} color={colors.primary} />
                    <View>
                      <Text style={styles.fullDetailsPracticalLabel}>Best Season</Text>
                      <Text style={styles.fullDetailsPracticalValue}>{fullDetailsDestination.bestSeason}</Text>
                    </View>
                  </View>
                  <View style={styles.fullDetailsPracticalItem}>
                    <Calendar size={16} color={colors.primary} />
                    <View>
                      <Text style={styles.fullDetailsPracticalLabel}>Recommended Stay</Text>
                      <Text style={styles.fullDetailsPracticalValue}>{fullDetailsDestination.duration}</Text>
                    </View>
                  </View>
                  <View style={styles.fullDetailsPracticalItem}>
                    <DollarSign size={16} color={colors.primary} />
                    <View>
                      <Text style={styles.fullDetailsPracticalLabel}>Budget</Text>
                      <Text style={styles.fullDetailsPracticalValue}>{fullDetailsDestination.priceRange}</Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.fullDetailsTravelersRow}>
                <Users size={16} color={colors.textTertiary} />
                <Text style={styles.fullDetailsTravelersText}>
                  {fullDetailsDestination.plannedCount.toLocaleString()} travelers have planned this trip
                </Text>
              </View>
            </View>

            <View style={{ height: 120 }} />
          </ScrollView>

          <View style={[styles.fullDetailsCTA, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
            <TouchableOpacity
              style={styles.fullDetailsMoreInfoButton}
              onPress={() => {
                setShowFullDetailsModal(false);
                setShowTripInsightModal(true);
                console.log('[Discover] More info pressed for:', fullDetailsDestination.name);
              }}
              activeOpacity={0.85}
            >
              <Info size={18} color={colors.primary} />
              <Text style={styles.fullDetailsMoreInfoText}>More Info</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.fullDetailsPlanButton}
              onPress={() => {
                setShowFullDetailsModal(false);
                handlePlanTrip(fullDetailsDestination);
              }}
              activeOpacity={0.85}
            >
              <ArrowRight size={20} color="#fff" />
              <Text style={styles.fullDetailsPlanText}>Plan This Trip</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };


  const renderTripInsightModal = () => {
    const dest = fullDetailsDestination;
    if (!dest) return null;

    const estimatedCosts = [
      { label: 'Flights', estimate: dest.priceRange === '$' ? '$150-$400' : dest.priceRange === '$$' ? '$400-$900' : dest.priceRange === '$$$' ? '$800-$1,500' : '$1,200-$2,500' },
      { label: 'Accommodation', estimate: dest.priceRange === '$' ? '$20-$60/night' : dest.priceRange === '$$' ? '$60-$150/night' : dest.priceRange === '$$$' ? '$150-$350/night' : '$300-$700/night' },
      { label: 'Activities', estimate: dest.priceRange === '$' ? '$50-$150 total' : dest.priceRange === '$$' ? '$150-$400 total' : dest.priceRange === '$$$' ? '$300-$800 total' : '$600-$1,500 total' },
      { label: 'Food & Dining', estimate: dest.priceRange === '$' ? '$15-$30/day' : dest.priceRange === '$$' ? '$30-$70/day' : dest.priceRange === '$$$' ? '$60-$150/day' : '$120-$300/day' },
      { label: 'Local Transport', estimate: dest.priceRange === '$' ? '$5-$15/day' : dest.priceRange === '$$' ? '$15-$40/day' : dest.priceRange === '$$$' ? '$30-$80/day' : '$60-$150/day' },
    ];

    const suggestedItinerary = [
      { day: 'Day 1', activity: `Arrive in ${dest.name}, settle in, explore nearby area` },
      { day: 'Day 2', activity: dest.highlights?.[0] ? `Visit ${dest.highlights[0]}` : 'Explore top local attractions' },
      { day: 'Day 3', activity: dest.activities?.[0] ? dest.activities[0] : 'Immerse in local culture and cuisine' },
      { day: 'Day 4', activity: dest.highlights?.[1] ? `Discover ${dest.highlights[1]}` : 'Day trip or adventure activity' },
      { day: 'Day 5', activity: dest.activities?.[1] ? dest.activities[1] : 'Relax and enjoy the local vibe' },
    ];

    return (
      <Modal
        visible={showTripInsightModal}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowTripInsightModal(false)}
      >
        <View style={[styles.fullDetailsContainer, { paddingTop: insets.top }]}>
          <View style={styles.fullDetailsHeader}>
            <TouchableOpacity
              style={styles.fullDetailsCloseButton}
              onPress={() => {
                setShowTripInsightModal(false);
                setShowFullDetailsModal(true);
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <ChevronLeft size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.fullDetailsHeaderTitle} numberOfLines={1}>Trip Insight</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.tripInsightScrollContent}
          >
            <View style={styles.tripInsightHeroRow}>
              <Image source={{ uri: (dest.images ?? [dest.image])[0] }} style={styles.tripInsightHeroImage} />
              <View style={styles.tripInsightHeroInfo}>
                <Text style={styles.tripInsightHeroName}>{dest.name}</Text>
                <View style={styles.tripInsightHeroLocationRow}>
                  <MapPin size={13} color={colors.textTertiary} />
                  <Text style={styles.tripInsightHeroCountry}>{dest.country}</Text>
                </View>
                <View style={styles.tripInsightHeroMeta}>
                  <View style={styles.tripInsightMetaChip}>
                    <DollarSign size={12} color={colors.primary} />
                    <Text style={styles.tripInsightMetaChipText}>{dest.priceRange}</Text>
                  </View>
                  <View style={styles.tripInsightMetaChip}>
                    <Calendar size={12} color={colors.primary} />
                    <Text style={styles.tripInsightMetaChipText}>{dest.duration}</Text>
                  </View>
                </View>
              </View>
            </View>

            {dest.description && (
              <View style={styles.tripInsightSection}>
                <Text style={styles.tripInsightSectionTitle}>Overview</Text>
                <Text style={styles.tripInsightBodyText}>{dest.description}</Text>
              </View>
            )}

            <View style={styles.tripInsightSection}>
              <Text style={styles.tripInsightSectionTitle}>Suggested Itinerary</Text>
              {suggestedItinerary.map((item, idx) => (
                <View key={idx} style={styles.tripInsightItineraryItem}>
                  <View style={styles.tripInsightItineraryDayBadge}>
                    <Text style={styles.tripInsightItineraryDayText}>{item.day}</Text>
                  </View>
                  <Text style={styles.tripInsightItineraryActivity}>{item.activity}</Text>
                </View>
              ))}
            </View>

            {dest.highlights && dest.highlights.length > 0 && (
              <View style={styles.tripInsightSection}>
                <Text style={styles.tripInsightSectionTitle}>Highlights</Text>
                {dest.highlights.map((h, idx) => (
                  <View key={idx} style={styles.fullDetailsListItem}>
                    <View style={styles.fullDetailsListDot} />
                    <Text style={styles.fullDetailsListText}>{h}</Text>
                  </View>
                ))}
              </View>
            )}

            {dest.activities && dest.activities.length > 0 && (
              <View style={styles.tripInsightSection}>
                <Text style={styles.tripInsightSectionTitle}>Activities & Experiences</Text>
                {dest.activities.map((a, idx) => (
                  <View key={idx} style={styles.fullDetailsListItem}>
                    <View style={[styles.fullDetailsListDot, { backgroundColor: colors.accent ?? '#10B981' }]} />
                    <Text style={styles.fullDetailsListText}>{a}</Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.tripInsightSection}>
              <Text style={styles.tripInsightSectionTitle}>Estimated Cost Breakdown</Text>
              <View style={styles.tripInsightCostCard}>
                {estimatedCosts.map((cost, idx) => (
                  <View key={idx} style={styles.tripInsightCostRow}>
                    <Text style={styles.tripInsightCostLabel}>{cost.label}</Text>
                    <Text style={styles.tripInsightCostValue}>{cost.estimate}</Text>
                  </View>
                ))}
                <View style={styles.tripInsightCostDivider} />
                <View style={styles.tripInsightCostRow}>
                  <Text style={styles.tripInsightCostTotalLabel}>Overall Budget</Text>
                  <Text style={styles.tripInsightCostTotalValue}>{dest.priceRange}</Text>
                </View>
              </View>
            </View>

            <View style={styles.tripInsightSection}>
              <Text style={styles.tripInsightSectionTitle}>Vibes</Text>
              <View style={styles.fullDetailsTags}>
                {dest.tags.map((tag, idx) => (
                  <View key={idx} style={styles.fullDetailsTag}>
                    <Text style={styles.fullDetailsTagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.tripInsightSection}>
              <Text style={styles.tripInsightSectionTitle}>Practical Info</Text>
              <View style={styles.fullDetailsPracticalGrid}>
                <View style={styles.fullDetailsPracticalItem}>
                  <Clock size={16} color={colors.primary} />
                  <View>
                    <Text style={styles.fullDetailsPracticalLabel}>Best Season</Text>
                    <Text style={styles.fullDetailsPracticalValue}>{dest.bestSeason}</Text>
                  </View>
                </View>
                <View style={styles.fullDetailsPracticalItem}>
                  <Calendar size={16} color={colors.primary} />
                  <View>
                    <Text style={styles.fullDetailsPracticalLabel}>Recommended Stay</Text>
                    <Text style={styles.fullDetailsPracticalValue}>{dest.duration}</Text>
                  </View>
                </View>
                <View style={styles.fullDetailsPracticalItem}>
                  <Users size={16} color={colors.primary} />
                  <View>
                    <Text style={styles.fullDetailsPracticalLabel}>Travelers Planned</Text>
                    <Text style={styles.fullDetailsPracticalValue}>{dest.plannedCount.toLocaleString()}</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={{ height: 120 }} />
          </ScrollView>

          <View style={[styles.fullDetailsCTA, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
            <TouchableOpacity
              style={styles.fullDetailsPlanButton}
              onPress={() => {
                setShowTripInsightModal(false);
                handlePlanTrip(dest);
              }}
              activeOpacity={0.85}
            >
              <ArrowRight size={20} color="#fff" />
              <Text style={styles.fullDetailsPlanText}>Plan This Trip</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderPlanModal = () => (
    <Modal
      visible={showPlanModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowPlanModal(false)}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setShowPlanModal(false)}
        />
        <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 16) + 16 }]}>
          <View style={styles.modalHandle} />

          {planDestination && (
            <>
              <View style={styles.modalHeader}>
                <Image source={{ uri: planDestination.image }} style={styles.modalImage} />
                <View style={styles.modalHeaderInfo}>
                  <Text style={styles.modalTitle}>{planDestination.name}</Text>
                  <View style={styles.modalLocationRow}>
                    <MapPin size={14} color={colors.textTertiary} />
                    <Text style={styles.modalSubtitle}>{planDestination.country}</Text>
                  </View>
                  <Text style={styles.modalPrice}>{planDestination.priceRange}</Text>
                </View>
              </View>

              <View style={styles.dateSection}>
                <Text style={styles.dateSectionTitle}>When do you want to go?</Text>
                <Text style={styles.dateSectionHint}>Optional — you can set dates later</Text>
                <View style={styles.dateInputRow}>
                  <View style={styles.dateInputGroup}>
                    <Text style={styles.dateLabel}>Start Date</Text>
                    <TextInput
                      style={styles.dateInput}
                      placeholder="e.g. Jun 15"
                      placeholderTextColor={colors.textMuted}
                      value={startDate}
                      onChangeText={setStartDate}
                    />
                  </View>
                  <View style={styles.dateSeparator}>
                    <ArrowRight size={16} color={colors.textTertiary} />
                  </View>
                  <View style={styles.dateInputGroup}>
                    <Text style={styles.dateLabel}>End Date</Text>
                    <TextInput
                      style={styles.dateInput}
                      placeholder="e.g. Jun 22"
                      placeholderTextColor={colors.textMuted}
                      value={endDate}
                      onChangeText={setEndDate}
                    />
                  </View>
                </View>

                <View style={styles.quickDateRow}>
                  {['3 days', '5 days', '1 week', '2 weeks'].map((label) => (
                    <TouchableOpacity
                      key={label}
                      style={styles.quickDateChip}
                      onPress={() => {
                        const today = new Date();
                        const days = label === '3 days' ? 3 : label === '5 days' ? 5 : label === '1 week' ? 7 : 14;
                        const end = new Date(today);
                        end.setDate(end.getDate() + days);
                        const fmt = (d: Date) => `${d.toLocaleString('en', { month: 'short' })} ${d.getDate()}`;
                        setStartDate(fmt(today));
                        setEndDate(fmt(end));
                      }}
                    >
                      <Text style={styles.quickDateText}>{label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity style={styles.confirmPlanButton} onPress={handleConfirmPlan}>
                <Text style={styles.confirmPlanText}>Start Planning</Text>
                <ArrowRight size={18} color="#fff" />
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {isLoading ? (
        <LoadingState message="Finding your perfect destinations..." />
      ) : isError ? (
        <ErrorState
          title="Failed to load destinations"
          message={error?.message || 'Something went wrong'}
          onRetry={handleRetry}
        />
      ) : destinations.length === 0 ? (
        <EmptyState
          title="No destinations found"
          message="Try adjusting your filters or search criteria"
          icon="search"
        />
      ) : (
        renderBaselineScreen()
      )}

      {renderPlanModal()}
      {renderInfoModal()}
      {renderFullDetailsModal()}
      {renderTripInsightModal()}
    </View>
  );
}

const createStyles = (colors: any, isDarkMode: boolean, _insets: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDarkMode ? '#0A0A0B' : '#F8F6FD',
  },

  baselineContainer: {
    flex: 1,
  },
  baselineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  baselineTitle: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: colors.text,
    letterSpacing: -0.7,
  },
  baselineSubtitle: {
    fontSize: 13,
    color: colors.textTertiary,
    marginTop: 3,
    fontWeight: '500' as const,
    letterSpacing: 0.15,
  },
  tinderEntryButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: isDarkMode ? colors.surface : '#F5F3F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#EEECEB',
  },

  searchRow: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  searchBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#EEECEB',
    gap: 10,
  },
  filtersButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#EEECEB',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 0,
  },

  vibeFilterContainer: {
    maxHeight: 44,
    marginBottom: 8,
  },
  vibeFilterScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  vibeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#E8E6E3',
  },
  vibeChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  vibeChipText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.textSecondary,
  },
  vibeChipTextActive: {
    color: '#fff',
  },

  sortContainer: {
    position: 'relative',
    zIndex: 10,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: isDarkMode ? colors.surface : '#F5F3F0',
  },
  sortButtonText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: colors.textSecondary,
  },
  sortDropdown: {
    position: 'absolute',
    top: 38,
    right: 0,
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderRadius: 14,
    paddingVertical: 6,
    minWidth: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 12,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#EEECEB',
    zIndex: 100,
  },
  sortOption: {
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  sortOptionActive: {
    backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
  },
  sortOptionText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  sortOptionTextActive: {
    color: colors.primary,
    fontWeight: '600' as const,
  },

  baselineScroll: {
    flex: 1,
  },
  baselineScrollContent: {
    paddingHorizontal: 20,
  },

  swipeBanner: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  swipeBannerCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#EEECEB',
    gap: 8,
  },
  swipeBannerCompactText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500' as const,
    color: colors.textSecondary,
  },

  featuredSection: {
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    zIndex: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: colors.text,
    letterSpacing: -0.2,
  },
  swipeEntryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#EAE6F2',
    gap: 10,
  },
  swipeEntryIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: isDarkMode ? 'rgba(139,92,246,0.12)' : '#F3EEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swipeEntryTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.textSecondary,
    letterSpacing: -0.1,
  },

  browseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  browseGridItem: {
    width: (SCREEN_WIDTH - 54) / 2,
  },
  browseCard: {
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: isDarkMode ? 0.2 : 0.08,
    shadowRadius: 14,
    elevation: 4,
    borderWidth: isDarkMode ? 0 : 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  browseCardImageContainer: {
    position: 'relative',
  },
  browseCardImage: {
    width: '100%',
    height: 150,
    backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F0EEEC',
  },
  browseCardImageOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 40,
  },
  browseCardTrending: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.88)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 3,
  },
  browseCardTrendingText: {
    fontSize: 9,
    fontWeight: '700' as const,
    color: '#fff',
    letterSpacing: 0.2,
  },
  browseCardMatchBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.88)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 3,
  },
  browseCardMatchText: {
    fontSize: 10,
    fontWeight: '700' as const,
    color: '#fff',
  },
  browseCardContent: {
    padding: 12,
    gap: 5,
  },
  browseCardName: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: colors.text,
    letterSpacing: -0.2,
  },
  browseCardLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  browseCardCountry: {
    fontSize: 12,
    color: colors.textTertiary,
    flex: 1,
  },
  browseCardRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  browseCardRatingText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: colors.textSecondary,
  },
  browseCardTagRow: {
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
  },
  browseCardTag: {
    backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F5F3F0',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  browseCardTagText: {
    fontSize: 10,
    fontWeight: '500' as const,
    color: colors.textTertiary,
  },
  browseCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  browseCardPrice: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: colors.primary,
  },

  noResults: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 8,
  },
  noResultsTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: colors.text,
  },
  noResultsText: {
    fontSize: 14,
    color: colors.textTertiary,
  },

  tinderContainer: {
    flex: 1,
  },
  tinderBgImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.35,
  },
  tinderBgOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: isDarkMode ? 'rgba(10,10,12,0.55)' : 'rgba(20,20,30,0.3)',
  },
  tinderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
    zIndex: 10,
  },
  tinderBackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  tinderHeaderTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  cardStack: {
    flex: 1,
    marginHorizontal: 10,
    marginBottom: 10,
  },
  backCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 4,
    bottom: 0,
    borderRadius: 24,
    overflow: 'hidden',
  },
  frontCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  immersiveCard: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: colors.backgroundSecondary,
  },
  immersiveImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  immersiveGradient: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  cardInfoButton: {
    position: 'absolute',
    top: 28,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    zIndex: 12,
  },

  photoTapZones: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: '45%',
    flexDirection: 'row',
    zIndex: 8,
  },
  photoTapLeft: {
    flex: 1,
  },
  photoTapRight: {
    flex: 1,
  },

  photoIndicatorContainer: {
    position: 'absolute',
    top: 12,
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 4,
    zIndex: 10,
  },
  photoIndicatorBar: {
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  photoIndicatorBarActive: {
    backgroundColor: '#fff',
  },

  swipeStamp: {
    position: 'absolute',
    top: 80,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 3,
    zIndex: 5,
  },
  savedStamp: {
    left: 24,
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    transform: [{ rotate: '-12deg' }],
  },
  savedStampText: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: '#10B981',
    letterSpacing: 3,
  },
  nopeStamp: {
    right: 24,
    borderColor: '#FF6B6B',
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
    transform: [{ rotate: '12deg' }],
  },
  nopeStampText: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: '#FF6B6B',
    letterSpacing: 3,
  },
  doubleTapHeart: {
    position: 'absolute',
    top: '40%',
    left: '50%',
    marginTop: -40,
    marginLeft: -40,
    zIndex: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },

  cardBadgeRow: {
    position: 'absolute',
    top: 28,
    left: 16,
    flexDirection: 'row',
    gap: 8,
    zIndex: 5,
  },
  matchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 4,
  },
  matchBadgeText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#fff',
  },
  trendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 4,
  },
  trendingBadgeText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#fff',
  },


  overlayContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 18,
    zIndex: 10,
  },
  cardInfoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  bottomActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingTop: 8,
  },
  destinationInfo: {
    flex: 1,
  },
  destinationName: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: '#fff',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  countryText: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: 'rgba(255,255,255,0.9)',
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 3,
    marginLeft: 6,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: '#fff',
  },
  hookText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 8,
    fontStyle: 'italic' as const,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },

  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  metaPillText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#fff',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: 'rgba(255,255,255,0.95)',
  },

  frostedDock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: isDarkMode ? 'rgba(30, 30, 36, 0.92)' : 'rgba(255, 255, 255, 0.94)',
    borderRadius: 32,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 28,
    marginTop: 14,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: isDarkMode ? 0.3 : 0.12,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
  },
  dockButtonPass: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,107,107,0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,107,107,0.3)',
  },
  dockButtonSecondary: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  dockPlanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(165, 145, 220, 0.55)',
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 25,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(200, 185, 240, 0.35)',
    shadowColor: 'rgba(165, 145, 220, 0.3)',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  dockButtonInfo: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(96, 165, 250, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.3)',
  },
  dockPlanText: {
    fontSize: 16,
    fontWeight: '800' as const,
    color: '#fff',
    letterSpacing: 0.3,
  },
  dockButtonLike: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16,185,129,0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(16,185,129,0.3)',
  },

  infoModalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  infoModalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  infoModalSheet: {
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: SCREEN_HEIGHT * 0.85,
    paddingTop: 12,
  },
  infoModalScroll: {
    paddingHorizontal: 20,
  },
  infoModalImage: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    marginBottom: 16,
  },
  infoModalContent: {
    gap: 14,
  },
  infoModalTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoModalName: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: colors.text,
    letterSpacing: -0.3,
  },
  infoModalLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  infoModalCountry: {
    fontSize: 14,
    color: colors.textSecondary,
    marginRight: 8,
  },
  infoModalRating: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.text,
    marginLeft: 3,
  },
  infoModalMatchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
  },
  infoModalMatchText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#fff',
  },
  infoModalDescription: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  infoModalStatsRow: {
    flexDirection: 'row',
    backgroundColor: isDarkMode ? colors.backgroundSecondary : colors.surfaceSecondary,
    borderRadius: 14,
    padding: 14,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  infoModalStat: {
    alignItems: 'center',
    gap: 4,
  },
  infoModalStatLabel: {
    fontSize: 11,
    color: colors.textTertiary,
    fontWeight: '500' as const,
  },
  infoModalStatValue: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: colors.text,
  },
  infoModalStatDivider: {
    width: 1,
    height: 36,
    backgroundColor: colors.border,
  },
  infoModalTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  infoModalTag: {
    backgroundColor: isDarkMode ? colors.backgroundSecondary : 'rgba(107,78,255,0.06)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  infoModalTagText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.primary,
  },
  infoModalPlannedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoModalPlannedText: {
    fontSize: 13,
    color: colors.textTertiary,
  },
  infoModalActions: {
    gap: 10,
    marginTop: 20,
    marginBottom: 8,
  },
  infoModalViewFull: {
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  infoModalViewFullText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: colors.text,
  },
  infoModalPlanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  infoModalPlanText: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: '#fff',
  },

  fullDetailsContainer: {
    flex: 1,
    backgroundColor: isDarkMode ? colors.backgroundColor : '#fff',
  },
  fullDetailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: isDarkMode ? colors.border : colors.borderLight,
  },
  fullDetailsCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: isDarkMode ? colors.surface : colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullDetailsHeaderTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: colors.text,
    flex: 1,
    textAlign: 'center' as const,
    marginHorizontal: 12,
    letterSpacing: -0.2,
  },
  fullDetailsScrollContent: {
    paddingBottom: 24,
  },
  fullDetailsGallery: {
    position: 'relative',
  },
  fullDetailsHeroImage: {
    width: SCREEN_WIDTH,
    height: 260,
    backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F0EEEC',
  },
  fullDetailsPhotoIndicators: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  fullDetailsPhotoDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  fullDetailsPhotoDotActive: {
    backgroundColor: '#fff',
    width: 20,
    borderRadius: 4,
  },
  fullDetailsBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  fullDetailsCompactTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  fullDetailsName: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: colors.text,
    letterSpacing: -0.5,
  },
  fullDetailsLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  fullDetailsCountry: {
    fontSize: 14,
    color: colors.textSecondary,
    marginRight: 6,
  },
  fullDetailsRatingInline: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.text,
    marginLeft: 3,
  },
  fullDetailsMatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  fullDetailsMatchText: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: '#fff',
  },
  fullDetailsStatsGrid: {
    flexDirection: 'row',
    backgroundColor: isDarkMode ? colors.surface : colors.surfaceSecondary,
    borderRadius: 16,
    padding: 16,
    justifyContent: 'space-around',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : colors.cardBorder,
  },
  fullDetailsStat: {
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  fullDetailsStatLabel: {
    fontSize: 11,
    color: colors.textTertiary,
    fontWeight: '500' as const,
  },
  fullDetailsStatValue: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: colors.text,
  },
  fullDetailsSection: {
    marginBottom: 24,
  },
  fullDetailsSectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 10,
  },
  fullDetailsDescription: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  fullDetailsTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  fullDetailsTag: {
    backgroundColor: isDarkMode ? colors.backgroundSecondary : 'rgba(107,78,255,0.06)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  fullDetailsTagText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.primary,
  },
  fullDetailsPracticalGrid: {
    gap: 12,
  },
  fullDetailsPracticalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: isDarkMode ? colors.surface : colors.surfaceSecondary,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : colors.cardBorder,
  },
  fullDetailsPracticalLabel: {
    fontSize: 12,
    color: colors.textTertiary,
    fontWeight: '500' as const,
  },
  fullDetailsPracticalValue: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: colors.text,
    marginTop: 1,
  },
  fullDetailsListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  fullDetailsListDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  fullDetailsListText: {
    fontSize: 15,
    color: colors.textSecondary,
    flex: 1,
  },
  fullDetailsTravelersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: isDarkMode ? colors.surface : colors.surfaceSecondary,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : colors.cardBorder,
  },
  fullDetailsTravelersText: {
    fontSize: 14,
    color: colors.textSecondary,
    flex: 1,
  },
  fullDetailsCTA: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: isDarkMode ? 'rgba(12,11,16,0.96)' : 'rgba(255,255,255,0.96)',
    borderTopWidth: 1,
    borderTopColor: isDarkMode ? colors.border : colors.borderLight,
    gap: 8,
  },
  fullDetailsMoreInfoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    borderWidth: 1.5,
    borderColor: isDarkMode ? colors.border : colors.border,
    backgroundColor: isDarkMode ? colors.surface : colors.surfaceSecondary,
  },
  fullDetailsMoreInfoText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: colors.primary,
  },
  fullDetailsPlanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  fullDetailsPlanText: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: '#fff',
  },
  tripInsightScrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  tripInsightHeroRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 24,
  },
  tripInsightHeroImage: {
    width: 90,
    height: 90,
    borderRadius: 18,
    backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F0EEEC',
  },
  tripInsightHeroInfo: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  tripInsightHeroName: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: colors.text,
    letterSpacing: -0.3,
  },
  tripInsightHeroLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tripInsightHeroCountry: {
    fontSize: 14,
    color: colors.textTertiary,
  },
  tripInsightHeroMeta: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  tripInsightMetaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F0ECFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  tripInsightMetaChipText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: colors.primary,
  },
  tripInsightSection: {
    marginBottom: 24,
  },
  tripInsightSectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 12,
  },
  tripInsightBodyText: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  tripInsightItineraryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: isDarkMode ? colors.border : '#F0EEEC',
  },
  tripInsightItineraryDayBadge: {
    backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F0ECFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    minWidth: 52,
    alignItems: 'center',
  },
  tripInsightItineraryDayText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: colors.primary,
  },
  tripInsightItineraryActivity: {
    fontSize: 14,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  tripInsightCostCard: {
    backgroundColor: isDarkMode ? colors.surface : '#F8F7F5',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : '#EEECEB',
    gap: 12,
  },
  tripInsightCostRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tripInsightCostLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  tripInsightCostValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.text,
  },
  tripInsightCostDivider: {
    height: 1,
    backgroundColor: isDarkMode ? colors.border : '#E8E6E3',
  },
  tripInsightCostTotalLabel: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: colors.text,
  },
  tripInsightCostTotalValue: {
    fontSize: 16,
    fontWeight: '800' as const,
    color: colors.primary,
  },

  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalSheet: {
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 24,
  },
  modalImage: {
    width: 72,
    height: 72,
    borderRadius: 16,
  },
  modalHeaderInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.text,
  },
  modalLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: colors.textTertiary,
  },
  modalPrice: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.primary,
    marginTop: 4,
  },
  dateSection: {
    marginBottom: 24,
  },
  dateSectionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 4,
  },
  dateSectionHint: {
    fontSize: 13,
    color: colors.textTertiary,
    marginBottom: 14,
  },
  dateInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateInputGroup: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  dateInput: {
    backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F5F3F1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dateSeparator: {
    paddingTop: 20,
  },
  quickDateRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  quickDateChip: {
    flex: 1,
    backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F5F3F1',
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickDateText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: colors.textSecondary,
  },
  confirmPlanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  confirmPlanText: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: '#fff',
  },

  compactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : colors.cardBorder,
    gap: 12,
  },
  compactCardImage: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: isDarkMode ? colors.backgroundSecondary : colors.backgroundSecondary,
  },
  compactCardContent: {
    flex: 1,
    gap: 3,
  },
  compactCardName: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: colors.text,
    letterSpacing: -0.2,
  },
  compactCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  compactCardCountry: {
    fontSize: 12,
    color: colors.textTertiary,
    marginRight: 4,
  },
  compactCardRating: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: colors.textSecondary,
    marginLeft: 2,
  },
  compactCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  compactCardPrice: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: colors.primary,
  },
  compactCardTag: {
    backgroundColor: isDarkMode ? colors.backgroundSecondary : colors.surfaceSecondary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  compactCardTagText: {
    fontSize: 11,
    fontWeight: '500' as const,
    color: colors.textTertiary,
  },
  compactCardMatch: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.88)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 3,
  },
  compactCardMatchText: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: '#fff',
  },
});
