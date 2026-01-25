import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView, Platform, Animated, PanResponder, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Stack, useRouter, useLocalSearchParams } from "expo-router";
import { ChevronLeft, Compass, Film, MapPin, Calendar, Bookmark, MessageCircle, User, Zap, Play, Sun, Landmark, Wine, Ship, ChevronRight, Flame, Navigation, Star, PlusCircle, Clock, DollarSign, Heart, TrendingUp, AlertCircle, Users, Sparkles } from "lucide-react-native";
import { useState, useRef, useCallback, useMemo } from "react";
import * as Haptics from 'expo-haptics';
import { useQuery } from '@tanstack/react-query';
import { useUserPreferences } from '@/contexts/UserPreferencesContext';
import { 
  fetchPersonalizedRecommendations,
  getBudgetFitLabel,
  getDurationFitLabel,
  PersonalizedDestination 
} from '@/services/aiPersonalizationService';

export default function DestinationDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { destinationId } = useLocalSearchParams();
  const isDesktop = Platform.OS === 'web';
  const [isSaved, setIsSaved] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const currentIndexRef = useRef(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const screenWidth = Dimensions.get('window').width;

  const { preferences, userActions, getLikedTags, getDislikedTags, isLoading: prefsLoading } = useUserPreferences();
  
  const { data: recommendationsData } = useQuery({
    queryKey: ['personalizedRecommendations', preferences, userActions, getLikedTags, getDislikedTags],
    queryFn: () => fetchPersonalizedRecommendations(preferences, userActions, getLikedTags, getDislikedTags),
    enabled: !prefsLoading,
    staleTime: 5 * 60 * 1000,
  });

  const currentDestination = useMemo(() => {
    return recommendationsData?.destinations?.find(d => d.id === destinationId) || null;
  }, [recommendationsData, destinationId]);

  const handleSave = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsSaved(!isSaved);
  };

  const handleLike = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsLiked(!isLiked);
  };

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
  }, [translateX]);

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

  const galleryImages = [
    { id: 1, uri: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800', main: true },
    { id: 2, uri: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400' },
    { id: 3, uri: 'https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=400' },
    { id: 4, uri: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=400' },
    { id: 5, uri: 'https://images.unsplash.com/photo-1504512485720-7d83a16ee930?w=400' },
    { id: 6, uri: 'https://images.unsplash.com/photo-1580502304784-8985b7eb7260?w=400' },
  ];

  const matchTags = [
    { id: 1, icon: '🏖️', label: 'Beach Paradise', active: true },
    { id: 2, icon: '📸', label: 'Photography', active: false },
    { id: 3, icon: '💕', label: 'Romantic', active: false },
    { id: 4, icon: '🍽️', label: 'Foodie', active: false },
  ];

  const highlights = [
    { id: 1, icon: Sun, title: 'Oia Sunset', description: 'Catch famous sunset views from the charming village of Oia, considered one of the most romantic spots on Earth.' },
    { id: 2, icon: Landmark, title: 'Ancient Akrotiri', description: 'Explore the preserved ancient Minoan Bronze Age settlement, often called the "Pompeii of the Aegean".' },
    { id: 3, icon: Wine, title: 'Wine Tasting Tours', description: 'Discover local wineries where traditional varieties with stunning caldera views.' },
    { id: 4, icon: Ship, title: 'Catamaran Cruise', description: 'Sail around the caldera, swim in hot springs, and enjoy a seafood lunch on the water.' },
  ];

  const reels = [
    { id: 1, uri: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=300', duration: '0:45' },
    { id: 2, uri: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=300', duration: '1:20' },
    { id: 3, uri: 'https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=300', duration: '0:32' },
    { id: 4, uri: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=300', duration: '0:58' },
  ];

  const activities = [
    { id: 1, uri: 'https://images.unsplash.com/photo-1504512485720-7d83a16ee930?w=300', title: 'Sunset Sailing' },
    { id: 2, uri: 'https://images.unsplash.com/photo-1580502304784-8985b7eb7260?w=300', title: 'Wine Tour' },
  ];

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
              
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(social)/reels')}>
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
                <Text style={styles.destinationTitle}>Santorini, Greece</Text>
                <Text style={styles.destinationSubtitle}>Cyclades Islands • 5,487 km away</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.addToPlannerButton}>
              <Text style={styles.addToPlannerText}>Add to Planner</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.photoGallery}>
            <View style={styles.galleryMain} {...panResponder.panHandlers}>
              <Animated.View style={[styles.mainImageContainer, { transform: [{ translateX }] }]}>
                <Image source={{ uri: galleryImages[currentImageIndex].uri }} style={styles.mainImage} />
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
            </View>
            <View style={styles.galleryGrid}>
              <View style={styles.galleryRow}>
                <Image source={{ uri: galleryImages[1].uri }} style={styles.gridImage} />
                <Image source={{ uri: galleryImages[2].uri }} style={styles.gridImage} />
              </View>
              <View style={styles.galleryRow}>
                <Image source={{ uri: galleryImages[3].uri }} style={styles.gridImage} />
                <View style={styles.morePhotosContainer}>
                  <Image source={{ uri: galleryImages[4].uri }} style={styles.gridImage} />
                  <View style={styles.morePhotosOverlay}>
                    <Text style={styles.morePhotosText}>+247 Photos</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.matchSection}>
            <View style={styles.matchHeader}>
              <View style={styles.matchIcon}>
                <Sparkles size={20} color="#fff" />
              </View>
              <View style={styles.matchInfo}>
                <Text style={styles.matchTitle}>
                  {currentDestination ? `${Math.round(currentDestination.matchScore)}% Match` : 'Perfect Match for Your Vibe!'}
                </Text>
                <Text style={styles.matchSubtitle}>
                  {currentDestination?.matchReasons?.[0] || 'This destination matches your travel preferences and interests.'}
                </Text>
              </View>
            </View>

            {currentDestination?.fitIndicators && (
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
                    <Text style={styles.fitItemLabel}>Vibe Match</Text>
                    <Text style={[styles.fitItemValue, { color: currentDestination.fitIndicators.vibeFit > 50 ? '#10B981' : '#F59E0B' }]}>
                      {Math.round(currentDestination.fitIndicators.vibeFit)}%
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {currentDestination?.fomo && (currentDestination.fomo.isPopular || currentDestination.fomo.bookingFast || currentDestination.fomo.limitedAvailability) && (
              <View style={styles.fomoSection}>
                {currentDestination.fomo.isPopular && (
                  <View style={styles.fomoItem}>
                    <TrendingUp size={14} color="#EF4444" />
                    <Text style={styles.fomoItemText}>
                      🔥 Popular Choice • {currentDestination.fomo.recentBookings} booked this week
                    </Text>
                  </View>
                )}
                {currentDestination.fomo.bookingFast && (
                  <View style={styles.fomoItem}>
                    <Zap size={14} color="#F59E0B" />
                    <Text style={styles.fomoItemText}>⚡ Booking Fast - High demand!</Text>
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

            <View style={styles.matchTags}>
              {matchTags.map((tag) => (
                <TouchableOpacity 
                  key={tag.id} 
                  style={[styles.matchTag, tag.active && styles.matchTagActive]}
                >
                  <Text style={styles.matchTagIcon}>{tag.icon}</Text>
                  <Text style={[styles.matchTagText, tag.active && styles.matchTagTextActive]}>{tag.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.overviewSection}>
            <Text style={styles.sectionTitle}>Overview</Text>
            <Text style={styles.overviewText}>
              Santorini is a stunning Greek island in the Aegean Sea, renowned for its dramatic cliffs, iconic white-washed buildings with blue-domed churches, and breathtaking sunsets. This volcanic island offers a perfect blend of natural beauty, rich history and Mediterranean cuisine. Whether you're seeking romance, adventure, or cultural exploration, Santorini delivers an unforgettable experience.
            </Text>
            <Text style={styles.overviewText}>
              The island's unique landscape was shaped by a massive volcanic eruption around 3,600 years ago, creating the spectacular caldera that defines its coastline today. Visitors can explore ancient ruins, relax on distinctive red and black sand beaches, sample world-class wines from local vineyards, and indulge in fresh Mediterranean cuisine while overlooking the sparkling Aegean Sea.
            </Text>
          </View>

          <View style={styles.highlightsSection}>
            <Text style={styles.sectionTitle}>Top Highlights</Text>
            {highlights.map((highlight) => (
              <View key={highlight.id} style={styles.highlightItem}>
                <View style={styles.highlightIcon}>
                  <highlight.icon size={20} color="#7C3AED" />
                </View>
                <View style={styles.highlightContent}>
                  <Text style={styles.highlightTitle}>{highlight.title}</Text>
                  <Text style={styles.highlightDescription}>{highlight.description}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.reelsSection}>
            <View style={styles.reelsSectionHeader}>
              <Text style={styles.sectionTitle}>Travelers' Reels</Text>
              <TouchableOpacity style={styles.watchAllButton}>
                <Text style={styles.watchAllText}>Watch All</Text>
                <ChevronRight size={16} color="#7C3AED" />
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.reelsScroll}>
              {reels.map((reel) => (
                <TouchableOpacity key={reel.id} style={styles.reelCard}>
                  <Image source={{ uri: reel.uri }} style={styles.reelImage} />
                  <View style={styles.reelPlayButton}>
                    <Play size={16} color="#fff" fill="#fff" />
                  </View>
                  <View style={styles.reelDuration}>
                    <Text style={styles.reelDurationText}>{reel.duration}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.activitiesSection}>
            <Text style={styles.sectionTitle}>Popular Activities</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.activitiesScroll}>
              {activities.map((activity) => (
                <TouchableOpacity key={activity.id} style={styles.activityCard}>
                  <Image source={{ uri: activity.uri }} style={styles.activityImage} />
                  <Text style={styles.activityTitle}>{activity.title}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
  },
  contentContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  backButton: {
    marginBottom: 16,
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
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  destinationTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#111827',
  },
  destinationSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  addToPlannerButton: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addToPlannerText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#fff',
  },
  photoGallery: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
    maxWidth: 700,
  },
  galleryMain: {
    flex: 2,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  mainImageContainer: {
    width: '100%',
    height: 220,
    overflow: 'hidden',
    borderRadius: 12,
  },
  mainImage: {
    width: '100%',
    height: 220,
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
  matchIconText: {
    fontSize: 20,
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
    marginBottom: 12,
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
  matchTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  matchTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  matchTagActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  matchTagIcon: {
    fontSize: 14,
  },
  matchTagText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#374151',
  },
  matchTagTextActive: {
    color: '#fff',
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
  overviewText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 22,
    marginBottom: 12,
  },
  highlightsSection: {
    marginBottom: 24,
    maxWidth: 700,
  },
  highlightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  highlightIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightContent: {
    flex: 1,
  },
  highlightTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 4,
  },
  highlightDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  reelsSection: {
    marginBottom: 24,
  },
  reelsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    maxWidth: 700,
  },
  watchAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  watchAllText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
  reelsScroll: {
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  reelCard: {
    width: 100,
    height: 140,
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
    marginTop: -16,
    marginLeft: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reelDuration: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  reelDurationText: {
    fontSize: 11,
    fontWeight: '500' as const,
    color: '#fff',
  },
  activitiesSection: {
    marginBottom: 24,
  },
  activitiesScroll: {
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  activityCard: {
    width: 140,
    marginRight: 12,
  },
  activityImage: {
    width: '100%',
    height: 100,
    borderRadius: 12,
    marginBottom: 8,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
  },
});
