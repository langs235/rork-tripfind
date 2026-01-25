import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Image, Platform } from "react-native";
import { Stack, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Compass, Film, Calendar, Bookmark, MessageCircle, ChevronLeft, Star, ThumbsUp, MessageSquare, Filter, ChevronDown, Image as ImageIcon, Clock } from "lucide-react-native";

export default function ReviewsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isDesktop = Platform.OS === 'web';

  const ratingBreakdown = [
    { stars: 5, count: 287, percent: 88 },
    { stars: 4, count: 32, percent: 10 },
    { stars: 3, count: 5, percent: 1.5 },
    { stars: 2, count: 2, percent: 0.5 },
    { stars: 1, count: 1, percent: 0 },
  ];

  const categoryRatings = [
    { label: 'Itinerary', score: 4.9 },
    { label: 'Guide', score: 5.0 },
    { label: 'Value', score: 4.8 },
    { label: 'Accommodation', score: 4.8 },
  ];

  const filterTabs = [
    { id: 1, label: '5 Stars', active: true },
    { id: 2, label: 'With Photos', active: false },
    { id: 3, label: 'Most Recent', active: false },
  ];

  const reviews = [
    {
      id: 1,
      name: 'Mike Johnson',
      avatar: 'https://i.pravatar.cc/150?img=11',
      rating: 5,
      date: '2 days ago',
      verified: true,
      title: 'Absolutely incredible experience!',
      text: 'The rice terraces were breathtaking and our guide Kadek was amazing. Best trip of our hidden gems and shared fascinating stories about Balinese culture. Perfect mix of adventure and culture. The accommodations exceeded expectations and the food was incredible. Would definitely recommend this trip to anyone visiting Bali for the first time!',
      helpful: 124,
      images: [
        'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=200',
        'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=200',
      ],
    },
    {
      id: 2,
      name: 'Emma Wilson',
      avatar: 'https://i.pravatar.cc/150?img=5',
      rating: 5,
      date: '1 week ago',
      verified: true,
      title: 'Every moment was magical!',
      text: 'The temples, the food, the people – everything exceeded expectations. The sunset at Tanah Lot was one of the most beautiful things I\'ve ever seen. Our guide was knowledgeable and friendly, making sure we got the most out of every experience. Highly recommended!',
      helpful: 89,
      images: [],
    },
    {
      id: 3,
      name: 'David Martinez',
      avatar: 'https://i.pravatar.cc/150?img=12',
      rating: 5,
      date: '2 weeks ago',
      verified: true,
      title: 'Best value for money',
      text: 'I was skeptical about the price at first, but this trip delivered incredible value. Everything was well organized, the hotels were comfortable, and the experiences were authentic. The cooking class was my highlight – learned to make amazing Balinese dishes!',
      helpful: 67,
      images: [],
    },
    {
      id: 4,
      name: 'Sophie Laurent',
      avatar: 'https://i.pravatar.cc/150?img=9',
      rating: 4,
      date: '3 weeks ago',
      verified: true,
      title: 'Beautiful experience, minor issues',
      text: 'Overall a wonderful trip. The sights were stunning and the guide was excellent. Only reason for 4 stars: one day the transportation was changed and it felt a bit rushed. Still, everything else was perfect. Would still recommend!',
      helpful: 45,
      images: [
        'https://images.unsplash.com/photo-1604999333679-b86d54738315?w=200',
      ],
    },
    {
      id: 5,
      name: 'Jake Thompson',
      avatar: 'https://i.pravatar.cc/150?img=8',
      rating: 5,
      date: '1 month ago',
      verified: true,
      title: 'Adventure of a lifetime',
      text: 'From the moment we landed to our last farewell, this trip was phenomenal. The rice terraces were unlike anything I\'ve ever seen. Water sports were top-notch. Kadek went above and beyond to make our trip special. Already planning my return!',
      helpful: 156,
      images: [],
    },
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
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(trips)')}>
                <Calendar size={20} color="#374151" />
                <Text style={styles.navText}>My Trips</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.navItem}>
                <Bookmark size={20} color="#374151" />
                <Text style={styles.navText}>Saved</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.navItem} onPress={() => router.push('/(tabs)/(social)/messaging')}>
                <MessageCircle size={20} color="#374151" />
                <Text style={styles.navText}>Messages</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.userCard}>
              <Image source={{ uri: 'https://i.pravatar.cc/150?img=1' }} style={styles.userAvatar} />
              <View>
                <Text style={styles.userName}>Sarah Chen</Text>
                <Text style={styles.userEmail}>Premium Member</Text>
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

          <View style={styles.headerRow}>
            {isDesktop && (
              <TouchableOpacity style={styles.backButtonDesktop} onPress={() => router.back()}>
                <ChevronLeft size={20} color="#374151" />
              </TouchableOpacity>
            )}
            <Text style={styles.pageTitle}>Reviews & Ratings</Text>
            <TouchableOpacity style={styles.writeReviewButton}>
              <Text style={styles.writeReviewText}>Write Review</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.summarySection}>
            <View style={styles.overallRating}>
              <Text style={styles.ratingNumber}>4.9</Text>
              <View style={styles.ratingStars}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} size={20} color="#F59E0B" fill="#F59E0B" />
                ))}
              </View>
              <Text style={styles.totalReviews}>Based on 327 reviews</Text>
              <Text style={styles.recommendText}>98% recommended this trip</Text>
            </View>

            <View style={styles.ratingBars}>
              {ratingBreakdown.map((item) => (
                <View key={item.stars} style={styles.ratingBar}>
                  <Text style={styles.ratingBarLabel}>{item.stars} stars</Text>
                  <View style={styles.barContainer}>
                    <View style={[styles.barFill, { width: `${item.percent}%` }]} />
                  </View>
                  <Text style={styles.ratingBarCount}>{item.count}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.categoryRatingsSection}>
            <Text style={styles.sectionTitle}>Rating Breakdown</Text>
            <View style={styles.categoryGrid}>
              {categoryRatings.map((item, idx) => (
                <View key={idx} style={styles.categoryCard}>
                  <Text style={styles.categoryLabel}>{item.label}</Text>
                  <View style={styles.categoryScoreRow}>
                    <Star size={14} color="#F59E0B" fill="#F59E0B" />
                    <Text style={styles.categoryScore}>{item.score}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.filterSection}>
            <View style={styles.filterTabs}>
              {filterTabs.map((tab) => (
                <TouchableOpacity 
                  key={tab.id} 
                  style={[styles.filterTab, tab.active && styles.filterTabActive]}
                >
                  <Text style={[styles.filterTabText, tab.active && styles.filterTabTextActive]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.reviewsList}>
            {reviews.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <Image source={{ uri: review.avatar }} style={styles.reviewAvatar} />
                  <View style={styles.reviewInfo}>
                    <View style={styles.reviewNameRow}>
                      <Text style={styles.reviewName}>{review.name}</Text>
                      {review.verified && (
                        <View style={styles.verifiedBadge}>
                          <Text style={styles.verifiedText}>Verified</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.reviewDate}>{review.date}</Text>
                  </View>
                  <View style={styles.reviewRating}>
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        size={14} 
                        color={i < review.rating ? '#F59E0B' : '#E5E7EB'} 
                        fill={i < review.rating ? '#F59E0B' : 'none'} 
                      />
                    ))}
                  </View>
                </View>

                <Text style={styles.reviewTitle}>{review.title}</Text>
                <Text style={styles.reviewText}>{review.text}</Text>

                {review.images.length > 0 && (
                  <View style={styles.reviewImages}>
                    {review.images.map((img, idx) => (
                      <Image key={idx} source={{ uri: img }} style={styles.reviewImage} />
                    ))}
                  </View>
                )}

                <View style={styles.reviewActions}>
                  <TouchableOpacity style={styles.helpfulButton}>
                    <ThumbsUp size={14} color="#6B7280" />
                    <Text style={styles.helpfulText}>Helpful ({review.helpful})</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.replyButton}>
                    <MessageSquare size={14} color="#6B7280" />
                    <Text style={styles.replyText}>Reply</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>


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
    justifyContent: 'space-between',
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
    flex: 1,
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
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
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
    paddingBottom: 40,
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  pageTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
    flex: 1,
  },
  writeReviewButton: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  writeReviewText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#fff',
  },
  summarySection: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 32,
  },
  overallRating: {
    alignItems: 'center',
    minWidth: 140,
  },
  ratingNumber: {
    fontSize: 48,
    fontWeight: '700' as const,
    color: '#111827',
  },
  ratingStars: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 8,
  },
  totalReviews: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 8,
  },
  recommendText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '500' as const,
    marginTop: 4,
  },
  ratingBars: {
    flex: 1,
    gap: 8,
  },
  ratingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ratingBarLabel: {
    fontSize: 12,
    color: '#6B7280',
    width: 50,
  },
  barContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 4,
  },
  ratingBarCount: {
    fontSize: 12,
    color: '#6B7280',
    width: 30,
    textAlign: 'right' as const,
  },
  categoryRatingsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  categoryGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  categoryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  categoryScoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  categoryScore: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
  },
  filterSection: {
    marginBottom: 20,
  },
  filterTabs: {
    flexDirection: 'row',
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterTabActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#374151',
  },
  filterTabTextActive: {
    color: '#fff',
  },
  reviewsList: {
    gap: 16,
  },
  reviewCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  reviewAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  reviewInfo: {
    flex: 1,
  },
  reviewNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reviewName: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
  },
  verifiedBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: '#059669',
  },
  reviewDate: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  reviewRating: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 8,
  },
  reviewText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 12,
  },
  reviewImages: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  reviewImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  reviewActions: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  helpfulButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  helpfulText: {
    fontSize: 13,
    color: '#6B7280',
  },
  replyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  replyText: {
    fontSize: 13,
    color: '#6B7280',
  },

});
