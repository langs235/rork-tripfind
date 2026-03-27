import { StyleSheet, Text, View, ScrollView, Image, TouchableOpacity, Alert } from "react-native";
import { useLocalSearchParams, Stack, useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { Share2, Heart, MapPin, Star, Camera, Wine, Calendar, DollarSign, Sparkles, ImageIcon, BookOpen, Users, ChevronRight } from "lucide-react-native";
import { useState, useCallback } from "react";
import ShareTripModal from '@/components/ShareTripModal';
import type { ShareTripData } from '@/components/ShareTripModal';

export default function TripDetailsScreen() {
  const { tripId: _tripId } = useLocalSearchParams();
  const router = useRouter();
  const [isSaved, setIsSaved] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const shareTripData: ShareTripData = {
    id: 'santorini-trip',
    title: 'Santorini Getaway',
    destination: 'Santorini, Greece',
    image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
    duration: '6 days',
    budget: '$2,200 – $3,500',
    highlights: [
      'Sunset at Oia Castle',
      'Wine tasting with caldera views',
      'Catamaran cruise around the caldera',
    ],
    vibes: ['Romantic', 'Photography', 'Culture', 'Beach'],
  };

  const handleShare = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowShareModal(true);
    console.log('[TripDetail] Opening share modal');
  }, []);

  const handleSave = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsSaved((prev) => !prev);
    console.log('Trip saved toggled');
  }, []);

  const handleSeeAllActivities = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/(tabs)/(trips)/activity-editor');
  }, [router]);

  const handleBookActivity = useCallback((title: string) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Book Activity', `Booking "${title}" will be available soon. We'll notify you when it's ready!`, [{ text: 'OK' }]);
  }, []);

  const handleViewOnMap = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/(tabs)/map');
  }, [router]);

  const handleViewPhotos = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/(tabs)/(trips)/trip-album', params: { tripId: _tripId as string ?? '1' } });
    console.log('[TripDetail] Opening trip album');
  }, [router, _tripId]);

  const handleOpenStory = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/(tabs)/(trips)/trip-story', params: { tripId: _tripId as string ?? '1' } });
    console.log('[TripDetail] Opening trip story');
  }, [router, _tripId]);

  const images = [
    'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400',
    'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400',
    'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400',
    'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=400',
    'https://images.unsplash.com/photo-1580849355682-87d9c7a59a2f?w=400',
  ];

  const highlights = [
    { icon: '🏛️', title: 'Oia Sunset', subtitle: 'Most beautiful sunset in the world' },
    { icon: '🏖️', title: 'Ancient Akrotiri', subtitle: 'Minoan Bronze Age settlement ruins' },
    { icon: '🍷', title: 'Wine Tasting Tours', subtitle: 'Explore unique volcanic wineries' },
    { icon: '🏔️', title: 'Caldera Cruise', subtitle: 'Sail around stunning volcanic cliffs' },
  ];

  const route = [
    { image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=200', title: 'Oia Village', days: '2 days' },
    { image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=200', title: 'Red Beach', days: '1 day' },
    { image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=200', title: 'Akrotiri', days: '1 day' },
    { image: 'https://images.unsplash.com/photo-1580849355682-87d9c7a59a2f?w=200', title: 'Fira Town', days: '2 days' },
  ];

  const activities = [
    { image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=200', title: 'Sunset in Oia', rating: 4.9, reviews: 2847, price: 45, badge: '🔥 Popular' },
    { image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=200', title: 'Wine Tour', rating: 4.8, reviews: 1923, price: 75 },
    { image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=200', title: 'Catamaran Cruise', rating: 4.9, reviews: 3102, price: 120 },
    { image: 'https://images.unsplash.com/photo-1580849355682-87d9c7a59a2f?w=200', title: 'Ancient Ruins', rating: 4.7, reviews: 1543, price: 30 },
  ];

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Santorini, Greece',
          headerRight: () => (
            <View style={styles.headerRight}>
              <TouchableOpacity style={styles.headerButton} onPress={handleShare}>
                <Share2 size={20} color="#374151" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerButton} onPress={handleSave}>
                <Heart size={20} color={isSaved ? "#EF4444" : "#374151"} fill={isSaved ? "#EF4444" : "none"} />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <ScrollView style={styles.scrollView}>
        <View style={styles.imageGrid}>
          <Image source={{ uri: images[0] }} style={styles.mainImage} />
          <View style={styles.smallImagesColumn}>
            {images.slice(1, 3).map((img, idx) => (
              <Image key={idx} source={{ uri: img }} style={styles.smallImage} />
            ))}
          </View>
          <View style={styles.smallImagesColumn}>
            {images.slice(3, 5).map((img, idx) => (
              <Image key={idx} source={{ uri: img }} style={styles.smallImage} />
            ))}
          </View>
          <TouchableOpacity style={styles.morePhotos} onPress={handleViewPhotos}>
            <Text style={styles.morePhotosText}>+247 Photos</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.perfectMatch}>
            <View style={styles.matchIconContainer}>
              <Star size={16} color="#7C3AED" fill="#7C3AED" />
            </View>
            <View style={styles.matchTextContainer}>
              <Text style={styles.matchTitle}>Perfect Match for Your Vibe</Text>
              <Text style={styles.matchSubtitle}>Romantic ambiance • Photography • Scenic vistas • Authentic culture • Culinary delights</Text>
            </View>
          </View>

          <View style={styles.badges}>
            <TouchableOpacity style={styles.badge}>
              <Camera size={14} color="#7C3AED" />
              <Text style={styles.badgeText}>Beach Paradise</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.badge}>
              <Camera size={14} color="#7C3AED" />
              <Text style={styles.badgeText}>Photography</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.badge}>
              <Heart size={14} color="#EF4444" />
              <Text style={styles.badgeText}>Romantic</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.badge}>
              <Wine size={14} color="#8B5CF6" />
              <Text style={styles.badgeText}>Culinary</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.decisionBlock}>
            <View style={styles.decisionHeader}>
              <Sparkles size={16} color="#7C3AED" />
              <Text style={styles.decisionTitle}>Why this matches you</Text>
            </View>
            <Text style={styles.decisionReason}>
              Romantic ambiance, photography spots, and culinary experiences align with your travel style.
            </Text>
            <View style={styles.decisionMeta}>
              <View style={styles.decisionMetaItem}>
                <Calendar size={14} color="#6B7280" />
                <Text style={styles.decisionMetaText}>6–8 days recommended</Text>
              </View>
              <View style={styles.decisionMetaItem}>
                <DollarSign size={14} color="#6B7280" />
                <Text style={styles.decisionMetaText}>$2,200 – $3,500 estimated</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.buildTripButton}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.push('/(tabs)/(trips)/planner');
              }}
            >
              <Sparkles size={18} color="#fff" />
              <Text style={styles.buildTripButtonText}>Build My Trip</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.collaborativeSection}>
            <TouchableOpacity
              style={styles.collabCard}
              onPress={handleViewPhotos}
              activeOpacity={0.8}
              testID="trip-album-entry"
            >
              <View style={[styles.collabIconWrap, { backgroundColor: '#EEF7FD' }]}>
                <ImageIcon size={20} color="#0E8FD2" />
              </View>
              <View style={styles.collabInfo}>
                <Text style={styles.collabTitle}>Shared Album</Text>
                <Text style={styles.collabDesc}>Photos from your trip together</Text>
              </View>
              <ChevronRight size={18} color="#D1D5DB" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.collabCard}
              onPress={handleOpenStory}
              activeOpacity={0.8}
              testID="trip-story-entry"
            >
              <View style={[styles.collabIconWrap, { backgroundColor: '#F5F3FF' }]}>
                <BookOpen size={20} color="#7C3AED" />
              </View>
              <View style={styles.collabInfo}>
                <Text style={styles.collabTitle}>Trip Recap</Text>
                <Text style={styles.collabDesc}>Generate a shareable story</Text>
              </View>
              <ChevronRight size={18} color="#D1D5DB" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.collabCard}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push({ pathname: '/(tabs)/(trips)/trip-album', params: { tripId: _tripId as string ?? '1' } });
              }}
              activeOpacity={0.8}
              testID="trip-members-entry"
            >
              <View style={[styles.collabIconWrap, { backgroundColor: '#D1FAE5' }]}>
                <Users size={20} color="#059669" />
              </View>
              <View style={styles.collabInfo}>
                <Text style={styles.collabTitle}>Members & Privacy</Text>
                <Text style={styles.collabDesc}>Manage who can access this trip</Text>
              </View>
              <ChevronRight size={18} color="#D1D5DB" />
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top Highlights</Text>
            {highlights.map((highlight, idx) => (
              <View key={idx} style={styles.highlightItem}>
                <View style={styles.highlightIcon}>
                  <Text style={styles.highlightEmoji}>{highlight.icon}</Text>
                </View>
                <View style={styles.highlightText}>
                  <Text style={styles.highlightTitle}>{highlight.title}</Text>
                  <Text style={styles.highlightSubtitle}>{highlight.subtitle}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Travelers' Route</Text>
              <TouchableOpacity style={styles.viewButton} onPress={handleViewOnMap}>
                <MapPin size={14} color="#7C3AED" />
                <Text style={styles.viewButtonText}>View on Map</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.routeScroll}>
              {route.map((item, idx) => (
                <View key={idx} style={styles.routeCard}>
                  <Image source={{ uri: item.image }} style={styles.routeImage} />
                  <Text style={styles.routeTitle}>{item.title}</Text>
                  <Text style={styles.routeDays}>{item.days}</Text>
                </View>
              ))}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Popular Activities</Text>
              <TouchableOpacity onPress={handleSeeAllActivities}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.activitiesScroll}>
              {activities.map((activity, idx) => (
                <View key={idx} style={styles.activityCard}>
                  <Image source={{ uri: activity.image }} style={styles.activityImage} />
                  {activity.badge && (
                    <View style={styles.activityBadge}>
                      <Text style={styles.activityBadgeText}>{activity.badge}</Text>
                    </View>
                  )}
                  <View style={styles.activityContent}>
                    <Text style={styles.activityTitle}>{activity.title}</Text>
                    <View style={styles.activityRating}>
                      <Star size={12} color="#F59E0B" fill="#F59E0B" />
                      <Text style={styles.activityRatingText}>{activity.rating}</Text>
                      <Text style={styles.activityReviews}>({activity.reviews})</Text>
                    </View>
                    <View style={styles.activityFooter}>
                      <Text style={styles.activityPrice}>From ${activity.price}</Text>
                      <TouchableOpacity style={styles.activityBookButton} onPress={() => handleBookActivity(activity.title)}>
                        <Text style={styles.activityBookText}>Book</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </ScrollView>
      <ShareTripModal
        visible={showShareModal}
        onClose={() => setShowShareModal(false)}
        trip={shareTripData}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  imageGrid: {
    flexDirection: 'row',
    height: 240,
    gap: 4,
  },
  mainImage: {
    flex: 2,
    height: '100%',
  },
  smallImagesColumn: {
    flex: 1,
    gap: 4,
  },
  smallImage: {
    flex: 1,
  },
  morePhotos: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  morePhotosText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600' as const,
  },
  content: {
    padding: 16,
  },
  perfectMatch: {
    flexDirection: 'row',
    backgroundColor: '#F3E8FF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 12,
  },
  matchIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchTextContainer: {
    flex: 1,
  },
  matchTitle: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 4,
  },
  matchSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#374151',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#7C3AED',
  },
  overviewText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  highlightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  highlightIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightEmoji: {
    fontSize: 24,
  },
  highlightText: {
    flex: 1,
    paddingTop: 4,
  },
  highlightTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 2,
  },
  highlightSubtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
  routeScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  routeCard: {
    width: 140,
    marginRight: 12,
  },
  routeImage: {
    width: '100%',
    height: 100,
    borderRadius: 12,
    marginBottom: 8,
  },
  routeTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 2,
  },
  routeDays: {
    fontSize: 12,
    color: '#6B7280',
  },
  activitiesScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  activityCard: {
    width: 200,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  activityImage: {
    width: '100%',
    height: 120,
  },
  activityBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  activityBadgeText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#fff',
  },
  activityContent: {
    padding: 12,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 6,
  },
  activityRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  activityRatingText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#111827',
  },
  activityReviews: {
    fontSize: 11,
    color: '#6B7280',
  },
  activityFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityPrice: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#111827',
  },
  activityBookButton: {
    backgroundColor: '#7C3AED',
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  activityBookText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#fff',
  },
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 4,
  },
  toolCard: {
    width: '47%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  toolIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  toolEmoji: {
    fontSize: 20,
  },
  toolTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 2,
  },
  toolSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  decisionBlock: {
    marginHorizontal: 16,
    marginBottom: 24,
    backgroundColor: '#F3E8FF',
    borderRadius: 16,
    padding: 20,
  },
  decisionHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
    marginBottom: 10,
  },
  decisionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
  },
  decisionReason: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 14,
  },
  decisionMeta: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 16,
    marginBottom: 18,
  },
  decisionMetaItem: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 6,
  },
  decisionMetaText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  buildTripButton: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 8,
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    paddingVertical: 16,
  },
  buildTripButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#fff',
  },
  collaborativeSection: {
    marginBottom: 24,
    gap: 8,
  },
  collabCard: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: '#FAFAFA',
    borderRadius: 14,
    padding: 14,
    gap: 14,
    borderWidth: 1,
    borderColor: '#F0F0F3',
  },
  collabIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  collabInfo: {
    flex: 1,
  },
  collabTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 2,
  },
  collabDesc: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});
