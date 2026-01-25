import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, Dimensions, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MapPin, Calendar, MessageCircle, UserPlus, Edit3, Heart, MessageSquare, Check, Settings, Compass, Video, Crown, ChevronRight, AlertCircle, RefreshCw, Bookmark } from "lucide-react-native";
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
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerUsername}>{USER_DATA.name}</Text>
          <TouchableOpacity style={styles.settingsButton} onPress={handleSettings}>
            <Settings size={22} color="#1A1A1A" />
          </TouchableOpacity>
        </View>

        <View style={styles.profileHeader}>
          <View style={styles.profileTopRow}>
            <Image source={{ uri: USER_DATA.avatar }} style={styles.avatar} />
            
            <View style={styles.statsRow}>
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

          <View style={styles.bioSection}>
            <View style={styles.nameRow}>
              <Text style={styles.displayName}>{USER_DATA.name}</Text>
              {USER_DATA.isVerified && (
                <View style={styles.verifiedBadge}>
                  <Check size={10} color="#fff" />
                </View>
              )}
            </View>
            <Text style={styles.userTitle}>{USER_DATA.title}</Text>
            <Text style={styles.bio}>{USER_DATA.bio}</Text>
          </View>

          <View style={styles.actionButtonsRow}>
            <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareButton}>
              <Text style={styles.shareIcon}>↗</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={styles.preferencesButton} 
            onPress={handleTravelPreferences}
          >
            <Compass size={16} color="#6B4EFF" />
            <Text style={styles.preferencesButtonText}>Travel Preferences</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabsContainer}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.activeTab]}
              onPress={() => handleTabPress(tab.key)}
            >
              {tab.key === "trips" && <Compass size={18} color={activeTab === tab.key ? "#1A1A1A" : "#999"} />}
              {tab.key === "reviews" && <MessageSquare size={18} color={activeTab === tab.key ? "#1A1A1A" : "#999"} />}
              {tab.key === "photos" && <Heart size={18} color={activeTab === tab.key ? "#1A1A1A" : "#999"} />}
              {tab.key === "saved" && <Bookmark size={18} color={activeTab === tab.key ? "#1A1A1A" : "#999"} />}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.gridContainer}>
          {TRIPS_DATA.map((trip) => (
            <TouchableOpacity key={trip.id} style={styles.gridItem}>
              <Image source={{ uri: trip.image }} style={styles.gridImage} />
              <View style={styles.gridOverlay}>
                <View style={styles.gridStats}>
                  <Heart size={14} color="#fff" fill="#fff" />
                  <Text style={styles.gridStatText}>{trip.likes}</Text>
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
    backgroundColor: "#FAFAFA",
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#EFEFEF",
  },
  backButton: {
    width: 32,
  },
  backIcon: {
    fontSize: 24,
    color: "#1A1A1A",
  },
  headerUsername: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  settingsButton: {
    width: 32,
    alignItems: "flex-end",
  },
  profileHeader: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EFEFEF",
  },
  profileTopRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
    marginRight: 24,
  },
  statsRow: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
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
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  bioSection: {
    marginBottom: 16,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  displayName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  verifiedBadge: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#4CAF50",
    alignItems: "center",
    justifyContent: "center",
  },
  userTitle: {
    fontSize: 13,
    color: "#666",
    marginBottom: 4,
  },
  bio: {
    fontSize: 14,
    color: "#1A1A1A",
    lineHeight: 18,
  },
  actionButtonsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  editButton: {
    flex: 1,
    backgroundColor: "#EFEFEF",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  shareButton: {
    width: 40,
    backgroundColor: "#EFEFEF",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  shareIcon: {
    fontSize: 18,
    color: "#1A1A1A",
  },
  preferencesButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5F3FF",
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: "#E0D4FF",
  },
  preferencesButtonText: {
    color: "#6B4EFF",
    fontSize: 14,
    fontWeight: "600",
  },
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#EFEFEF",
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomColor: "#1A1A1A",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: "#fff",
  },
  gridItem: {
    width: width / 3,
    height: width / 3,
    borderWidth: 0.5,
    borderColor: "#fff",
  },
  gridImage: {
    width: "100%",
    height: "100%",
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0)",
    justifyContent: "center",
    alignItems: "center",
  },
  gridStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    opacity: 0,
  },
  gridStatText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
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
