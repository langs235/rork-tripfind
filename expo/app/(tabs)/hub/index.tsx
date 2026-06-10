import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Animated,
  Dimensions,
  Share,
  Alert,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Theme } from '@/lib/theme';
import CreateGroupModal from '@/components/CreateGroupModal';

const ACCENT = '#6C63FF';
const SUCCESS = '#00D4A0';
const { width: W } = Dimensions.get('window');

interface GroupTrip {
  id: string;
  destination_name: string;
  created_at: string;
}

interface Group {
  id: string;
  name: string;
  invite_code: string;
  member_count: number;
  created_at: string;
  group_trips: GroupTrip[];
}

const HOW_IT_WORKS = [
  { num: '1', text: 'Create a group and invite your travel crew' },
  { num: '2', text: 'Share a checked trip from your Doable or Almost list' },
  { num: '3', text: "Everyone votes — TripFind finds your group's best match" },
];

function GroupCard({
  group,
  onOpen,
  animVal,
  theme,
}: {
  group: Group;
  onOpen: (g: Group) => void;
  animVal: Animated.Value;
  theme: Theme;
}) {
  const initials = group.name.slice(0, 2).toUpperCase();
  const translateY = animVal.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });
  const tripCount = group.group_trips?.length ?? 0;

  return (
    <Animated.View style={{ opacity: animVal, transform: [{ translateY }], marginBottom: 12 }}>
      <TouchableOpacity
        style={[styles.groupCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}
        onPress={() => onOpen(group)}
        activeOpacity={0.82}
      >
        <View style={styles.cardTopRow}>
          <Text style={[styles.groupName, { color: theme.textPrimary }]} numberOfLines={1}>{group.name}</Text>
          <View style={styles.memberChip}>
            <Text style={styles.memberChipText}>
              {group.member_count} {group.member_count === 1 ? 'member' : 'members'}
            </Text>
          </View>
        </View>

        <Text style={[styles.tripCount, { color: theme.textMuted }]}>
          {tripCount > 0 ? `${tripCount} trip${tripCount > 1 ? 's' : ''} shared` : 'No trips yet'}
        </Text>

        <View style={styles.cardBottomRow}>
          <View style={styles.avatarsWrap}>
            <View style={[styles.avatar, { backgroundColor: theme.iconWrapBg, borderColor: theme.background }]}>
              <Text style={[styles.avatarText, { color: theme.textPrimary }]}>{initials}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.viewGroupBtn} onPress={() => onOpen(group)} activeOpacity={0.8}>
            <Text style={styles.viewGroupBtnText}>View group</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.background },
    orb1: {
      position: 'absolute', width: 300, height: 300, borderRadius: 150,
      backgroundColor: theme.orb1, top: -80, right: -60,
    },
    orb2: {
      position: 'absolute', width: 200, height: 200, borderRadius: 100,
      backgroundColor: theme.orb2, bottom: 200, left: -40,
    },
    header: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      paddingHorizontal: 24, paddingBottom: 8,
    },
    headerTitle: { fontSize: 26, fontWeight: '800', color: theme.textPrimary, letterSpacing: -0.5 },
    profileBtn: {
      width: 36, height: 36, borderRadius: 12,
      alignItems: 'center', justifyContent: 'center',
      backgroundColor: theme.cardBg,
      borderWidth: 1, borderColor: theme.cardBorder,
    },
    scroll: { flex: 1 },
    scrollContent: { paddingHorizontal: 20, paddingTop: 16 },
    actionsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
    createBtn: {
      flex: 1, height: 50, borderRadius: 16, overflow: 'hidden',
      shadowColor: ACCENT,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.4, shadowRadius: 20, elevation: 6,
    },
    createBtnGradient: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
    createBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
    inviteBtn: {
      flex: 1, height: 50, borderRadius: 16,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
      backgroundColor: 'rgba(108,99,255,0.1)',
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
    },
    inviteBtnText: { fontSize: 14, fontWeight: '600', color: '#a78bfa' },
    bannerWrap: { marginBottom: 20 },
    banner: {
      flexDirection: 'row', alignItems: 'center', gap: 12,
      padding: 12, paddingHorizontal: 16, borderRadius: 16,
      backgroundColor: 'rgba(0,212,160,0.07)',
      borderWidth: 1, borderColor: 'rgba(0,212,160,0.18)',
      overflow: 'hidden',
    },
    bannerShine: { position: 'absolute', top: 0, bottom: 0, width: W * 0.6 },
    bannerIconWrap: {
      width: 36, height: 36, borderRadius: 11,
      alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'rgba(0,212,160,0.15)',
    },
    bannerTextWrap: { flex: 1 },
    bannerTitle: { fontSize: 13, fontWeight: '700', color: '#fff', marginBottom: 2 },
    bannerSub: { fontSize: 11, color: 'rgba(0,212,160,0.7)' },
    centerWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
    emptyWrap: { alignItems: 'center', paddingTop: 32, paddingHorizontal: 8 },
    emptyIconOuter: { width: 120, height: 120, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
    emptyIconInner: {
      width: 80, height: 80, borderRadius: 24,
      alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'rgba(108,99,255,0.1)',
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.2)',
    },
    ring1: {
      position: 'absolute', width: 100, height: 100, borderRadius: 34,
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.12)',
    },
    ring2: {
      position: 'absolute', width: 120, height: 120, borderRadius: 44,
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.06)',
    },
    emptyTitle: {
      fontSize: 20, fontWeight: '800', color: theme.textPrimary,
      letterSpacing: -0.5, marginBottom: 10, textAlign: 'center',
    },
    emptySub: {
      fontSize: 14, color: theme.textSecondary,
      textAlign: 'center', lineHeight: 22, marginBottom: 24,
    },
    stepsWrap: { width: '100%', gap: 8 },
    stepRow: {
      flexDirection: 'row', alignItems: 'center', gap: 12,
      padding: 12, paddingHorizontal: 14, borderRadius: 14,
      backgroundColor: theme.settingsBg,
      borderWidth: 1, borderColor: theme.settingsBorder,
    },
    stepNumBadge: {
      width: 26, height: 26, borderRadius: 8,
      alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'rgba(108,99,255,0.15)',
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.25)',
    },
    stepNum: { fontSize: 12, fontWeight: '800', color: ACCENT },
    stepText: { flex: 1, fontSize: 13, color: theme.textSecondary, lineHeight: 18 },
    // GroupCard styles (static layout, colors via inline)
    groupCard: {
      borderRadius: 20, padding: 16, paddingHorizontal: 18,
      borderWidth: 1, overflow: 'hidden',
    },
    cardTopRow: {
      flexDirection: 'row', alignItems: 'center',
      justifyContent: 'space-between', marginBottom: 4,
    },
    groupName: { fontSize: 16, fontWeight: '700', flex: 1, marginRight: 8 },
    memberChip: {
      paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999,
      backgroundColor: 'rgba(108,99,255,0.12)',
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.25)',
    },
    memberChipText: { fontSize: 11, fontWeight: '600', color: '#a78bfa' },
    tripCount: { fontSize: 12 },
    cardBottomRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
    avatarsWrap: { flexDirection: 'row' },
    avatar: {
      width: 28, height: 28, borderRadius: 14,
      alignItems: 'center', justifyContent: 'center',
      borderWidth: 2,
    },
    avatarText: { fontSize: 11, fontWeight: '700' },
    viewGroupBtn: {
      marginLeft: 'auto',
      paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999,
      backgroundColor: 'rgba(108,99,255,0.15)',
      borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
    },
    viewGroupBtnText: { fontSize: 12, fontWeight: '600', color: '#a78bfa' },
    notLoggedInWrap: {
      flex: 1, alignItems: 'center', justifyContent: 'center',
      paddingHorizontal: 28, gap: 12,
    },
  });
}

export default function HubScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const styles = useMemo(() => createStyles(theme), [theme]);

  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const orb1Anim = useRef(new Animated.Value(1)).current;
  const orb2Anim = useRef(new Animated.Value(1)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;
  const actionsAnim = useRef(new Animated.Value(0)).current;
  const bannerAnim = useRef(new Animated.Value(0)).current;
  const emptyAnim = useRef(new Animated.Value(0)).current;
  const shineAnim = useRef(new Animated.Value(0)).current;
  const ring1Anim = useRef(new Animated.Value(0.5)).current;
  const ring2Anim = useRef(new Animated.Value(0.5)).current;
  const cardAnims = useRef(Array.from({ length: 20 }, () => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(orb1Anim, { toValue: 1.2, duration: 4000, useNativeDriver: true }),
      Animated.timing(orb1Anim, { toValue: 1, duration: 4000, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(orb2Anim, { toValue: 1.3, duration: 5000, useNativeDriver: true }),
      Animated.timing(orb2Anim, { toValue: 1, duration: 5000, useNativeDriver: true }),
    ])).start();

    Animated.stagger(50, [
      Animated.timing(headerAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(actionsAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(bannerAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(emptyAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.timing(shineAnim, { toValue: 1, duration: 2500, useNativeDriver: true })
    ).start();

    Animated.loop(Animated.sequence([
      Animated.timing(ring1Anim, { toValue: 1, duration: 2000, useNativeDriver: true }),
      Animated.timing(ring1Anim, { toValue: 0.5, duration: 2000, useNativeDriver: true }),
    ])).start();
    const ring2Timer = setTimeout(() => {
      Animated.loop(Animated.sequence([
        Animated.timing(ring2Anim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(ring2Anim, { toValue: 0.5, duration: 2000, useNativeDriver: true }),
      ])).start();
    }, 400);
    return () => clearTimeout(ring2Timer);
  }, []);

  const fetchGroups = useCallback(async () => {
    if (!user?.id) return;
    const { data, error } = await supabase
      .from('group_members')
      .select('groups(id, name, invite_code, member_count, created_at, group_trips(id, destination_name, created_at))')
      .eq('user_id', user.id)
      .order('joined_at', { ascending: false });

    if (!error && data) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const fetched = (data as any[]).map((m) => m.groups).filter(Boolean) as Group[];
      setGroups(fetched);
      fetched.forEach((_, i) => {
        cardAnims[i].setValue(0);
        setTimeout(() => {
          Animated.timing(cardAnims[i], { toValue: 1, duration: 350, useNativeDriver: true }).start();
        }, 200 + i * 60);
      });
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    fetchGroups().finally(() => setLoading(false));
  }, [fetchGroups, user?.id]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchGroups();
    setRefreshing(false);
  }, [fetchGroups]);

  const handleGroupCreated = useCallback(async (groupId: string, groupName: string) => {
    setShowCreate(false);
    await fetchGroups();
    router.push({ pathname: '/(tabs)/hub/[id]', params: { id: groupId, name: groupName } });
  }, [fetchGroups, router]);

  const handleOpenGroup = useCallback((group: Group) => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/(tabs)/hub/[id]', params: { id: group.id, name: group.name } });
  }, [router]);

  const handleInvite = useCallback(async () => {
    if (!user?.id) return;
    const code = user.id.replace(/-/g, '').substring(0, 8);

    await supabase.from('referrals').upsert(
      { referrer_id: user.id, invite_code: code },
      { onConflict: 'invite_code', ignoreDuplicates: true }
    );

    if (Platform.OS === 'web') {
      Alert.alert('Invite link', `tripfind.app/invite/${code}`);
      return;
    }
    await Share.share({
      title: 'Join TripFind',
      message: `Join me on TripFind — the app that tells you if a trip actually works! Use my code ${code} to get a free Reality Check.\nhttps://tripfind.app/invite/${code}`,
    });
  }, [user?.id]);

  const shineTranslate = shineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-W * 0.6, W * 1.6],
  });
  const ring1Scale = ring1Anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });
  const ring2Scale = ring2Anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.orb1, { transform: [{ scale: orb1Anim }] }]} />
      <Animated.View style={[styles.orb2, { transform: [{ scale: orb2Anim }] }]} />

      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          { paddingTop: insets.top + 8 },
          {
            opacity: headerAnim,
            transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }],
          },
        ]}
      >
        <Text style={styles.headerTitle}>Hub</Text>
        <TouchableOpacity
          style={styles.profileBtn}
          onPress={() => router.push('/(tabs)/hub/profile')}
          activeOpacity={0.7}
        >
          <Ionicons name="person-outline" size={18} color={theme.textSecondary} />
        </TouchableOpacity>
      </Animated.View>

      {!user ? (
        <View style={styles.notLoggedInWrap}>
          <View style={styles.emptyIconInner}>
            <Ionicons name="people-outline" size={36} color="rgba(108,99,255,0.5)" />
          </View>
          <Text style={styles.emptyTitle}>Decide with friends</Text>
          <Text style={styles.emptySub}>
            Sign in to create groups, share trips, and vote together.
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 80 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ACCENT} />
          }
        >
          {/* Action buttons */}
          <Animated.View
            style={[
              styles.actionsRow,
              {
                opacity: actionsAnim,
                transform: [{ translateY: actionsAnim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.createBtn}
              onPress={() => {
                if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setShowCreate(true);
              }}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#6C63FF', '#4F46E5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.createBtnGradient}
              >
                <Ionicons name="add-outline" size={16} color="#fff" />
                <Text style={styles.createBtnText}>Create group</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.inviteBtn} onPress={() => void handleInvite()} activeOpacity={0.8}>
              <Ionicons name="gift-outline" size={16} color="#a78bfa" />
              <Text style={styles.inviteBtnText}>Invite · get 1 check</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Referral banner */}
          <Animated.View
            style={[
              styles.bannerWrap,
              {
                opacity: bannerAnim,
                transform: [{ translateY: bannerAnim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
              },
            ]}
          >
            <TouchableOpacity style={styles.banner} onPress={() => void handleInvite()} activeOpacity={0.8}>
              <Animated.View style={[styles.bannerShine, { transform: [{ translateX: shineTranslate }] }]}>
                <LinearGradient
                  colors={['transparent', 'rgba(0,212,160,0.06)', 'transparent']}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={{ flex: 1 }}
                />
              </Animated.View>
              <View style={styles.bannerIconWrap}>
                <Ionicons name="person-add-outline" size={18} color={SUCCESS} />
              </View>
              <View style={styles.bannerTextWrap}>
                <Text style={styles.bannerTitle}>Invite friends, travel together</Text>
                <Text style={styles.bannerSub}>Each friend you invite = 1 free check</Text>
              </View>
              <Ionicons name="chevron-forward-outline" size={16} color="rgba(0,212,160,0.5)" />
            </TouchableOpacity>
          </Animated.View>

          {loading ? (
            <View style={styles.centerWrap}>
              <ActivityIndicator color={ACCENT} />
            </View>
          ) : groups.length === 0 ? (
            <Animated.View
              style={[
                styles.emptyWrap,
                {
                  opacity: emptyAnim,
                  transform: [{ translateY: emptyAnim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
                },
              ]}
            >
              <View style={styles.emptyIconOuter}>
                <Animated.View style={[styles.ring2, { opacity: ring2Anim, transform: [{ scale: ring2Scale }] }]} />
                <Animated.View style={[styles.ring1, { opacity: ring1Anim, transform: [{ scale: ring1Scale }] }]} />
                <View style={styles.emptyIconInner}>
                  <Ionicons name="people-outline" size={36} color="rgba(108,99,255,0.5)" />
                </View>
              </View>

              <Text style={styles.emptyTitle}>No groups yet</Text>
              <Text style={styles.emptySub}>
                {'Create a group, share a checked trip,\nand vote together. TripFind finds\nyour best match.'}
              </Text>

              <View style={styles.stepsWrap}>
                {HOW_IT_WORKS.map((step) => (
                  <View key={step.num} style={styles.stepRow}>
                    <View style={styles.stepNumBadge}>
                      <Text style={styles.stepNum}>{step.num}</Text>
                    </View>
                    <Text style={styles.stepText}>{step.text}</Text>
                  </View>
                ))}
              </View>
            </Animated.View>
          ) : (
            groups.map((group, i) => (
              <GroupCard
                key={group.id}
                group={group}
                onOpen={handleOpenGroup}
                animVal={cardAnims[Math.min(i, 19)]}
                theme={theme}
              />
            ))
          )}
        </ScrollView>
      )}

      <CreateGroupModal
        visible={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={handleGroupCreated}
      />
    </View>
  );
}

// Static layout styles shared by GroupCard (colors injected via props)
const styles = StyleSheet.create({
  groupCard: { borderRadius: 20, padding: 16, paddingHorizontal: 18, borderWidth: 1, overflow: 'hidden' },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  groupName: { fontSize: 16, fontWeight: '700', flex: 1, marginRight: 8 },
  memberChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(108,99,255,0.12)', borderWidth: 1, borderColor: 'rgba(108,99,255,0.25)' },
  memberChipText: { fontSize: 11, fontWeight: '600', color: '#a78bfa' },
  tripCount: { fontSize: 12 },
  cardBottomRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  avatarsWrap: { flexDirection: 'row' },
  avatar: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  avatarText: { fontSize: 11, fontWeight: '700' },
  viewGroupBtn: { marginLeft: 'auto', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: 'rgba(108,99,255,0.15)', borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)' },
  viewGroupBtnText: { fontSize: 12, fontWeight: '600', color: '#a78bfa' },
});
