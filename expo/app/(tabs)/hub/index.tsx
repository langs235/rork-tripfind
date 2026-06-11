import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';

// ── Constants ────────────────────────────────────────────────────────────────
const ACCENT        = '#6C63FF';
const SUCCESS       = '#00D4A0';
const TEXT_PRIMARY  = '#F0EEFF';
const TEXT_DIM      = 'rgba(167,139,250,0.55)';
const TEXT_MUTED    = 'rgba(167,139,250,0.45)';
const SEPARATOR_CLR = 'rgba(108,99,255,0.12)';

const FRIEND_COLORS = [
  { bg: 'rgba(0,212,160,0.1)',   border: 'rgba(0,212,160,0.25)',   text: '#00D4A0' },
  { bg: 'rgba(255,149,0,0.1)',   border: 'rgba(255,149,0,0.25)',   text: '#FF9500' },
  { bg: 'rgba(167,139,250,0.1)', border: 'rgba(167,139,250,0.25)', text: '#a78bfa' },
  { bg: 'rgba(108,99,255,0.1)',  border: 'rgba(108,99,255,0.25)',  text: '#6C63FF' },
  { bg: 'rgba(255,59,48,0.08)',  border: 'rgba(255,59,48,0.2)',    text: 'rgba(255,59,48,0.7)' },
];

const CAT_CONFIG: Record<string, { stripe: string; pillBg: string; pillBorder: string; pillText: string; label: string }> = {
  doable: { stripe: '#00D4A0',             pillBg: 'rgba(0,212,160,0.1)',   pillBorder: 'rgba(0,212,160,0.2)',   pillText: '#00D4A0', label: 'Doable' },
  almost: { stripe: '#a78bfa',             pillBg: 'rgba(167,139,250,0.1)', pillBorder: 'rgba(167,139,250,0.2)', pillText: '#a78bfa', label: 'Almost' },
  idea:   { stripe: '#FF9500',             pillBg: 'rgba(255,149,0,0.1)',   pillBorder: 'rgba(255,149,0,0.2)',   pillText: '#FF9500', label: 'Ideas'  },
  dream:  { stripe: 'rgba(108,99,255,0.5)', pillBg: 'rgba(108,99,255,0.1)', pillBorder: 'rgba(108,99,255,0.2)', pillText: '#6C63FF', label: 'Dream'  },
};

// Common country-name → ISO-2 lookup for flag emojis
const COUNTRY_ISO: Record<string, string> = {
  'thailand': 'TH', 'japan': 'JP', 'france': 'FR', 'italy': 'IT',
  'spain': 'ES', 'portugal': 'PT', 'greece': 'GR', 'turkey': 'TR',
  'morocco': 'MA', 'indonesia': 'ID', 'bali': 'ID', 'vietnam': 'VN',
  'philippines': 'PH', 'mexico': 'MX', 'brazil': 'BR', 'argentina': 'AR',
  'colombia': 'CO', 'peru': 'PE', 'usa': 'US', 'united states': 'US',
  'uk': 'GB', 'united kingdom': 'GB', 'germany': 'DE', 'netherlands': 'NL',
  'czech republic': 'CZ', 'austria': 'AT', 'switzerland': 'CH',
  'croatia': 'HR', 'montenegro': 'ME', 'albania': 'AL', 'serbia': 'RS',
  'bulgaria': 'BG', 'romania': 'RO', 'hungary': 'HU', 'poland': 'PL',
  'iceland': 'IS', 'norway': 'NO', 'sweden': 'SE', 'denmark': 'DK',
  'finland': 'FI', 'ireland': 'IE', 'belgium': 'BE', 'maldives': 'MV',
  'sri lanka': 'LK', 'india': 'IN', 'nepal': 'NP', 'singapore': 'SG',
  'malaysia': 'MY', 'taiwan': 'TW', 'south korea': 'KR', 'china': 'CN',
  'egypt': 'EG', 'kenya': 'KE', 'south africa': 'ZA', 'tanzania': 'TZ',
  'australia': 'AU', 'new zealand': 'NZ', 'canada': 'CA', 'costa rica': 'CR',
  'cuba': 'CU', 'dominican republic': 'DO', 'jamaica': 'JM', 'cambodia': 'KH',
  'laos': 'LA', 'myanmar': 'MM', 'bhutan': 'BT', 'georgia': 'GE',
  'jordan': 'JO', 'oman': 'OM', 'uae': 'AE', 'united arab emirates': 'AE',
  'dubai': 'AE', 'israel': 'IL', 'cyprus': 'CY', 'malta': 'MT',
  'scotland': 'GB', 'wales': 'GB', 'england': 'GB',
};

// ── Helpers ──────────────────────────────────────────────────────────────────
function getInitials(fullName: string | undefined, email: string | undefined): string {
  if (fullName?.trim()) {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    if (parts[0]) return parts[0][0].toUpperCase();
  }
  if (email) return email[0].toUpperCase();
  return '?';
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 12)  return 'good morning';
  if (h >= 12 && h < 18) return 'good afternoon';
  return 'good evening';
}

function getFlag(countryName: string): string {
  const iso = COUNTRY_ISO[countryName.toLowerCase().trim()];
  if (!iso) return '✈️';
  const offset = 0x1F1E6 - 0x41;
  return Array.from(iso.toUpperCase())
    .map(c => String.fromCodePoint(c.charCodeAt(0) + offset))
    .join('');
}

function getRelativeDate(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7)  return `${days} days ago`;
  if (days < 14) return 'last week';
  return `${Math.floor(days / 7)} weeks ago`;
}

function extractDays(fmt: string | null | undefined): string | null {
  if (!fmt) return null;
  const m = fmt.match(/(\d+(?:-\d+)?)\s*d/i);
  if (m) return `${m[1]}d`;
  if (/weekend/i.test(fmt)) return '2-3d';
  return null;
}

// ── Types ────────────────────────────────────────────────────────────────────
interface ProfileData { username: string; display_name: string | null; bio: string | null }
interface FriendData  { friendshipId: string; userId: string; username: string; displayName: string | null }
interface TripData    { id: string; destination_name: string; destination_country: string; category: string; estimated_min_price: number | null; estimated_max_price: number | null; best_trip_format: string | null; created_at: string }
interface Stats       { trips: number; friends: number; groups: number }

// ── DM helpers ───────────────────────────────────────────────────────────────
async function createNewDM(userId: string, friendId: string): Promise<string | null> {
  const { data: conv } = await supabase
    .from('conversations')
    .insert({ type: 'dm', created_by: userId })
    .select('id')
    .single();
  if (!conv) return null;
  await supabase.from('conversation_members').insert([
    { conversation_id: conv.id, user_id: userId },
    { conversation_id: conv.id, user_id: friendId },
  ]);
  return conv.id;
}

async function getOrCreateDM(userId: string, friendId: string): Promise<string | null> {
  try {
    const { data: myMembers } = await supabase
      .from('conversation_members')
      .select('conversation_id')
      .eq('user_id', userId);
    const myIds = myMembers?.map(m => (m as { conversation_id: string }).conversation_id) ?? [];
    if (!myIds.length) return createNewDM(userId, friendId);

    const { data: friendMembers } = await supabase
      .from('conversation_members')
      .select('conversation_id')
      .eq('user_id', friendId)
      .in('conversation_id', myIds);
    const sharedIds = friendMembers?.map(m => (m as { conversation_id: string }).conversation_id) ?? [];
    if (!sharedIds.length) return createNewDM(userId, friendId);

    const { data: convs } = await supabase
      .from('conversations')
      .select('id')
      .in('id', sharedIds)
      .eq('type', 'dm')
      .limit(1);
    if (convs?.[0]) return (convs[0] as { id: string }).id;
    return createNewDM(userId, friendId);
  } catch {
    return null;
  }
}

// ── Component ────────────────────────────────────────────────────────────────
export default function HubScreen() {
  const router  = useRouter();
  const { user } = useAuth();
  const { theme } = useTheme();
  const insets  = useSafeAreaInsets();

  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [friends,     setFriends]     = useState<FriendData[]>([]);
  const [trips,       setTrips]       = useState<TripData[]>([]);
  const [stats,       setStats]       = useState<Stats>({ trips: 0, friends: 0, groups: 0 });
  const [hasUnread,   setHasUnread]   = useState(false);
  const [loading,     setLoading]     = useState(true);

  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // ── Data fetch ────────────────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    if (!user?.id) return;
    const uid = user.id;

    try {
      const [
        profileRes,
        tripsRes,
        friendshipsRes,
        membersRes,
        friendProfilesRes,
      ] = await Promise.all([
        supabase
          .from('user_profiles')
          .select('username, display_name, bio')
          .eq('id', uid)
          .maybeSingle(),
        supabase
          .from('reality_checks')
          .select('id, destination_name, destination_country, category, estimated_min_price, estimated_max_price, best_trip_format, created_at')
          .eq('user_id', uid)
          .order('created_at', { ascending: false })
          .limit(3),
        supabase
          .from('friendships')
          .select('id, requester_id, addressee_id')
          .or(`requester_id.eq.${uid},addressee_id.eq.${uid}`)
          .eq('status', 'accepted'),
        supabase
          .from('conversation_members')
          .select('conversation_id, last_read_at, conversations!inner(type)')
          .eq('user_id', uid),
        // Fetch profiles for friends (we'll resolve after friendships)
        supabase
          .from('friendships')
          .select(`
            id, requester_id, addressee_id,
            rp:user_profiles!friendships_requester_id_fkey(id, username, display_name),
            ap:user_profiles!friendships_addressee_id_fkey(id, username, display_name)
          `)
          .or(`requester_id.eq.${uid},addressee_id.eq.${uid}`)
          .eq('status', 'accepted')
          .limit(20),
      ]);

      // Profile
      if (profileRes.data) {
        setProfileData(profileRes.data as ProfileData);
      }

      // Trips
      setTrips((tripsRes.data ?? []) as TripData[]);

      // Stats
      const friendCount = (friendshipsRes.data ?? []).length;
      const tripCount   = (tripsRes.data ?? []).length;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const allMembers = (membersRes.data ?? []) as any[];
      const groupCount = allMembers.filter(m => m.conversations?.type === 'group').length;

      // Unread check
      const memberMap: Record<string, string> = {};
      for (const m of allMembers) {
        memberMap[m.conversation_id] = m.last_read_at;
      }
      const convIds = Object.keys(memberMap);
      let unread = false;
      if (convIds.length > 0) {
        const { data: recentMsgs } = await supabase
          .from('messages')
          .select('conversation_id, created_at')
          .in('conversation_id', convIds)
          .neq('sender_id', uid)
          .order('created_at', { ascending: false })
          .limit(30);
        unread = (recentMsgs ?? []).some(m => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const msg = m as any;
          const lastRead = memberMap[msg.conversation_id];
          return lastRead && new Date(msg.created_at) > new Date(lastRead);
        });
      }
      setHasUnread(unread);

      // Full trip count (not capped at 3)
      const { count: fullTripCount } = await supabase
        .from('reality_checks')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', uid);

      setStats({ trips: fullTripCount ?? tripCount, friends: friendCount, groups: groupCount });

      // Friends with profiles
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mapped: FriendData[] = ((friendProfilesRes.data ?? []) as any[]).map(f => {
        const isReq = f.requester_id === uid;
        const profile = isReq ? f.ap : f.rp;
        if (!profile) return null;
        return {
          friendshipId: f.id,
          userId: profile.id,
          username: profile.username,
          displayName: profile.display_name,
        };
      }).filter(Boolean) as FriendData[];
      setFriends(mapped);

    } catch {
      // Graceful — show zeros / empty states
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) { setLoading(false); return; }
    fetchAll().finally(() => setLoading(false));
  }, [fetchAll, user?.id]);

  // ── Real-time unread subscription ─────────────────────────────────────────
  useEffect(() => {
    if (!user?.id) return;
    const ch = supabase
      .channel(`hub-profile-unread-${user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => {
        void fetchAll();
      })
      .subscribe();
    channelRef.current = ch;
    return () => { void supabase.removeChannel(ch); };
  }, [user?.id, fetchAll]);

  // ── Derived values ────────────────────────────────────────────────────────
  const initials    = getInitials(user?.fullName, user?.email);
  const greeting    = getGreeting();
  const displayName = user?.fullName?.trim() || user?.email?.split('@')[0] || 'Traveller';
  const handle      = profileData?.username ? `@${profileData.username}` : (user?.email ? `@${user.email.split('@')[0]}` : '');

  const bioText = profileData?.bio
    ? profileData.bio
    : `${user?.location || 'Traveller'} · ${stats.trips} trip${stats.trips !== 1 ? 's' : ''} planned`;

  // ── Friend tap → DM ───────────────────────────────────────────────────────
  const handleFriendTap = useCallback(async (friend: FriendData) => {
    if (!user?.id) return;
    const convId = await getOrCreateDM(user.id, friend.userId);
    if (!convId) { Alert.alert('Could not open conversation'); return; }
    router.push({
      pathname: '/(tabs)/hub/conversation',
      params: { id: convId, name: friend.displayName || friend.username },
    });
  }, [user?.id, router]);

  // ── Render helpers ────────────────────────────────────────────────────────
  const renderFriendItem = ({ item, index }: { item: FriendData; index: number }) => {
    const clr = FRIEND_COLORS[index % FRIEND_COLORS.length];
    const ini = getInitials(item.displayName ?? undefined, item.username);
    return (
      <TouchableOpacity
        style={styles.friendItem}
        onPress={() => void handleFriendTap(item)}
        activeOpacity={0.8}
      >
        <View style={[styles.friendCircle, { backgroundColor: clr.bg, borderColor: clr.border }]}>
          <Text style={[styles.friendInitials, { color: clr.text }]}>{ini}</Text>
        </View>
        <Text style={styles.friendName} numberOfLines={1}>{item.displayName || item.username}</Text>
      </TouchableOpacity>
    );
  };

  const renderInviteItem = () => (
    <TouchableOpacity
      style={styles.friendItem}
      onPress={() => router.push('/(tabs)/hub/friends')}
      activeOpacity={0.8}
    >
      <View style={styles.inviteCircle}>
        <Ionicons name="add-outline" size={18} color="rgba(108,99,255,0.4)" />
      </View>
      <Text style={styles.inviteLabel}>invite</Text>
    </TouchableOpacity>
  );

  const renderTripCard = (trip: TripData) => {
    const cat   = CAT_CONFIG[trip.category] ?? CAT_CONFIG.idea;
    const flag  = getFlag(trip.destination_country);
    const price = trip.estimated_min_price != null
      ? (trip.estimated_max_price != null
        ? `€${trip.estimated_min_price}–${trip.estimated_max_price}`
        : `€${trip.estimated_min_price}`)
      : null;
    const dur   = extractDays(trip.best_trip_format);
    const meta  = [price, dur ? `${dur}` : null].filter(Boolean).join(' · ');

    return (
      <TouchableOpacity
        key={trip.id}
        style={styles.tripCard}
        onPress={() => router.push({ pathname: '/(tabs)/trips', params: { highlight: trip.id } })}
        activeOpacity={0.8}
      >
        {/* Accent stripe */}
        <View style={[styles.tripStripe, { backgroundColor: cat.stripe }]} />

        {/* Flag */}
        <Text style={styles.tripFlag}>{flag}</Text>

        {/* Body */}
        <View style={styles.tripBody}>
          <Text style={styles.tripDest} numberOfLines={1}>{trip.destination_name}</Text>
          <View style={styles.tripMetaRow}>
            <View style={[styles.catPill, { backgroundColor: cat.pillBg, borderColor: cat.pillBorder }]}>
              <Text style={[styles.catPillText, { color: cat.pillText }]}>{cat.label}</Text>
            </View>
            {meta ? <Text style={styles.tripMetaText}>{meta}</Text> : null}
          </View>
        </View>

        {/* Right column */}
        <View style={styles.tripRight}>
          <TouchableOpacity
            style={styles.shareBtn}
            onPress={() => Alert.alert('Share', 'Trip sharing to groups coming soon.')}
            activeOpacity={0.8}
          >
            <Ionicons name="share-outline" size={13} color="rgba(108,99,255,0.7)" />
          </TouchableOpacity>
          <Text style={styles.tripDate}>{getRelativeDate(trip.created_at)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  // ── Main render ───────────────────────────────────────────────────────────
  return (
    <View style={styles.root}>
      {/* Ambient orbs */}
      <View style={styles.orb1} />
      <View style={styles.orb2} />

      {/* Status bar spacer */}
      <View style={{ height: insets.top + 8 }} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      >
        {/* ── Hero ──────────────────────────────────────────────────── */}
        <View style={styles.hero}>
          {/* Top row */}
          <View style={styles.heroTopRow}>
            {/* Left: avatar + name */}
            <View style={styles.heroLeft}>
              <View style={styles.avatarWrap}>
                <Text style={styles.avatarText}>{initials}</Text>
                <View style={styles.onlineDot} />
              </View>
              <View style={styles.nameBlock}>
                <Text style={styles.greetingText}>{greeting} ✦</Text>
                <Text style={styles.displayNameText} numberOfLines={1}>{displayName}</Text>
                {handle ? <Text style={styles.handleText}>{handle}</Text> : null}
              </View>
            </View>

            {/* Right: icon buttons */}
            <View style={styles.heroRight}>
              <TouchableOpacity
                style={styles.settingsBtn}
                onPress={() => router.push('/(tabs)/hub/settings')}
                activeOpacity={0.7}
              >
                <Ionicons name="settings-outline" size={18} color="rgba(240,238,255,0.6)" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.messagesBtn}
                onPress={() => router.push('/(tabs)/hub/messages')}
                activeOpacity={0.7}
              >
                <Ionicons name="chatbubble-ellipses-outline" size={18} color={ACCENT} />
                {hasUnread && <View style={styles.unreadDot} />}
              </TouchableOpacity>
            </View>
          </View>

          {/* Bio */}
          <Text style={styles.bioText}>{bioText}</Text>
        </View>

        {/* ── Stats Band ────────────────────────────────────────────── */}
        {loading ? (
          <View style={styles.statsLoading}>
            <ActivityIndicator size="small" color={ACCENT} />
          </View>
        ) : (
          <View style={styles.statsBand}>
            <StatCell label="TRIPS"   value={stats.trips}   valueColor={TEXT_PRIMARY} />
            <View style={styles.statSep} />
            <StatCell label="FRIENDS" value={stats.friends} valueColor={TEXT_PRIMARY} />
            <View style={styles.statSep} />
            <StatCell label="GROUPS"  value={stats.groups}  valueColor={TEXT_PRIMARY} />
          </View>

        )}

        {/* ── Friends ───────────────────────────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>FRIENDS</Text>
            <TouchableOpacity
              style={styles.sectionAction}
              onPress={() => router.push('/(tabs)/hub/friends')}
              activeOpacity={0.7}
            >
              <Ionicons name="person-add-outline" size={14} color={ACCENT} />
              <Text style={styles.sectionActionText}> Add</Text>
            </TouchableOpacity>
          </View>

          {friends.length === 0 ? (
            <View style={styles.emptyFriends}>
              <Text style={styles.emptyText}>Add friends to plan trips together</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/hub/friends')} activeOpacity={0.7}>
                <Text style={styles.emptyActionText}>Find friends →</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={friends}
              keyExtractor={item => item.friendshipId}
              renderItem={renderFriendItem}
              ListFooterComponent={renderInviteItem}
              contentContainerStyle={{ paddingRight: 4 }}
            />
          )}
        </View>

        {/* ── My Trips ──────────────────────────────────────────────── */}
        <View style={[styles.section, { marginBottom: 0 }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>MY TRIPS</Text>
            <TouchableOpacity
              style={styles.sectionAction}
              onPress={() => router.push('/(tabs)/trips')}
              activeOpacity={0.7}
            >
              <Text style={styles.sectionActionText}>see all</Text>
              <Ionicons name="chevron-forward" size={13} color={ACCENT} />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.tripsLoading}>
              <ActivityIndicator size="small" color={ACCENT} />
            </View>
          ) : trips.length === 0 ? (
            <View style={styles.emptyTrips}>
              <Text style={styles.emptyText}>No trips yet — go find one</Text>
              <TouchableOpacity
                style={styles.emptyActionBtn}
                onPress={() => router.push('/(tabs)/find')}
                activeOpacity={0.7}
              >
                <Text style={styles.emptyActionBtnText}>Explore destinations →</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.tripsList}>
              {trips.map(renderTripCard)}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

// ── StatCell sub-component ────────────────────────────────────────────────────
function StatCell({ label, value, valueColor }: { label: string; value: number; valueColor: string }) {
  return (
    <View style={styles.statCell}>
      <Text style={[styles.statValue, { color: valueColor }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#07070D' },

  orb1: {
    position: 'absolute', top: -60, right: -30,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(108,99,255,0.10)',
  },
  orb2: {
    position: 'absolute', top: 220, left: -80,
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(0,212,160,0.06)',
  },

  // ── Hero
  hero: { paddingHorizontal: 22, paddingTop: 4, marginBottom: 20 },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroLeft: { flexDirection: 'row', gap: 14, alignItems: 'flex-start', flex: 1 },

  avatarWrap: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: 'rgba(108,99,255,0.2)',
    borderWidth: 2, borderColor: 'rgba(108,99,255,0.4)',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: TEXT_PRIMARY, fontSize: 20, fontWeight: '800' },
  onlineDot: {
    position: 'absolute', bottom: 2, right: 2,
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: SUCCESS, borderWidth: 2, borderColor: '#07070D',
  },

  nameBlock: { flex: 1, paddingTop: 2 },
  greetingText: { color: TEXT_DIM, fontSize: 12, fontWeight: '500', letterSpacing: 0.3, marginBottom: 1 },
  displayNameText: { color: TEXT_PRIMARY, fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  handleText: { color: 'rgba(108,99,255,0.7)', fontSize: 12, fontWeight: '500', marginTop: 2 },

  heroRight: { flexDirection: 'row', gap: 8, marginTop: 4 },
  settingsBtn: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  messagesBtn: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(108,99,255,0.15)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
  },
  unreadDot: {
    position: 'absolute', top: 6, right: 6,
    width: 7, height: 7, borderRadius: 3.5,
    backgroundColor: '#FF3B30', borderWidth: 1.5, borderColor: '#07070D',
  },

  bioText: { color: 'rgba(167,139,250,0.5)', fontSize: 12, lineHeight: 18, marginTop: 14 },

  // ── Stats
  statsLoading: { height: 78, alignItems: 'center', justifyContent: 'center', marginHorizontal: 22, marginBottom: 20 },
  statsBand: {
    flexDirection: 'row',
    marginHorizontal: 22, marginBottom: 20,
    borderWidth: 1, borderColor: SEPARATOR_CLR, borderRadius: 18,
    overflow: 'hidden',
  },
  statCell: { flex: 1, alignItems: 'center', paddingVertical: 14, paddingHorizontal: 8 },
  statValue: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  statLabel: { color: TEXT_MUTED, fontSize: 10, fontWeight: '500', letterSpacing: 0.4, marginTop: 3 },
  statSep: {
    width: 1, backgroundColor: SEPARATOR_CLR,
    marginVertical: '20%',
  },

  // ── Section
  section: { paddingHorizontal: 22, marginBottom: 22 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionLabel: { color: 'rgba(240,238,255,0.35)', fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  sectionAction: { flexDirection: 'row', alignItems: 'center' },
  sectionActionText: { color: ACCENT, fontSize: 12, fontWeight: '600' },

  // ── Friends
  friendItem: { alignItems: 'center', width: 60, marginRight: 10, gap: 5 },
  friendCircle: {
    width: 50, height: 50, borderRadius: 25,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1,
  },
  friendInitials: { fontSize: 13, fontWeight: '700' },
  friendName: { color: TEXT_DIM, fontSize: 10, maxWidth: 52, textAlign: 'center' },
  inviteCircle: {
    width: 50, height: 50, borderRadius: 25,
    borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(108,99,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
  },
  inviteLabel: { color: 'rgba(108,99,255,0.35)', fontSize: 10 },
  emptyFriends: { alignItems: 'center', paddingVertical: 12, gap: 8 },
  emptyText: { color: 'rgba(167,139,250,0.4)', fontSize: 12, textAlign: 'center' },
  emptyActionText: { color: ACCENT, fontSize: 13, fontWeight: '600' },

  // ── Trips
  tripsLoading: { paddingVertical: 24, alignItems: 'center' },
  tripsList: { gap: 8 },
  tripCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, paddingLeft: 14, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
  },
  tripStripe: {
    position: 'absolute', left: 0, top: 0, bottom: 0,
    width: 3, borderRadius: 3,
  },
  tripFlag: { fontSize: 26, width: 40, textAlign: 'center', flexShrink: 0 },
  tripBody: { flex: 1, minWidth: 0 },
  tripDest: { color: TEXT_PRIMARY, fontSize: 14, fontWeight: '700', letterSpacing: -0.2 },
  tripMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  catPill: {
    paddingHorizontal: 7, paddingVertical: 2, borderRadius: 20, borderWidth: 1,
  },
  catPillText: { fontSize: 10, fontWeight: '600' },
  tripMetaText: { color: 'rgba(167,139,250,0.4)', fontSize: 10 },
  tripRight: { alignItems: 'flex-end', gap: 6, flexShrink: 0 },
  shareBtn: {
    width: 28, height: 28, borderRadius: 9,
    backgroundColor: 'rgba(108,99,255,0.1)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  tripDate: { color: 'rgba(167,139,250,0.3)', fontSize: 9, fontWeight: '500' },

  emptyTrips: { paddingVertical: 24, alignItems: 'center', gap: 12 },
  emptyActionBtn: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12,
    backgroundColor: 'rgba(108,99,255,0.1)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.25)',
  },
  emptyActionBtnText: { color: '#a78bfa', fontSize: 13, fontWeight: '600' },
});
