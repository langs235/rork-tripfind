import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, Platform, Animated, PanResponder, Dimensions, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Stack, useRouter, useLocalSearchParams } from "expo-router";
import { ChevronLeft, Compass, Film, MapPin, Calendar, Bookmark, MessageCircle, User, Zap, Play, ChevronRight, Flame, Navigation, Star, Clock, DollarSign, Heart, TrendingUp, AlertCircle, Users, Sparkles, ChevronDown, ChevronUp, ThumbsUp, CheckCircle, BarChart3, RefreshCw } from "lucide-react-native";
import { useState, useRef, useCallback, useMemo } from "react";
import * as Haptics from 'expo-haptics';
import { useQuery } from '@tanstack/react-query';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';
import { 
  fetchPersonalizedRecommendations,
  getBudgetFitLabel,
  getDurationFitLabel,
} from '@/services/aiPersonalizationService';
import { 
  fetchTripDetail, 
  TripDetailData, 
  TripItineraryDay, 
  TripReview,
  CommunityReel,
  SimilarTrip,
  formatViewCount 
} from '@/services/tripDetailService';
import { calculateTripCost, formatCurrency, getBudgetFitColor } from '@/services/tripCostService';

export default function DestinationDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { destinationId } = useLocalSearchParams();
  const isDesktop = Platform.OS === 'web';
  const [isSaved, setIsSaved] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [expandedDay, setExpandedDay] = useState<number | null>(1);
  const currentIndexRef = useRef(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const screenWidth = Dimensions.get('window').width;

  const { preferences, userActions, getLikedTags, getDislikedTags, isLoading: prefsLoading } = useUserPreferences();
  
  const { data: tripDetail, isLoading, error, refetch } = useQuery({
    queryKey: ['tripDetail', destinationId],
    queryFn: () => fetchTripDetail(destinationId as string),
    enabled: !!destinationId,
    staleTime: 5 * 60 * 1000,
  });

  const { data: recommendationsData } = useQuery({
    queryKey: ['personalizedRecommendations', preferences, userActions, getLikedTags, getDislikedTags],
    queryFn: () => fetchPersonalizedRecommendations(preferences, userActions, getLikedTags, getDislikedTags),
    enabled: !prefsLoading,
    staleTime: 5 * 60 * 1000,
  });

  const { data: costData } = useQuery({
    queryKey: ['tripCost', destinationId, tripDetail?.duration, 2, preferences.budget],
    queryFn: () => calculateTripCost(
      destinationId as string, 
      tripDetail?.name || '', 
      tripDetail?.duration || 5, 
      2, 
      preferences.budget
    ),
    enabled: !!tripDetail,
    staleTime: 5 * 60 * 1000,
  });

  const currentDestination = useMemo(() => {
    return recommendationsData?.destinations?.find(d => d.id === destinationId) || null;
  }, [recommendationsData, destinationId]);

  const handleSave = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsSaved(!isSaved);
  }, [isSaved]);

  const handleLike = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsLiked(!isLiked);
  }, [isLiked]);

  const galleryImages = tripDetail?.images || [
    'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
    'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400',
    'https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=400',
    'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=400',
    'https://images.unsplash.com/photo-1504512485720-7d83a16ee930?w=400',
    'https://images.unsplash.com/photo-1580502304784-8985b7eb7260?w=400',
  ];

  const goToNextImage = useCallback(() => {
    if (currentIndexRef.current < galleryImages.length - 1) {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      Animated.timing(translateX, {
        toValue: -30,
        duration: 80,
        useNativeDriver: true,
      }).start(() => {
        const newIndex = currentIndexRef.current + 1;
        currentIndexRef.current = newIndex;
        setCurrentImageIndex(newIndex);
        translateX.setValue(30);
        Animated.timing(translateX, {
          toValue: 0,
          duration: 80,
          useNativeDriver: true,
        }).start();
      });
    } else {
      Animated.timing(translateX, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }).start();
    }
  }, [translateX, galleryImages.length]);

  const goToPrevImage = useCallback(() => {
    if (currentIndexRef.current > 0) {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      Animated.timing(translateX, {
        toValue: 30,
        duration: 80,
        useNativeDriver: true,
      }).start(() => {
        const newIndex = currentIndexRef.current - 1;
        currentIndexRef.current = newIndex;
        setCurrentImageIndex(newIndex);
        translateX.setValue(-30);
        Animated.timing(translateX, {
          toValue: 0,
          duration: 80,
          useNativeDriver: true,
        }).start();
      });
    } else {
      Animated.timing(translateX, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }).start();
    }
  }, [translateX]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        translateX.setValue(gestureState.dx * 0.3);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -50) {
          goToNextImage();
        } else if (gestureState.dx > 50) {
          goToPrevImage();
        } else {
          Animated.timing(translateX, {
            toValue: 0,
            duration: 100,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const totalItineraryCost = useMemo(() => {
    if (!tripDetail?.itinerary) return 0;
    return tripDetail.itinerary.reduce((sum, day) => sum + day.totalCost, 0);
  }, [tripDetail]);

  const renderActivityIcon = (type: string) => {
    const icons: Record<string, string> = {
      'transport': '🚗',
      'activity': '🎯',
      'food': '🍽️',
      'accommodation': '🏨',
      'free-time': '☀️',
    };
    return icons[type] || '📍';
  };

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star 
            key={star} 
            size={14} 
            color={star <= rating ? '#F59E0B' : '#E5E7EB'} 
            fill={star <= rating ? '#F59E0B' : 'transparent'} 
          />
        ))}
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Stack.Screen options={{ headerShown: false }} />
        <ActivityIndicator size="large" color="#7C3AED" />
        <Text style={styles.loadingText}>Loading trip details...</Text>
        <Text style={styles.loadingSubtext}>Fetching itinerary, reviews, and more</Text>
      </View>
    );
  }

  if (error || !tripDetail) {
    return (
      <View style={styles.errorContainer}>
        <Stack.Screen options={{ headerShown: false }} />
        <AlertCircle size={48} color="#EF4444" />
        <Text style={styles.errorTitle}>Unable to load trip details</Text>
        <Text style={styles.errorSubtext}>Please check your connection and try again</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <RefreshCw size={18} color="#fff" />
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backLink} onPress={() => router.back()}>
          <Text style={styles.backLinkText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={styles.mainContent}>
        {isDesktop && (
          <View style={styles.sidebar}>
            <View style={styles.sidebarHeader}>
              <View style={styles.logo}>
                <Compass size={24} color="#7C3AED" />
                <Text style={styles.logoText}>TripFind</Text>
              </View>
            </View>

            <View style={styles.sidebarNav}>
              <TouchableOpacity style={styles.navItemActive} onPress={() => router.push('/(tabs)/(discover)')}>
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
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(social)/messaging')}>
                <MessageCircle size={20} color="#374151" />
                <Text style={styles.navText}>Messages</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(profile)')}>
                <User size={20} color="#374151" />
                <Text style={styles.navText}>Profile</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.premiumCard}>
              <Zap size={20} color="#fff" />
              <Text style={styles.premiumTitle}>Upgrade to Premium</Text>
              <Text style={styles.premiumSubtitle}>Unlimited swipes & more</Text>
              <TouchableOpacity style={styles.premiumButton} onPress={() => router.push('/subscription')}>
                <Text style={styles.premiumButtonText}>Try Free</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <ScrollView style={styles.contentArea} contentContainerStyle={[styles.contentContainer, { paddingTop: isDesktop ? 24 : insets.top + 16 }]}>
          {!isDesktop && (
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ChevronLeft size={24} color="#374151" />
            </TouchableOpacity>
          )}

          <View style={styles.destinationHeader}>
            <View style={styles.headerLeft}>
              {isDesktop && (
                <TouchableOpacity style={styles.backButtonDesktop} onPress={() => router.back()}>
                  <ChevronLeft size={20} color="#374151" />
                </TouchableOpacity>
              )}
              <View>
                <Text style={styles.destinationTitle}>{tripDetail.name}, {tripDetail.country}</Text>
                <Text style={styles.destinationSubtitle}>{tripDetail.location} • {tripDetail.distance}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.planButton}>
              <Zap size={16} color="#fff" />
              <Text style={styles.planButtonText}>Plan This Trip</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.photoGallery}>
            <View style={styles.galleryMain} {...panResponder.panHandlers}>
              <Animated.View style={[styles.mainImageContainer, { transform: [{ translateX }] }]}>
                <Image source={{ uri: galleryImages[currentImageIndex] }} style={styles.mainImage} />
              </Animated.View>
              <View style={styles.imagePagination}>
                {galleryImages.map((_, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.paginationDot,
                      index === currentImageIndex && styles.paginationDotActive
                    ]} 
                  />
                ))}
              </View>
              
              <View style={styles.imageActions}>
                <TouchableOpacity 
                  style={[styles.imageActionBtn, isLiked && styles.imageActionBtnActive]} 
                  onPress={handleLike}
                >
                  <Flame size={18} color={isLiked ? "#fff" : "#374151"} fill={isLiked ? "#fff" : "transparent"} />
                  <Text style={[styles.imageActionText, isLiked && styles.imageActionTextActive]}>2.4k</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.imageActionBtn, isSaved && styles.imageActionBtnSaved]} 
                  onPress={handleSave}
                >
                  <Star size={18} color={isSaved ? "#fff" : "#374151"} fill={isSaved ? "#fff" : "transparent"} />
                  <Text style={[styles.imageActionText, isSaved && styles.imageActionTextActive]}>{isSaved ? 'Saved' : 'Save'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.imageActionBtn}>
                  <Navigation size={18} color="#374151" />
                  <Text style={styles.imageActionText}>Share</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.ratingBadge}>
                <Star size={14} color="#F59E0B" fill="#F59E0B" />
                <Text style={styles.ratingText}>{tripDetail.rating}</Text>
                <Text style={styles.reviewCountText}>({tripDetail.reviewCount.toLocaleString()})</Text>
              </View>
            </View>
            {isDesktop && (
              <View style={styles.galleryGrid}>
                <View style={styles.galleryRow}>
                  <Image source={{ uri: galleryImages[1] }} style={styles.gridImage} />
                  <Image source={{ uri: galleryImages[2] }} style={styles.gridImage} />
                </View>
                <View style={styles.galleryRow}>
                  <Image source={{ uri: galleryImages[3] }} style={styles.gridImage} />
                  <View style={styles.morePhotosContainer}>
                    <Image source={{ uri: galleryImages[4] }} style={styles.gridImage} />
                    <View style={styles.morePhotosOverlay}>
                      <Text style={styles.morePhotosText}>+{galleryImages.length - 4} Photos</Text>
                    </View>
                  </View>
                </View>
              </View>
            )}
          </View>

          <View style={styles.quickStats}>
            <View style={styles.quickStat}>
              <Clock size={16} color="#7C3AED" />
              <Text style={styles.quickStatValue}>{tripDetail.duration} days</Text>
            </View>
            <View style={styles.quickStatDivider} />
            <View style={styles.quickStat}>
              <Calendar size={16} color="#7C3AED" />
              <Text style={styles.quickStatValue}>{tripDetail.bestSeason}</Text>
            </View>
            <View style={styles.quickStatDivider} />
            <View style={styles.quickStat}>
              <DollarSign size={16} color="#7C3AED" />
              <Text style={styles.quickStatValue}>{tripDetail.currency}</Text>
            </View>
          </View>

          {currentDestination?.fitIndicators && (
            <View style={styles.matchSection}>
              <View style={styles.matchHeader}>
                <View style={styles.matchIcon}>
                  <Sparkles size={20} color="#fff" />
                </View>
                <View style={styles.matchInfo}>
                  <Text style={styles.matchTitle}>
                    {Math.round(currentDestination.matchScore)}% Match for You!
                  </Text>
                  <Text style={styles.matchSubtitle}>
                    {currentDestination.matchReasons?.[0] || 'This destination matches your travel preferences.'}
                  </Text>
                </View>
              </View>

              <View style={styles.fitBreakdown}>
                <View style={styles.fitItem}>
                  <View style={[styles.fitItemIcon, { backgroundColor: getBudgetFitLabel(currentDestination.fitIndicators.budgetFit).color + '20' }]}>
                    <DollarSign size={16} color={getBudgetFitLabel(currentDestination.fitIndicators.budgetFit).color} />
                  </View>
                  <View style={styles.fitItemContent}>
                    <Text style={styles.fitItemLabel}>Budget</Text>
                    <Text style={[styles.fitItemValue, { color: getBudgetFitLabel(currentDestination.fitIndicators.budgetFit).color }]}>
                      {getBudgetFitLabel(currentDestination.fitIndicators.budgetFit).label}
                    </Text>
                  </View>
                </View>
                <View style={styles.fitItem}>
                  <View style={[styles.fitItemIcon, { backgroundColor: getDurationFitLabel(currentDestination.fitIndicators.durationFit).color + '20' }]}>
                    <Clock size={16} color={getDurationFitLabel(currentDestination.fitIndicators.durationFit).color} />
                  </View>
                  <View style={styles.fitItemContent}>
                    <Text style={styles.fitItemLabel}>Duration</Text>
                    <Text style={[styles.fitItemValue, { color: getDurationFitLabel(currentDestination.fitIndicators.durationFit).color }]}>
                      {getDurationFitLabel(currentDestination.fitIndicators.durationFit).label}
                    </Text>
                  </View>
                </View>
                <View style={styles.fitItem}>
                  <View style={[styles.fitItemIcon, { backgroundColor: currentDestination.fitIndicators.vibeFit > 50 ? '#10B98120' : '#F59E0B20' }]}>
                    <Heart size={16} color={currentDestination.fitIndicators.vibeFit > 50 ? '#10B981' : '#F59E0B'} />
                  </View>
                  <View style={styles.fitItemContent}>
                    <Text style={styles.fitItemLabel}>Vibe</Text>
                    <Text style={[styles.fitItemValue, { color: currentDestination.fitIndicators.vibeFit > 50 ? '#10B981' : '#F59E0B' }]}>
                      {Math.round(currentDestination.fitIndicators.vibeFit)}%
                    </Text>
                  </View>
                </View>
              </View>

              {currentDestination.fomo && (currentDestination.fomo.isPopular || currentDestination.fomo.limitedAvailability) && (
                <View style={styles.fomoSection}>
                  {currentDestination.fomo.isPopular && (
                    <View style={styles.fomoItem}>
                      <TrendingUp size={14} color="#EF4444" />
                      <Text style={styles.fomoItemText}>
                        🔥 Popular • {currentDestination.fomo.recentBookings} booked this week
                      </Text>
                    </View>
                  )}
                  {currentDestination.fomo.limitedAvailability && currentDestination.fomo.spotsLeft && (
                    <View style={styles.fomoItem}>
                      <AlertCircle size={14} color="#EF4444" />
                      <Text style={styles.fomoItemText}>⏰ Only {currentDestination.fomo.spotsLeft} spots left!</Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          )}

          <View style={styles.overviewSection}>
            <Text style={styles.sectionTitle}>Overview</Text>
            <Text style={styles.overviewText}>{tripDetail.longDescription}</Text>
            <View style={styles.tagsList}>
              {tripDetail.tags.map((tag, index) => (
                <View key={index} style={styles.tagChip}>
                  <Text style={styles.tagChipText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.itinerarySection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Day-by-Day Itinerary</Text>
              <View style={styles.itineraryCostBadge}>
                <DollarSign size={14} color="#10B981" />
                <Text style={styles.itineraryCostText}>{formatCurrency(totalItineraryCost)} total</Text>
              </View>
            </View>

            {tripDetail.itinerary.map((day) => (
              <View key={day.day} style={styles.dayCard}>
                <TouchableOpacity 
                  style={styles.dayHeader}
                  onPress={() => setExpandedDay(expandedDay === day.day ? null : day.day)}
                  activeOpacity={0.7}
                >
                  <View style={styles.dayHeaderLeft}>
                    <View style={styles.dayNumber}>
                      <Text style={styles.dayNumberText}>{day.day}</Text>
                    </View>
                    <View style={styles.dayInfo}>
                      <Text style={styles.dayTitle}>{day.title}</Text>
                      <Text style={styles.daySummary}>{day.summary}</Text>
                    </View>
                  </View>
                  <View style={styles.dayHeaderRight}>
                    <View style={styles.dayCostBadge}>
                      <Text style={styles.dayCostText}>{formatCurrency(day.totalCost)}</Text>
                    </View>
                    {day.weather && (
                      <Text style={styles.dayWeather}>{day.weather.icon} {day.weather.tempHigh}°</Text>
                    )}
                    {expandedDay === day.day ? (
                      <ChevronUp size={18} color="#9CA3AF" />
                    ) : (
                      <ChevronDown size={18} color="#9CA3AF" />
                    )}
                  </View>
                </TouchableOpacity>

                {expandedDay === day.day && (
                  <View style={styles.dayActivities}>
                    {day.activities.map((activity, actIndex) => (
                      <View key={activity.id} style={styles.activityItem}>
                        <View style={styles.activityTimeline}>
                          <View style={[styles.activityDot, { backgroundColor: activity.type === 'food' ? '#F59E0B' : activity.type === 'activity' ? '#7C3AED' : '#10B981' }]} />
                          {actIndex < day.activities.length - 1 && <View style={styles.activityLine} />}
                        </View>
                        <View style={styles.activityContent}>
                          <View style={styles.activityHeader}>
                            <Text style={styles.activityTime}>{activity.time}</Text>
                            <Text style={styles.activityIcon}>{activity.icon}</Text>
                          </View>
                          <Text style={styles.activityTitle}>{activity.title}</Text>
                          <Text style={styles.activityDescription}>{activity.description}</Text>
                          <View style={styles.activityMeta}>
                            <View style={styles.activityMetaItem}>
                              <MapPin size={12} color="#9CA3AF" />
                              <Text style={styles.activityMetaText}>{activity.location}</Text>
                            </View>
                            <View style={styles.activityMetaItem}>
                              <Clock size={12} color="#9CA3AF" />
                              <Text style={styles.activityMetaText}>{activity.duration}</Text>
                            </View>
                            {activity.cost > 0 && (
                              <View style={styles.activityCostBadge}>
                                <Text style={styles.activityCostText}>{formatCurrency(activity.cost)}</Text>
                              </View>
                            )}
                          </View>
                          {activity.tips && activity.tips.length > 0 && (
                            <View style={styles.activityTips}>
                              {activity.tips.map((tip, tipIndex) => (
                                <Text key={tipIndex} style={styles.activityTipText}>💡 {tip}</Text>
                              ))}
                            </View>
                          )}
                          {activity.bookingRequired && (
                            <View style={styles.bookingRequired}>
                              <CheckCircle size={12} color="#7C3AED" />
                              <Text style={styles.bookingRequiredText}>Booking required</Text>
                            </View>
                          )}
                        </View>
                        {activity.image && (
                          <Image source={{ uri: activity.image }} style={styles.activityImage} />
                        )}
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>

          {costData && (
            <View style={styles.budgetSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Budget Breakdown</Text>
                <View style={styles.budgetFitBadge}>
                  <Text style={[styles.budgetFitText, { color: getBudgetFitColor(costData.budgetFit.status) }]}>
                    {costData.budgetFit.status === 'under' ? '✅ Under Budget' : 
                     costData.budgetFit.status === 'within' ? '👍 Within Budget' :
                     costData.budgetFit.status === 'over' ? '⚠️ Over Budget' : '❌ Over Budget'}
                  </Text>
                </View>
              </View>

              <View style={styles.budgetCard}>
                <View style={styles.budgetTotal}>
                  <Text style={styles.budgetTotalLabel}>Estimated Total</Text>
                  <Text style={styles.budgetTotalAmount}>{formatCurrency(costData.totalCost)}</Text>
                  <Text style={styles.budgetHiddenCosts}>
                    Includes {formatCurrency(costData.hiddenCostsTotal)} in hidden fees
                  </Text>
                </View>

                <View style={styles.budgetCategories}>
                  {costData.categories.slice(0, 4).map((category) => (
                    <View key={category.id} style={styles.budgetCategoryItem}>
                      <View style={styles.budgetCategoryLeft}>
                        <Text style={styles.budgetCategoryIcon}>{category.icon}</Text>
                        <Text style={styles.budgetCategoryName}>{category.name}</Text>
                      </View>
                      <View style={styles.budgetCategoryRight}>
                        <Text style={styles.budgetCategoryAmount}>{formatCurrency(category.totalAmount)}</Text>
                        <View style={styles.budgetCategoryBar}>
                          <View style={[styles.budgetCategoryFill, { width: `${category.percentage}%`, backgroundColor: category.color }]} />
                        </View>
                      </View>
                    </View>
                  ))}
                </View>

                <View style={styles.costComparison}>
                  <View style={styles.costComparisonHeader}>
                    <BarChart3 size={16} color="#6B7280" />
                    <Text style={styles.costComparisonTitle}>Cost Comparison</Text>
                  </View>
                  <View style={styles.costComparisonContent}>
                    <View style={styles.costComparisonItem}>
                      <Text style={styles.costComparisonLabel}>This trip</Text>
                      <Text style={styles.costComparisonValue}>{formatCurrency(costData.totalCost)}</Text>
                    </View>
                    <View style={styles.costComparisonItem}>
                      <Text style={styles.costComparisonLabel}>Avg similar trips</Text>
                      <Text style={styles.costComparisonValue}>{formatCurrency(tripDetail.costComparison.averageCost)}</Text>
                    </View>
                    <View style={styles.costComparisonItem}>
                      <Text style={styles.costComparisonLabel}>Best deal found</Text>
                      <Text style={[styles.costComparisonValue, { color: '#10B981' }]}>{formatCurrency(tripDetail.costComparison.lowestCost)}</Text>
                    </View>
                  </View>
                  <Text style={styles.costComparisonTip}>💡 {tripDetail.costComparison.bestTimeToBook}</Text>
                </View>
              </View>
            </View>
          )}

          <View style={styles.reviewsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Reviews & Ratings</Text>
              <TouchableOpacity style={styles.seeAllButton}>
                <Text style={styles.seeAllText}>See All</Text>
                <ChevronRight size={16} color="#7C3AED" />
              </TouchableOpacity>
            </View>

            <View style={styles.reviewSummary}>
              <View style={styles.reviewSummaryLeft}>
                <Text style={styles.reviewRatingBig}>{tripDetail.rating}</Text>
                {renderStars(Math.round(tripDetail.rating))}
                <Text style={styles.reviewCountSmall}>{tripDetail.reviewCount.toLocaleString()} reviews</Text>
              </View>
              <View style={styles.reviewSummaryRight}>
                {[5, 4, 3, 2, 1].map((stars) => (
                  <View key={stars} style={styles.ratingBar}>
                    <Text style={styles.ratingBarLabel}>{stars}</Text>
                    <View style={styles.ratingBarTrack}>
                      <View style={[styles.ratingBarFill, { width: `${stars === 5 ? 70 : stars === 4 ? 20 : 10}%` }]} />
                    </View>
                  </View>
                ))}
              </View>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.reviewsScroll}>
              {tripDetail.reviews.map((review) => (
                <View key={review.id} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <Image source={{ uri: review.userAvatar }} style={styles.reviewAvatar} />
                    <View style={styles.reviewUserInfo}>
                      <View style={styles.reviewUserNameRow}>
                        <Text style={styles.reviewUserName}>{review.userName}</Text>
                        {review.verified && (
                          <View style={styles.verifiedBadge}>
                            <CheckCircle size={10} color="#10B981" />
                          </View>
                        )}
                      </View>
                      <Text style={styles.reviewDate}>{review.date} • {review.tripType}</Text>
                    </View>
                    {renderStars(review.rating)}
                  </View>
                  <Text style={styles.reviewTitle}>{review.title}</Text>
                  <Text style={styles.reviewContent} numberOfLines={4}>{review.content}</Text>
                  {review.images && review.images.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.reviewImages}>
                      {review.images.map((img, index) => (
                        <Image key={index} source={{ uri: img }} style={styles.reviewImage} />
                      ))}
                    </ScrollView>
                  )}
                  <View style={styles.reviewFooter}>
                    <TouchableOpacity style={styles.helpfulButton}>
                      <ThumbsUp size={14} color="#6B7280" />
                      <Text style={styles.helpfulText}>Helpful ({review.helpful})</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>

          <View style={styles.reelsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>People's Reels</Text>
              <TouchableOpacity style={styles.seeAllButton}>
                <Text style={styles.seeAllText}>Watch All</Text>
                <ChevronRight size={16} color="#7C3AED" />
              </TouchableOpacity>
            </View>
            <Text style={styles.reelsSubtitle}>See what travelers are sharing from {tripDetail.name}</Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.reelsScroll}>
              {tripDetail.communityReels.map((reel) => (
                <TouchableOpacity key={reel.id} style={styles.reelCard}>
                  <Image source={{ uri: reel.thumbnailUrl }} style={styles.reelImage} />
                  <View style={styles.reelPlayButton}>
                    <Play size={20} color="#fff" fill="#fff" />
                  </View>
                  <View style={styles.reelDuration}>
                    <Text style={styles.reelDurationText}>{reel.duration}</Text>
                  </View>
                  <View style={styles.reelOverlay}>
                    <View style={styles.reelUserInfo}>
                      <Image source={{ uri: reel.userAvatar }} style={styles.reelUserAvatar} />
                      <Text style={styles.reelUserName}>@{reel.userName}</Text>
                    </View>
                    <View style={styles.reelStats}>
                      <View style={styles.reelStat}>
                        <Play size={10} color="#fff" />
                        <Text style={styles.reelStatText}>{formatViewCount(reel.views)}</Text>
                      </View>
                      <View style={styles.reelStat}>
                        <Heart size={10} color="#fff" />
                        <Text style={styles.reelStatText}>{formatViewCount(reel.likes)}</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.similarTripsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Similar Trips</Text>
              <TouchableOpacity style={styles.seeAllButton}>
                <Text style={styles.seeAllText}>View All</Text>
                <ChevronRight size={16} color="#7C3AED" />
              </TouchableOpacity>
            </View>
            <Text style={styles.similarTripsSubtitle}>You might also love these destinations</Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.similarTripsScroll}>
              {tripDetail.similarTrips.map((trip) => (
                <TouchableOpacity 
                  key={trip.id} 
                  style={styles.similarTripCard}
                  onPress={() => router.push(`/(tabs)/(discover)/${trip.id}`)}
                >
                  <Image source={{ uri: trip.image }} style={styles.similarTripImage} />
                  <View style={styles.similarTripMatchBadge}>
                    <Text style={styles.similarTripMatchText}>{trip.matchScore}% match</Text>
                  </View>
                  <View style={styles.similarTripContent}>
                    <Text style={styles.similarTripName}>{trip.name}</Text>
                    <Text style={styles.similarTripLocation}>{trip.location}</Text>
                    <View style={styles.similarTripMeta}>
                      <View style={styles.similarTripRating}>
                        <Star size={12} color="#F59E0B" fill="#F59E0B" />
                        <Text style={styles.similarTripRatingText}>{trip.rating}</Text>
                      </View>
                      <Text style={styles.similarTripDuration}>{trip.duration} days</Text>
                    </View>
                    <View style={styles.similarTripPrice}>
                      <Text style={styles.similarTripPriceText}>{formatCurrency(trip.price)}</Text>
                      <Text style={styles.similarTripPriceLabel}>/person</Text>
                    </View>
                    <View style={styles.similarTripTags}>
                      {trip.tags.slice(0, 2).map((tag, index) => (
                        <View key={index} style={styles.similarTripTag}>
                          <Text style={styles.similarTripTagText}>{tag}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>
      </View>

      {!isDesktop && (
        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.bottomBarLeft}>
            <Text style={styles.bottomBarPrice}>{formatCurrency(costData?.totalCost || 1950)}</Text>
            <Text style={styles.bottomBarPriceLabel}>per person</Text>
          </View>
          <TouchableOpacity style={styles.bottomBarButton}>
            <Zap size={18} color="#fff" />
            <Text style={styles.bottomBarButtonText}>Plan This Trip</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 24,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#111827',
    marginTop: 16,
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 24,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#111827',
    marginTop: 16,
  },
  errorSubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
    marginBottom: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7C3AED',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  retryButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#fff',
  },
  backLink: {
    marginTop: 16,
  },
  backLinkText: {
    fontSize: 14,
    color: '#7C3AED',
    fontWeight: '500' as const,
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
  sidebarHeader: {
    marginBottom: 24,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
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
  premiumCard: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    padding: 16,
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
  contentArea: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  backButton: {
    marginBottom: 12,
  },
  backButtonDesktop: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  destinationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    flexWrap: 'wrap',
    gap: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  destinationTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#111827',
  },
  destinationSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  planButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7C3AED',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  planButtonText: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#fff',
  },
  photoGallery: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    maxWidth: 700,
  },
  galleryMain: {
    flex: 2,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  mainImageContainer: {
    width: '100%',
    height: 240,
    overflow: 'hidden',
    borderRadius: 16,
  },
  mainImage: {
    width: '100%',
    height: 240,
  },
  imagePagination: {
    position: 'absolute',
    top: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  paginationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  paginationDotActive: {
    backgroundColor: '#fff',
    width: 18,
  },
  imageActions: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
  },
  imageActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 5,
  },
  imageActionBtnActive: {
    backgroundColor: '#F59E0B',
  },
  imageActionBtnSaved: {
    backgroundColor: '#10B981',
  },
  imageActionText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
  },
  imageActionTextActive: {
    color: '#fff',
  },
  ratingBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#fff',
  },
  reviewCountText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  galleryGrid: {
    flex: 1,
    gap: 8,
  },
  galleryRow: {
    flexDirection: 'row',
    gap: 8,
    flex: 1,
  },
  gridImage: {
    flex: 1,
    borderRadius: 8,
    height: '100%',
    minHeight: 50,
  },
  morePhotosContainer: {
    flex: 1,
    position: 'relative',
  },
  morePhotosOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  morePhotosText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#fff',
  },
  quickStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    maxWidth: 700,
  },
  quickStat: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  quickStatValue: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#374151',
  },
  quickStatDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E5E7EB',
  },
  matchSection: {
    backgroundColor: '#F3E8FF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    maxWidth: 700,
    borderWidth: 1,
    borderColor: '#E9D5FF',
  },
  matchHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  matchIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchInfo: {
    flex: 1,
  },
  matchTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#7C3AED',
    marginBottom: 4,
  },
  matchSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  fitBreakdown: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    gap: 8,
  },
  fitItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fitItemIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fitItemContent: {
    flex: 1,
  },
  fitItemLabel: {
    fontSize: 10,
    fontWeight: '500' as const,
    color: '#6B7280',
    textTransform: 'uppercase' as const,
  },
  fitItemValue: {
    fontSize: 12,
    fontWeight: '700' as const,
  },
  fomoSection: {
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    padding: 10,
    gap: 6,
  },
  fomoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fomoItemText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#92400E',
  },
  overviewSection: {
    marginBottom: 24,
    maxWidth: 700,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    maxWidth: 700,
  },
  overviewText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 22,
    marginBottom: 12,
  },
  tagsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagChipText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#7C3AED',
  },
  itinerarySection: {
    marginBottom: 24,
    maxWidth: 700,
  },
  itineraryCostBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  itineraryCostText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#059669',
  },
  dayCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  dayHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  dayNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumberText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
  },
  dayInfo: {
    flex: 1,
  },
  dayTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
  },
  daySummary: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  dayHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dayCostBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  dayCostText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
  },
  dayWeather: {
    fontSize: 12,
    color: '#6B7280',
  },
  dayActivities: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    padding: 14,
  },
  activityItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  activityTimeline: {
    alignItems: 'center',
    marginRight: 12,
  },
  activityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  activityLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E5E7EB',
    marginTop: 4,
  },
  activityContent: {
    flex: 1,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
  activityIcon: {
    fontSize: 14,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 4,
  },
  activityDescription: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 8,
  },
  activityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  activityMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  activityMetaText: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  activityCostBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activityCostText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#92400E',
  },
  activityTips: {
    marginTop: 8,
    backgroundColor: '#FFFBEB',
    borderRadius: 8,
    padding: 8,
  },
  activityTipText: {
    fontSize: 11,
    color: '#78350F',
    lineHeight: 16,
  },
  bookingRequired: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  bookingRequiredText: {
    fontSize: 11,
    fontWeight: '500' as const,
    color: '#7C3AED',
  },
  activityImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginLeft: 12,
  },
  budgetSection: {
    marginBottom: 24,
    maxWidth: 700,
  },
  budgetFitBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  budgetFitText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
  budgetCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  budgetTotal: {
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    marginBottom: 16,
  },
  budgetTotalLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  budgetTotalAmount: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#111827',
    marginTop: 4,
  },
  budgetHiddenCosts: {
    fontSize: 12,
    color: '#F59E0B',
    marginTop: 4,
  },
  budgetCategories: {
    gap: 12,
    marginBottom: 16,
  },
  budgetCategoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  budgetCategoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  budgetCategoryIcon: {
    fontSize: 20,
  },
  budgetCategoryName: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#374151',
  },
  budgetCategoryRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  budgetCategoryAmount: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#111827',
  },
  budgetCategoryBar: {
    width: 60,
    height: 4,
    backgroundColor: '#F3F4F6',
    borderRadius: 2,
    overflow: 'hidden',
  },
  budgetCategoryFill: {
    height: '100%',
    borderRadius: 2,
  },
  costComparison: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
  },
  costComparisonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  costComparisonTitle: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#374151',
  },
  costComparisonContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  costComparisonItem: {
    alignItems: 'center',
  },
  costComparisonLabel: {
    fontSize: 10,
    color: '#6B7280',
    marginBottom: 2,
  },
  costComparisonValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
  },
  costComparisonTip: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
  },
  reviewsSection: {
    marginBottom: 24,
    maxWidth: 700,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
  reviewSummary: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  reviewSummaryLeft: {
    alignItems: 'center',
    paddingRight: 20,
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
    marginRight: 20,
  },
  reviewRatingBig: {
    fontSize: 36,
    fontWeight: '700' as const,
    color: '#111827',
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 4,
  },
  reviewCountSmall: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  reviewSummaryRight: {
    flex: 1,
    gap: 4,
  },
  ratingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingBarLabel: {
    fontSize: 12,
    color: '#6B7280',
    width: 12,
  },
  ratingBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  ratingBarFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 3,
  },
  reviewsScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  reviewCard: {
    width: 280,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  reviewUserInfo: {
    flex: 1,
  },
  reviewUserNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reviewUserName: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#111827',
  },
  verifiedBadge: {
    backgroundColor: '#D1FAE5',
    borderRadius: 10,
    padding: 2,
  },
  reviewDate: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
  },
  reviewTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 6,
  },
  reviewContent: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 10,
  },
  reviewImages: {
    marginBottom: 10,
    marginHorizontal: -4,
  },
  reviewImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  reviewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  helpfulButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  helpfulText: {
    fontSize: 12,
    color: '#6B7280',
  },
  reelsSection: {
    marginBottom: 24,
  },
  reelsSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 12,
    maxWidth: 700,
  },
  reelsScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  reelCard: {
    width: 140,
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 12,
    position: 'relative',
  },
  reelImage: {
    width: '100%',
    height: '100%',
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
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  reelDurationText: {
    fontSize: 10,
    fontWeight: '500' as const,
    color: '#fff',
  },
  reelOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  reelUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  reelUserAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  reelUserName: {
    fontSize: 10,
    fontWeight: '500' as const,
    color: '#fff',
  },
  reelStats: {
    flexDirection: 'row',
    gap: 10,
  },
  reelStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reelStatText: {
    fontSize: 10,
    color: '#fff',
  },
  similarTripsSection: {
    marginBottom: 24,
  },
  similarTripsSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 12,
    maxWidth: 700,
  },
  similarTripsScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  similarTripCard: {
    width: 200,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  similarTripImage: {
    width: '100%',
    height: 120,
  },
  similarTripMatchBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#7C3AED',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  similarTripMatchText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: '#fff',
  },
  similarTripContent: {
    padding: 12,
  },
  similarTripName: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
  },
  similarTripLocation: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  similarTripMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  similarTripRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  similarTripRatingText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
  },
  similarTripDuration: {
    fontSize: 12,
    color: '#6B7280',
  },
  similarTripPrice: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 8,
  },
  similarTripPriceText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
  },
  similarTripPriceLabel: {
    fontSize: 11,
    color: '#6B7280',
  },
  similarTripTags: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  similarTripTag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  similarTripTagText: {
    fontSize: 10,
    fontWeight: '500' as const,
    color: '#6B7280',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  bottomBarLeft: {},
  bottomBarPrice: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#111827',
  },
  bottomBarPriceLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  bottomBarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7C3AED',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  bottomBarButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
  },
});
