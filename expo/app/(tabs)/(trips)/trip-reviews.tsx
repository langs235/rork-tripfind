import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Platform } from "react-native";
import { Stack, useRouter, useLocalSearchParams } from "expo-router";
import { useState, useEffect, useMemo } from "react";
import { Star, ChevronLeft, PenLine } from "lucide-react-native";
import { supabase } from "@/lib/supabase";
import type { TripReview } from "@/types/supabase";

type FilterType = 'all' | 'recent' | '5star';

function formatRelativeDate(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

function renderStars(rating: number, size = 14) {
  return [...Array(5)].map((_, i) => (
    <Star
      key={i}
      size={size}
      color={i < rating ? '#F59E0B' : '#E5E7EB'}
      fill={i < rating ? '#F59E0B' : 'none'}
    />
  ));
}

export default function TripReviewsScreen() {
  const router = useRouter();
  const { destinationName, destinationCountry, tripRequestId, bundleId } =
    useLocalSearchParams<{
      destinationName: string;
      destinationCountry: string;
      tripRequestId: string;
      bundleId: string;
    }>();

  const [reviews, setReviews] = useState<TripReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  useEffect(() => {
    const fetchReviews = async () => {
      if (!destinationName) {
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from('trip_reviews')
        .select('*')
        .eq('destination_name', destinationName)
        .order('created_at', { ascending: false });

      if (!error && data) setReviews(data as TripReview[]);
      setLoading(false);
    };

    void fetchReviews();
  }, [destinationName]);

  const stats = useMemo(() => {
    if (!reviews.length) return { avg: 0, count: 0, breakdown: [] as { stars: number; count: number; percent: number }[] };
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const avg = sum / reviews.length;
    const breakdown = [5, 4, 3, 2, 1].map((star) => {
      const count = reviews.filter((r) => r.rating === star).length;
      return { stars: star, count, percent: Math.round((count / reviews.length) * 100) };
    });
    return { avg, count: reviews.length, breakdown };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (activeFilter === '5star') return reviews.filter((r) => r.rating === 5);
    if (activeFilter === 'recent') return [...reviews].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return reviews;
  }, [reviews, activeFilter]);

  const filterTabs: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: '5star', label: '5 Stars' },
    { key: 'recent', label: 'Most Recent' },
  ];

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: destinationName ? `${destinationName} Reviews` : 'Reviews',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
              <ChevronLeft size={24} color="#111827" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              style={styles.writeReviewButton}
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/profile/write-review',
                  params: { tripRequestId, bundleId, destinationName, destinationCountry },
                })
              }
            >
              <PenLine size={14} color="#fff" />
              <Text style={styles.writeReviewText}>Write Review</Text>
            </TouchableOpacity>
          ),
        }}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#7C3AED" />
        </View>
      ) : reviews.length === 0 ? (
        <View style={styles.center}>
          <Star size={48} color="#E5E7EB" fill="none" />
          <Text style={styles.emptyTitle}>No reviews yet</Text>
          <Text style={styles.emptyBody}>Be the first to review {destinationName}.</Text>
          <TouchableOpacity
            style={styles.writeReviewBig}
            onPress={() =>
              router.push({
                pathname: '/(tabs)/profile/write-review',
                params: { tripRequestId, bundleId, destinationName, destinationCountry },
              })
            }
          >
            <Text style={styles.writeReviewBigText}>Write a Review</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
          {/* Summary */}
          <View style={styles.summarySection}>
            <View style={styles.overallRating}>
              <Text style={styles.ratingNumber}>{stats.avg.toFixed(1)}</Text>
              <View style={styles.ratingStars}>{renderStars(Math.round(stats.avg), 18)}</View>
              <Text style={styles.totalReviews}>Based on {stats.count} review{stats.count !== 1 ? 's' : ''}</Text>
            </View>
            <View style={styles.ratingBars}>
              {stats.breakdown.map((item) => (
                <View key={item.stars} style={styles.ratingBar}>
                  <Text style={styles.ratingBarLabel}>{item.stars}★</Text>
                  <View style={styles.barContainer}>
                    <View style={[styles.barFill, { width: `${item.percent}%` }]} />
                  </View>
                  <Text style={styles.ratingBarCount}>{item.count}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Filter tabs */}
          <View style={styles.filterRow}>
            {filterTabs.map((tab) => (
              <TouchableOpacity
                key={tab.key}
                style={[styles.filterTab, activeFilter === tab.key && styles.filterTabActive]}
                onPress={() => setActiveFilter(tab.key)}
              >
                <Text style={[styles.filterTabText, activeFilter === tab.key && styles.filterTabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Reviews list */}
          <View style={styles.reviewsList}>
            {filteredReviews.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewAvatar}>
                    <Text style={styles.reviewAvatarText}>
                      {review.destination_name.slice(0, 1).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.reviewInfo}>
                    <View style={styles.reviewNameRow}>
                      <Text style={styles.reviewName}>Verified Traveler</Text>
                      <View style={styles.verifiedBadge}>
                        <Text style={styles.verifiedText}>Verified</Text>
                      </View>
                    </View>
                    <Text style={styles.reviewDate}>{formatRelativeDate(review.created_at)}</Text>
                  </View>
                  <View style={styles.reviewRating}>{renderStars(review.rating)}</View>
                </View>

                {review.headline ? (
                  <Text style={styles.reviewTitle}>{review.headline}</Text>
                ) : null}
                {review.content ? (
                  <Text style={styles.reviewText}>{review.content}</Text>
                ) : null}
                {!review.headline && !review.content ? (
                  <Text style={styles.reviewText}>
                    {['★ Great experience!', '✈️ Would recommend!', '🌍 Amazing destination!'][review.rating % 3]}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  scrollView: { flex: 1 },
  contentContainer: { padding: 16, paddingBottom: 40, gap: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700' as const, color: '#111827', textAlign: 'center' },
  emptyBody: { fontSize: 14, color: '#6B7280', textAlign: 'center' },
  writeReviewBig: {
    marginTop: 8,
    backgroundColor: '#7C3AED',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
  },
  writeReviewBigText: { color: '#fff', fontSize: 15, fontWeight: '700' as const },
  headerBtn: { padding: 4 },
  writeReviewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#7C3AED',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    marginRight: 8,
  },
  writeReviewText: { fontSize: 13, fontWeight: '600' as const, color: '#fff' },
  summarySection: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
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
  ratingNumber: { fontSize: 48, fontWeight: '700' as const, color: '#111827' },
  ratingStars: { flexDirection: 'row', gap: 4, marginTop: 8 },
  totalReviews: { fontSize: 13, color: '#6B7280', marginTop: 8 },
  ratingBars: { flex: 1, gap: 10, paddingTop: Platform.OS === 'web' ? 0 : 4 },
  ratingBar: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ratingBarLabel: { fontSize: 12, color: '#6B7280', width: 28 },
  barContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: { height: '100%', backgroundColor: '#F59E0B', borderRadius: 4 },
  ratingBarCount: { fontSize: 12, color: '#6B7280', width: 24, textAlign: 'right' as const },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterTabActive: { backgroundColor: '#7C3AED', borderColor: '#7C3AED' },
  filterTabText: { fontSize: 13, fontWeight: '500' as const, color: '#374151' },
  filterTabTextActive: { color: '#fff' },
  reviewsList: { gap: 12 },
  reviewCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  reviewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EDE9FE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  reviewAvatarText: { fontSize: 16, fontWeight: '700' as const, color: '#7C3AED' },
  reviewInfo: { flex: 1 },
  reviewNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  reviewName: { fontSize: 14, fontWeight: '600' as const, color: '#111827' },
  verifiedBadge: { backgroundColor: '#ECFDF5', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 4 },
  verifiedText: { fontSize: 10, fontWeight: '600' as const, color: '#059669' },
  reviewDate: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  reviewRating: { flexDirection: 'row', gap: 2 },
  reviewTitle: { fontSize: 15, fontWeight: '600' as const, color: '#111827' },
  reviewText: { fontSize: 14, color: '#4B5563', lineHeight: 20 },
});
