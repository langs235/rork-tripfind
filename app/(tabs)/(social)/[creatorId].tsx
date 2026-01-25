import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, Dimensions } from "react-native";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MapPin, Calendar, Star, MessageCircle, ChevronLeft, X, Settings } from "lucide-react-native";
import { useState, useCallback } from "react";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");

const CREATOR_DATA = {
  id: "alex1",
  name: "Alex Turner",
  username: "@alexturner",
  avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200",
  coverImage: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1200",
  verified: true,
  bio: "Adventure seeker 🌍 | Landscape photographer 📸 | Dubai-ing Nomad 🏝️ Documenting my journeys around the world. Making travel Dreams a reality.",
  location: "Los Angeles, CA",
  joinedDate: "Joined January 2020",
  stats: {
    posts: "2.3K",
    following: 847,
    followers: 156,
  },
  metrics: {
    countriesVisited: 47,
    tripsCompleted: "3.2M",
    avgRating: 4.8,
  },
  interests: ["Adventure", "Photography", "Beach", "Culture", "Food"],
  travelCompatibility: 87,
  compatibilityNote: "You share interest in beach destinations",
  isFollowing: false,
  recentPosts: [
    { id: "1", image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400", likes: 2467 },
    { id: "2", image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=400", likes: 1823 },
    { id: "3", image: "https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=400", likes: 3102 },
    { id: "4", image: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400", likes: 1456 },
    { id: "5", image: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=400", likes: 2891 },
    { id: "6", image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400", likes: 1678 },
  ],
  mutualConnections: [
    { id: "1", name: "Emma", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100" },
    { id: "2", name: "Mike", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100" },
    { id: "3", name: "Sarah", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100" },
  ],
};

export default function CreatorProfileScreen() {
  const router = useRouter();
  const { creatorId } = useLocalSearchParams();
  const [creator, setCreator] = useState(CREATOR_DATA);

  const toggleFollow = useCallback(() => {
    setCreator(prev => ({
      ...prev,
      isFollowing: !prev.isFollowing,
      stats: {
        ...prev.stats,
        followers: prev.isFollowing ? prev.stats.followers - 1 : prev.stats.followers + 1,
      },
    }));
  }, []);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.headerSection}>
          <LinearGradient
            colors={["#667eea", "#764ba2", "#6B73FF"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.coverGradient}
          />
          
          <SafeAreaView edges={["top"]} style={styles.headerNav}>
            <TouchableOpacity onPress={() => router.back()} style={styles.navButton}>
              <X size={24} color="#fff" />
            </TouchableOpacity>
          </SafeAreaView>

          <View style={styles.profileCard}>
            <View style={styles.avatarContainer}>
              <Image source={{ uri: creator.avatar }} style={styles.avatar} />
              {creator.verified && (
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>✓</Text>
                </View>
              )}
            </View>

            <View style={styles.nameSection}>
              <Text style={styles.name}>{creator.name}</Text>
              <View style={styles.actionButtons}>
                <TouchableOpacity 
                  style={[styles.followButton, creator.isFollowing && styles.followingButton]}
                  onPress={toggleFollow}
                >
                  <Text style={[styles.followButtonText, creator.isFollowing && styles.followingButtonText]}>
                    {creator.isFollowing ? "Following" : "Follow"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.settingsButton}>
                  <Settings size={18} color="#666" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{creator.stats.posts}</Text>
                <Text style={styles.statLabel}>Posts</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{creator.stats.following}</Text>
                <Text style={styles.statLabel}>Following</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{creator.stats.followers}</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>
            </View>

            <Text style={styles.bio}>{creator.bio}</Text>

            <View style={styles.interestsRow}>
              {creator.interests.map((interest, i) => (
                <View key={i} style={styles.interestPill}>
                  <Text style={styles.interestText}>{interest}</Text>
                </View>
              ))}
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Text style={styles.metricValue}>{creator.metrics.countriesVisited}</Text>
                <Text style={styles.metricLabel}>Countries</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricValue}>{creator.metrics.tripsCompleted}</Text>
                <Text style={styles.metricLabel}>Trip Views</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricValue}>{creator.metrics.avgRating}</Text>
                <Text style={styles.metricLabel}>Avg Rating</Text>
              </View>
            </View>

            <View style={styles.compatibilitySection}>
              <View style={styles.compatibilityHeader}>
                <Text style={styles.compatibilityTitle}>🌍 Travel Compatibility</Text>
                <Text style={styles.compatibilityPercent}>{creator.travelCompatibility}%</Text>
              </View>
              <View style={styles.compatibilityBar}>
                <View style={[styles.compatibilityFill, { width: `${creator.travelCompatibility}%` }]} />
              </View>
              <Text style={styles.compatibilityNote}>{creator.compatibilityNote}</Text>
            </View>
          </View>
        </View>

        <View style={styles.recentPostsSection}>
          <Text style={styles.sectionTitle}>Recent Posts</Text>
          <View style={styles.postsGrid}>
            {creator.recentPosts.map((post, i) => (
              <TouchableOpacity 
                key={post.id} 
                style={styles.postItem}
                onPress={() => router.push(`/(tabs)/(social)/post/${post.id}`)}
              >
                <Image source={{ uri: post.image }} style={styles.postImage} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.mutualSection}>
          <Text style={styles.sectionTitle}>Mutual Connections</Text>
          <View style={styles.mutualRow}>
            <View style={styles.mutualAvatars}>
              {creator.mutualConnections.map((conn, i) => (
                <Image 
                  key={conn.id}
                  source={{ uri: conn.avatar }} 
                  style={[styles.mutualAvatar, { marginLeft: i > 0 ? -12 : 0, zIndex: 3 - i }]} 
                />
              ))}
            </View>
            <Text style={styles.mutualText}>
              {creator.mutualConnections.map(c => c.name).join(", ")} and {Math.floor(Math.random() * 10) + 5} others
            </Text>
          </View>
        </View>

        <View style={styles.bottomActions}>
          <TouchableOpacity 
            style={[styles.bottomButton, styles.followBottomButton, creator.isFollowing && styles.followingBottomButton]}
            onPress={toggleFollow}
          >
            <Text style={[styles.bottomButtonText, creator.isFollowing && styles.followingBottomButtonText]}>
              {creator.isFollowing ? "✓ Following" : "Follow"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomButton}>
            <MessageCircle size={18} color="#5B4CFF" />
            <Text style={styles.messageButtonText}>Message</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F7",
  },
  scrollView: {
    flex: 1,
  },
  headerSection: {
    position: "relative",
  },
  coverGradient: {
    height: 160,
    width: "100%",
  },
  headerNav: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 16,
    paddingTop: 8,
    zIndex: 10,
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  profileCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: -60,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  avatarContainer: {
    alignSelf: "center",
    position: "relative",
    marginTop: -60,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: "#fff",
  },
  verifiedBadge: {
    position: "absolute",
    bottom: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#5B4CFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  verifiedText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700" as const,
  },
  nameSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  name: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: "#1A1A1A",
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  followButton: {
    backgroundColor: "#5B4CFF",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  followingButton: {
    backgroundColor: "#F0F0F0",
  },
  followButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600" as const,
  },
  followingButtonText: {
    color: "#666",
  },
  settingsButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F0F0F0",
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#F0F0F0",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#1A1A1A",
  },
  statLabel: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: "#F0F0F0",
  },
  bio: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginTop: 16,
    textAlign: "center",
  },
  interestsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
  },
  interestPill: {
    backgroundColor: "#F0EDFF",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  interestText: {
    fontSize: 12,
    color: "#5B4CFF",
    fontWeight: "500" as const,
  },
  metricsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: "#F0F0F0",
  },
  metricItem: {
    alignItems: "center",
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#5B4CFF",
  },
  metricLabel: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  compatibilitySection: {
    marginTop: 20,
    padding: 16,
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
  },
  compatibilityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  compatibilityTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1A1A1A",
  },
  compatibilityPercent: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#5B4CFF",
  },
  compatibilityBar: {
    height: 8,
    backgroundColor: "#E8E8E8",
    borderRadius: 4,
    marginTop: 10,
    overflow: "hidden",
  },
  compatibilityFill: {
    height: "100%",
    backgroundColor: "#5B4CFF",
    borderRadius: 4,
  },
  compatibilityNote: {
    fontSize: 12,
    color: "#999",
    marginTop: 8,
  },
  recentPostsSection: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginBottom: 12,
  },
  postsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  postItem: {
    width: (width - 40) / 3,
    height: (width - 40) / 3,
    borderRadius: 8,
    overflow: "hidden",
  },
  postImage: {
    width: "100%",
    height: "100%",
  },
  mutualSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  mutualRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  mutualAvatars: {
    flexDirection: "row",
    marginRight: 12,
  },
  mutualAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#fff",
  },
  mutualText: {
    flex: 1,
    fontSize: 13,
    color: "#666",
  },
  bottomActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
    paddingHorizontal: 16,
  },
  bottomButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 25,
    backgroundColor: "#F0F0F0",
    gap: 8,
  },
  followBottomButton: {
    backgroundColor: "#5B4CFF",
  },
  followingBottomButton: {
    backgroundColor: "#F0F0F0",
  },
  bottomButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#fff",
  },
  followingBottomButtonText: {
    color: "#666",
  },
  messageButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#5B4CFF",
  },
});
