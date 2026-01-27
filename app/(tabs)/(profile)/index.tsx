import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, Dimensions, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MapPin, Calendar, Settings, Edit3, Share2, ChevronRight, Globe, CheckCircle, Star, Users, Compass, Moon, Sun, Camera, Bookmark } from "lucide-react-native";
import { useMemo, useCallback, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";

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
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors, isDarkMode, toggleTheme } = useAppSettings();

  const styles = useMemo(() => createStyles(colors, isDarkMode), [colors, isDarkMode]);

  const { data: profileData, isLoading } = useQuery({
    queryKey: ['user-profile', user?.id],
    queryFn: () => fetchUserProfile(user?.id),
    staleTime: 60000,
  });

  const userData = profileData || DEFAULT_USER_DATA;

  const [activeTab, setActiveTab] = useState<'trips' | 'reviews' | 'photos' | 'saved'>('trips');

  const handleEditProfile = useCallback(() => {
    router.push("/(tabs)/(profile)/edit-profile");
  }, [router]);

  const handleShare = useCallback(() => {
    console.log('[Profile] Sharing profile');
  }, []);

  const handleMenuItem = useCallback((item: typeof MENU_ITEMS[0]) => {
    if (item.route) {
      router.push(item.route as any);
    }
  }, [router]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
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
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.themeButton} onPress={toggleTheme}>
              {isDarkMode ? (
                <Sun size={20} color={colors.text} />
              ) : (
                <Moon size={20} color={colors.text} />
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.settingsButton} onPress={() => router.push('/(tabs)/(profile)/settings')}>
              <Settings size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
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
              <MapPin size={14} color={colors.textTertiary} />
              <Text style={styles.locationText}>{userData.location}</Text>
              <View style={styles.dotSeparator} />
              <Calendar size={14} color={colors.textTertiary} />
              <Text style={styles.locationText}>Joined {userData.joinedDate}</Text>
            </View>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
              <Edit3 size={16} color={colors.text} />
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
              <Share2 size={18} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.credibilitySection}>
          <Text style={styles.sectionTitle}>Traveler Credibility</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={[styles.statIconContainer, { backgroundColor: isDarkMode ? 'rgba(107,78,255,0.2)' : '#F5F3FF' }]}>
                <Compass size={20} color={colors.primary} />
              </View>
              <Text style={styles.statNumber}>{userData.stats.tripsCompleted}</Text>
              <Text style={styles.statLabel}>Trips Completed</Text>
            </View>
            <View style={styles.statCard}>
              <View style={[styles.statIconContainer, { backgroundColor: isDarkMode ? 'rgba(245,158,11,0.2)' : '#FEF3C7' }]}>
                <Star size={20} color="#F59E0B" />
              </View>
              <Text style={styles.statNumber}>{userData.stats.reviewsWritten}</Text>
              <Text style={styles.statLabel}>Reviews Written</Text>
            </View>
            <View style={styles.statCard}>
              <View style={[styles.statIconContainer, { backgroundColor: isDarkMode ? 'rgba(16,185,129,0.2)' : '#D1FAE5' }]}>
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
              <Edit3 size={14} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.contentTabsSection}>
          <View style={styles.tabBar}>
            <TouchableOpacity 
              style={[styles.tab, activeTab === 'trips' && styles.tabActive]}
              onPress={() => setActiveTab('trips')}
            >
              <Compass size={18} color={activeTab === 'trips' ? colors.primary : colors.textTertiary} />
              <Text style={[styles.tabText, activeTab === 'trips' && styles.tabTextActive]}>Trips</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tab, activeTab === 'reviews' && styles.tabActive]}
              onPress={() => setActiveTab('reviews')}
            >
              <Star size={18} color={activeTab === 'reviews' ? colors.primary : colors.textTertiary} />
              <Text style={[styles.tabText, activeTab === 'reviews' && styles.tabTextActive]}>Reviews</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tab, activeTab === 'photos' && styles.tabActive]}
              onPress={() => setActiveTab('photos')}
            >
              <Camera size={18} color={activeTab === 'photos' ? colors.primary : colors.textTertiary} />
              <Text style={[styles.tabText, activeTab === 'photos' && styles.tabTextActive]}>Photos</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tab, activeTab === 'saved' && styles.tabActive]}
              onPress={() => setActiveTab('saved')}
            >
              <Bookmark size={18} color={activeTab === 'saved' ? colors.primary : colors.textTertiary} />
              <Text style={[styles.tabText, activeTab === 'saved' && styles.tabTextActive]}>Saved</Text>
            </TouchableOpacity>
          </View>
        </View>

        {activeTab === 'trips' && (
        <View style={styles.recentTripsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Trips</Text>
            <TouchableOpacity 
              style={styles.seeAllButton}
              onPress={() => router.push('/(tabs)/(profile)/my-trips')}
            >
              <Text style={styles.seeAllText}>See All</Text>
              <ChevronRight size={16} color={colors.primary} />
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
        )}

        {activeTab === 'reviews' && (
          <View style={styles.placeholderSection}>
            <View style={styles.placeholderContent}>
              <View style={[styles.placeholderIcon, { backgroundColor: isDarkMode ? 'rgba(245,158,11,0.2)' : '#FEF3C7' }]}>
                <Star size={32} color="#F59E0B" />
              </View>
              <Text style={styles.placeholderTitle}>No Reviews Yet</Text>
              <Text style={styles.placeholderText}>Share your travel experiences{"\n"}and help other travelers</Text>
              <TouchableOpacity 
                style={styles.placeholderButton}
                onPress={() => router.push('/(tabs)/(profile)/reviews')}
              >
                <Text style={styles.placeholderButtonText}>Write Review</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {activeTab === 'photos' && (
          <View style={styles.placeholderSection}>
            <View style={styles.placeholderContent}>
              <View style={[styles.placeholderIcon, { backgroundColor: isDarkMode ? 'rgba(107,78,255,0.2)' : '#F5F3FF' }]}>
                <Camera size={32} color={colors.primary} />
              </View>
              <Text style={styles.placeholderTitle}>No Photos Yet</Text>
              <Text style={styles.placeholderText}>Capture and share your favorite{"\n"}travel moments</Text>
              <TouchableOpacity 
                style={styles.placeholderButton}
                onPress={() => router.push('/(tabs)/(profile)/photos')}
              >
                <Text style={styles.placeholderButtonText}>View Photos</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {activeTab === 'saved' && (
          <View style={styles.placeholderSection}>
            <View style={styles.placeholderContent}>
              <View style={[styles.placeholderIcon, { backgroundColor: isDarkMode ? 'rgba(16,185,129,0.2)' : '#D1FAE5' }]}>
                <Bookmark size={32} color="#10B981" />
              </View>
              <Text style={styles.placeholderTitle}>No Saved Destinations</Text>
              <Text style={styles.placeholderText}>Save destinations you want to visit{"\n"}and plan your next trip</Text>
              <TouchableOpacity 
                style={styles.placeholderButton}
                onPress={() => router.push('/(tabs)/(discover)')}
              >
                <Text style={styles.placeholderButtonText}>Explore Destinations</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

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
                    <IconComponent size={20} color={colors.primary} />
                  </View>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                </View>
                <View style={styles.menuItemRight}>
                  {item.count !== undefined && (
                    <View style={styles.menuCount}>
                      <Text style={styles.menuCountText}>{item.count}</Text>
                    </View>
                  )}
                  <ChevronRight size={18} color={colors.border} />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.referralSection}>
          <LinearGradient
            colors={[colors.primary, colors.primaryLight]}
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

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: any, isDarkMode: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
    color: colors.textTertiary,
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
    color: colors.text,
    letterSpacing: -0.5,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  themeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  profileSection: {
    backgroundColor: colors.surface,
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDarkMode ? 0.3 : 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: isDarkMode ? 1 : 0,
    borderColor: colors.border,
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
    borderColor: colors.surface,
  },
  verifiedBadge: {
    position: "absolute",
    bottom: 4,
    right: 4,
    backgroundColor: colors.surface,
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
    color: colors.text,
  },
  username: {
    fontSize: 14,
    color: colors.textTertiary,
    marginBottom: 6,
  },
  bio: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  locationText: {
    fontSize: 13,
    color: colors.textTertiary,
  },
  dotSeparator: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.border,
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
    backgroundColor: colors.backgroundSecondary,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: colors.text,
  },
  shareButton: {
    width: 48,
    backgroundColor: colors.backgroundSecondary,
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
    color: colors.text,
    marginBottom: 14,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: isDarkMode ? 0.2 : 0.04,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: isDarkMode ? 1 : 0,
    borderColor: colors.border,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: colors.text,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textTertiary,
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
    backgroundColor: isDarkMode ? 'rgba(107,78,255,0.15)' : '#F5F3FF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  preferenceTagText: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: colors.primary,
  },
  editPreferencesButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.backgroundSecondary,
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
    color: colors.primary,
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
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: isDarkMode ? 1 : 0,
    borderColor: colors.border,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
    backgroundColor: isDarkMode ? 'rgba(107,78,255,0.15)' : '#F5F3FF',
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: "500" as const,
    color: colors.text,
  },
  menuItemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  menuCount: {
    backgroundColor: colors.backgroundSecondary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  menuCountText: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: colors.textTertiary,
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
    color: colors.primary,
  },
  contentTabsSection: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 6,
    gap: 6,
    borderWidth: isDarkMode ? 1 : 0,
    borderColor: colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    gap: 6,
  },
  tabActive: {
    backgroundColor: isDarkMode ? 'rgba(107,78,255,0.15)' : '#F5F3FF',
  },
  tabText: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: colors.textTertiary,
  },
  tabTextActive: {
    fontWeight: "600" as const,
    color: colors.primary,
  },
  placeholderSection: {
    marginTop: 24,
    marginHorizontal: 20,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 40,
    alignItems: "center",
    minHeight: 280,
    justifyContent: "center",
    borderWidth: isDarkMode ? 1 : 0,
    borderColor: colors.border,
  },
  placeholderContent: {
    alignItems: "center",
  },
  placeholderIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  placeholderTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: colors.text,
    marginBottom: 8,
  },
  placeholderText: {
    fontSize: 14,
    color: colors.textTertiary,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  placeholderButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  placeholderButtonText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#fff",
  },
});
