import { StyleSheet, Text, View, TouchableOpacity, Image, ScrollView, Dimensions, Platform } from "react-native";
import { useRouter, Stack } from "expo-router";
import { Heart, MessageCircle, Bookmark, ChevronLeft, Share2, MapPin, Utensils, Camera, Ship, Play } from "lucide-react-native";
import { useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const TRIP_DATA = {
  id: "1",
  name: "Santorini Adventure",
  duration: "5 days",
  dates: "June 15-20, 2024",
  budget: "$1,200",
  activities: "8 activities",
  coverImage: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800",
  highlights: [
    { icon: "hotel", title: "Cave Hotel in Oia", subtitle: "Luxury accommodation" },
    { icon: "utensils", title: "Sunset dinner at Ammoudi Bay", subtitle: "Seafood restaurant" },
    { icon: "camera", title: "Blue Dome photo tour", subtitle: "Instagram spots" },
    { icon: "ship", title: "Catamaran sunset cruise", subtitle: "Full day experience" },
  ],
  vibeTags: ["Adventure", "Romance", "Photography", "Sunset", "Nature"],
  matchTags: ["Adventure seeker", "Photography lover", "Budget-friendly"],
};

const REEL_DATA = {
  user: {
    name: "@sarah.travels",
    location: "Santorini, Greece",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
  },
  image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800",
  likes: "12.4K",
  comments: "847",
  tags: ["Adventure", "Sunset", "Solo"],
  caption: "Best sunset spot in Santorini! 🌅",
};

const MORE_REELS = [
  { id: "1", image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=300", views: "5.2K" },
  { id: "2", image: "https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=300", views: "3.8K" },
  { id: "3", image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=300", views: "2.1K" },
  { id: "4", image: "https://images.unsplash.com/photo-1504512485720-7d83a16ee930?w=300", views: "+12" },
];

export default function ReelTripDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const getHighlightIcon = (icon: string) => {
    switch (icon) {
      case "hotel":
        return <View style={styles.highlightIconWrapper}><Text style={styles.highlightEmoji}>🏨</Text></View>;
      case "utensils":
        return <View style={styles.highlightIconWrapper}><Utensils size={16} color="#6366F1" /></View>;
      case "camera":
        return <View style={styles.highlightIconWrapper}><Camera size={16} color="#6366F1" /></View>;
      case "ship":
        return <View style={styles.highlightIconWrapper}><Ship size={16} color="#6366F1" /></View>;
      default:
        return <View style={styles.highlightIconWrapper}><MapPin size={16} color="#6366F1" /></View>;
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={[styles.contentContainer, { paddingTop: insets.top }]}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color="#111827" />
        </TouchableOpacity>

        <View style={styles.mainContent}>
          <View style={styles.reelSection}>
            <View style={styles.reelCard}>
              <Image source={{ uri: REEL_DATA.image }} style={styles.reelImage} />
              <LinearGradient
                colors={["rgba(0,0,0,0.3)", "transparent", "rgba(0,0,0,0.7)"]}
                style={styles.gradient}
              />

              <View style={styles.reelUserInfo}>
                <Image source={{ uri: REEL_DATA.user.avatar }} style={styles.reelAvatar} />
                <View>
                  <Text style={styles.reelUserName}>{REEL_DATA.user.name}</Text>
                  <Text style={styles.reelLocation}>{REEL_DATA.user.location}</Text>
                </View>
              </View>

              <View style={styles.reelActions}>
                <TouchableOpacity onPress={() => setIsLiked(!isLiked)} style={styles.reelActionBtn}>
                  <Heart size={24} color={isLiked ? "#EF4444" : "#fff"} fill={isLiked ? "#EF4444" : "transparent"} />
                  <Text style={styles.reelActionText}>{REEL_DATA.likes}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.reelActionBtn}>
                  <MessageCircle size={24} color="#fff" />
                  <Text style={styles.reelActionText}>{REEL_DATA.comments}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.reelBottom}>
                <View style={styles.reelTags}>
                  {REEL_DATA.tags.map((tag, index) => (
                    <View key={index} style={styles.reelTag}>
                      <Text style={styles.reelTagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
                <Text style={styles.reelCaption}>{REEL_DATA.caption}</Text>
              </View>
            </View>
          </View>

          <View style={styles.tripSection}>
            <View style={styles.tripCard}>
              <View style={styles.tripHeader}>
                <Image source={{ uri: TRIP_DATA.coverImage }} style={styles.tripCoverImage} />
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.7)"]}
                  style={styles.tripHeaderGradient}
                />
                <View style={styles.tripHeaderContent}>
                  <View style={styles.connectedBadge}>
                    <Text style={styles.connectedBadgeText}>🔗 CONNECTED TRIP</Text>
                  </View>
                  <Text style={styles.tripName}>{TRIP_DATA.name}</Text>
                  <Text style={styles.tripDates}>{TRIP_DATA.duration} · {TRIP_DATA.dates}</Text>
                </View>
              </View>

              <View style={styles.tripBody}>
                <View style={styles.tripMetaRow}>
                  <View style={styles.tripMetaItem}>
                    <Text style={styles.tripMetaLabel}>Trip by</Text>
                    <View style={styles.tripMetaUser}>
                      <Image source={{ uri: REEL_DATA.user.avatar }} style={styles.tripMetaAvatar} />
                      <Text style={styles.tripMetaUserName}>{REEL_DATA.user.name}</Text>
                    </View>
                  </View>
                  <View style={styles.tripMetaItem}>
                    <Text style={styles.tripMetaLabel}>Total Budget</Text>
                    <Text style={styles.tripBudget}>{TRIP_DATA.budget}</Text>
                  </View>
                </View>

                <View style={styles.sectionDivider} />

                <View style={styles.highlightsSection}>
                  <View style={styles.highlightsHeader}>
                    <Text style={styles.sectionTitle}>Trip Highlights</Text>
                    <Text style={styles.activitiesCount}>{TRIP_DATA.activities}</Text>
                  </View>

                  {TRIP_DATA.highlights.map((highlight, index) => (
                    <View key={index} style={styles.highlightItem}>
                      {getHighlightIcon(highlight.icon)}
                      <View style={styles.highlightInfo}>
                        <Text style={styles.highlightTitle}>{highlight.title}</Text>
                        <Text style={styles.highlightSubtitle}>{highlight.subtitle}</Text>
                      </View>
                    </View>
                  ))}
                </View>

                <View style={styles.sectionDivider} />

                <View style={styles.vibeSection}>
                  <Text style={styles.sectionTitle}>Vibe Tags</Text>
                  <View style={styles.vibeTagsRow}>
                    {TRIP_DATA.vibeTags.map((tag, index) => (
                      <View key={index} style={styles.vibeTag}>
                        <Text style={styles.vibeTagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                <View style={styles.matchSection}>
                  <View style={styles.matchHeader}>
                    <Text style={styles.matchIcon}>✨</Text>
                    <Text style={styles.matchTitle}>Matches your vibe</Text>
                  </View>
                  <View style={styles.matchTagsRow}>
                    {TRIP_DATA.matchTags.map((tag, index) => (
                      <View key={index} style={styles.matchTag}>
                        <Text style={styles.matchTagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                <TouchableOpacity 
                  style={styles.viewTripButton}
                  onPress={() => router.push("/(tabs)/(trips)/trip-overview")}
                >
                  <Text style={styles.viewTripButtonText}>View Full Trip Details</Text>
                </TouchableOpacity>

                <View style={styles.tripActionsRow}>
                  <TouchableOpacity 
                    style={styles.tripActionBtn}
                    onPress={() => setIsSaved(!isSaved)}
                  >
                    <Bookmark size={20} color={isSaved ? "#6366F1" : "#6B7280"} fill={isSaved ? "#6366F1" : "transparent"} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.tripActionBtn}>
                    <Share2 size={20} color="#6B7280" />
                  </TouchableOpacity>
                </View>

                <View style={styles.moreReelsSection}>
                  <View style={styles.moreReelsHeader}>
                    <Text style={styles.sectionTitle}>More reels from this trip</Text>
                    <TouchableOpacity>
                      <Text style={styles.viewAllText}>View all →</Text>
                    </TouchableOpacity>
                  </View>
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.moreReelsScroll}
                  >
                    {MORE_REELS.map((reel, index) => (
                      <TouchableOpacity key={reel.id} style={styles.moreReelItem}>
                        <Image source={{ uri: reel.image }} style={styles.moreReelImage} />
                        {index === MORE_REELS.length - 1 ? (
                          <View style={styles.moreReelOverlay}>
                            <Text style={styles.moreReelCount}>{reel.views}</Text>
                          </View>
                        ) : (
                          <View style={styles.moreReelViews}>
                            <Play size={10} color="#fff" fill="#fff" />
                            <Text style={styles.moreReelViewsText}>{reel.views}</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  scrollContainer: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  mainContent: {
    flexDirection: Platform.OS === "web" ? "row" : "column",
    gap: 20,
  },
  reelSection: {
    flex: Platform.OS === "web" ? 1 : undefined,
  },
  reelCard: {
    backgroundColor: "#000",
    borderRadius: 16,
    overflow: "hidden",
    height: Platform.OS === "web" ? 480 : 400,
    position: "relative",
  },
  reelImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  reelUserInfo: {
    position: "absolute",
    top: 16,
    left: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  reelAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#fff",
  },
  reelUserName: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600" as const,
  },
  reelLocation: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 11,
  },
  reelActions: {
    position: "absolute",
    right: 12,
    bottom: 100,
    alignItems: "center",
    gap: 16,
  },
  reelActionBtn: {
    alignItems: "center",
    gap: 4,
  },
  reelActionText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "500" as const,
  },
  reelBottom: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 50,
  },
  reelTags: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 8,
  },
  reelTag: {
    backgroundColor: "#6366F1",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  reelTagText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "600" as const,
  },
  reelCaption: {
    color: "#fff",
    fontSize: 12,
  },
  tripSection: {
    flex: Platform.OS === "web" ? 1.2 : undefined,
  },
  tripCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  tripHeader: {
    height: 140,
    position: "relative",
  },
  tripCoverImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  tripHeaderGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  tripHeaderContent: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
  },
  connectedBadge: {
    backgroundColor: "rgba(99,102,241,0.9)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  connectedBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700" as const,
    letterSpacing: 0.5,
  },
  tripName: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700" as const,
    marginBottom: 4,
  },
  tripDates: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
  },
  tripBody: {
    padding: 16,
  },
  tripMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  tripMetaItem: {
    gap: 4,
  },
  tripMetaLabel: {
    fontSize: 11,
    color: "#6B7280",
  },
  tripMetaUser: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tripMetaAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  tripMetaUserName: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#111827",
  },
  tripBudget: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#6366F1",
  },
  sectionDivider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 16,
  },
  highlightsSection: {
    gap: 12,
  },
  highlightsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#111827",
  },
  activitiesCount: {
    fontSize: 12,
    color: "#6366F1",
  },
  highlightItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  highlightIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  highlightEmoji: {
    fontSize: 16,
  },
  highlightInfo: {
    flex: 1,
  },
  highlightTitle: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#111827",
  },
  highlightSubtitle: {
    fontSize: 11,
    color: "#6B7280",
  },
  vibeSection: {
    gap: 10,
  },
  vibeTagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  vibeTag: {
    borderWidth: 1,
    borderColor: "#6366F1",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  vibeTagText: {
    color: "#6366F1",
    fontSize: 12,
    fontWeight: "500" as const,
  },
  matchSection: {
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 12,
    marginTop: 16,
    gap: 10,
  },
  matchHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  matchIcon: {
    fontSize: 14,
  },
  matchTitle: {
    fontSize: 13,
    color: "#6B7280",
  },
  matchTagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  matchTag: {
    backgroundColor: "#E5E7EB",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  matchTagText: {
    color: "#374151",
    fontSize: 11,
    fontWeight: "500" as const,
  },
  viewTripButton: {
    backgroundColor: "#6366F1",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16,
  },
  viewTripButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600" as const,
  },
  tripActionsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginTop: 12,
  },
  tripActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  moreReelsSection: {
    marginTop: 20,
  },
  moreReelsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  viewAllText: {
    fontSize: 12,
    color: "#6366F1",
    fontWeight: "500" as const,
  },
  moreReelsScroll: {
    gap: 10,
  },
  moreReelItem: {
    width: 80,
    height: 100,
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
  },
  moreReelImage: {
    width: "100%",
    height: "100%",
  },
  moreReelOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  moreReelCount: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700" as const,
  },
  moreReelViews: {
    position: "absolute",
    bottom: 4,
    left: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  moreReelViewsText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "500" as const,
  },
});
