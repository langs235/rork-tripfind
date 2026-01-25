import { StyleSheet, Text, View, Image, TouchableOpacity, Platform, Dimensions, Animated, Easing } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { X, Star, Heart, RotateCcw, Zap, Share2, SlidersHorizontal, Bookmark, Compass, Film, MapPin, Calendar, MessageCircle, User, Crown } from "lucide-react-native";
import { useState, useRef, useCallback, useEffect } from "react";
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Destination {
  id: string;
  name: string;
  image: string;
  thumbnails: string[];
  rating: number;
  trending: boolean;
  tags: { icon: string; label: string }[];
  budget: string;
  bestTime: string;
  duration: string;
  description: string;
}

const DEMO_DESTINATIONS: Destination[] = [
  {
    id: 'santorini',
    name: 'Santorini, Greece',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=200',
      'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=200',
    ],
    rating: 4.5,
    trending: true,
    tags: [
      { icon: '🇬🇷', label: 'Greek Paradise' },
      { icon: '📸', label: 'Photography' },
      { icon: '💕', label: 'Romantic' },
    ],
    budget: '$$$',
    bestTime: 'Apr-Oct',
    duration: '4-8 days',
    description: 'Experience the iconic white-washed buildings, stunning sunsets, and crystal-clear waters. Perfect for couples seeking romance in a picturesque setting.',
  },
  {
    id: 'tokyo',
    name: 'Tokyo, Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=200',
      'https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?w=200',
    ],
    rating: 4.8,
    trending: true,
    tags: [
      { icon: '🇯🇵', label: 'Japan Culture' },
      { icon: '🍜', label: 'Food Heaven' },
      { icon: '🏙️', label: 'Urban Explorer' },
    ],
    budget: '$$',
    bestTime: 'Mar-May',
    duration: '7-14 days',
    description: 'Dive into a captivating blend of ancient traditions and cutting-edge technology. From serene temples to neon-lit streets, Tokyo offers endless discovery.',
  },
  {
    id: 'bali',
    name: 'Bali, Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=200',
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=200',
    ],
    rating: 4.6,
    trending: false,
    tags: [
      { icon: '🧘', label: 'Wellness' },
      { icon: '🌴', label: 'Tropical' },
      { icon: '💰', label: 'Budget Friendly' },
    ],
    budget: '$',
    bestTime: 'Apr-Oct',
    duration: '10-14 days',
    description: 'Find your zen among lush rice terraces, sacred temples, and pristine beaches. Bali is the ultimate destination for relaxation and spiritual renewal.',
  },
  {
    id: 'iceland',
    name: 'Reykjavik, Iceland',
    image: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1520769945061-0a448c463865?w=200',
      'https://images.unsplash.com/photo-1509225770129-fbcf8a696c0b?w=200',
    ],
    rating: 4.7,
    trending: true,
    tags: [
      { icon: '🌌', label: 'Northern Lights' },
      { icon: '🏔️', label: 'Adventure' },
      { icon: '♨️', label: 'Hot Springs' },
    ],
    budget: '$$$$',
    bestTime: 'Sep-Mar',
    duration: '5-10 days',
    description: 'Witness otherworldly landscapes of glaciers, volcanoes, and geysers. Chase the Northern Lights and soak in geothermal hot springs.',
  },
  {
    id: 'marrakech',
    name: 'Marrakech, Morocco',
    image: 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800',
    thumbnails: [
      'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=200',
      'https://images.unsplash.com/photo-1518976024611-28bf4b48222e?w=200',
    ],
    rating: 4.4,
    trending: false,
    tags: [
      { icon: '🕌', label: 'Cultural' },
      { icon: '🛍️', label: 'Shopping' },
      { icon: '🍵', label: 'Local Cuisine' },
    ],
    budget: '$$',
    bestTime: 'Mar-May',
    duration: '4-7 days',
    description: 'Lose yourself in vibrant souks, stunning palaces, and aromatic gardens. Marrakech is a sensory feast of colors, sounds, and flavors.',
  },
];

export default function SwipeDiscoverScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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

  const currentDestination = DEMO_DESTINATIONS[currentCardIndex];
  const nextDestination = DEMO_DESTINATIONS[(currentCardIndex + 1) % DEMO_DESTINATIONS.length];
  const hasMoreCards = currentCardIndex < DEMO_DESTINATIONS.length - 1;

  useEffect(() => {
    if (pendingReset) {
      resetAnimations();
      setIsAnimating(false);
      setPendingReset(false);
    }
  }, [pendingReset, currentCardIndex]);

  useEffect(() => {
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
  }, [currentCardIndex]);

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
    if (isAnimating) return;
    setIsAnimating(true);
    
    console.log(`Swiped ${direction} on ${currentDestination.name}`);
    
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    const isLeft = direction === 'left';
    const isRight = direction === 'right';
    const isSuperLike = direction === 'save';

    const stampOpacity = isLeft ? nopeOpacity : isRight ? likeOpacity : superLikeOpacity;
    Animated.timing(stampOpacity, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();

    const exitX = isSuperLike ? 0 : (isLeft ? -SCREEN_WIDTH * 1.5 : SCREEN_WIDTH * 1.5);
    const exitY = isSuperLike ? -600 : 0;
    const rotation = isSuperLike ? 0 : (isLeft ? -25 : 25);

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
    });
  }, [isAnimating, currentDestination.name, hasMoreCards, currentCardIndex, swipeAnim, scaleAnim, opacityAnim, nextCardScale, nextCardOpacity, likeOpacity, nopeOpacity, superLikeOpacity, resetAnimations]);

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

        <View style={[styles.contentArea, { paddingTop: isDesktop ? 24 : insets.top + 8 }]}>
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View style={styles.headerTitleSection}>
                <Text style={styles.headerTitle}>Discover</Text>
                <Text style={styles.headerSubtitle}>Swipe to explore</Text>
              </View>
              <View style={styles.headerActions}>
                <TouchableOpacity style={styles.headerButton} onPress={() => router.push('/(tabs)/(discover)/filters')}>
                  <SlidersHorizontal size={16} color="#374151" />
                  <View style={styles.filterBadge}>
                    <Text style={styles.filterBadgeText}>3</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
            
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

          <View style={styles.cardSection}>
            <View style={styles.cardWrapper}>
              {/* Next Card (Behind) */}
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
                    colors={['transparent', 'rgba(0,0,0,0.7)']}
                    style={styles.cardOverlayGradient}
                  />
                  <View style={styles.cardBottomInfo}>
                    <Text style={styles.cardTitle}>{nextDestination.name}</Text>
                  </View>
                </View>
              </Animated.View>

              {/* Current Card (Front) */}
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
                  
                  {/* LIKE Stamp */}
                  <Animated.View style={[styles.stampContainer, styles.likeStamp, { opacity: likeOpacity }]}>
                    <View style={styles.stampInner}>
                      <Heart size={24} color="#10B981" fill="#10B981" />
                      <Text style={styles.likeStampText}>LIKE</Text>
                    </View>
                  </Animated.View>

                  {/* NOPE Stamp */}
                  <Animated.View style={[styles.stampContainer, styles.nopeStamp, { opacity: nopeOpacity }]}>
                    <View style={styles.stampInnerNope}>
                      <X size={24} color="#EF4444" />
                      <Text style={styles.nopeStampText}>NOPE</Text>
                    </View>
                  </Animated.View>

                  {/* SUPER LIKE Stamp */}
                  <Animated.View style={[styles.stampContainer, styles.superLikeStamp, { opacity: superLikeOpacity }]}>
                    <View style={styles.stampInnerSuper}>
                      <Star size={24} color="#7C3AED" fill="#7C3AED" />
                      <Text style={styles.superLikeStampText}>SUPER</Text>
                    </View>
                  </Animated.View>

                  <View style={styles.cardImageOverlay}>
                    <View style={styles.cardBadges}>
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
                  </View>
                  
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.7)']}
                    style={styles.cardOverlayGradient}
                  />
                  
                  <View style={styles.cardBottomInfo}>
                    <Text style={styles.cardTitle}>{currentDestination.name}</Text>
                    <Animated.View 
                      style={{
                        opacity: detailsOpacity,
                        transform: [{ translateY: detailsTranslateY }],
                      }}
                    >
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
            </View>

            <View style={styles.cardIndicator}>
              {DEMO_DESTINATIONS.map((_, index) => (
                <View 
                  key={index} 
                  style={[
                    styles.indicatorDot,
                    index === currentCardIndex && styles.indicatorDotActive
                  ]} 
                />
              ))}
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
  premiumBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 12,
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
  cardSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 360,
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
  },
  cardBadges: {
    flexDirection: 'row',
    gap: 6,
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
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingTop: 16,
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
