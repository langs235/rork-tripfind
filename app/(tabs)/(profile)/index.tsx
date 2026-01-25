import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, Dimensions, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MapPin, Calendar, MessageCircle, UserPlus, Edit3, Heart, MessageSquare, Check, Settings, Compass, Video, Crown, ChevronRight, AlertCircle, RefreshCw } from "lucide-react-native";
import { useState, useCallback } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 3;

const DEFAULT_USER_DATA = {
  name: "Sarah Chen",
  title: "Digital nomad • Travel photographer",
  location: "San Francisco, CA",
  joinedDate: "March 2023",
  avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
  coverPhoto: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=300&fit=crop",
  bio: "Passionate about discovering hidden gems and authentic local experiences. Always looking for the next adventure! 🌍✈️",
  stats: { trips: 47, followers: "1.2k", following: 890 },
  interests: ["Adventure", "Nature", "Photography", "Food", "Culture"],
  isVerified: true,
};

const fetchUserProfile = async (userId: string | undefined) => {
  console.log('[Profile] Fetching user profile...', userId);
  await new Promise(resolve => setTimeout(resolve, 800));
  
  return DEFAULT_USER_DATA;
};

const TABS = [
  { key: "trips", label: "Trips", count: 47 },
  { key: "reviews", label: "Reviews", count: 23 },
  { key: "photos", label: "Photos", count: 156 },
  { key: "saved", label: "Saved", count: 12 },
];

const TRIPS_DATA = [
  {
    id: "1",
    title: "Santorini Dreams",
    subtitle: "5 days in the Greek Islands",
    image: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400&h=300&fit=crop",
    likes: 24,
    comments: 8,
    date: "Oct 2023",
  },
  {
    id: "2",
    title: "Tokyo Adventures",
    subtitle: "7 days exploring Japan",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&h=300&fit=crop",
    likes: 42,
    comments: 15,
    date: "Sep 2023",
  },
  {
    id: "3",
    title: "Iceland Magic",
    subtitle: "6 days chasing northern lights",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=400&h=300&fit=crop",
    likes: 38,
    comments: 12,
    date: "Aug 2023",
  },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("trips");
  const [isFollowing, setIsFollowing] = useState(false);

  const { data: profileData, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['user-profile', user?.id],
    queryFn: () => fetchUserProfile(user?.id),
    staleTime: 60000,
  });

  const USER_DATA = profileData || DEFAULT_USER_DATA;

  const handleEditProfile = () => {
    router.push("/(tabs)/(profile)/edit-profile");
  };

  const handleTravelPreferences = () => {
    router.push("/(tabs)/(profile)/travel-preferences");
  };

  const handleMessage = () => {
    router.push("/(tabs)/(social)/messaging");
  };

  const handleSettings = () => {
    router.push("/(tabs)/(profile)/settings");
  };

  const handleTabPress = (tabKey: string) => {
    setActiveTab(tabKey);
    if (tabKey === "trips") {
      router.push("/(tabs)/(profile)/my-trips");
    } else if (tabKey === "reviews") {
      router.push("/(tabs)/(profile)/reviews");
    } else if (tabKey === "photos") {
      router.push("/(tabs)/(profile)/photos");
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <LinearGradient
            colors={["#667eea", "#764ba2", "#f093fb"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.loadingGradient}
          />
          <View style={styles.loadingContent}>
            <ActivityIndicator size="large" color="#fff" />
            <Text style={styles.loadingText}>Loading your profile...</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.errorContainer}>
          <LinearGradient
            colors={["#667eea", "#764ba2", "#f093fb"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.loadingGradient}
          />
          <View style={styles.errorContent}>
            <AlertCircle size={48} color="#fff" />
            <Text style={styles.errorTitle}>Couldn't load profile</Text>
            <Text style={styles.errorText}>
              {error instanceof Error ? error.message : 'Something went wrong'}
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
              <RefreshCw size={18} color="#6B4EFF" />
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.coverContainer}>
          <LinearGradient
            colors={["#667eea", "#764ba2", "#f093fb"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.coverGradient}
          />
          <TouchableOpacity style={styles.settingsButton} onPress={handleSettings}>
            <Settings size={18} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.editProfileButton} onPress={handleEditProfile}>
            <Edit3 size={14} color="#fff" />
            <Text style={styles.editProfileText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.profileSection}>
          <View style={styles.avatarRow}>
            <Image source={{ uri: USER_DATA.avatar }} style={styles.avatar} />
            <View style={styles.userInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.userName}>{USER_DATA.name}</Text>
                {USER_DATA.isVerified && (
                  <View style={styles.verifiedBadge}>
                    <Check size={10} color="#fff" />
                  </View>
                )}
              </View>
              <Text style={styles.userTitle}>{USER_DATA.title}</Text>
              <View style={styles.locationRow}>
                <MapPin size={12} color="#666" />
                <Text style={styles.locationText}>{USER_DATA.location}</Text>
                <Calendar size={12} color="#666" style={{ marginLeft: 12 }} />
                <Text style={styles.locationText}>Joined {USER_DATA.joinedDate}</Text>
              </View>
            </View>
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{USER_DATA.stats.trips}</Text>
                <Text style={styles.statLabel}>Trips</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{USER_DATA.stats.followers}</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{USER_DATA.stats.following}</Text>
                <Text style={styles.statLabel}>Following</Text>
              </View>
            </View>
          </View>

          <Text style={styles.bio}>{USER_DATA.bio}</Text>

          <View style={styles.interestsRow}>
            {USER_DATA.interests.map((interest, index) => (
              <View key={index} style={styles.interestTag}>
                <Text style={styles.interestText}>{interest}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity 
            style={styles.premiumCard} 
            onPress={() => router.push("/subscription")}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={["#6B4EFF", "#8B5CF6"] as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.premiumGradient}
            >
              <View style={styles.premiumIconBadge}>
                <Crown size={18} color="#FFD700" />
              </View>
              <View style={styles.premiumContent}>
                <View style={styles.premiumHeaderRow}>
                  <Text style={styles.premiumTitle}>Upgrade to Premium</Text>
                  <View style={styles.currentPlanBadge}>
                    <Text style={styles.currentPlanText}>Free Plan</Text>
                  </View>
                </View>
                <Text style={styles.premiumSubtitle}>Unlimited AI • Ad-free • Priority support</Text>
              </View>
              <ChevronRight size={20} color="rgba(255,255,255,0.8)" />
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.preferencesButton} onPress={handleTravelPreferences}>
              <Compass size={16} color="#6B4EFF" />
              <Text style={styles.preferencesButtonText}>Travel Preferences</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareButton}>
              <Text style={styles.shareIcon}>↗</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={styles.creatorButton} 
            onPress={() => router.push("/(tabs)/(profile)/creator")}
          >
            <View style={styles.creatorIconContainer}>
              <Video size={18} color="#fff" />
            </View>
            <View style={styles.creatorTextContainer}>
              <Text style={styles.creatorButtonTitle}>TripFind Creator</Text>
              <Text style={styles.creatorButtonSubtitle}>Monetize your travel content</Text>
            </View>
            <Text style={styles.creatorArrow}>→</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabsContainer}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.activeTab]}
              onPress={() => handleTabPress(tab.key)}
            >
              <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
                {tab.label} ({tab.count})
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.tripsGrid}>
          {TRIPS_DATA.map((trip) => (
            <TouchableOpacity key={trip.id} style={styles.tripCard}>
              <Image source={{ uri: trip.image }} style={styles.tripImage} />
              <View style={styles.tripInfo}>
                <Text style={styles.tripTitle} numberOfLines={1}>{trip.title}</Text>
                <Text style={styles.tripSubtitle} numberOfLines={1}>{trip.subtitle}</Text>
                <View style={styles.tripStats}>
                  <Heart size={12} color="#FF6B6B" />
                  <Text style={styles.tripStatText}>{trip.likes}</Text>
                  <MessageSquare size={12} color="#666" style={{ marginLeft: 8 }} />
                  <Text style={styles.tripStatText}>{trip.comments}</Text>
                  <Text style={styles.tripDate}>{trip.date}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  scrollView: {
    flex: 1,
  },
  coverContainer: {
    height: 120,
    position: "relative",
  },
  coverGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  settingsButton: {
    position: "absolute",
    top: 12,
    left: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  editProfileButton: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  editProfileText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  profileSection: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingBottom: 16,
    marginBottom: 8,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: -30,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: "#fff",
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
    marginTop: 36,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  userName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  verifiedBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#4CAF50",
    alignItems: "center",
    justifyContent: "center",
  },
  userTitle: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: "#666",
  },
  statsContainer: {
    flexDirection: "row",
    marginTop: 36,
    gap: 16,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  statLabel: {
    fontSize: 11,
    color: "#888",
    marginTop: 2,
  },
  bio: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
    marginTop: 12,
  },
  interestsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  interestTag: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  interestText: {
    fontSize: 12,
    color: "#6B4EFF",
    fontWeight: "500",
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    gap: 10,
  },
  preferencesButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F3FF",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#6B4EFF",
    gap: 6,
    flex: 1,
    justifyContent: "center",
  },
  preferencesButtonText: {
    color: "#6B4EFF",
    fontSize: 14,
    fontWeight: "600",
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F0F0F0",
    alignItems: "center",
    justifyContent: "center",
  },
  shareIcon: {
    fontSize: 18,
  },
  creatorButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F3FF",
    padding: 14,
    borderRadius: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#E0D4FF",
  },
  creatorIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#7C3AED",
    alignItems: "center",
    justifyContent: "center",
  },
  creatorTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  creatorButtonTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  creatorButtonSubtitle: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  creatorArrow: {
    fontSize: 18,
    color: "#7C3AED",
    fontWeight: "600" as const,
  },
  premiumCard: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 16,
    shadowColor: "#6B4EFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  premiumGradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  premiumIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  premiumContent: {
    flex: 1,
  },
  premiumHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  premiumTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#fff",
  },
  currentPlanBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  currentPlanText: {
    fontSize: 10,
    fontWeight: "600" as const,
    color: "#fff",
  },
  premiumSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.85)",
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
    paddingHorizontal: 12,
    marginRight: 8,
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
  tripsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
    gap: 12,
    backgroundColor: "#fff",
  },
  tripCard: {
    width: CARD_WIDTH,
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  tripImage: {
    width: "100%",
    height: 100,
  },
  tripInfo: {
    padding: 8,
  },
  tripTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  tripSubtitle: {
    fontSize: 11,
    color: "#666",
    marginTop: 2,
  },
  tripStats: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  tripStatText: {
    fontSize: 11,
    color: "#666",
    marginLeft: 3,
  },
  tripDate: {
    fontSize: 10,
    color: "#999",
    marginLeft: "auto",
  },
  loadingContainer: {
    flex: 1,
    position: "relative",
  },
  loadingGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  loadingContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    fontSize: 16,
    marginTop: 16,
    fontWeight: "500" as const,
  },
  errorContainer: {
    flex: 1,
    position: "relative",
  },
  errorContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  errorTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700" as const,
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 14,
    textAlign: "center" as const,
    marginBottom: 24,
  },
  retryButton: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 8,
    backgroundColor: "#fff",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  retryButtonText: {
    color: "#6B4EFF",
    fontSize: 15,
    fontWeight: "600" as const,
  },
});
