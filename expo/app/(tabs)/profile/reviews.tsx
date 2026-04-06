import { StyleSheet, Text, View, TouchableOpacity, Image, FlatList, ActivityIndicator } from "react-native";
import { useState, useCallback, useEffect } from "react";
import { Star, Edit2, MapPin, Trash2 } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import type { TripReview } from "@/types/supabase";

export default function ReviewsScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [reviews, setReviews] = useState<TripReview[]>([]);
  const [loading, setLoading] = useState(true);

  const displayName = user?.fullName || user?.email?.split('@')[0] || 'Traveler';
  const avatarUrl = (user as any)?.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=6B4EFF&color=fff&size=150`;

  const fetchReviews = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    setLoading(true);
    const { data } = await supabase
      .from('trip_reviews')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setReviews(data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => { void fetchReviews(); }, [fetchReviews]);

  const handleDelete = useCallback(async (reviewId: string) => {
    await supabase.from('trip_reviews').delete().eq('id', reviewId);
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
  }, []);

  const renderStars = (rating: number) => (
    <View style={styles.starsContainer}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={14}
          color="#F59E0B"
          fill={star <= rating ? '#F59E0B' : 'transparent'}
          strokeWidth={1.5}
        />
      ))}
    </View>
  );

  const renderReviewItem = useCallback(({ item }: { item: TripReview }) => (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewMeta}>
          <View style={styles.locationRow}>
            <MapPin size={13} color="#6B4EFF" />
            <Text style={styles.reviewTitle}>
              {item.destination_name}{item.destination_country ? `, ${item.destination_country}` : ''}
            </Text>
          </View>
          <View style={styles.ratingDateRow}>
            {renderStars(item.rating)}
            <Text style={styles.dateText}>
              {new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </Text>
          </View>
        </View>
      </View>

      {item.headline ? (
        <Text style={styles.headline}>{item.headline}</Text>
      ) : null}
      {item.content ? (
        <Text style={styles.content} numberOfLines={5}>{item.content}</Text>
      ) : null}

      <View style={styles.reviewFooter}>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => void handleDelete(item.id)}>
          <Trash2 size={14} color="#E8475F" />
          <Text style={styles.deleteBtnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  ), [handleDelete]);

  const ListHeaderComponent = useCallback(() => (
    <View style={styles.header}>
      <Image source={{ uri: avatarUrl }} style={styles.avatar} />
      <View style={styles.headerInfo}>
        <Text style={styles.userName}>{displayName}</Text>
        <Text style={styles.reviewCount}>
          {reviews.length === 0 ? 'No reviews yet' : `${reviews.length} review${reviews.length !== 1 ? 's' : ''}`}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.writeReviewButton}
        onPress={() => router.push('/(tabs)/profile/my-trips')}
      >
        <Edit2 size={14} color="#fff" />
        <Text style={styles.writeReviewText}>Write Review</Text>
      </TouchableOpacity>
    </View>
  ), [avatarUrl, displayName, reviews.length, router]);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#6B4EFF" />
      </View>
    );
  }

  return (
    <FlatList
      data={reviews}
      renderItem={renderReviewItem}
      keyExtractor={(item) => item.id}
      style={styles.container}
      contentContainerStyle={styles.reviewsList}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>✍️</Text>
          <Text style={styles.emptyTitle}>No reviews yet</Text>
          <Text style={styles.emptyBody}>
            Open a trip you've planned, scroll to the bottom, and tap "Write a Review".
          </Text>
          <TouchableOpacity
            style={styles.goToTripsBtn}
            onPress={() => router.push('/(tabs)/profile/my-trips')}
          >
            <Text style={styles.goToTripsBtnText}>View My Trips</Text>
          </TouchableOpacity>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    marginBottom: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  userName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  reviewCount: {
    fontSize: 13,
    color: "#666",
    marginTop: 3,
  },
  writeReviewButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#6B4EFF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  writeReviewText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  reviewsList: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  reviewCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  reviewHeader: {
    marginBottom: 10,
  },
  reviewMeta: {
    gap: 6,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  reviewTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
    flex: 1,
  },
  ratingDateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  starsContainer: {
    flexDirection: "row",
    gap: 2,
  },
  dateText: {
    fontSize: 12,
    color: "#999",
  },
  headline: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 6,
  },
  content: {
    fontSize: 14,
    color: "#444",
    lineHeight: 20,
  },
  reviewFooter: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#F0F0F0",
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  deleteBtnText: {
    fontSize: 13,
    color: '#E8475F',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 32,
    gap: 10,
  },
  emptyEmoji: { fontSize: 40 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: '#1a1a1a' },
  emptyBody: { fontSize: 14, color: '#666', textAlign: 'center', lineHeight: 20 },
  goToTripsBtn: {
    marginTop: 8,
    backgroundColor: '#6B4EFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  goToTripsBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
