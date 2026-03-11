import { StyleSheet, Text, View, Image, TouchableOpacity, Platform, Dimensions, Animated, TextInput, PanResponder, Modal, KeyboardAvoidingView } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { Heart, Bookmark, MapPin, Calendar, DollarSign, Star, Sparkles, TrendingUp, X, Info, ArrowRight } from "lucide-react-native";
import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { useQuery } from '@tanstack/react-query';
import { discoverApi } from '@/api/discover';
import * as Haptics from 'expo-haptics';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import type { Destination } from '@/types/destination';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function DiscoverScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDarkMode } = useAppSettings();

  const [currentDeckIndex, setCurrentDeckIndex] = useState(0);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [planDestination, setPlanDestination] = useState<Destination | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const { data: destinations = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['destinations'],
    queryFn: () => discoverApi.getDestinations(),
    staleTime: 30000,
  });

  const deckPosition = useRef(new Animated.ValueXY()).current;
  const heartScale = useRef(new Animated.Value(1)).current;
  const heartOpacity = useRef(new Animated.Value(0)).current;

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

  const isHorizontalSwipe = useRef(false);
  const isVerticalSwipe = useRef(false);
  const gestureDecided = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gesture) => {
        return Math.abs(gesture.dx) > 8 || Math.abs(gesture.dy) > 8;
      },
      onPanResponderGrant: () => {
        isHorizontalSwipe.current = false;
        isVerticalSwipe.current = false;
        gestureDecided.current = false;
      },
      onPanResponderMove: (_, gesture) => {
        if (!gestureDecided.current) {
          if (Math.abs(gesture.dx) > 15 || Math.abs(gesture.dy) > 15) {
            gestureDecided.current = true;
            if (Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5) {
              isHorizontalSwipe.current = true;
            } else if (Math.abs(gesture.dy) > Math.abs(gesture.dx) * 1.5) {
              isVerticalSwipe.current = true;
            } else {
              isHorizontalSwipe.current = true;
            }
          }
          return;
        }

        if (isHorizontalSwipe.current) {
          deckPosition.setValue({ x: gesture.dx, y: gesture.dy * 0.15 });
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (isHorizontalSwipe.current) {
          if (gesture.dx > 120 || (gesture.dx > 50 && gesture.vx > 0.5)) {
            handleSwipeRight();
          } else if (gesture.dx < -120 || (gesture.dx < -50 && gesture.vx < -0.5)) {
            handleSwipeLeft();
          } else {
            Animated.spring(deckPosition, {
              toValue: { x: 0, y: 0 },
              friction: 7,
              tension: 80,
              useNativeDriver: false,
            }).start();
          }
        } else {
          deckPosition.setValue({ x: 0, y: 0 });
        }
      },
    })
  ).current;

  const handleSwipeRight = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    Animated.timing(deckPosition, {
      toValue: { x: SCREEN_WIDTH + 100, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      deckPosition.setValue({ x: 0, y: 0 });
      setCurrentPhotoIndex(0);
      setCurrentDeckIndex(prev => destinations.length > 0 ? (prev + 1) % destinations.length : 0);
    });
    console.log('[Discover] Swiped right - saved');
  }, [deckPosition, destinations.length]);

  const handleSwipeLeft = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    Animated.timing(deckPosition, {
      toValue: { x: -SCREEN_WIDTH - 100, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      deckPosition.setValue({ x: 0, y: 0 });
      setCurrentPhotoIndex(0);
      setCurrentDeckIndex(prev => destinations.length > 0 ? (prev + 1) % destinations.length : 0);
    });
    console.log('[Discover] Swiped left - passed');
  }, [deckPosition, destinations.length]);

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
    console.log('[Discover] Planning trip to:', planDestination.name, 'dates:', startDate, '-', endDate);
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

  const handleCardDetails = useCallback((destination: Destination) => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push(`/(tabs)/discover/${destination.id}`);
  }, [router]);

  const handleNextPhoto = useCallback((destination: Destination) => {
    const photos = destination.images ?? [destination.image];
    if (currentPhotoIndex < photos.length - 1) {
      if (Platform.OS !== 'web') {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      setCurrentPhotoIndex(prev => prev + 1);
    }
  }, [currentPhotoIndex]);

  const handlePrevPhoto = useCallback((_destination: Destination) => {
    if (currentPhotoIndex > 0) {
      if (Platform.OS !== 'web') {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      setCurrentPhotoIndex(prev => prev - 1);
    }
  }, [currentPhotoIndex]);

  const lastTap = useRef<number>(0);
  const singleTapTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCardTap = useCallback((destination: Destination, tapX: number) => {
    const now = Date.now();
    const timeSinceLastTap = now - lastTap.current;

    if (timeSinceLastTap < 300) {
      if (singleTapTimeout.current) {
        clearTimeout(singleTapTimeout.current);
        singleTapTimeout.current = null;
      }
      if (Platform.OS !== 'web') {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }
      heartOpacity.setValue(1);
      Animated.sequence([
        Animated.spring(heartScale, {
          toValue: 1.4,
          friction: 3,
          tension: 100,
          useNativeDriver: true,
        }),
        Animated.timing(heartScale, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.delay(300),
        Animated.timing(heartOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        handleSwipeRight();
      });
    } else {
      singleTapTimeout.current = setTimeout(() => {
        const photos = destination.images ?? [destination.image];
        const cardWidth = SCREEN_WIDTH - 24;
        const tapZone = tapX / cardWidth;

        if (photos.length > 1) {
          if (tapZone < 0.3) {
            handlePrevPhoto(destination);
          } else if (tapZone > 0.7) {
            handleNextPhoto(destination);
          }
        }
      }, 300);
    }
    lastTap.current = now;
  }, [heartOpacity, heartScale, handleSwipeRight, handleNextPhoto, handlePrevPhoto]);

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

  const styles = useMemo(() => createStyles(colors, isDarkMode, insets), [colors, isDarkMode, insets]);

  const CARD_HEIGHT = SCREEN_HEIGHT - insets.top - insets.bottom - 56 - 16;

  const renderPhotoIndicators = (destination: Destination) => {
    const photos = destination.images ?? [destination.image];
    if (photos.length <= 1) return null;

    return (
      <View style={styles.photoIndicatorContainer}>
        {photos.map((_, idx) => (
          <View
            key={idx}
            style={[
              styles.photoIndicatorBar,
              idx === currentPhotoIndex && styles.photoIndicatorBarActive,
              { flex: 1 },
            ]}
          />
        ))}
      </View>
    );
  };

  const renderImmersiveCard = (destination: Destination, isTop: boolean) => {
    const photos = destination.images ?? [destination.image];
    const currentPhoto = photos[isTop ? currentPhotoIndex : 0] ?? destination.image;

    const cardContent = (
      <View style={[styles.immersiveCard, { height: CARD_HEIGHT }]}>
        <Image source={{ uri: currentPhoto }} style={styles.immersiveImage} />

        <LinearGradient
          colors={['rgba(0,0,0,0.3)', 'transparent', 'transparent', 'rgba(0,0,0,0.75)']}
          locations={[0, 0.2, 0.45, 1]}
          style={styles.immersiveGradient}
        />

        {isTop && renderPhotoIndicators(destination)}

        {isTop && (
          <>
            <Animated.View style={[styles.swipeStamp, styles.savedStamp, { opacity: swipeOpacitySaved }]}>
              <Text style={styles.savedStampText}>SAVED</Text>
            </Animated.View>
            <Animated.View style={[styles.swipeStamp, styles.nopeStamp, { opacity: swipeOpacityNope }]}>
              <Text style={styles.nopeStampText}>NOPE</Text>
            </Animated.View>
            <Animated.View style={[
              styles.doubleTapHeart,
              { opacity: heartOpacity, transform: [{ scale: heartScale }] }
            ]}>
              <Heart size={80} color="#fff" fill="#fff" />
            </Animated.View>
          </>
        )}

        <View style={styles.cardBadgeRow}>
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
            style={styles.infoButton}
            onPress={() => handleCardDetails(destination)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Info size={20} color="#fff" />
          </TouchableOpacity>
        )}

        <View style={styles.overlayContent}>
          <View style={styles.overlayTop}>
            <View style={styles.destinationInfo}>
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
          </View>

          {destination.description && (
            <Text style={styles.hookText} numberOfLines={1}>{destination.description}</Text>
          )}

          <View style={styles.metaRow}>
            <View style={styles.metaPill}>
              <DollarSign size={13} color="rgba(255,255,255,0.9)" />
              <Text style={styles.metaPillText}>{destination.priceRange}</Text>
            </View>
            <View style={styles.metaPill}>
              <Calendar size={13} color="rgba(255,255,255,0.9)" />
              <Text style={styles.metaPillText}>{destination.duration}</Text>
            </View>
          </View>

          <View style={styles.tagRow}>
            {destination.tags.slice(0, 4).map((tag, idx) => (
              <View key={idx} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );

    return cardContent;
  };

  const renderDeckContent = () => {
    if (!currentDestination) return null;

    return (
      <View style={styles.deckContainer}>
        <View style={[styles.cardStack, { height: CARD_HEIGHT }]}>
          {nextDestination && nextDestination.id !== currentDestination.id && (
            <Animated.View style={[
              styles.backCard,
              { height: CARD_HEIGHT, transform: [{ scale: nextCardScale }], opacity: nextCardOpacity },
            ]}>
              {renderImmersiveCard(nextDestination, false)}
            </Animated.View>
          )}

          <Animated.View
            style={[
              styles.frontCard,
              { height: CARD_HEIGHT },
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
              style={{ flex: 1 }}
              onPress={(e) => {
                const tapX = e.nativeEvent.locationX;
                handleCardTap(currentDestination, tapX);
              }}
            >
              {renderImmersiveCard(currentDestination, true)}
            </TouchableOpacity>
          </Animated.View>
        </View>

        <View style={[styles.actionBar, { paddingBottom: Math.max(insets.bottom, 8) + 8 }]}>
          <TouchableOpacity
            style={[styles.actionButton, styles.passButton]}
            onPress={handleSwipeLeft}
          >
            <X size={28} color="#FF6B6B" strokeWidth={2.5} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.bookmarkButton]}
            onPress={() => {
              if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              handleSwipeRight();
            }}
          >
            <Bookmark size={24} color={colors.primary} strokeWidth={2} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.planButtonLarge]}
            onPress={() => currentDestination && handlePlanTrip(currentDestination)}
          >
            <ArrowRight size={22} color="#fff" strokeWidth={2.5} />
            <Text style={styles.planButtonLargeText}>Plan</Text>
          </TouchableOpacity>

          <Animated.View style={{ transform: [{ scale: heartScale }] }}>
            <TouchableOpacity
              style={[styles.actionButton, styles.likeButton]}
              onPress={handleHeartPress}
            >
              <Heart size={28} color="#10B981" strokeWidth={2.5} />
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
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
        renderDeckContent()
      )}

      {renderPlanModal()}
    </View>
  );
}

const createStyles = (colors: any, isDarkMode: boolean, insets: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDarkMode ? '#0A0A0B' : '#F5F3F1',
  },
  deckContainer: {
    flex: 1,
    paddingTop: insets.top + 4,
  },
  cardStack: {
    flex: 1,
    marginHorizontal: 12,
    marginBottom: 8,
  },
  backCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 4,
    borderRadius: 24,
    overflow: 'hidden',
  },
  frontCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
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
  },

  photoIndicatorContainer: {
    position: 'absolute',
    top: insets.top > 20 ? 12 : 8,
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
    top: insets.top > 20 ? 28 : 22,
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
  infoButton: {
    position: 'absolute',
    top: insets.top > 20 ? 28 : 22,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },

  overlayContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  overlayTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 6,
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
    marginBottom: 10,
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

  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  passButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderWidth: 2,
    borderColor: '#FF6B6B',
  },
  bookmarkButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  planButtonLarge: {
    width: 88,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    gap: 4,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  planButtonLargeText: {
    fontSize: 16,
    fontWeight: '800' as const,
    color: '#fff',
    letterSpacing: 0.5,
  },
  likeButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: isDarkMode ? colors.surface : '#fff',
    borderWidth: 2,
    borderColor: '#10B981',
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
});
