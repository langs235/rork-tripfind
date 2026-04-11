import { StyleSheet, Text, View, Image, TouchableOpacity, Platform, Dimensions, Animated, Modal, TextInput, ScrollView, KeyboardAvoidingView, PanResponder } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { Heart, Bookmark, MapPin, Calendar, DollarSign, Star, Sparkles, TrendingUp, X, Info, ArrowRight, Clock, ChevronLeft, Users } from "lucide-react-native";
import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { useQuery } from '@tanstack/react-query';
import { discoverApi } from '@/api/discover';
import * as Haptics from 'expo-haptics';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';
import type { Destination } from '@/types/destination';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function SwipeModeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDarkMode } = useAppSettings();
  const { recordUserAction } = useUserPreferences();

  const currentDestRef = useRef<Destination | null>(null);

  const [currentDeckIndex, setCurrentDeckIndex] = useState(0);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showFullDetailsModal, setShowFullDetailsModal] = useState(false);
  const [fullDetailsDestination, setFullDetailsDestination] = useState<Destination | null>(null);
  const [planDestination, setPlanDestination] = useState<Destination | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [_fullDetailsPhotoIndex, setFullDetailsPhotoIndex] = useState(0);

  const { data: destinations = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['destinations'],
    queryFn: () => discoverApi.getDestinations(),
    staleTime: 30000,
  });

  useEffect(() => {
    currentDestRef.current = destinations[currentDeckIndex] ?? null;
  }, [destinations, currentDeckIndex]);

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
        console.log('[SwipeMode] Swipe gesture started');
      },
      onPanResponderMove: (_, gestureState) => {
        deckPosition.setValue({ x: gestureState.dx, y: gestureState.dy * 0.3 });
      },
      onPanResponderRelease: (_, gestureState) => {
        swipeGestureActive.current = false;
        if (gestureState.dx > SWIPE_THRESHOLD) {
          swipeRightRef.current();
        } else if (gestureState.dx < -SWIPE_THRESHOLD) {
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
    console.log('[SwipeMode] Deck advanced');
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
      Animated.spring(heartScale, { toValue: 1.3, friction: 3, tension: 100, useNativeDriver: true }),
      Animated.spring(heartScale, { toValue: 1, friction: 5, useNativeDriver: true }),
    ]).start(() => handleSwipeRight());
  }, [heartScale, handleSwipeRight]);

  const handlePlanTrip = useCallback((destination: Destination) => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    setPlanDestination(destination);
    setStartDate('');
    setEndDate('');
    setShowPlanModal(true);
    console.log('[SwipeMode] Plan modal for:', destination.name);
  }, []);

  const handleConfirmPlan = useCallback(() => {
    if (!planDestination) return;
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    setShowPlanModal(false);
    router.push({
      pathname: '/(tabs)/(trips)/generate-trip',
      params: {
        destinationId: planDestination.id,
        destinationName: planDestination.name,
        country: planDestination.country,
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      }
    });
  }, [planDestination, startDate, endDate, router]);

  const handleShowInfo = useCallback((destination: Destination) => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setFullDetailsDestination(destination);
    setFullDetailsPhotoIndex(0);
    setShowFullDetailsModal(true);
    console.log('[SwipeMode] Info for:', destination.name);
  }, []);

  const handleTinderPhotoTap = useCallback((side: 'left' | 'right', destination: Destination) => {
    const photos = destination.images ?? [destination.image];
    if (photos.length <= 1) return;
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCurrentPhotoIndex(prev => {
      if (side === 'right') return prev < photos.length - 1 ? prev + 1 : prev;
      return prev > 0 ? prev - 1 : prev;
    });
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
  }, [refetch]);

  const handleExit = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
    console.log('[SwipeMode] Exiting');
  }, [router]);

  const styles = useMemo(() => createStyles(colors, isDarkMode, insets), [colors, isDarkMode, insets]);

  const renderPhotoIndicators = (destination: Destination, activeIndex: number) => {
    const photos = destination.images ?? [destination.image];
    if (photos.length <= 1) return null;
    return (
      <View style={styles.photoIndicatorContainer}>
        {photos.map((_, idx) => (
          <View key={idx} style={[styles.photoIndicatorBar, idx === activeIndex && styles.photoIndicatorBarActive, { flex: 1 }]} />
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
            <TouchableOpacity style={styles.photoTapLeft} activeOpacity={1} onPress={() => handleTinderPhotoTap('left', destination)} />
            <TouchableOpacity style={styles.photoTapRight} activeOpacity={1} onPress={() => handleTinderPhotoTap('right', destination)} />
          </View>
        )}
        <LinearGradient colors={['transparent', 'transparent', 'rgba(0,0,0,0.55)']} locations={[0, 0.5, 1]} style={styles.immersiveGradient} pointerEvents="none" />
        {isTop && renderPhotoIndicators(destination, safePhotoIdx)}
        {isTop && (
          <>
            <Animated.View style={[styles.swipeStamp, styles.savedStamp, { opacity: swipeOpacitySaved }]} pointerEvents="none">
              <Text style={styles.savedStampText}>SAVED</Text>
            </Animated.View>
            <Animated.View style={[styles.swipeStamp, styles.nopeStamp, { opacity: swipeOpacityNope }]} pointerEvents="none">
              <Text style={styles.nopeStampText}>NOPE</Text>
            </Animated.View>
            <Animated.View style={[styles.doubleTapHeart, { opacity: heartOpacity, transform: [{ scale: heartScale }] }]} pointerEvents="none">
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
              <TouchableOpacity style={styles.dockButtonSecondary} onPress={() => { if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); handleSwipeRight(); }} activeOpacity={0.7} testID="tinder-save">
                <Bookmark size={19} color="#fff" strokeWidth={2} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.dockButtonPass} onPress={handleSwipeLeft} activeOpacity={0.7} testID="tinder-pass">
                <X size={22} color="#FF6B6B" strokeWidth={2.5} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.dockPlanButton} onPress={() => { if (currentDestination) handlePlanTrip(currentDestination); }} activeOpacity={0.8} testID="tinder-plan">
                <ArrowRight size={18} color="#fff" strokeWidth={2.5} />
                <Text style={styles.dockPlanText}>Plan</Text>
              </TouchableOpacity>
              <Animated.View style={{ transform: [{ scale: heartScale }] }}>
                <TouchableOpacity style={styles.dockButtonLike} onPress={handleHeartPress} activeOpacity={0.7} testID="tinder-like">
                  <Heart size={22} color="#10B981" strokeWidth={2.5} />
                </TouchableOpacity>
              </Animated.View>
              <TouchableOpacity style={styles.dockButtonInfo} onPress={() => { if (currentDestination) handleShowInfo(currentDestination); }} activeOpacity={0.7} testID="tinder-info">
                <Info size={19} color="#60A5FA" strokeWidth={2} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <LoadingState message="Loading destinations..." />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <ErrorState title="Failed to load" message={error?.message || 'Something went wrong'} onRetry={handleRetry} />
      </View>
    );
  }

  if (!currentDestination) return null;

  const bgPhoto = (currentDestination.images ?? [currentDestination.image])[0];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Image source={{ uri: bgPhoto }} style={styles.tinderBgImage} blurRadius={40} />
      <View style={styles.tinderBgOverlay} />
      <View style={[styles.tinderHeader, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity style={styles.tinderBackButton} onPress={handleExit} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <ChevronLeft size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.tinderHeaderTitle}>Swipe Destinations</Text>
        <View style={{ width: 40 }} />
      </View>
      <View style={styles.cardStack}>
        {nextDestination && nextDestination.id !== currentDestination.id && (
          <Animated.View style={[styles.backCard, { transform: [{ scale: nextCardScale }], opacity: nextCardOpacity }]}>
            {renderImmersiveCard(nextDestination, false)}
          </Animated.View>
        )}
        <Animated.View
          style={[styles.frontCard, { transform: [{ translateX: deckPosition.x }, { translateY: deckPosition.y }, { rotate: deckRotation }] }]}
          {...panResponder.panHandlers}
        >
          {renderImmersiveCard(currentDestination, true)}
        </Animated.View>
      </View>

      <Modal visible={showPlanModal} transparent animationType="slide" onRequestClose={() => setShowPlanModal(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setShowPlanModal(false)} />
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
                      <TextInput style={styles.dateInput} placeholder="e.g. Jun 15" placeholderTextColor={colors.textMuted} value={startDate} onChangeText={setStartDate} />
                    </View>
                    <View style={styles.dateSeparatorView}>
                      <ArrowRight size={16} color={colors.textTertiary} />
                    </View>
                    <View style={styles.dateInputGroup}>
                      <Text style={styles.dateLabel}>End Date</Text>
                      <TextInput style={styles.dateInput} placeholder="e.g. Jun 22" placeholderTextColor={colors.textMuted} value={endDate} onChangeText={setEndDate} />
                    </View>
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

      <Modal visible={showFullDetailsModal} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setShowFullDetailsModal(false)}>
        {fullDetailsDestination && (
          <View style={[styles.fullDetailsContainer, { paddingTop: insets.top }]}>
            <View style={styles.fullDetailsHeader}>
              <TouchableOpacity style={styles.fullDetailsCloseButton} onPress={() => setShowFullDetailsModal(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <ChevronLeft size={24} color={colors.text} />
              </TouchableOpacity>
              <Text style={styles.fullDetailsHeaderTitle} numberOfLines={1}>{fullDetailsDestination.name}</Text>
              <View style={{ width: 40 }} />
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
              <View style={styles.fullDetailsGallery}>
                <ScrollView horizontal pagingEnabled={Platform.OS !== 'web'} showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(e) => setFullDetailsPhotoIndex(Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH))}>
                  {(fullDetailsDestination.images ?? [fullDetailsDestination.image]).map((photo, idx) => (
                    <Image key={idx} source={{ uri: photo }} style={styles.fullDetailsHeroImage} resizeMode="cover" />
                  ))}
                </ScrollView>
              </View>
              <View style={styles.fullDetailsBody}>
                <Text style={styles.fullDetailsName}>{fullDetailsDestination.name}</Text>
                <View style={styles.fullDetailsLocationRow}>
                  <MapPin size={14} color={colors.textTertiary} />
                  <Text style={styles.fullDetailsCountry}>{fullDetailsDestination.country}</Text>
                  <Star size={13} color="#FBBF24" fill="#FBBF24" />
                  <Text style={styles.fullDetailsRating}>{fullDetailsDestination.rating}</Text>
                </View>
                <View style={styles.fullDetailsStatsGrid}>
                  <View style={styles.fullDetailsStat}>
                    <DollarSign size={18} color={colors.primary} />
                    <Text style={styles.fullDetailsStatLabel}>Price</Text>
                    <Text style={styles.fullDetailsStatValue}>{fullDetailsDestination.priceRange}</Text>
                  </View>
                  <View style={styles.fullDetailsStat}>
                    <Calendar size={18} color={colors.primary} />
                    <Text style={styles.fullDetailsStatLabel}>Duration</Text>
                    <Text style={styles.fullDetailsStatValue}>{fullDetailsDestination.duration}</Text>
                  </View>
                  <View style={styles.fullDetailsStat}>
                    <Clock size={18} color={colors.primary} />
                    <Text style={styles.fullDetailsStatLabel}>Best Time</Text>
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
                      <View key={idx} style={styles.listItem}>
                        <View style={styles.listDot} />
                        <Text style={styles.listText}>{h}</Text>
                      </View>
                    ))}
                  </View>
                )}
                <View style={styles.fullDetailsSection}>
                  <Text style={styles.fullDetailsSectionTitle}>Vibes</Text>
                  <View style={styles.tagRow}>
                    {fullDetailsDestination.tags.map((tag, idx) => (
                      <View key={idx} style={styles.vibeTag}>
                        <Text style={styles.vibeTagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                </View>
                <View style={styles.travelersRow}>
                  <Users size={14} color={colors.textTertiary} />
                  <Text style={styles.travelersText}>{fullDetailsDestination.plannedCount.toLocaleString()} travelers planned this</Text>
                </View>
              </View>
            </ScrollView>
            <View style={[styles.fullDetailsCTA, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
              <TouchableOpacity style={styles.planButton} onPress={() => { setShowFullDetailsModal(false); handlePlanTrip(fullDetailsDestination); }} activeOpacity={0.85}>
                <ArrowRight size={20} color="#fff" />
                <Text style={styles.planButtonText}>Plan This Trip</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

const createStyles = (colors: any, isDarkMode: boolean, _insets: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: isDarkMode ? '#0A0A0B' : '#F8F6FD' },
  tinderBgImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%', opacity: 0.35 },
  tinderBgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: isDarkMode ? 'rgba(10,10,12,0.55)' : 'rgba(20,20,30,0.3)' },
  tinderHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8, zIndex: 10 },
  tinderBackButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.25)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  tinderHeaderTitle: { fontSize: 17, fontWeight: '700' as const, color: '#fff', textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  cardStack: { flex: 1, marginHorizontal: 10, marginBottom: 10 },
  backCard: { position: 'absolute', left: 0, right: 0, top: 4, bottom: 0, borderRadius: 24, overflow: 'hidden' },
  frontCard: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 24, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 24, elevation: 12 },
  immersiveCard: { flex: 1, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.backgroundSecondary },
  immersiveImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  immersiveGradient: { ...StyleSheet.absoluteFillObject, zIndex: 1 },
  photoTapZones: { position: 'absolute', top: 0, left: 0, right: 0, bottom: '45%', flexDirection: 'row', zIndex: 8 },
  photoTapLeft: { flex: 1 },
  photoTapRight: { flex: 1 },
  photoIndicatorContainer: { position: 'absolute', top: 12, left: 16, right: 16, flexDirection: 'row', gap: 4, zIndex: 10 },
  photoIndicatorBar: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)' },
  photoIndicatorBarActive: { backgroundColor: '#fff' },
  swipeStamp: { position: 'absolute', top: 80, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, borderWidth: 3, zIndex: 5 },
  savedStamp: { left: 24, borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.2)', transform: [{ rotate: '-12deg' }] },
  savedStampText: { fontSize: 28, fontWeight: '800' as const, color: '#10B981', letterSpacing: 3 },
  nopeStamp: { right: 24, borderColor: '#FF6B6B', backgroundColor: 'rgba(255,107,107,0.2)', transform: [{ rotate: '12deg' }] },
  nopeStampText: { fontSize: 28, fontWeight: '800' as const, color: '#FF6B6B', letterSpacing: 3 },
  doubleTapHeart: { position: 'absolute', top: '40%', left: '50%', marginTop: -40, marginLeft: -40, zIndex: 20 },
  cardBadgeRow: { position: 'absolute', top: 28, left: 16, flexDirection: 'row', gap: 8, zIndex: 5 },
  matchBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(16,185,129,0.85)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, gap: 4 },
  matchBadgeText: { fontSize: 12, fontWeight: '700' as const, color: '#fff' },
  trendingBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(239,68,68,0.85)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, gap: 4 },
  trendingBadgeText: { fontSize: 12, fontWeight: '700' as const, color: '#fff' },
  overlayContent: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 18, zIndex: 10 },
  destinationInfo: { flex: 1 },
  destinationName: { fontSize: 32, fontWeight: '800' as const, color: '#fff', letterSpacing: -0.5, textShadowColor: 'rgba(0,0,0,0.4)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 6 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  countryText: { fontSize: 15, fontWeight: '500' as const, color: 'rgba(255,255,255,0.9)' },
  ratingPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12, gap: 3, marginLeft: 6 },
  ratingText: { fontSize: 13, fontWeight: '700' as const, color: '#fff' },
  hookText: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginBottom: 8, fontStyle: 'italic' as const },
  cardInfoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  metaPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, gap: 4 },
  metaPillText: { fontSize: 13, fontWeight: '600' as const, color: '#fff' },
  tag: { backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14 },
  tagText: { fontSize: 12, fontWeight: '600' as const, color: 'rgba(255,255,255,0.95)' },
  bottomActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingTop: 8 },
  dockButtonPass: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,107,107,0.15)', borderWidth: 1.5, borderColor: 'rgba(255,107,107,0.3)' },
  dockButtonSecondary: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  dockPlanButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(165,145,220,0.55)', paddingHorizontal: 22, paddingVertical: 13, borderRadius: 25, gap: 6, borderWidth: 1, borderColor: 'rgba(200,185,240,0.35)' },
  dockPlanText: { fontSize: 16, fontWeight: '800' as const, color: '#fff', letterSpacing: 0.3 },
  dockButtonLike: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(16,185,129,0.15)', borderWidth: 1.5, borderColor: 'rgba(16,185,129,0.3)' },
  dockButtonInfo: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(96,165,250,0.15)', borderWidth: 1, borderColor: 'rgba(96,165,250,0.3)' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: { backgroundColor: isDarkMode ? colors.surface : '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 12, paddingHorizontal: 20 },
  modalHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: isDarkMode ? colors.border : '#D4D0DE', alignSelf: 'center', marginBottom: 16 },
  modalHeader: { flexDirection: 'row', gap: 14, marginBottom: 20 },
  modalImage: { width: 70, height: 70, borderRadius: 16 },
  modalHeaderInfo: { flex: 1, justifyContent: 'center' },
  modalTitle: { fontSize: 18, fontWeight: '700' as const, color: colors.text, letterSpacing: -0.3 },
  modalLocationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  modalSubtitle: { fontSize: 13, color: colors.textTertiary },
  modalPrice: { fontSize: 14, fontWeight: '600' as const, color: colors.primary, marginTop: 4 },
  dateSection: { marginBottom: 16 },
  dateSectionTitle: { fontSize: 16, fontWeight: '600' as const, color: colors.text, marginBottom: 4 },
  dateSectionHint: { fontSize: 12, color: colors.textMuted, marginBottom: 12 },
  dateInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dateInputGroup: { flex: 1 },
  dateLabel: { fontSize: 12, fontWeight: '500' as const, color: colors.textTertiary, marginBottom: 6 },
  dateInput: { backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F9FAFB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: colors.text, borderWidth: 1, borderColor: isDarkMode ? colors.border : '#E5E7EB' },
  dateSeparatorView: { paddingTop: 18 },
  confirmPlanButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 14, gap: 8 },
  confirmPlanText: { fontSize: 16, fontWeight: '700' as const, color: '#fff' },
  fullDetailsContainer: { flex: 1, backgroundColor: isDarkMode ? colors.backgroundColor : '#fff' },
  fullDetailsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: isDarkMode ? colors.border : colors.borderLight },
  fullDetailsCloseButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: isDarkMode ? colors.surface : colors.surfaceSecondary, alignItems: 'center', justifyContent: 'center' },
  fullDetailsHeaderTitle: { fontSize: 16, fontWeight: '700' as const, color: colors.text, flex: 1, textAlign: 'center' as const, marginHorizontal: 12 },
  fullDetailsGallery: { position: 'relative' },
  fullDetailsHeroImage: { width: SCREEN_WIDTH, height: 260, backgroundColor: isDarkMode ? colors.backgroundSecondary : '#F0EEEC' },
  fullDetailsBody: { paddingHorizontal: 20, paddingTop: 16 },
  fullDetailsName: { fontSize: 24, fontWeight: '800' as const, color: colors.text, letterSpacing: -0.5, marginBottom: 4 },
  fullDetailsLocationRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 16 },
  fullDetailsCountry: { fontSize: 14, color: colors.textSecondary, marginRight: 6 },
  fullDetailsRating: { fontSize: 14, fontWeight: '600' as const, color: colors.text, marginLeft: 3 },
  fullDetailsStatsGrid: { flexDirection: 'row', backgroundColor: isDarkMode ? colors.surface : colors.surfaceSecondary, borderRadius: 16, padding: 16, justifyContent: 'space-around', marginBottom: 24, borderWidth: 1, borderColor: isDarkMode ? colors.border : colors.cardBorder },
  fullDetailsStat: { alignItems: 'center', gap: 6, flex: 1 },
  fullDetailsStatLabel: { fontSize: 11, color: colors.textTertiary, fontWeight: '500' as const },
  fullDetailsStatValue: { fontSize: 14, fontWeight: '700' as const, color: colors.text },
  fullDetailsSection: { marginBottom: 24 },
  fullDetailsSectionTitle: { fontSize: 18, fontWeight: '700' as const, color: colors.text, marginBottom: 10 },
  fullDetailsDescription: { fontSize: 15, color: colors.textSecondary, lineHeight: 24 },
  listItem: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  listDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary },
  listText: { fontSize: 14, color: colors.textSecondary, flex: 1 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  vibeTag: { backgroundColor: isDarkMode ? colors.backgroundSecondary : 'rgba(107,78,255,0.06)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  vibeTagText: { fontSize: 13, fontWeight: '600' as const, color: colors.primary },
  travelersRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  travelersText: { fontSize: 13, color: colors.textTertiary },
  fullDetailsCTA: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingTop: 12, backgroundColor: isDarkMode ? colors.backgroundColor : '#fff', borderTopWidth: 1, borderTopColor: isDarkMode ? colors.border : colors.borderLight },
  planButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 14, gap: 8 },
  planButtonText: { fontSize: 17, fontWeight: '700' as const, color: '#fff' },
});
