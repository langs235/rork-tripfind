import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, Dimensions, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MapPin, Calendar, Settings, Edit3, Share2, ChevronRight, Globe, Award, CheckCircle, Camera, MessageCircle, HelpCircle, Shield, Star, Users, Compass } from "lucide-react-native";
import { useState, useCallback } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";

const { width } = Dimensions.get("window");

const DEFAULT_USER_DATA = {
  name: "Sarah Chen",
  username: "@sarahexplores",
  bio: "Digital nomad • Travel photographer",
  location: "San Francisco, CA",
  joinedDate: "March 2023",
  avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
  isVerified: true,
  stats: {
    tripsPlanned: 47,
    tripsCompleted: 38,
    reviewsWritten: 23,
    countriesVisited: 15,
  },
  preferences: ["Adventure", "Photography", "Food", "Culture"],
  recentTrips: [
    {
      id: "1",
      destination: "Santorini",
      image: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400",
      date: "Oct 2023",
    },
    {
      id: "2",
      destination: "Tokyo",
      image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400",
      date: "Sep 2023",
    },
    {
      id: "3",
      destination: "Bali",
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400",
      date: "Aug 2023",
    },
  ],
};

const fetchUserProfile = async (userId: string | undefined) => {
  console.log('[Profile] Fetching user profile...', userId);
  await new Promise(resolve => setTimeout(resolve, 500));
  return DEFAULT_USER_DATA;
};

const MENU_ITEMS = [
  { id: 'trips', label: 'My Trips', icon: Compass, count: 47, route: '/(tabs)/(profile)/my-trips' },
  { id: 'reviews', label: 'My Reviews', icon: Star, count: 23, route: '/(tabs)/(profile)/reviews' },
  { id: 'preferences', label: 'Travel Preferences', icon: Globe, route: '/(tabs)/(profile)/travel-preferences' },
  { id: 'settings', label: 'Settings', icon: Settings, route: '/(tabs)/(profile)/settings' },
  { id: 'help', label: 'Help & Support', icon: HelpCircle, route: null },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const { data: profileData, isLoading, isError, refetch } = useQuery({
    queryKey: ['user-profile', user?.id],
    queryFn: () => fetchUserProfile(user?.id),
    staleTime: 60000,
  });

  const userData = profileData || DEFAULT_USER_DATA;

  const handleEditProfile = () => {
    router.push("/(tabs)/(profile)/edit-profile");
  };

  const handleShare = () => {
    console.log('[Profile] Sharing profile');
  };

  const handleMenuItem = (item: typeof MENU_ITEMS[0]) => {
    if (item.route) {
      router.push(item.route as any);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6B4EFF" />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
          <TouchableOpacity style={styles.settingsButton} onPress={() => router.push('/(tabs)/(profile)/settings')}>
            <Settings size={22} color="#1A1A1A" />
          </TouchableOpacity>
        </View>

        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: userData.avatar }} style={styles.avatar} />
            {userData.isVerified && (
              <View style={styles.verifiedBadge}>
                <CheckCircle size={16} color="#fff" fill="#10B981" />
              </View>
            )}
          </View>

          <View style={styles.nameSection}>
            <View style={styles.nameRow}>
              <Text style={styles.displayName}>{userData.name}</Text>
            </View>
            <Text style={styles.username}>{userData.username}</Text>
            <Text style={styles.bio}>{userData.bio}</Text>
            
            <View style={styles.locationRow}>
              <MapPin size={14} color="#6B7280" />
              <Text style={styles.locationText}>{userData.location}</Text>
              <View style={styles.dotSeparator} />
              <Calendar size={14} color="#6B7280" />
              <Text style={styles.locationText}>Joined {userData.joinedDate}</Text>
            </View>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
              <Edit3 size={16} color="#1A1A1A" />
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
              <Share2 size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.credibilitySection}>
          <Text style={styles.sectionTitle}>Traveler Credibility</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Compass size={20} color="#6B4EFF" />
              </View>
              <Text style={styles.statNumber}>{userData.stats.tripsCompleted}</Text>
              <Text style={styles.statLabel}>Trips Completed</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Star size={20} color="#F59E0B" />
              </View>
              <Text style={styles.statNumber}>{userData.stats.reviewsWritten}</Text>
              <Text style={styles.statLabel}>Reviews Written</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Globe size={20} color="#10B981" />
              </View>
              <Text style={styles.statNumber}>{userData.stats.countriesVisited}</Text>
              <Text style={styles.statLabel}>Countries Visited</Text>
            </View>
          </View>
        </View>

        <View style={styles.preferencesSection}>
          <Text style={styles.sectionTitle}>Travel Style</Text>
          <View style={styles.preferenceTags}>
            {userData.preferences.map((pref, idx) => (
              <View key={idx} style={styles.preferenceTag}>
                <Text style={styles.preferenceTagText}>{pref}</Text>
              </View>
            ))}
            <TouchableOpacity 
              style={styles.editPreferencesButton}
              onPress={() => router.push('/(tabs)/(profile)/travel-preferences')}
            >
              <Edit3 size={14} color="#6B4EFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.recentTripsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Trips</Text>
            <TouchableOpacity 
              style={styles.seeAllButton}
              onPress={() => router.push('/(tabs)/(profile)/my-trips')}
            >
              <Text style={styles.seeAllText}>See All</Text>
              <ChevronRight size={16} color="#6B4EFF" />
            </TouchableOpacity>
          </View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tripsScroll}
          >
            {userData.recentTrips.map((trip) => (
              <TouchableOpacity key={trip.id} style={styles.tripCard}>
                <Image source={{ uri: trip.image }} style={styles.tripImage} />
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.7)']}
                  style={styles.tripGradient}
                />
                <View style={styles.tripInfo}>
                  <Text style={styles.tripDestination}>{trip.destination}</Text>
                  <Text style={styles.tripDate}>{trip.date}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.menuSection}>
          {MENU_ITEMS.map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <TouchableOpacity 
                key={item.id}
                style={[styles.menuItem, idx === MENU_ITEMS.length - 1 && styles.menuItemLast]}
                onPress={() => handleMenuItem(item)}
              >
                <View style={styles.menuItemLeft}>
                  <View style={styles.menuIconContainer}>
                    <IconComponent size={20} color="#6B4EFF" />
                  </View>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                </View>
                <View style={styles.menuItemRight}>
                  {item.count !== undefined && (
                    <View style={styles.menuCount}>
                      <Text style={styles.menuCountText}>{item.count}</Text>
                    </View>
                  )}
                  <ChevronRight size={18} color="#D1D5DB" />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.referralSection}>
          <LinearGradient
            colors={['#6B4EFF', '#8B5CF6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.referralCard}
          >
            <View style={styles.referralContent}>
              <Users size={24} color="#fff" />
              <View style={styles.referralText}>
                <Text style={styles.referralTitle}>Invite Friends</Text>
                <Text style={styles.referralSubtitle}>Earn a free month of TripFind Pro</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.referralButton}>
              <Text style={styles.referralButtonText}>Share Link</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>

        <View style={styles.trustFooter}>
          <Shield size={16} color="#9CA3AF" />
          <Text style={styles.trustFooterText}>
            Your data is secure and never shared without permission
          </Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: "#6B7280",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    letterSpacing: -0.5,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  profileSection: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "#fff",
  },
  verifiedBadge: {
    position: "absolute",
    bottom: 4,
    right: 4,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 2,
  },
  nameSection: {
    alignItems: "center",
    marginBottom: 16,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  displayName: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: "#1A1A1A",
  },
  username: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 6,
  },
  bio: {
    fontSize: 14,
    color: "#4B5563",
    marginBottom: 10,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  locationText: {
    fontSize: 13,
    color: "#6B7280",
  },
  dotSeparator: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: "#D1D5DB",
    marginHorizontal: 6,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  editButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F4F6",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#1A1A1A",
  },
  shareButton: {
    width: 48,
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  credibilitySection: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#1A1A1A",
    marginBottom: 14,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F5F3FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: "#1A1A1A",
  },
  statLabel: {
    fontSize: 11,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 4,
  },
  preferencesSection: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  preferenceTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
  },
  preferenceTag: {
    backgroundColor: "#F5F3FF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  preferenceTagText: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#6B4EFF",
  },
  editPreferencesButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  recentTripsSection: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#6B4EFF",
  },
  tripsScroll: {
    paddingHorizontal: 20,
    gap: 12,
  },
  tripCard: {
    width: 140,
    height: 180,
    borderRadius: 16,
    overflow: "hidden",
    marginRight: 12,
  },
  tripImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  tripGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "50%",
  },
  tripInfo: {
    position: "absolute",
    bottom: 12,
    left: 12,
    right: 12,
  },
  tripDestination: {
    fontSize: 15,
    fontWeight: "700" as const,
    color: "#fff",
  },
  tripDate: {
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  menuSection: {
    marginTop: 24,
    marginHorizontal: 20,
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#F5F3FF",
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: "500" as const,
    color: "#1A1A1A",
  },
  menuItemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  menuCount: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  menuCountText: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#6B7280",
  },
  referralSection: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  referralCard: {
    borderRadius: 16,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  referralContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
  },
  referralText: {
    flex: 1,
  },
  referralTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#fff",
  },
  referralSubtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  referralButton: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  referralButtonText: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#6B4EFF",
  },
  trustFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 24,
    paddingHorizontal: 20,
  },
  trustFooterText: {
    fontSize: 12,
    color: "#9CA3AF",
  },
});
