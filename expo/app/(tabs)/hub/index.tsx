import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Animated,
  FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Theme } from '@/lib/theme';

const ACCENT = '#6C63FF';

interface UserProfile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
}

interface FriendEntry {
  friend: UserProfile;
}

function getInitials(displayName: string | null, username: string): string {
  const name = displayName?.trim() || username;
  const parts = name.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function FriendAvatar({ profile, onPress }: { profile: UserProfile; onPress: () => void }) {
  const initials = getInitials(profile.display_name, profile.username);
  return (
    <TouchableOpacity style={avatarStyles.wrap} onPress={onPress} activeOpacity={0.8}>
      <View style={avatarStyles.circle}>
        <Text style={avatarStyles.text}>{initials}</Text>
      </View>
      <Text style={avatarStyles.name} numberOfLines={1}>
        {profile.display_name || profile.username}
      </Text>
    </TouchableOpacity>
  );
}

const avatarStyles = StyleSheet.create({
  wrap: { alignItems: 'center', width: 60, marginRight: 14 },
  circle: {
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: 'rgba(108,99,255,0.15)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 6,
  },
  text: { fontSize: 16, fontWeight: '700', color: ACCENT },
  name: { fontSize: 11, color: 'rgba(167,139,250,0.7)', textAlign: 'center' },
});

function createStyles(theme: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.background },
    orb1: {
      position: 'absolute', width: 320, height: 320, borderRadius: 160,
      backgroundColor: theme.orb1, top: -100, right: -80, opacity: 0.35,
    },
    orb2: {
      position: 'absolute', width: 220, height: 220, borderRadius: 110,
      backgroundColor: theme.orb2, bottom: 180, left: -60, opacity: 0.25,
    },
    header: {
      flexDirection: 'row', alignItems: 'center',
      justifyContent: 'space-between', paddingHorizontal: 24, paddingBottom: 8,
    },
    headerTitle: { fontSize: 26, fontWeight: '800', color: theme.textPrimary, letterSpacing: -0.5 },
    headerRight: { flexDirection: 'row', gap: 10 },
    iconBtn: {
      width: 38, height: 38, borderRadius: 13,
      alignItems: 'center', justifyContent: 'center',
      backgroundColor: theme.cardBg, borderWidth: 1, borderColor: theme.cardBorder,
    },
    scroll: { flex: 1 },
    scrollContent: { paddingHorizontal: 20, paddingTop: 16 },
    profileCard: {
      borderRadius: 20, padding: 20,
      backgroundColor: theme.cardBg, borderWidth: 1, borderColor: theme.cardBorder,
      marginBottom: 16, alignItems: 'center',
    },
    avatarWrap: {
      width: 80, height: 80, borderRadius: 40,
      backgroundColor: 'rgba(108,99,255,0.15)',
      borderWidth: 2, borderColor: 'rgba(108,99,255,0.35)',
      alignItems: 'center', justifyContent: 'center', marginBottom: 12,
    },
    avatarText: { fontSize: 28, fontWeight: '800', color: ACCENT },
    displayName: { fontSize: 18, fontWeight: '700', color: theme.textPrimary, marginBottom: 4 },
    username: { fontSize: 14, color: 'rgba(167,139,250,0.6)', marginBottom: 16 },
    statsRow: { flexDirection: 'row', gap: 24 },
    statItem: { alignItems: 'center' },
    statValue: { fontSize: 20, fontWeight: '800', color: theme.textPrimary },
    statLabel: { fontSize: 11, color: 'rgba(167,139,250,0.6)', marginTop: 2 },
    actionRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
    actionBtn: {
      flex: 1, height: 50, borderRadius: 16,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
    },
    actionBtnGradient: {
      flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
      borderRadius: 16,
    },
    actionBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
    outlineBtn: {
      flex: 1, height: 50, borderRadius: 16,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
      backgroundColor: 'rgba(108,99,255,0.08)',
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.25)',
    },
    outlineBtnText: { fontSize: 14, fontWeight: '600', color: '#a78bfa' },
    sectionHeader: {
      flexDirection: 'row', alignItems: 'center',
      justifyContent: 'space-between', marginBottom: 12,
    },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.textPrimary },
    seeAllText: { fontSize: 13, color: 'rgba(108,99,255,0.7)', fontWeight: '600' },
    friendsRow: { marginBottom: 20 },
    emptyFriends: {
      paddingVertical: 20, alignItems: 'center',
    },
    emptyFriendsText: { fontSize: 13, color: theme.textMuted, textAlign: 'center' },
    emptyFriendsAction: { marginTop: 10, fontSize: 13, color: '#a78bfa', fontWeight: '600' },
    tripItem: {
      flexDirection: 'row', alignItems: 'center',
      borderRadius: 14, padding: 14, marginBottom: 10,
      backgroundColor: theme.cardBg, borderWidth: 1, borderColor: theme.cardBorder,
    },
    tripIcon: {
      width: 42, height: 42, borderRadius: 12,
      backgroundColor: 'rgba(108,99,255,0.1)',
      alignItems: 'center', justifyContent: 'center', marginRight: 12,
    },
    tripInfo: { flex: 1 },
    tripDest: { fontSize: 15, fontWeight: '600', color: theme.textPrimary, marginBottom: 3 },
    tripMeta: { fontSize: 12, color: theme.textMuted },
    emptyTrips: { paddingVertical: 24, alignItems: 'center' },
    emptyTripsText: { fontSize: 13, color: theme.textMuted },
    centerWrap: { paddingVertical: 40, alignItems: 'center' },
  });
}

interface Trip {
  id: string;
  destination_name: string;
  created_at: string;
  status: string;
}

export default function HubScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [friends, setFriends] = useState<FriendEntry[]>([]);
  const [friendCount, setFriendCount] = useState(0);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [tripCount, setTripCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const orb1Anim = useRef(new Animated.Value(1)).current;
  const orb2Anim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(orb1Anim, { toValue: 1.15, duration: 5000, useNativeDriver: true }),
      Animated.timing(orb1Anim, { toValue: 1, duration: 5000, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(orb2Anim, { toValue: 1.2, duration: 7000, useNativeDriver: true }),
      Animated.timing(orb2Anim, { toValue: 1, duration: 7000, useNativeDriver: true }),
    ])).start();
  }, []);

  const fetchData = useCallback(async () => {
    if (!user?.id) return;

    const [profileRes, friendsRes, tripsRes] = await Promise.all([
      supabase
        .from('user_profiles')
        .select('id, username, display_name, avatar_url')
        .eq('id', user.id)
        .maybeSingle(),
      supabase
        .from('friendships')
        .select('requester_id, addressee_id, user_profiles!friendships_addressee_id_fkey(id, username, display_name, avatar_url), requester_profile:user_profiles!friendships_requester_id_fkey(id, username, display_name, avatar_url)')
        .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`)
        .eq('status', 'accepted')
        .limit(20),
      supabase
        .from('trip_requests')
        .select('id, destination_name, created_at, status')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .order('created_at', { ascending: false })
        .limit(5),
    ]);

    if (profileRes.data) {
      setProfile(profileRes.data as UserProfile);
    } else {
      setProfile({ id: user.id, username: user.email?.split('@')[0] ?? 'you', display_name: user.fullName || null, avatar_url: null });
    }

    if (friendsRes.data) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mapped: FriendEntry[] = (friendsRes.data as any[]).map((f) => {
        const friend = f.requester_id === user.id
          ? (f.user_profiles as UserProfile)
          : (f.requester_profile as UserProfile);
        return { friend };
      }).filter((f) => f.friend != null);
      setFriends(mapped);
      setFriendCount(mapped.length);
    }

    if (tripsRes.data) {
      setTrips(tripsRes.data as Trip[]);
      setTripCount(tripsRes.data.length);
    }
  }, [user?.id, user?.email, user?.fullName]);

  useEffect(() => {
    if (!user?.id) { setLoading(false); return; }
    setLoading(true);
    fetchData().finally(() => setLoading(false));
  }, [fetchData, user?.id]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  const displayName = profile?.display_name || profile?.username || user?.fullName || 'You';
  const username = profile?.username ? `@${profile.username}` : '';
  const initials = profile
    ? getInitials(profile.display_name, profile.username)
    : (user?.fullName?.slice(0, 2).toUpperCase() ?? '?');

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.orb1, { transform: [{ scale: orb1Anim }] }]} />
      <Animated.View style={[styles.orb2, { transform: [{ scale: orb2Anim }] }]} />

      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.headerTitle}>Hub</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => router.push('/(tabs)/hub/messages')}
            activeOpacity={0.7}
          >
            <Ionicons name="chatbubbles-outline" size={18} color={theme.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => router.push('/(tabs)/hub/profile')}
            activeOpacity={0.7}
          >
            <Ionicons name="settings-outline" size={18} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerWrap}>
          <ActivityIndicator color={ACCENT} />
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 90 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ACCENT} />}
        >
          {/* Profile card */}
          <View style={styles.profileCard}>
            <View style={styles.avatarWrap}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <Text style={styles.displayName}>{displayName}</Text>
            {username ? <Text style={styles.username}>{username}</Text> : null}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{tripCount}</Text>
                <Text style={styles.statLabel}>Trips</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{friendCount}</Text>
                <Text style={styles.statLabel}>Friends</Text>
              </View>
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => router.push('/(tabs)/hub/friends')}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#6C63FF', '#4F46E5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.actionBtnGradient}
              >
                <Ionicons name="person-add-outline" size={16} color="#fff" />
                <Text style={styles.actionBtnText}>Friends</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.outlineBtn}
              onPress={() => router.push('/(tabs)/hub/messages')}
              activeOpacity={0.8}
            >
              <Ionicons name="chatbubble-outline" size={16} color="#a78bfa" />
              <Text style={styles.outlineBtnText}>Messages</Text>
            </TouchableOpacity>
          </View>

          {/* Friends row */}
          <View style={styles.friendsRow}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Friends</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/hub/friends')} activeOpacity={0.7}>
                <Text style={styles.seeAllText}>See all</Text>
              </TouchableOpacity>
            </View>

            {friends.length === 0 ? (
              <View style={styles.emptyFriends}>
                <Text style={styles.emptyFriendsText}>No friends yet</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/hub/friends')} activeOpacity={0.7}>
                  <Text style={styles.emptyFriendsAction}>Find friends →</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <FlatList
                data={friends}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.friend.id}
                renderItem={({ item }) => (
                  <FriendAvatar
                    profile={item.friend}
                    onPress={() => router.push('/(tabs)/hub/messages')}
                  />
                )}
              />
            )}
          </View>

          {/* Recent trips */}
          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Trips</Text>
            </View>

            {trips.length === 0 ? (
              <View style={styles.emptyTrips}>
                <Text style={styles.emptyTripsText}>No completed trips yet</Text>
              </View>
            ) : (
              trips.map((trip) => (
                <View key={trip.id} style={styles.tripItem}>
                  <View style={styles.tripIcon}>
                    <Ionicons name="airplane-outline" size={20} color={ACCENT} />
                  </View>
                  <View style={styles.tripInfo}>
                    <Text style={styles.tripDest} numberOfLines={1}>{trip.destination_name}</Text>
                    <Text style={styles.tripMeta}>
                      {new Date(trip.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="rgba(108,99,255,0.4)" />
                </View>
              ))
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
