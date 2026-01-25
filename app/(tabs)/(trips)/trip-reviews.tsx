import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Image, Platform } from "react-native";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Star, ThumbsUp, MessageSquare, ChevronLeft, ChevronRight } from "lucide-react-native";

export default function TripReviewsScreen() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState('5 Stars');
  const [currentPage, setCurrentPage] = useState(2);

  const ratingBreakdown = [
    { stars: 5, count: 95, percent: 75 },
    { stars: 4, count: 22, percent: 17 },
    { stars: 3, count: 7, percent: 5 },
    { stars: 2, count: 2, percent: 2 },
    { stars: 1, count: 1, percent: 1 },
  ];

  const categoryRatings = [
    { label: 'Itinerary', score: 4.8, color: '#7C3AED' },
    { label: 'Guide', score: 5.0, color: '#7C3AED' },
    { label: 'Accommodation', score: 4.9, color: '#7C3AED' },
    { label: 'Value', score: 4.5, color: '#7C3AED' },
  ];

  const filterTabs = ['5 Stars', 'With Photos', 'Most Recent'];

  const reviews = [
    {
      id: 1,
      name: 'Mike Johnson',
      avatar: 'https://i.pravatar.cc/150?img=11',
      rating: 5,
      date: '2 days ago',
      verified: true,
      title: 'Absolutely incredible experience!',
      text: 'The rice terraces were breathtaking and our guide Kadek was amazing. Best view of our hidden spots and shared fascinating stories about Balinese culture. Perfect mix of adventure and culture. The accommodations exceeded expectations and the food was incredible. Would definitely recommend this trip to anyone visiting Bali for the first time!',
      helpful: 14,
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
      helpful: 8,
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
      helpful: 6,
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
      text: 'Overall a wonderful trip. The sights were stunning and the guide was excellent. One day the transportation was changed and it felt a bit rushed but still everything was perfect. Would still recommend!',
      helpful: 4,
      images: [],
    },
    {
      id: 5,
      name: 'Jake Thompson',
      avatar: 'https://i.pravatar.cc/150?img=8',
      rating: 5,
      date: '1 month ago',
      verified: true,
      title: 'Adventure of a lifetime',
      text: 'From the moment we landed to our last farewell, this trip was phenomenal. The rice terraces were unlike anything I\'ve seen. Water sports were top-notch. Kadek went above and beyond to make our experience special. Already planning my return!',
      helpful: 12,
      images: [],
    },
    {
      id: 6,
      name: 'Sarah Chen',
      avatar: 'https://i.pravatar.cc/150?img=1',
      rating: 5,
      date: '1 month ago',
      verified: true,
      title: 'Perfect honeymoon destination',
      text: 'We chose this trip for our honeymoon and it exceeded all expectations. The romantic dinners, spa treatments, and sunset views made it unforgettable. Our guide was attentive and made sure we had the best experience.',
      helpful: 9,
      images: [],
    },
  ];

  const renderStars = (rating: number, size: number = 14) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        size={size}
        color={i < rating ? '#F59E0B' : '#E5E7EB'}
        fill={i < rating ? '#F59E0B' : 'none'}
      />
    ));
  };

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Reviews & Ratings',
          headerRight: () => (
            <TouchableOpacity style={styles.writeReviewButton}>
              <Text style={styles.writeReviewText}>Write Review</Text>
            </TouchableOpacity>
          ),
        }} 
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        <View style={styles.summarySection}>
          <View style={styles.overallRating}>
            <Text style={styles.ratingNumber}>4.9</Text>
            <View style={styles.ratingStars}>
              {renderStars(5, 18)}
            </View>
            <Text style={styles.totalReviews}>Based on 127 reviews</Text>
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
                key={tab}
                style={[styles.filterTab, activeFilter === tab && styles.filterTabActive]}
                onPress={() => setActiveFilter(tab)}
              >
                <Text style={[styles.filterTabText, activeFilter === tab && styles.filterTabTextActive]}>
                  {tab}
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
                  {renderStars(review.rating)}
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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  writeReviewButton: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
  },
  writeReviewText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#fff',
  },
  summarySection: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 20,
  },
  overallRating: {
    alignItems: 'center',
    paddingBottom: Platform.OS === 'web' ? 0 : 20,
    borderBottomWidth: Platform.OS === 'web' ? 0 : 1,
    borderBottomColor: '#F3F4F6',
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
    gap: 10,
    paddingTop: Platform.OS === 'web' ? 0 : 16,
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
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 12,
  },
  categoryGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  categoryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 6,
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
    marginBottom: 16,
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
    gap: 12,
  },
  reviewCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
    gap: 20,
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
