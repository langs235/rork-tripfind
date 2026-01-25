import { StyleSheet, Text, View, Image, TouchableOpacity, Platform, Dimensions, Animated, Easing, ActivityIndicator } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { X, Star, Heart, RotateCcw, Zap, Share2, SlidersHorizontal, Bookmark, Compass, Film, MapPin, Calendar, MessageCircle, User, Crown, RefreshCw, AlertCircle, Sparkles } from "lucide-react-native";
import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import * as Haptics from 'expo-haptics';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';
import { 
  fetchPersonalizedRecommendations, 
  refreshRecommendations, 
  getMatchScoreLabel,
  getBudgetFitLabel,
  getDurationFitLabel,
  PersonalizedDestination 
} from '@/services/aiPersonalizationService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function SwipeDiscoverScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { preferences, userActions, recordUserAction, getLikedTags, getDislikedTags, isLoading: prefsLoading } = useUserPreferences();
  
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [pendingReset, setPendingReset] = useState(false);
  const isDesktop = Platform.OS === 'web';

  const swipeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const nextCardScale = useRef(new Animated.Value(0.92)).current;
  const nextCardOpacity = useRef(new Animated.Value(0.6)).current;
  const likeOpacity = useRef(new Animated.Value(0)).current;
  const nopeOpacity = useRef(new Animated.Value(0)).current;
  const superLikeOpacity = useRef(new Animated.Value(0)).current;
  const buttonScaleLeft = useRef(new Animated.Value(1)).current;
  const buttonScaleRight = useRef(new Animated.Value(1)).current;
  const buttonScaleCenter = useRef(new Animated.Value(1)).current;
  const detailsOpacity = useRef(new Animated.Value(0)).current;
  const detailsTranslateY = useRef(new Animated.Value(15)).current;
  const loadingRotation = useRef(new Animated.Value(0)).current;

  const { 
    data: recommendationsData, 
    isLoading: recommendationsLoading, 
    error: recommendationsError,
    refetch: refetchRecommendations,
    isRefetching,
  } = useQuery({
    queryKey: ['personalizedRecommendations', preferences, userActions, getLikedTags, getDislikedTags],
    queryFn: () => fetchPersonalizedRecommendations(preferences, userActions, getLikedTags, getDislikedTags),
    enabled: !prefsLoading,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  const refreshMutation = useMutation({
    mutationFn: () => {
      if (!recommendationsData?.destinations) {
        return fetchPersonalizedRecommendations(preferences, userActions, getLikedTags, getDislikedTags);
      }
      return refreshRecommendations(recommendationsData.destinations, preferences, getLikedTags, getDislikedTags)
        .then(destinations => ({ ...recommendationsData, destinations, refreshedAt: Date.now() }));
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['personalizedRecommendations', preferences, userActions, getLikedTags, getDislikedTags], data);
      setCurrentCardIndex(0);
      console.log('[Discover] Recommendations refreshed with updated learning');
    },
  });

  const handleRefresh = useCallback(() => {
    refreshMutation.mutate();
  }, [refreshMutation.mutate]);

  const destinations = useMemo(() => 
    recommendationsData?.destinations || [], 
    [recommendationsData]
  );

  const currentDestination = destinations[currentCardIndex];
  const nextDestination = destinations[(currentCardIndex + 1) % Math.max(destinations.length, 1)];
  const hasMoreCards = currentCardIndex < destinations.length - 1;

  const isLoading = prefsLoading || recommendationsLoading;
  const hasError = !!recommendationsError;

  useEffect(() => {
    if (isLoading) {
      Animated.loop(
        Animated.timing(loadingRotation, {
          toValue: 1,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    } else {
      loadingRotation.setValue(0);
    }
  }, [isLoading]);

  useEffect(() => {
    if (pendingReset) {
      resetAnimations();
      setIsAnimating(false);
      setPendingReset(false);
    }
  }, [pendingReset, currentCardIndex]);

  useEffect(() => {
    if (!currentDestination) return;
    
    detailsOpacity.setValue(0);
    detailsTranslateY.setValue(15);
    
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(detailsOpacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(detailsTranslateY, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    }, 800);

    return () => clearTimeout(timer);
  }, [currentCardIndex, currentDestination]);

  const resetAnimations = useCallback(() => {
    swipeAnim.setValue(0);
    scaleAnim.setValue(1);
    opacityAnim.setValue(1);
    nextCardScale.setValue(0.92);
    nextCardOpacity.setValue(0.6);
    likeOpacity.setValue(0);
    nopeOpacity.setValue(0);
    superLikeOpacity.setValue(0);
  }, [swipeAnim, scaleAnim, opacityAnim, nextCardScale, nextCardOpacity, likeOpacity, nopeOpacity, superLikeOpacity]);

  const handleSwipe = useCallback((direction: string) => {
    if (isAnimating || !currentDestination) return;
    setIsAnimating(true);
    
    console.log(`[Discover] Swiped ${direction} on ${currentDestination.name}`);
    
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    const actionType = direction === 'left' ? 'swipe_left' : direction === 'right' ? 'swipe_right' : 'save';
    recordUserAction({
      type: actionType,
      destinationId: currentDestination.id,
      destinationTags: currentDestination.tags.map(t => t.label),
    });

    const isLeft = direction === 'left';
    const isRight = direction === 'right';
    const isSuperLike = direction === 'save';

    const stampOpacity = isLeft ? nopeOpacity : isRight ? likeOpacity : superLikeOpacity;
    Animated.timing(stampOpacity, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();

    Animated.parallel([
      Animated.timing(swipeAnim, {
        toValue: isLeft ? -1 : 1,
        duration: 550,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: isSuperLike ? 1.1 : 0.9,
        duration: 550,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 450,
        delay: 100,
        useNativeDriver: true,
      }),
      Animated.spring(nextCardScale, {
        toValue: 1,
        friction: 8,
        tension: 30,
        useNativeDriver: true,
      }),
      Animated.timing(nextCardOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(() => {
      const nextIndex = hasMoreCards ? currentCardIndex + 1 : 0;
      setCurrentCardIndex(nextIndex);
      setPendingReset(true);
      
      if (!hasMoreCards) {
        handleRefresh();
      }
    });
  }, [isAnimating, currentDestination, hasMoreCards, currentCardIndex, swipeAnim, scaleAnim, opacityAnim, nextCardScale, nextCardOpacity, likeOpacity, nopeOpacity, superLikeOpacity, recordUserAction, handleRefresh]);

  const animateButtonPress = useCallback((buttonScale: Animated.Value, callback: () => void) => {
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 0.85,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(buttonScale, {
        toValue: 1,
        friction: 4,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();
    callback();
  }, []);

  const cardRotation = swipeAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-25deg', '0deg', '25deg'],
  });

  const cardTranslateX = swipeAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [-SCREEN_WIDTH * 1.5, 0, SCREEN_WIDTH * 1.5],
  });

  const loadingRotationInterpolate = loadingRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const renderLoadingState = () => (
    <View style={styles.loadingContainer}>
      <Animated.View style={[styles.loadingIcon, { transform: [{ rotate: loadingRotationInterpolate }] }]}>
        <Sparkles size={48} color="#7C3AED" />
      </Animated.View>
      <Text style={styles.loadingTitle}>Finding Your Perfect Matches</Text>
      <Text style={styles.loadingSubtitle}>
        Our AI is analyzing your preferences to find destinations you'll love...
      </Text>
      <View style={styles.loadingDots}>
        <View style={[styles.loadingDot, styles.loadingDotActive]} />
        <View style={styles.loadingDot} />
        <View style={styles.loadingDot} />
      </View>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorContainer}>
      <View style={styles.errorIconContainer}>
        <AlertCircle size={48} color="#EF4444" />
      </View>
      <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
      <Text style={styles.errorSubtitle}>
        {recommendationsError instanceof Error ? recommendationsError.message : 'Unable to load recommendations. Please try again.'}
      </Text>
      <TouchableOpacity 
        style={styles.retryButton} 
        onPress={() => refetchRecommendations()}
        activeOpacity={0.8}
      >
        <RefreshCw size={18} color="#fff" />
        <Text style={styles.retryButtonText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );

  const renderMatchScore = (destination: PersonalizedDestination) => {
    const { label, color } = getMatchScoreLabel(destination.matchScore);
    return (
      <View style={[styles.matchScoreBadge, { backgroundColor: color }]}>
        <Sparkles size={10} color="#fff" />
        <Text style={styles.matchScoreText}>{Math.round(destination.matchScore)}% {label}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={styles.mainContent}>
        {isDesktop && (
          <View style={styles.sidebar}>
            <View style={styles.sidebarNav}>
              <TouchableOpacity style={styles.navItemActive}>
                <Compass size={20} color="#fff" />
                <Text style={styles.navTextActive}>Discover</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(reels)')}>
                <Film size={20} color="#374151" />
                <Text style={styles.navText}>Reels</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(map)')}>
                <MapPin size={20} color="#374151" />
                <Text style={styles.navText}>Map</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(trips)/planner')}>
                <Calendar size={20} color="#374151" />
                <Text style={styles.navText}>Planner</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(trips)')}>
                <Bookmark size={20} color="#374151" />
                <Text style={styles.navText}>Saved</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>24</Text>
                </View>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(social)/messaging')}>
                <MessageCircle size={20} color="#374151" />
                <Text style={styles.navText}>Messages</Text>
                <View style={styles.badgeRed}>
                  <Text style={styles.badgeTextWhite}>6</Text>
                </View>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(profile)')}>
                <User size={20} color="#374151" />
                <Text style={styles.navText}>Profile</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.premiumCard}>
              <Zap size={20} color="#fff" />
              <Text style={styles.premiumTitle}>Upgrade to Premium</Text>
              <Text style={styles.premiumSubtitle}>Unlimited swipes, advanced filters & more</Text>
              <TouchableOpacity style={styles.premiumButton} onPress={() => router.push('/subscription')}>
                <Text style={styles.premiumButtonText}>Try Free for 7 Days</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.userCard}>
              <Image 
                source={{ uri: 'https://i.pravatar.cc/150?img=1' }}
                style={styles.userAvatar}
              />
              <View>
                <Text style={styles.userName}>Sarah Mitchell</Text>
                <Text style={styles.userEmail}>sarah@email.com</Text>
              </View>
            </View>
          </View>
        )}

        <View style={[styles.contentArea, { paddingTop: isDesktop ? 24 : (Platform.OS === 'ios' ? insets.top + 12 : insets.top + 8) }]}>
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View style={styles.headerTitleSection}>
                <Text style={styles.headerTitle}>Discover</Text>
                <Text style={styles.headerSubtitle}>
                  {isLoading ? 'Loading...' : `${destinations.length} personalized matches`}
                </Text>
              </View>
              <View style={styles.headerActions}>
                <TouchableOpacity 
                  style={styles.refreshButton} 
                  onPress={handleRefresh}
                  disabled={refreshMutation.isPending || isRefetching}
                >
                  {(refreshMutation.isPending || isRefetching) ? (
                    <ActivityIndicator size="small" color="#7C3AED" />
                  ) : (
                    <RefreshCw size={16} color="#374151" />
                  )}
                </TouchableOpacity>
                <TouchableOpacity style={styles.headerButton} onPress={() => router.push('/(tabs)/(discover)/filters')}>
                  <SlidersHorizontal size={16} color="#374151" />
                  <View style={styles.filterBadge}>
                    <Text style={styles.filterBadgeText}>3</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
            
            {recommendationsData?.basedOn && recommendationsData.basedOn.length > 0 && (
              <View style={styles.personalizationBanner}>
                <View style={styles.personalizationIcon}>
                  <Sparkles size={14} color="#7C3AED" />
                </View>
                <Text style={styles.personalizationText} numberOfLines={1}>
                  Based on: {recommendationsData.basedOn.slice(0, 2).join(' • ')}
                </Text>
              </View>
            )}
            
            <TouchableOpacity 
              style={styles.premiumBanner} 
              onPress={() => router.push('/subscription')}
              activeOpacity={0.8}
            >
              <View style={styles.premiumBannerIcon}>
                <Crown size={14} color="#6B4EFF" />
              </View>
              <Text style={styles.premiumBannerText}>More personalized matches with Premium</Text>
              <Text style={styles.premiumBannerArrow}>→</Text>
            </TouchableOpacity>
          </View>

          {isLoading ? (
            renderLoadingState()
          ) : hasError ? (
            renderErrorState()
          ) : destinations.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Compass size={48} color="#9CA3AF" />
              <Text style={styles.emptyTitle}>No destinations found</Text>
              <Text style={styles.emptySubtitle}>Try adjusting your preferences</Text>
            </View>
          ) : (
            <View style={styles.swipeContainer}>
              <View style={styles.cardSection}>
                <View style={styles.cardWrapper}>
                  {nextDestination && (
                    <Animated.View 
                      style={[
                        styles.nextCardContainer,
                        {
                          transform: [{ scale: nextCardScale }],
                          opacity: nextCardOpacity,
                        }
                      ]}
                    >
                      <View style={styles.card}>
                        <Image 
                          source={{ uri: nextDestination.image }}
                          style={styles.cardImage}
                        />
                        <LinearGradient
                          colors={['transparent', 'rgba(0,0,0,0.7)'] as const}
                          style={styles.cardOverlayGradient}
                        />
                        <View style={styles.cardBottomInfo}>
                          <Text style={styles.cardTitle}>{nextDestination.name}, {nextDestination.country}</Text>
                        </View>
                      </View>
                    </Animated.View>
                  )}

                  {currentDestination && (
                    <Animated.View
                      style={[
                        styles.currentCardContainer,
                        {
                          transform: [
                            { translateX: cardTranslateX },
                            { rotate: cardRotation },
                            { scale: scaleAnim },
                          ],
                          opacity: opacityAnim,
                        }
                      ]}
                    >
                      <TouchableOpacity 
                        style={styles.card} 
                        onPress={() => !isAnimating && router.push(`/(tabs)/(discover)/${currentDestination.id}`)} 
                        activeOpacity={0.95}
                      >
                        <Image 
                          source={{ uri: currentDestination.image }}
                          style={styles.cardImage}
                        />
                        
                        <Animated.View style={[styles.stampContainer, styles.likeStamp, { opacity: likeOpacity }]}>
                          <View style={styles.stampInner}>
                            <Heart size={24} color="#10B981" fill="#10B981" />
                            <Text style={styles.likeStampText}>LIKE</Text>
                          </View>
                        </Animated.View>

                        <Animated.View style={[styles.stampContainer, styles.nopeStamp, { opacity: nopeOpacity }]}>
                          <View style={styles.stampInnerNope}>
                            <X size={24} color="#EF4444" />
                            <Text style={styles.nopeStampText}>NOPE</Text>
                          </View>
                        </Animated.View>

                        <Animated.View style={[styles.stampContainer, styles.superLikeStamp, { opacity: superLikeOpacity }]}>
                          <View style={styles.stampInnerSuper}>
                            <Star size={24} color="#7C3AED" fill="#7C3AED" />
                            <Text style={styles.superLikeStampText}>SUPER</Text>
                          </View>
                        </Animated.View>

                        <View style={styles.cardImageOverlay}>
                          <View style={styles.cardBadges}>
                            {renderMatchScore(currentDestination)}
                            {currentDestination.fomo?.bookingFast && (
                              <View style={styles.fomoBookingFast}>
                                <Zap size={10} color="#fff" />
                                <Text style={styles.fomoText}>Booking Fast!</Text>
                              </View>
                            )}
                            {currentDestination.fomo?.limitedAvailability && currentDestination.fomo.spotsLeft && (
                              <View style={styles.fomoLimited}>
                                <Text style={styles.fomoText}>Only {currentDestination.fomo.spotsLeft} left!</Text>
                              </View>
                            )}
                            {currentDestination.trending && (
                              <View style={styles.trendingBadge}>
                                <Zap size={10} color="#fff" />
                                <Text style={styles.trendingText}>Trending</Text>
                              </View>
                            )}
                            <View style={styles.ratingBadge}>
                              <Text style={styles.ratingText}>⭐ {currentDestination.rating}</Text>
                            </View>
                          </View>
                          {currentDestination.fomo?.isPopular && (
                            <View style={styles.popularBanner}>
                              <Text style={styles.popularBannerText}>🔥 Popular Choice • {currentDestination.fomo.recentBookings} booked this week</Text>
                            </View>
                          )}
                        </View>
                        
                        <LinearGradient
                          colors={['transparent', 'rgba(0,0,0,0.7)'] as const}
                          style={styles.cardOverlayGradient}
                        />
                        
                        <View style={styles.cardBottomInfo}>
                          <Text style={styles.cardTitle}>{currentDestination.name}, {currentDestination.country}</Text>
                          <Animated.View 
                            style={{
                              opacity: detailsOpacity,
                              transform: [{ translateY: detailsTranslateY }],
                            }}
                          >
                            {currentDestination.matchReasons.length > 0 && (
                              <View style={styles.matchReasonsContainer}>
                                <Sparkles size={12} color="#A78BFA" />
                                <Text style={styles.matchReasonText} numberOfLines={1}>
                                  {currentDestination.matchReasons[0]}
                                </Text>
                              </View>
                            )}
                            {currentDestination.fitIndicators && (
                              <View style={styles.fitIndicatorsRow}>
                                <View style={[styles.fitBadge, { backgroundColor: getBudgetFitLabel(currentDestination.fitIndicators.budgetFit).color + '30' }]}>
                                  <Text style={styles.fitBadgeIcon}>{getBudgetFitLabel(currentDestination.fitIndicators.budgetFit).icon}</Text>
                                  <Text style={[styles.fitBadgeText, { color: '#fff' }]}>
                                    {getBudgetFitLabel(currentDestination.fitIndicators.budgetFit).label}
                                  </Text>
                                </View>
                                <View style={[styles.fitBadge, { backgroundColor: getDurationFitLabel(currentDestination.fitIndicators.durationFit).color + '30' }]}>
                                  <Text style={styles.fitBadgeIcon}>{getDurationFitLabel(currentDestination.fitIndicators.durationFit).icon}</Text>
                                  <Text style={[styles.fitBadgeText, { color: '#fff' }]}>
                                    {getDurationFitLabel(currentDestination.fitIndicators.durationFit).label}
                                  </Text>
                                </View>
                              </View>
                            )}
                            <View style={styles.cardQuickStats}>
                              <Text style={styles.quickStat}>💰 {currentDestination.budget}</Text>
                              <Text style={styles.quickStatDivider}>•</Text>
                              <Text style={styles.quickStat}>🌸 {currentDestination.bestTime}</Text>
                              <Text style={styles.quickStatDivider}>•</Text>
                              <Text style={styles.quickStat}>⏱️ {currentDestination.duration}</Text>
                            </View>
                            <View style={styles.cardTags}>
                              {currentDestination.tags.slice(0, 3).map((tag, index) => (
                                <View key={index} style={styles.cardTag}>
                                  <Text style={styles.cardTagText}>{tag.icon} {tag.label}</Text>
                                </View>
                              ))}
                            </View>
                          </Animated.View>
                        </View>
                      </TouchableOpacity>
                    </Animated.View>
                  )}
                </View>

                <View style={styles.cardIndicator}>
                  {destinations.slice(0, Math.min(destinations.length, 8)).map((_, index) => (
                    <View 
                      key={index} 
                      style={[
                        styles.indicatorDot,
                        index === currentCardIndex && styles.indicatorDotActive
                      ]} 
                    />
                  ))}
                  {destinations.length > 8 && (
                    <Text style={styles.indicatorMore}>+{destinations.length - 8}</Text>
                  )}
                </View>
              </View>

              <View style={[styles.actionButtons, { paddingBottom: insets.bottom + 16 }]}>
                <TouchableOpacity style={styles.secondaryButton} onPress={() => {}}>
                  <RotateCcw size={18} color="#9CA3AF" />
                </TouchableOpacity>
                <Animated.View style={{ transform: [{ scale: buttonScaleLeft }] }}>
                  <TouchableOpacity 
                    style={styles.rejectButton} 
                    onPress={() => animateButtonPress(buttonScaleLeft, () => handleSwipe('left'))}
                    activeOpacity={0.8}
                  >
                    <X size={26} color="#9CA3AF" strokeWidth={2.5} />
                  </TouchableOpacity>
                </Animated.View>
                <Animated.View style={{ transform: [{ scale: buttonScaleCenter }] }}>
                  <TouchableOpacity 
                    style={styles.saveButton} 
                    onPress={() => animateButtonPress(buttonScaleCenter, () => handleSwipe('save'))}
                    activeOpacity={0.8}
                  >
                    <Star size={28} color="#fff" fill="#fff" />
                  </TouchableOpacity>
                </Animated.View>
                <Animated.View style={{ transform: [{ scale: buttonScaleRight }] }}>
                  <TouchableOpacity 
                    style={styles.likeButton} 
                    onPress={() => animateButtonPress(buttonScaleRight, () => handleSwipe('right'))}
                    activeOpacity={0.8}
                  >
                    <Heart size={26} color="#EC4899" fill="#EC4899" />
                  </TouchableOpacity>
                </Animated.View>
                <TouchableOpacity style={styles.secondaryButton} onPress={() => {}}>
                  <Share2 size={18} color="#9CA3AF" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 200,
    backgroundColor: '#fff',
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
    padding: 16,
  },
  sidebarNav: {
    gap: 4,
    marginBottom: 24,
  },
  navItemActive: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#7C3AED',
    gap: 10,
  },
  navTextActive: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#fff',
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    gap: 10,
  },
  navText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#374151',
    flex: 1,
  },
  badge: {
    backgroundColor: '#DBEAFE',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#1E40AF',
  },
  badgeRed: {
    backgroundColor: '#EF4444',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeTextWhite: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#fff',
  },
  premiumCard: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  premiumTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#fff',
    marginTop: 8,
  },
  premiumSubtitle: {
    fontSize: 12,
    color: '#E9D5FF',
    marginTop: 4,
  },
  premiumButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 8,
    marginTop: 12,
    alignItems: 'center',
  },
  premiumButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  userName: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#111827',
  },
  userEmail: {
    fontSize: 11,
    color: '#6B7280',
  },
  contentArea: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    marginBottom: 12,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitleSection: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#1F2937',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  refreshButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 6,
  },
  filterBadge: {
    backgroundColor: '#7C3AED',
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    fontSize: 9,
    fontWeight: '600' as const,
    color: '#fff',
  },
  personalizationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 10,
    gap: 6,
  },
  personalizationIcon: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  personalizationText: {
    flex: 1,
    fontSize: 12,
    color: '#6B4EFF',
    fontWeight: '500' as const,
  },
  premiumBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    gap: 8,
  },
  premiumBannerIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumBannerText: {
    flex: 1,
    fontSize: 13,
    color: '#6B4EFF',
    fontWeight: '500' as const,
  },
  premiumBannerArrow: {
    fontSize: 14,
    color: '#6B4EFF',
    fontWeight: '600' as const,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingIcon: {
    marginBottom: 20,
  },
  loadingTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  loadingDots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
  },
  loadingDotActive: {
    backgroundColor: '#7C3AED',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7C3AED',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#fff',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  swipeContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 12,
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 340,
    aspectRatio: 0.72,
    position: 'relative',
  },
  nextCardContainer: {
    position: 'absolute',
    top: 6,
    left: 6,
    right: 6,
    bottom: 6,
    zIndex: 1,
  },
  currentCardContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
  },
  stampContainer: {
    position: 'absolute',
    top: 60,
    zIndex: 10,
  },
  likeStamp: {
    left: 16,
    transform: [{ rotate: '-15deg' }],
  },
  nopeStamp: {
    right: 16,
    transform: [{ rotate: '15deg' }],
  },
  superLikeStamp: {
    left: '50%',
    marginLeft: -45,
    transform: [{ rotate: '0deg' }],
  },
  stampInner: {
    borderWidth: 3,
    borderColor: '#10B981',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stampInnerNope: {
    borderWidth: 3,
    borderColor: '#EF4444',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stampInnerSuper: {
    borderWidth: 3,
    borderColor: '#7C3AED',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(124, 58, 237, 0.15)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  likeStampText: {
    fontSize: 18,
    fontWeight: '800' as const,
    color: '#10B981',
    letterSpacing: 2,
  },
  nopeStampText: {
    fontSize: 18,
    fontWeight: '800' as const,
    color: '#EF4444',
    letterSpacing: 2,
  },
  superLikeStampText: {
    fontSize: 18,
    fontWeight: '800' as const,
    color: '#7C3AED',
    letterSpacing: 2,
  },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  cardOverlayGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '55%',
  },
  cardImageOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  cardBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  matchScoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 3,
  },
  matchScoreText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: '#fff',
  },
  trendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7C3AED',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 3,
  },
  trendingText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: '#fff',
  },
  fomoBookingFast: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EF4444',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 3,
  },
  fomoLimited: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  fomoText: {
    fontSize: 10,
    fontWeight: '700' as const,
    color: '#fff',
  },
  popularBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  popularBannerText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#fff',
  },
  ratingBadge: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: '#1F2937',
  },
  cardBottomInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#fff',
    marginBottom: 6,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  matchReasonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
    backgroundColor: 'rgba(124, 58, 237, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  matchReasonText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '500' as const,
  },
  fitIndicatorsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  fitBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  fitBadgeIcon: {
    fontSize: 10,
  },
  fitBadgeText: {
    fontSize: 10,
    fontWeight: '600' as const,
  },
  cardQuickStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  quickStat: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500' as const,
  },
  quickStatDivider: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginHorizontal: 6,
  },
  cardTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cardTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  cardTagText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '500' as const,
  },
  cardIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  indicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5E7EB',
  },
  indicatorDotActive: {
    backgroundColor: '#7C3AED',
    width: 18,
  },
  indicatorMore: {
    fontSize: 10,
    color: '#9CA3AF',
    marginLeft: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingTop: 16,
    paddingHorizontal: 20,
    backgroundColor: '#FAFAFA',
  },
  secondaryButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  saveButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  likeButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#FBCFE8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
});
