import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MapPin, Calendar, Settings, Edit3, Share2, ChevronRight, Globe, CheckCircle, Star, Compass, Moon, Sun, Trophy } from "lucide-react-native";
import { useMemo, useCallback, useState, useEffect } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/contexts/AuthContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useUsage } from "@/hooks/useUsage";
import { supabase } from "@/lib/supabase";
import { getTakenTripIds } from "@/lib/tripStatus";

const { width: _width } = Dimensions.get("window");


const BASE_MENU_ITEMS = [
  { id: 'trips', label: 'My Trips', icon: Compass, route: '/(tabs)/profile/my-trips' },
  { id: 'achievements', label: 'Achievements', icon: Trophy, route: '/(tabs)/profile/achievements' },
  { id: 'reviews', label: 'My Reviews', icon: Star, route: '/(tabs)/profile/reviews' },
  { id: 'preferences', label: 'Travel Preferences', icon: Globe, route: '/(tabs)/profile/travel-preferences' },
  { id: 'settings', label: 'Settings', icon: Settings, route: '/(tabs)/profile/settings' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isLoggedIn } = useAuth();
  const { colors, isDarkMode, toggleTheme } = useAppSettings();
  const { subscription, generationsRemaining, generationLimit } = useSubscription();
  const { usage } = useUsage(user?.id);

  const styles = useMemo(() => createStyles(colors, isDarkMode), [colors, isDarkMode]);

  const [tripCount, setTripCount] = useState(0);
  const [tripsCompleted, setTripsCompleted] = useState(0);
  const [countriesVisited, setCountriesVisited] = useState(0);
  const [reviewsWritten, setReviewsWritten] = useState(0);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('trip_requests')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .then(({ count }) => setTripCount(count ?? 0));
    supabase
      .from('trip_requests')
      .select('destination_country')
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .then(({ data }) => {
        const unique = new Set((data ?? []).map(r => r.destination_country).filter(Boolean));
        setCountriesVisited(unique.size);
      });
    getTakenTripIds().then(ids => setTripsCompleted(ids.size));
    supabase
      .from('trip_reviews')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .then(({ count }) => setReviewsWritten(count ?? 0));
  }, [user]);

  const avatarUrl = user?.avatarUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'T')}&background=6B4EFF&color=fff&size=150`;

  const userData = {
    name: user?.fullName || user?.email?.split('@')[0] || 'Traveler',
    username: user?.email ? `@${user.email.split('@')[0]}` : '',
    bio: user?.bio ?? '',
    location: user?.location ?? '',
    joinedDate: user?.createdAt
      ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : '',
    avatar: avatarUrl,
    isVerified: false,
    stats: { tripsPlanned: tripCount, tripsCompleted, reviewsWritten, countriesVisited },
    preferences: [] as string[],
    recentTrips: [] as { id: string; destination: string; image: string; date: string }[],
  };

  const [_activeTab, _setActiveTab] = useState<'trips' | 'reviews' | 'photos' | 'saved'>('trips');

  const handleEditProfile = useCallback(() => {
    router.push("/(tabs)/profile/edit-profile");
  }, [router]);

  const handleShare = useCallback(() => {
    console.log('[Profile] Sharing profile');
  }, []);

  const MENU_ITEMS = useMemo(() => BASE_MENU_ITEMS.map(item => ({
    ...item,
    count: item.id === 'trips' ? tripCount : undefined,
  })), [tripCount]);

  const handleMenuItem = useCallback((item: typeof MENU_ITEMS[0]) => {
    if (item.route) {
      router.push(item.route as any);
    }
  }, [router]);

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
          <TouchableOpacity style={styles.themeButton} onPress={toggleTheme}>
            {isDarkMode ? <Sun size={20} color={colors.text} /> : <Moon size={20} color={colors.text} />}
          </TouchableOpacity>
        </View>
        <View style={styles.guestContainer}>
          <View style={styles.guestAvatarPlaceholder}>
            <Text style={styles.guestAvatarIcon}>✈️</Text>
          </View>
          <Text style={styles.guestTitle}>Start your journey</Text>
          <Text style={styles.guestSubtitle}>Create an account to save trips, track your adventures, and more.</Text>
          <TouchableOpacity style={styles.guestPrimaryButton} onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.guestPrimaryButtonText}>Create Account</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.guestSecondaryButton} onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.guestSecondaryButtonText}>Sign In</Text>
          </TouchableOpacity>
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
            <TouchableOpacity style={styles.settingsButton} onPress={() => router.push('/(tabs)/profile/settings')}>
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

        {/* Stats grid */}
        <View style={[styles.statsSection, { marginTop: 16, marginHorizontal: 20 }]}>
          {[
            { label: 'Trips Planned', value: userData.stats.tripsPlanned, icon: Compass, color: '#6B4EFF', bg: isDarkMode ? 'rgba(107,78,255,0.12)' : 'rgba(107,78,255,0.07)' },
            { label: 'Trips Taken', value: userData.stats.tripsCompleted, icon: CheckCircle, color: '#10B981', bg: isDarkMode ? 'rgba(16,185,129,0.12)' : 'rgba(16,185,129,0.07)' },
            { label: 'Countries', value: userData.stats.countriesVisited, icon: Globe, color: '#F59E0B', bg: isDarkMode ? 'rgba(245,158,11,0.12)' : 'rgba(245,158,11,0.07)' },
            { label: 'Reviews', value: userData.stats.reviewsWritten, icon: Star, color: '#E8475F', bg: isDarkMode ? 'rgba(232,71,95,0.12)' : 'rgba(232,71,95,0.07)' },
          ].map(stat => {
            const Icon = stat.icon;
            return (
              <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.surface, borderColor: isDarkMode ? colors.border : colors.cardBorder }]}>
                <View style={[styles.statIconContainer, { backgroundColor: stat.bg }]}>
                  <Icon size={16} color={stat.color} />
                </View>
                <Text style={[styles.statNumber, { color: colors.text }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: colors.textTertiary }]}>{stat.label}</Text>
              </View>
            );
          })}
        </View>

        {/* Monthly usage summary */}
        {!usage.loading && (
          <View style={{ marginHorizontal: 20, marginTop: 16, backgroundColor: isDarkMode ? 'rgba(107,78,255,0.08)' : 'rgba(107,78,255,0.06)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: isDarkMode ? 'rgba(107,78,255,0.2)' : 'rgba(107,78,255,0.15)' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>This month</Text>
              {usage.is_whitelisted ? (
                <Text style={{ fontSize: 12, color: '#A78BFA', fontWeight: '700' }}>⚡ Developer — Unlimited</Text>
              ) : (
                <Text style={{ fontSize: 12, fontWeight: '600', color: usage.tier === 'premium' ? '#FFD700' : usage.tier === 'basic' ? '#A78BFA' : colors.textTertiary }}>
                  {usage.tier.charAt(0).toUpperCase() + usage.tier.slice(1)}
                </Text>
              )}
            </View>

            {[
              { label: 'Detections', used: usage.detections_used, limit: usage.detections_limit },
              { label: 'Trip generations', used: usage.trips_generated, limit: usage.trips_limit },
              { label: 'AI-built trips', used: usage.cluster_trips_generated, limit: usage.cluster_trips_limit },
            ].map(({ label, used: rowUsed, limit }) => (
              <View key={label} style={{ marginBottom: 10 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ fontSize: 13, color: colors.textTertiary }}>{label}</Text>
                  <Text style={{ fontSize: 13, color: colors.text, fontWeight: '600' }}>
                    {rowUsed} / {limit === null ? '∞' : limit}
                  </Text>
                </View>
                {limit !== null && (
                  <View style={{ height: 4, backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', borderRadius: 2, overflow: 'hidden' }}>
                    <View style={{ height: '100%', borderRadius: 2, width: `${Math.min((rowUsed / Math.max(limit, 1)) * 100, 100)}%` as any, backgroundColor: rowUsed >= limit ? '#E74C3C' : '#6B4EFF' }} />
                  </View>
                )}
              </View>
            ))}

            {usage.tier === 'free' && !usage.is_whitelisted && (
              <TouchableOpacity
                onPress={() => router.push('/subscription')}
                style={{ marginTop: 4 }}
              >
                <Text style={{ fontSize: 13, color: '#A78BFA', fontWeight: '600' }}>Upgrade for more →</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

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
              onPress={() => router.push('/(tabs)/profile/travel-preferences')}
            >
              <Edit3 size={14} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.recentTripsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Trips</Text>
            <TouchableOpacity 
              style={styles.seeAllButton}
              onPress={() => router.push('/(tabs)/profile/my-trips')}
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

        {/* Contribute section */}
        <TouchableOpacity
          style={[styles.contributeCard, { backgroundColor: isDarkMode ? 'rgba(16,185,129,0.08)' : 'rgba(16,185,129,0.05)', borderColor: isDarkMode ? 'rgba(16,185,129,0.2)' : 'rgba(16,185,129,0.15)' }]}
          onPress={() => router.push('/(tabs)/profile/upload-place')}
          activeOpacity={0.8}
        >
          <View style={styles.contributeIcon}>
            <Text style={{ fontSize: 22 }}>📍</Text>
          </View>
          <View style={styles.contributeContent}>
            <Text style={[styles.contributeTitle, { color: colors.text }]}>Share a hidden gem</Text>
            <Text style={[styles.contributeSubtitle, { color: colors.textTertiary }]}>
              Help other travellers discover places you love
            </Text>
          </View>
          <ChevronRight size={18} color="#10B981" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.upgradeCard}
          onPress={() => router.push('/subscription')}
          activeOpacity={0.8}
          testID="profile-upgrade-btn"
        >
          <LinearGradient
            colors={subscription.plan === 'free' ? ['#6B4EFF', '#8B5CF6'] : ['#10B981', '#059669']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.upgradeCardGradient}
          >
            <View style={styles.upgradeCardContent}>
              <Text style={styles.upgradeCardTitle}>
                {subscription.plan === 'free' ? 'Upgrade to Premium' : `${subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)} Plan`}
              </Text>
              <Text style={styles.upgradeCardSubtitle}>
                {subscription.plan === 'free'
                  ? 'Get more generations & full features'
                  : `${generationsRemaining}/${generationLimit} generations remaining`}
              </Text>
            </View>
            <ChevronRight size={20} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>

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

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: any, isDarkMode: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundColor,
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
  guestContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  guestAvatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: isDarkMode ? 'rgba(107,78,255,0.12)' : 'rgba(107,78,255,0.08)',
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  guestAvatarIcon: {
    fontSize: 40,
  },
  guestTitle: {
    fontSize: 24,
    fontWeight: "800" as const,
    color: colors.text,
    letterSpacing: -0.5,
    marginBottom: 10,
    textAlign: "center",
  },
  guestSubtitle: {
    fontSize: 15,
    color: colors.textTertiary,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 36,
  },
  guestPrimaryButton: {
    width: "100%",
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 12,
  },
  guestPrimaryButtonText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#fff",
  },
  guestSecondaryButton: {
    width: "100%",
    backgroundColor: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  guestSecondaryButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: colors.text,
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
    fontWeight: "800" as const,
    color: colors.text,
    letterSpacing: -0.7,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  themeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  profileSection: {
    backgroundColor: colors.surface,
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDarkMode ? 0.25 : 0.06,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : colors.cardBorder,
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
    letterSpacing: -0.3,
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
    backgroundColor: colors.surfaceSecondary,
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
    backgroundColor: colors.surfaceSecondary,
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
    letterSpacing: -0.2,
  },
  statsSection: {
    flexDirection: "row",
    gap: 10,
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
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : colors.cardBorder,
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
    backgroundColor: isDarkMode ? 'rgba(139,92,246,0.12)' : 'rgba(107,78,255,0.07)',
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
    backgroundColor: colors.surfaceSecondary,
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
    borderRadius: 14,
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
  contributeCard: {
    marginTop: 16,
    marginHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 14,
  },
  contributeIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(16,185,129,0.12)',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  contributeContent: {
    flex: 1,
  },
  contributeTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    marginBottom: 2,
  },
  contributeSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  upgradeCard: {
    marginTop: 24,
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: 'hidden' as const,
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  upgradeCardGradient: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  upgradeCardContent: {
    flex: 1,
  },
  upgradeCardTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#fff',
    marginBottom: 3,
  },
  upgradeCardSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
  },
  menuSection: {
    marginTop: 16,
    marginHorizontal: 20,
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : colors.cardBorder,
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
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: isDarkMode ? 'rgba(139,92,246,0.12)' : 'rgba(107,78,255,0.07)',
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
    backgroundColor: colors.surfaceSecondary,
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
    backgroundColor: isDarkMode ? 'rgba(139,92,246,0.12)' : 'rgba(107,78,255,0.07)',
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
    borderRadius: 16,
    padding: 40,
    alignItems: "center",
    minHeight: 280,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: isDarkMode ? colors.border : colors.cardBorder,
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
