import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, FlatList } from "react-native";
import { useState, useCallback, memo } from "react";
import { Star, ThumbsUp, MessageSquare, MapPin, ChevronDown, Check, Edit2 } from "lucide-react-native";
import { useAuth } from "@/contexts/AuthContext";

const TABS = ["Trips (47)", "Reviews (23)", "Photos (156)", "Saved (12)"];
const FILTER_TABS = ["All Reviews", "Hotels", "Restaurants", "Activities", "Destinations"];

const REVIEWS = [
  {
    id: "1",
    type: "Hotel",
    title: "Katikies Hotel Santorini",
    location: "Oia, Santorini, Greece",
    rating: 5,
    date: "Oct 8, 2023",
    headline: "Absolutely breathtaking experience!",
    content: "This hotel exceeded all expectations. The infinity pool with the caldera view was simply magical, especially during sunset. The staff went above and beyond to make our stay unforgettable. The breakfast spread features local ingredients. Highly recommend the cave suite for the most authentic experience at the resort.",
    helpful: 245,
    comments: 32,
    tags: [
      { text: "Amazing Views", color: "#10B981" },
      { text: "Excellent Service", color: "#3B82F6" },
      { text: "Great Location", color: "#8B5CF6" },
    ],
    images: [],
    badge: { text: "Top Pick", color: "#FF6B6B" },
  },
  {
    id: "2",
    type: "Restaurant",
    title: "Sukiyabashi Jiro",
    location: "Chuo, Tokyo, Japan",
    rating: 5,
    date: "Sep 15, 2023",
    headline: "Once in a lifetime sushi experience",
    content: "An unforgettable culinary experience. Each piece of sushi was a work of art, perfectly balanced and incredibly fresh. The intimate setting and Jiro's precision made this meal truly special. Worth every penny and the months-long wait for a reservation. A must visit for any food lover in Tokyo.",
    helpful: 189,
    comments: 24,
    tags: [
      { text: "Authentic", color: "#F59E0B" },
      { text: "Outstanding Quality", color: "#10B981" },
    ],
    images: [],
    badge: null,
  },
  {
    id: "3",
    type: "Activity",
    title: "Northern Lights Hunt Tour",
    location: "Reykjavik, Iceland",
    rating: 4,
    date: "Aug 22, 2023",
    headline: "Magical but weather dependent",
    content: "Our guide was incredibly knowledgeable and took us to the best spots away from light pollution. We were lucky to see a strong aurora display. The hot chocolate and storytelling added to the experience. However, the tour can be cancelled due to weather, so plan for flexibility.",
    helpful: 156,
    comments: 18,
    tags: [
      { text: "Expert Guide", color: "#6B4EFF" },
      { text: "Adventure Experience", color: "#10B981" },
    ],
    images: [],
    badge: { text: "Editor Pick", color: "#3B82F6" },
  },
  {
    id: "4",
    type: "Destination",
    title: "Santorini, Greece",
    location: "",
    rating: 5,
    date: "Oct 2, 2023",
    headline: "The most romantic destination I've ever visited",
    content: "Everything about Santorini was perfect: the sunsets, the blue domed churches, the food, the incredible views, and the friendly locals. Every corner is Instagram-worthy. Best time to visit? Shoulder seasons to avoid crowds. Spent 8 days exploring Oia, Fira, and the black sand beaches. Best trip I've had in a decade!",
    helpful: 312,
    comments: 45,
    tags: [
      { text: "Stunning Scenery", color: "#FF6B6B" },
      { text: "Great Food", color: "#F59E0B" },
      { text: "Romantic", color: "#EC4899" },
      { text: "Trending", color: "#8B5CF6" },
    ],
    images: [
      "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=100&h=80&fit=crop",
    ],
    badge: null,
  },
  {
    id: "5",
    type: "Hotel",
    title: "Gora Kadan Ryokan",
    location: "Hakone, Japan",
    rating: 5,
    date: "Sep 10, 2023",
    headline: "Traditional Japanese hospitality at its finest",
    content: "Staying at this ryokan was a highlight of our Japan trip. The traditional tatami dinner service was exquisite, the private onsen was relaxing, and the attention to detail was impeccable. The staff's understated hospitality makes you feel truly special. Perfect for experiencing authentic Japanese culture in a luxurious setting.",
    helpful: 198,
    comments: 29,
    tags: [
      { text: "Authentic Experience", color: "#10B981" },
      { text: "Exceptional Service", color: "#3B82F6" },
    ],
    images: [],
    badge: null,
  },
];

export default function ReviewsScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("Reviews (0)");
  const [activeFilter, setActiveFilter] = useState("All Reviews");
  const [sortBy, setSortBy] = useState("Most Recent");

  const displayName = user?.fullName || user?.email?.split('@')[0] || 'Traveler';
  const avatarUrl = (user as any)?.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=6B4EFF&color=fff&size=150`;

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={14}
            color={star <= rating ? "#F59E0B" : "#E5E5E5"}
            fill={star <= rating ? "#F59E0B" : "transparent"}
          />
        ))}
      </View>
    );
  };

  const ReviewCard = memo(({ review }: { review: typeof REVIEWS[0] }) => (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewMeta}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>{review.type}</Text>
          </View>
          <Text style={styles.reviewTitle}>{review.title}</Text>
          {review.badge && (
            <View style={[styles.badge, { backgroundColor: review.badge.color + "20" }]}>
              <Text style={[styles.badgeText, { color: review.badge.color }]}>{review.badge.text}</Text>
            </View>
          )}
        </View>
        {review.location && (
          <View style={styles.locationRow}>
            <MapPin size={12} color="#666" />
            <Text style={styles.locationText}>{review.location}</Text>
          </View>
        )}
        <View style={styles.ratingDateRow}>
          {renderStars(review.rating)}
          <Text style={styles.dateText}>{review.date}</Text>
        </View>
      </View>

      <Text style={styles.headline}>{review.headline}</Text>
      <Text style={styles.content} numberOfLines={4}>{review.content}</Text>

      <View style={styles.tagsRow}>
        {review.tags.map((tag, index) => (
          <View key={index} style={[styles.tag, { backgroundColor: tag.color + "15" }]}>
            <Check size={10} color={tag.color} />
            <Text style={[styles.tagText, { color: tag.color }]}>{tag.text}</Text>
          </View>
        ))}
      </View>

      {review.images.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesScroll}>
          {review.images.map((image, index) => (
            <Image key={index} source={{ uri: image }} style={styles.reviewImage} />
          ))}
        </ScrollView>
      )}

      <View style={styles.reviewFooter}>
        <TouchableOpacity style={styles.helpfulButton}>
          <ThumbsUp size={14} color="#6B4EFF" />
          <Text style={styles.helpfulText}>Helpful ({review.helpful})</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.commentsButton}>
          <MessageSquare size={14} color="#666" />
          <Text style={styles.commentsText}>{review.comments} Comments</Text>
        </TouchableOpacity>
        <View style={styles.footerSpacer} />
        <TouchableOpacity style={styles.visitButton}>
          <Text style={styles.visitButtonText}>Visit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.mapButton}>
          <Text style={styles.mapButtonText}>On Map</Text>
        </TouchableOpacity>
      </View>
    </View>
  ));

  const renderReviewItem = useCallback(({ item }: { item: typeof REVIEWS[0] }) => (
    <ReviewCard review={item} />
  ), []);

  const ListHeaderComponent = useCallback(() => (
    <>
      <View style={styles.header}>
        <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        <View style={styles.headerInfo}>
          <Text style={styles.userName}>{displayName}</Text>
          <View style={styles.ratingRow}>
            <Star size={16} color="#F59E0B" fill="#F59E0B" />
            <Text style={styles.ratingText}>No reviews yet</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.writeReviewButton}>
          <Edit2 size={14} color="#fff" />
          <Text style={styles.writeReviewText}>Write Review</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabsContainer}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {FILTER_TABS.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[styles.filterTab, activeFilter === filter && styles.activeFilterTab]}
              onPress={() => setActiveFilter(filter)}
            >
              <Text style={[styles.filterTabText, activeFilter === filter && styles.activeFilterTabText]}>
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <TouchableOpacity style={styles.sortButton}>
          <Text style={styles.sortText}>{sortBy}</Text>
          <ChevronDown size={16} color="#666" />
        </TouchableOpacity>
      </View>
    </>
  ), [activeTab, activeFilter, sortBy]);

  return (
    <FlatList
      data={[]}
      renderItem={renderReviewItem}
      keyExtractor={(item) => item.id}
      style={styles.container}
      contentContainerStyle={styles.reviewsList}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={
        <View style={{ alignItems: 'center', paddingVertical: 48, paddingHorizontal: 32 }}>
          <Text style={{ fontSize: 40, marginBottom: 12 }}>✍️</Text>
          <Text style={{ fontSize: 17, fontWeight: '600', color: '#1a1a1a', marginBottom: 8 }}>No reviews yet</Text>
          <Text style={{ fontSize: 14, color: '#666', textAlign: 'center' }}>
            After completing a trip, you'll be able to leave reviews here.
          </Text>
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
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  ratingText: {
    fontSize: 13,
    color: "#666",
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
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    paddingHorizontal: 16,
  },
  tab: {
    paddingVertical: 14,
    paddingHorizontal: 8,
    marginRight: 12,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#6B4EFF",
  },
  tabText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  activeTabText: {
    color: "#6B4EFF",
    fontWeight: "600",
  },
  filterSection: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  filterScroll: {
    marginBottom: 10,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F0F0F0",
    marginRight: 8,
  },
  activeFilterTab: {
    backgroundColor: "#EEF2FF",
  },
  filterTabText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  activeFilterTabText: {
    color: "#6B4EFF",
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 4,
  },
  sortText: {
    fontSize: 13,
    color: "#666",
  },
  reviewsList: {
    padding: 16,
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
    marginBottom: 12,
  },
  reviewMeta: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 6,
  },
  typeBadge: {
    backgroundColor: "#E5E5E5",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  typeBadgeText: {
    fontSize: 11,
    color: "#666",
    fontWeight: "500",
  },
  reviewTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 6,
  },
  locationText: {
    fontSize: 12,
    color: "#666",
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
    marginBottom: 8,
  },
  content: {
    fontSize: 14,
    color: "#444",
    lineHeight: 20,
    marginBottom: 12,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 4,
  },
  tagText: {
    fontSize: 12,
    fontWeight: "500",
  },
  imagesScroll: {
    marginBottom: 12,
  },
  reviewImage: {
    width: 80,
    height: 60,
    borderRadius: 8,
    marginRight: 8,
  },
  reviewFooter: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    gap: 12,
  },
  helpfulButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  helpfulText: {
    fontSize: 12,
    color: "#6B4EFF",
    fontWeight: "500",
  },
  commentsButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  commentsText: {
    fontSize: 12,
    color: "#666",
  },
  footerSpacer: {
    flex: 1,
  },
  visitButton: {
    borderWidth: 1,
    borderColor: "#6B4EFF",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  visitButtonText: {
    fontSize: 12,
    color: "#6B4EFF",
    fontWeight: "500",
  },
  mapButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  mapButtonText: {
    fontSize: 12,
    color: "#666",
  },
});
