import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Theme } from '@/lib/theme';

const ACCENT = '#6C63FF';
const SUCCESS = '#00D4A0';
const DANGER = 'rgba(255,59,48,0.8)';

interface UserProfile {
  id: string;
  username: string;
  display_name: string | null;
}

interface Friendship {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: string;
  profile: UserProfile;
}

function getInitials(displayName: string | null, username: string): string {
  const name = displayName?.trim() || username;
  const parts = name.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.background },
    header: {
      flexDirection: 'row', alignItems: 'center',
      paddingHorizontal: 20, paddingBottom: 12, gap: 12,
    },
    backBtn: { padding: 4 },
    headerTitle: { flex: 1, fontSize: 20, fontWeight: '800', color: theme.textPrimary },
    searchWrap: {
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: theme.cardBg, borderWidth: 1, borderColor: theme.cardBorder,
      borderRadius: 14, paddingHorizontal: 14, height: 46, gap: 10,
      marginHorizontal: 20, marginBottom: 16,
    },
    searchInput: { flex: 1, fontSize: 15, color: theme.textPrimary },
    tabRow: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 16, gap: 8 },
    tab: {
      flex: 1, paddingVertical: 10, borderRadius: 12,
      alignItems: 'center',
      backgroundColor: theme.cardBg, borderWidth: 1, borderColor: theme.cardBorder,
    },
    tabActive: {
      backgroundColor: 'rgba(108,99,255,0.12)',
      borderColor: 'rgba(108,99,255,0.35)',
    },
    tabText: { fontSize: 13, fontWeight: '600', color: theme.textMuted },
    tabTextActive: { color: ACCENT },
    scroll: { flex: 1 },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
    personRow: {
      flexDirection: 'row', alignItems: 'center',
      borderRadius: 14, padding: 14, marginBottom: 10,
      backgroundColor: theme.cardBg, borderWidth: 1, borderColor: theme.cardBorder,
    },
    avatarCircle: {
      width: 44, height: 44, borderRadius: 22,
      backgroundColor: 'rgba(108,99,255,0.15)',
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
      alignItems: 'center', justifyContent: 'center', marginRight: 12,
    },
    avatarText: { fontSize: 15, fontWeight: '700', color: ACCENT },
    personInfo: { flex: 1 },
    personName: { fontSize: 15, fontWeight: '600', color: theme.textPrimary, marginBottom: 2 },
    personUsername: { fontSize: 13, color: 'rgba(167,139,250,0.6)' },
    actionBtns: { flexDirection: 'row', gap: 8 },
    acceptBtn: {
      paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10,
      backgroundColor: 'rgba(0,212,160,0.12)',
      borderWidth: 1, borderColor: 'rgba(0,212,160,0.3)',
    },
    acceptText: { fontSize: 13, fontWeight: '600', color: SUCCESS },
    declineBtn: {
      paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10,
      backgroundColor: 'rgba(255,59,48,0.08)',
      borderWidth: 1, borderColor: 'rgba(255,59,48,0.2)',
    },
    declineText: { fontSize: 13, fontWeight: '600', color: DANGER },
    addBtn: {
      paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10,
      backgroundColor: 'rgba(108,99,255,0.12)',
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
    },
    addText: { fontSize: 13, fontWeight: '600', color: '#a78bfa' },
    sentText: { fontSize: 13, fontWeight: '600', color: 'rgba(167,139,250,0.5)' },
    pendingChip: {
      paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10,
      backgroundColor: 'rgba(255,149,0,0.1)',
      borderWidth: 1, borderColor: 'rgba(255,149,0,0.25)',
    },
    pendingText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,149,0,0.9)' },
    unfriendBtn: {
      paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10,
      backgroundColor: 'rgba(255,59,48,0.06)',
      borderWidth: 1, borderColor: 'rgba(255,59,48,0.15)',
    },
    unfriendText: { fontSize: 12, fontWeight: '600', color: DANGER },
    centerWrap: { paddingVertical: 48, alignItems: 'center', gap: 8 },
    emptyText: { fontSize: 14, color: theme.textMuted, textAlign: 'center' },
  });
}

type TabType = 'friends' | 'pending';

export default function FriendsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [tab, setTab] = useState<TabType>('friends');
  const [search, setSearch] = useState('');
  const [friends, setFriends] = useState<Friendship[]>([]);
  const [pending, setPending] = useState<Friendship[]>([]);
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({});
  const [sentRequests, setSentRequests] = useState<Set<string>>(new Set());

  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchFriendships = useCallback(async () => {
    if (!user?.id) return;

    const { data } = await supabase
      .from('friendships')
      .select(`
        id, requester_id, addressee_id, status,
        requester_profile:user_profiles!friendships_requester_id_fkey(id, username, display_name),
        addressee_profile:user_profiles!friendships_addressee_id_fkey(id, username, display_name)
      `)
      .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`)
      .in('status', ['accepted', 'pending'])
      .order('created_at', { ascending: false });

    if (!data) return;

    const acceptedList: Friendship[] = [];
    const pendingList: Friendship[] = [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const row of data as any[]) {
      const isRequester = row.requester_id === user.id;
      const profile: UserProfile = isRequester ? row.addressee_profile : row.requester_profile;
      if (!profile) continue;

      const entry: Friendship = {
        id: row.id,
        requester_id: row.requester_id,
        addressee_id: row.addressee_id,
        status: row.status,
        profile,
      };

      if (row.status === 'accepted') {
        acceptedList.push(entry);
      } else if (row.status === 'pending') {
        pendingList.push(entry);
      }
    }

    setFriends(acceptedList);
    setPending(pendingList);
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) { setLoading(false); return; }
    fetchFriendships().finally(() => setLoading(false));
  }, [fetchFriendships, user?.id]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchFriendships();
    setRefreshing(false);
  }, [fetchFriendships]);

  useEffect(() => {
    if (!search.trim()) {
      setSearchResults([]);
      return;
    }
    if (searchTimer.current) clearTimeout(searchTimer.current);
    setSearchLoading(true);
    searchTimer.current = setTimeout(async () => {
      const q = search.trim().toLowerCase().replace(/^@/, '');
      const { data } = await supabase
        .from('user_profiles')
        .select('id, username, display_name')
        .or(`username.ilike.%${q}%,display_name.ilike.%${q}%`)
        .neq('id', user?.id ?? '')
        .limit(20);
      setSearchResults((data as UserProfile[]) ?? []);
      setSearchLoading(false);
    }, 400);
  }, [search, user?.id]);

  const haptic = useCallback(() => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const handleAddFriend = useCallback(async (targetId: string) => {
    if (!user?.id) return;
    haptic();
    setActionLoading((p) => ({ ...p, [targetId]: true }));
    await supabase.from('friendships').insert({
      requester_id: user.id,
      addressee_id: targetId,
    });
    setSentRequests((p) => new Set(p).add(targetId));
    setActionLoading((p) => ({ ...p, [targetId]: false }));
  }, [user?.id, haptic]);

  const handleAccept = useCallback(async (friendshipId: string) => {
    haptic();
    setActionLoading((p) => ({ ...p, [friendshipId]: true }));
    await supabase
      .from('friendships')
      .update({ status: 'accepted', updated_at: new Date().toISOString() })
      .eq('id', friendshipId);
    await fetchFriendships();
    setActionLoading((p) => ({ ...p, [friendshipId]: false }));
  }, [haptic, fetchFriendships]);

  const handleDecline = useCallback(async (friendshipId: string) => {
    haptic();
    setActionLoading((p) => ({ ...p, [friendshipId]: true }));
    await supabase
      .from('friendships')
      .update({ status: 'declined', updated_at: new Date().toISOString() })
      .eq('id', friendshipId);
    await fetchFriendships();
    setActionLoading((p) => ({ ...p, [friendshipId]: false }));
  }, [haptic, fetchFriendships]);

  const handleUnfriend = useCallback(async (friendshipId: string) => {
    haptic();
    setActionLoading((p) => ({ ...p, [friendshipId]: true }));
    await supabase.from('friendships').delete().eq('id', friendshipId);
    await fetchFriendships();
    setActionLoading((p) => ({ ...p, [friendshipId]: false }));
  }, [haptic, fetchFriendships]);

  const friendIds = useMemo(() => new Set(friends.map((f) => f.profile.id)), [friends]);
  const pendingIds = useMemo(() => new Set(pending.map((f) => f.profile.id)), [pending]);

  const isSearching = search.trim().length > 0;

  const renderSearchResult = (profile: UserProfile) => {
    const alreadyFriend = friendIds.has(profile.id);
    const alreadyPending = pendingIds.has(profile.id) || sentRequests.has(profile.id);
    const isLoading = actionLoading[profile.id];
    const initials = getInitials(profile.display_name, profile.username);

    return (
      <View key={profile.id} style={styles.personRow}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.personInfo}>
          <Text style={styles.personName}>{profile.display_name || profile.username}</Text>
          <Text style={styles.personUsername}>@{profile.username}</Text>
        </View>
        {alreadyFriend ? (
          <Text style={styles.sentText}>Friends</Text>
        ) : alreadyPending ? (
          <Text style={styles.sentText}>Sent</Text>
        ) : isLoading ? (
          <ActivityIndicator size="small" color={ACCENT} />
        ) : (
          <TouchableOpacity style={styles.addBtn} onPress={() => void handleAddFriend(profile.id)} activeOpacity={0.8}>
            <Text style={styles.addText}>Add</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderFriend = (f: Friendship) => {
    const initials = getInitials(f.profile.display_name, f.profile.username);
    const isLoading = actionLoading[f.id];
    return (
      <View key={f.id} style={styles.personRow}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.personInfo}>
          <Text style={styles.personName}>{f.profile.display_name || f.profile.username}</Text>
          <Text style={styles.personUsername}>@{f.profile.username}</Text>
        </View>
        {isLoading ? (
          <ActivityIndicator size="small" color={ACCENT} />
        ) : (
          <TouchableOpacity style={styles.unfriendBtn} onPress={() => void handleUnfriend(f.id)} activeOpacity={0.8}>
            <Text style={styles.unfriendText}>Remove</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderPendingItem = (f: Friendship) => {
    const isIncoming = f.addressee_id === user?.id;
    const initials = getInitials(f.profile.display_name, f.profile.username);
    const isLoading = actionLoading[f.id];
    return (
      <View key={f.id} style={styles.personRow}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.personInfo}>
          <Text style={styles.personName}>{f.profile.display_name || f.profile.username}</Text>
          <Text style={styles.personUsername}>
            {isIncoming ? 'Wants to connect' : 'Request sent'}
          </Text>
        </View>
        {isLoading ? (
          <ActivityIndicator size="small" color={ACCENT} />
        ) : isIncoming ? (
          <View style={styles.actionBtns}>
            <TouchableOpacity style={styles.acceptBtn} onPress={() => void handleAccept(f.id)} activeOpacity={0.8}>
              <Text style={styles.acceptText}>Accept</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.declineBtn} onPress={() => void handleDecline(f.id)} activeOpacity={0.8}>
              <Text style={styles.declineText}>Decline</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.pendingChip}>
            <Text style={styles.pendingText}>Pending</Text>
          </View>
        )}
      </View>
    );
  };

  const pendingIncoming = pending.filter((f) => f.addressee_id === user?.id);
  const pendingOutgoing = pending.filter((f) => f.requester_id === user?.id);
  const allPending = [...pendingIncoming, ...pendingOutgoing];

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={theme.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Friends</Text>
        </View>

        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={theme.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by username or name..."
            placeholderTextColor={theme.textMuted}
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchLoading && <ActivityIndicator size="small" color={ACCENT} />}
        </View>

        {!isSearching && (
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tab, tab === 'friends' && styles.tabActive]}
              onPress={() => setTab('friends')}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, tab === 'friends' && styles.tabTextActive]}>
                Friends {friends.length > 0 ? `(${friends.length})` : ''}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, tab === 'pending' && styles.tabActive]}
              onPress={() => setTab('pending')}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, tab === 'pending' && styles.tabTextActive]}>
                Pending {pendingIncoming.length > 0 ? `(${pendingIncoming.length})` : ''}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={!isSearching ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ACCENT} /> : undefined}
        >
          {isSearching ? (
            searchResults.length === 0 && !searchLoading ? (
              <View style={styles.centerWrap}>
                <Text style={styles.emptyText}>No users found</Text>
              </View>
            ) : (
              searchResults.map(renderSearchResult)
            )
          ) : tab === 'friends' ? (
            loading ? (
              <View style={styles.centerWrap}>
                <ActivityIndicator color={ACCENT} />
              </View>
            ) : friends.length === 0 ? (
              <View style={styles.centerWrap}>
                <Text style={styles.emptyText}>No friends yet</Text>
                <Text style={[styles.emptyText, { marginTop: 4 }]}>Search above to find people</Text>
              </View>
            ) : (
              friends.map(renderFriend)
            )
          ) : (
            loading ? (
              <View style={styles.centerWrap}>
                <ActivityIndicator color={ACCENT} />
              </View>
            ) : allPending.length === 0 ? (
              <View style={styles.centerWrap}>
                <Text style={styles.emptyText}>No pending requests</Text>
              </View>
            ) : (
              allPending.map(renderPendingItem)
            )
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
