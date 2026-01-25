import { StyleSheet, Text, View, TouchableOpacity, Image, ScrollView, Dimensions, Platform } from "react-native";
import { useRouter, Stack } from "expo-router";
import { ChevronLeft, Heart, MessageCircle, Play, Plus } from "lucide-react-native";
import { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const GRID_GAP = 12;
const GRID_COLUMNS = Platform.OS === "web" ? 5 : 2;
const CARD_WIDTH = Platform.OS === "web" 
  ? (width - 32 - (GRID_GAP * (GRID_COLUMNS - 1))) / GRID_COLUMNS
  : (width - 32 - GRID_GAP) / 2;

const FILTER_TABS = ["All Reels", "Sunset Views", "Local Food", "Activities", "Hotels", "Budget Tips"];

const VIBE_TAGS = ["Adventure", "Photography", "Sunset"];

const REELS_DATA = [
  {
    id: "1",
    username: "@sarah.travels",
    image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400",
    likes: "12.4K",
    comments: "847",
    tags: ["Sunset", "Oia"],
    caption: "Best sunset spot in Santorini! 🌅",
  },
  {
    id: "2",
    username: "@foodie.alex",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400",
    likes: "8.9K",
    comments: "342",
    tags: ["Food", "Local"],
    caption: "Must-try dishes in Santorini! 🍝",
  },
  {
    id: "3",
    username: "@photo.emma",
    image: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400",
    likes: "15.2K",
    comments: "1.1K",
    tags: ["Architecture", "Iconic"],
    caption: "Perfect blue dome shot! 📸",
  },
  {
    id: "4",
    username: "@adventure.mike",
    image: "https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=400",
    likes: "6.7K",
    comments: "298",
    tags: ["Beach", "Nature"],
    caption: "Red Beach is incredible! 🏖️",
  },
  {
    id: "5",
    username: "@wine.sofia",
    image: "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=400",
    likes: "4.2K",
    comments: "156",
    tags: ["Wine", "Experience"],
    caption: "Best wine tour ever! 🍷",
  },
  {
    id: "6",
    username: "@luxury.stays",
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=400",
    likes: "9.8K",
    comments: "412",
    tags: ["Hotel", "Luxury"],
    caption: "Cave hotel views 🏨",
  },
  {
    id: "7",
    username: "@sea.captain",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400",
    likes: "7.3K",
    comments: "234",
    tags: ["Boat", "Sunset"],
    caption: "Catamaran cruise vibes ⛵",
  },
  {
    id: "8",
    username: "@street.artist",
    image: "https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?w=400",
    likes: "5.1K",
    comments: "189",
    tags: ["Art", "Culture"],
    caption: "Hidden gems of Fira 🎨",
  },
];

export default function DestinationReelsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState("All Reels");

  const getTagColor = (tag: string) => {
    const colors: Record<string, { bg: string; text: string }> = {
      Sunset: { bg: "#FEF3C7", text: "#B45309" },
      Oia: { bg: "#DBEAFE", text: "#1D4ED8" },
      Food: { bg: "#FFEDD5", text: "#C2410C" },
      Local: { bg: "#D1FAE5", text: "#047857" },
      Architecture: { bg: "#EDE9FE", text: "#7C3AED" },
      Iconic: { bg: "#FCE7F3", text: "#BE185D" },
      Beach: { bg: "#E0F2FE", text: "#0369A1" },
      Nature: { bg: "#D1FAE5", text: "#047857" },
      Wine: { bg: "#FEE2E2", text: "#B91C1C" },
      Experience: { bg: "#FDF4FF", text: "#A21CAF" },
      Hotel: { bg: "#F3F4F6", text: "#374151" },
      Luxury: { bg: "#FDF4FF", text: "#A21CAF" },
      Boat: { bg: "#DBEAFE", text: "#1D4ED8" },
      Art: { bg: "#FEF3C7", text: "#B45309" },
      Culture: { bg: "#EDE9FE", text: "#7C3AED" },
    };
    return colors[tag] || { bg: "#F3F4F6", text: "#6B7280" };
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ChevronLeft size={24} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerTitleSection}>
            <Text style={styles.headerTitle}>Santorini, Greece</Text>
            <Text style={styles.headerSubtitle}>324 travelers have shared their experiences</Text>
          </View>
          <TouchableOpacity 
            style={styles.postButton}
            onPress={() => router.push("/(tabs)/(reels)/create-reel")}
          >
            <Plus size={18} color="#fff" />
            <Text style={styles.postButtonText}>Post Reel</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.vibeMatchRow}>
          <Text style={styles.vibeMatchIcon}>✨</Text>
          <Text style={styles.vibeMatchLabel}>Matches your vibe:</Text>
          {VIBE_TAGS.map((tag, index) => (
            <View key={index} style={styles.vibeTag}>
              <Text style={styles.vibeTagText}>{tag}</Text>
            </View>
          ))}
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContainer}
        >
          {FILTER_TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.filterTab, activeTab === tab && styles.activeFilterTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.filterTabText, activeTab === tab && styles.activeFilterTabText]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.gridContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {REELS_DATA.map((reel) => (
            <TouchableOpacity 
              key={reel.id} 
              style={styles.reelCard}
              onPress={() => router.push("/(tabs)/(reels)/reel-trip-details")}
            >
              <Image source={{ uri: reel.image }} style={styles.reelImage} />
              
              <View style={styles.reelOverlay}>
                <View style={styles.reelUserInfo}>
                  <View style={styles.userAvatarPlaceholder} />
                  <Text style={styles.reelUsername}>{reel.username}</Text>
                </View>

                <View style={styles.reelStats}>
                  <View style={styles.statItem}>
                    <Heart size={12} color="#fff" fill="#fff" />
                    <Text style={styles.statText}>{reel.likes}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <MessageCircle size={12} color="#fff" />
                    <Text style={styles.statText}>{reel.comments}</Text>
                  </View>
                  <View style={styles.playButton}>
                    <Play size={10} color="#fff" fill="#fff" />
                  </View>
                </View>

                <View style={styles.reelTags}>
                  {reel.tags.map((tag, index) => {
                    const colors = getTagColor(tag);
                    return (
                      <View key={index} style={[styles.reelTag, { backgroundColor: colors.bg }]}>
                        <Text style={[styles.reelTagText, { color: colors.text }]}>{tag}</Text>
                      </View>
                    );
                  })}
                </View>

                <Text style={styles.reelCaption} numberOfLines={1}>{reel.caption}</Text>
              </View>
            </TouchableOpacity>
          ))}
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
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleSection: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#111827",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  postButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#6366F1",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  postButtonText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600" as const,
  },
  vibeMatchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
    flexWrap: "wrap",
  },
  vibeMatchIcon: {
    fontSize: 14,
  },
  vibeMatchLabel: {
    fontSize: 13,
    color: "#6B7280",
  },
  vibeTag: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  vibeTagText: {
    color: "#6366F1",
    fontSize: 12,
    fontWeight: "500" as const,
  },
  tabsContainer: {
    gap: 8,
    paddingVertical: 4,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  activeFilterTab: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#374151",
  },
  activeFilterTabText: {
    color: "#fff",
  },
  scrollContainer: {
    flex: 1,
  },
  gridContainer: {
    padding: 16,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GRID_GAP,
  },
  reelCard: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.4,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#E5E7EB",
  },
  reelImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  reelOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)",
    padding: 10,
    justifyContent: "space-between",
  },
  reelUserInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  userAvatarPlaceholder: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderWidth: 1,
    borderColor: "#fff",
  },
  reelUsername: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600" as const,
  },
  reelStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    position: "absolute",
    bottom: 50,
    left: 10,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "500" as const,
  },
  playButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: "auto",
  },
  reelTags: {
    flexDirection: "row",
    gap: 4,
    flexWrap: "wrap",
  },
  reelTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  reelTagText: {
    fontSize: 9,
    fontWeight: "600" as const,
  },
  reelCaption: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "500" as const,
  },
});
