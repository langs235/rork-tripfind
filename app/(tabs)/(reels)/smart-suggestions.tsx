import { StyleSheet, Text, View, TouchableOpacity, Image, ScrollView, Platform, Dimensions } from "react-native";
import { useRouter, Stack } from "expo-router";
import { Heart, MessageCircle, Bookmark, Share2, ChevronLeft, Settings, Trash2, Star, Sparkles, TrendingUp, Play } from "lucide-react-native";
import { useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const USER_PREFERENCES = ["Adventure", "Photography", "Solo Travel", "Budget-friendly"];

const SUGGESTED_REELS = [
  {
    id: "1",
    title: "Swiss Alps Solo Trek",
    username: "@alpine.wanderer",
    avatar: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=200",
    matchScore: "Perfect Match",
    matchColor: "#10B981",
    budget: "$800",
    duration: "7 days",
  },
  {
    id: "2",
    title: "Iceland Aurora Hunt",
    username: "@nordic.nomad",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
    matchScore: "Great Match",
    matchColor: "#6366F1",
    budget: "$1,200",
    duration: "5 days",
  },
  {
    id: "3",
    title: "Costa Rica Adventure",
    username: "@jungle.explorer",
    avatar: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=200",
    matchScore: "Good Match",
    matchColor: "#F59E0B",
    budget: "$900",
    duration: "6 days",
  },
];

const WHY_SUGGESTIONS = [
  { icon: "✓", text: "You watch 70% adventure content" },
  { icon: "✓", text: "You saved 5 budget-friendly solo trips" },
  { icon: "✓", text: "You liked photography-focused content" },
];

const TRENDING_NOW = [
  { id: "1", name: "Northern Lights", views: "1,200%", trend: "up" },
  { id: "2", name: "Cherry Blossom", views: "1,000%", trend: "up" },
  { id: "3", name: "Solo Travel", views: "800%", trend: "up" },
];

const CURRENT_REEL = {
  image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800",
  username: "@sarah.travels",
  location: "Santorini, Greece",
  avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
  likes: "12.4K",
  comments: "847",
  caption: "Best sunset spot in Santorini! 🌅 The hike was worth every step. Who else loves chasing golden hours?",
  audio: "Summer Vibes - DJ Chill",
  tags: ["Adventure", "Sunset", "Solo Travel"],
  vibeTags: ["Adventure", "Photography", "Budget-friendly"],
};

export default function SmartSuggestionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [activeTab, setActiveTab] = useState("For You");

  const TABS = ["For You", "Discovering", "Adventure", "Sunset", "Culture"];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={[styles.contentContainer, { paddingTop: insets.top }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ChevronLeft size={24} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.pageTitle}>Smart Suggestions</Text>
        </View>

        <View style={styles.mainContent}>
          <View style={styles.leftSidebar}>
            <View style={styles.sidebarCard}>
              <View style={styles.sidebarHeader}>
                <Sparkles size={18} color="#6366F1" />
                <Text style={styles.sidebarTitle}>For You</Text>
              </View>
              <Text style={styles.sidebarSubtitle}>Based on your activity</Text>

              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Your Preferences</Text>
                <View style={styles.preferenceTags}>
                  {USER_PREFERENCES.map((pref, index) => (
                    <View key={index} style={styles.preferenceTag}>
                      <Text style={styles.preferenceTagText}>{pref}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.suggestedList}>
                {SUGGESTED_REELS.map((reel) => (
                  <TouchableOpacity key={reel.id} style={styles.suggestedItem}>
                    <Image source={{ uri: reel.avatar }} style={styles.suggestedAvatar} />
                    <View style={styles.suggestedInfo}>
                      <View style={[styles.matchBadge, { backgroundColor: reel.matchColor + "20" }]}>
                        <View style={[styles.matchDot, { backgroundColor: reel.matchColor }]} />
                        <Text style={[styles.matchText, { color: reel.matchColor }]}>{reel.matchScore}</Text>
                      </View>
                      <Text style={styles.suggestedTitle}>{reel.title}</Text>
                      <Text style={styles.suggestedUsername}>{reel.username}</Text>
                      <Text style={styles.suggestedMeta}>Budget: {reel.budget} · {reel.duration}</Text>
                    </View>
                    <TouchableOpacity style={styles.heartButton}>
                      <Heart size={18} color="#E5E7EB" />
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Why These Suggestions?</Text>
                {WHY_SUGGESTIONS.map((item, index) => (
                  <View key={index} style={styles.whyItem}>
                    <Text style={styles.whyIcon}>{item.icon}</Text>
                    <Text style={styles.whyText}>{item.text}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Trending Now</Text>
                {TRENDING_NOW.map((item) => (
                  <TouchableOpacity key={item.id} style={styles.trendingItem}>
                    <TrendingUp size={14} color="#10B981" />
                    <Text style={styles.trendingName}>{item.name}</Text>
                    <Text style={styles.trendingViews}>+{item.views} views</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Improve Suggestions</Text>
                <TouchableOpacity style={styles.actionButton}>
                  <Settings size={16} color="#6B7280" />
                  <Text style={styles.actionButtonText}>Adjust preferences</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                  <Trash2 size={16} color="#6B7280" />
                  <Text style={styles.actionButtonText}>Clear watch history</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                  <Star size={16} color="#6B7280" />
                  <Text style={styles.actionButtonText}>Rate suggestions</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.centerSection}>
            <View style={styles.reelCard}>
              <Image source={{ uri: CURRENT_REEL.image }} style={styles.reelImage} />
              <LinearGradient
                colors={["rgba(0,0,0,0.4)", "transparent", "transparent", "rgba(0,0,0,0.7)"]}
                style={styles.gradient}
              />

              <View style={styles.reelUserInfo}>
                <Image source={{ uri: CURRENT_REEL.avatar }} style={styles.reelAvatar} />
                <View style={styles.reelUserDetails}>
                  <Text style={styles.reelUsername}>{CURRENT_REEL.username}</Text>
                  <Text style={styles.reelLocation}>{CURRENT_REEL.location}</Text>
                </View>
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

              <View style={styles.actionsColumn}>
                <TouchableOpacity style={styles.actionItem} onPress={() => setIsLiked(!isLiked)}>
                  <Heart size={26} color={isLiked ? "#EF4444" : "#fff"} fill={isLiked ? "#EF4444" : "transparent"} />
                  <Text style={styles.actionCount}>{CURRENT_REEL.likes}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionItem}>
                  <MessageCircle size={26} color="#fff" />
                  <Text style={styles.actionCount}>{CURRENT_REEL.comments}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionItem} onPress={() => setIsSaved(!isSaved)}>
                  <Bookmark size={26} color={isSaved ? "#6366F1" : "#fff"} fill={isSaved ? "#6366F1" : "transparent"} />
                  <Text style={styles.actionCount}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionItem}>
                  <Share2 size={26} color="#fff" />
                  <Text style={styles.actionCount}>Share</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.bottomContent}>
                <View style={styles.tagsRow}>
                  {CURRENT_REEL.tags.map((tag, index) => (
                    <View key={index} style={styles.tagPill}>
                      <Text style={styles.tagPillText}>{tag}</Text>
                    </View>
                  ))}
                </View>
                <Text style={styles.caption} numberOfLines={2}>{CURRENT_REEL.caption}</Text>
                <View style={styles.audioRow}>
                  <Text style={styles.audioIcon}>🎵</Text>
                  <Text style={styles.audioText}>{CURRENT_REEL.audio}</Text>
                </View>
                <View style={styles.vibeMatchContainer}>
                  <Text style={styles.vibeMatchIcon}>✨</Text>
                  <Text style={styles.vibeMatchLabel}>Matches your vibe:</Text>
                  {CURRENT_REEL.vibeTags.map((tag, index) => (
                    <View key={index} style={styles.vibeTag}>
                      <Text style={styles.vibeTagText}>{tag}</Text>
                    </View>
                  ))}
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
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#111827",
  },
  mainContent: {
    flexDirection: Platform.OS === "web" ? "row" : "column",
    gap: 20,
  },
  leftSidebar: {
    width: Platform.OS === "web" ? 280 : "100%",
  },
  sidebarCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  sidebarHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sidebarTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#111827",
  },
  sidebarSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
    marginBottom: 16,
  },
  section: {
    marginTop: 20,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#374151",
    marginBottom: 10,
  },
  preferenceTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  preferenceTag: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  preferenceTagText: {
    fontSize: 11,
    color: "#6366F1",
    fontWeight: "500" as const,
  },
  suggestedList: {
    gap: 12,
  },
  suggestedItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 10,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
  },
  suggestedAvatar: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  suggestedInfo: {
    flex: 1,
    gap: 2,
  },
  matchBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
    marginBottom: 2,
  },
  matchDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  matchText: {
    fontSize: 10,
    fontWeight: "600" as const,
  },
  suggestedTitle: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#111827",
  },
  suggestedUsername: {
    fontSize: 11,
    color: "#6B7280",
  },
  suggestedMeta: {
    fontSize: 10,
    color: "#9CA3AF",
  },
  heartButton: {
    padding: 4,
  },
  whyItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 8,
  },
  whyIcon: {
    fontSize: 12,
    color: "#10B981",
  },
  whyText: {
    fontSize: 12,
    color: "#374151",
    flex: 1,
  },
  trendingItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
  },
  trendingName: {
    fontSize: 13,
    color: "#111827",
    flex: 1,
  },
  trendingViews: {
    fontSize: 11,
    color: "#10B981",
    fontWeight: "500" as const,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    marginBottom: 8,
  },
  actionButtonText: {
    fontSize: 13,
    color: "#374151",
  },
  centerSection: {
    flex: Platform.OS === "web" ? 1 : undefined,
  },
  reelCard: {
    backgroundColor: "#000",
    borderRadius: 20,
    overflow: "hidden",
    height: Platform.OS === "web" ? 580 : 500,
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
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#fff",
  },
  reelUserDetails: {
    flex: 1,
  },
  reelUsername: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600" as const,
  },
  reelLocation: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
  },
  tabsContainer: {
    position: "absolute",
    top: 70,
    left: 16,
    right: 16,
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  activeTab: {
    backgroundColor: "#fff",
  },
  tabText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
    fontWeight: "500" as const,
  },
  activeTabText: {
    color: "#111827",
  },
  actionsColumn: {
    position: "absolute",
    right: 12,
    bottom: 160,
    alignItems: "center",
    gap: 16,
  },
  actionItem: {
    alignItems: "center",
    gap: 4,
  },
  actionCount: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500" as const,
  },
  bottomContent: {
    position: "absolute",
    bottom: 24,
    left: 16,
    right: 60,
  },
  tagsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  tagPill: {
    backgroundColor: "#6366F1",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagPillText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600" as const,
  },
  caption: {
    color: "#fff",
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 8,
  },
  audioRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  audioIcon: {
    fontSize: 12,
  },
  audioText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 11,
  },
  vibeMatchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
    flexWrap: "wrap",
  },
  vibeMatchIcon: {
    fontSize: 14,
  },
  vibeMatchLabel: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 12,
  },
  vibeTag: {
    backgroundColor: "rgba(255,255,255,0.25)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  vibeTagText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "500" as const,
  },
});
