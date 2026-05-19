import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Alert,
  Platform,
  KeyboardAvoidingView,
  RefreshControl,
  ActivityIndicator,
  Animated,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/contexts/AuthContext';

const BG = '#07070D';
const ACCENT = '#6C63FF';
const SUCCESS = '#00D4A0';
const { width: W } = Dimensions.get('window');

interface Group {
  id: string;
  name: string;
  memberCount: number;
  pendingVotes: number;
  lastTrip: string | null;
  createdAt: string;
}

const GROUPS_KEY = 'tripfind_groups_v1';

async function loadGroups(userId: string): Promise<Group[]> {
  try {
    const raw = await AsyncStorage.getItem(`${GROUPS_KEY}_${userId}`);
    return raw ? (JSON.parse(raw) as Group[]) : [];
  } catch {
    return [];
  }
}

async function saveGroups(userId: string, groups: Group[]): Promise<void> {
  await AsyncStorage.setItem(`${GROUPS_KEY}_${userId}`, JSON.stringify(groups));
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
}: {
  group: Group;
  onOpen: (g: Group) => void;
  animVal: Animated.Value;
}) {
  const initials = group.name.slice(0, 2).toUpperCase();
  const translateY = animVal.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });

  return (
    <Animated.View style={{ opacity: animVal, transform: [{ translateY }], marginBottom: 12 }}>
      <TouchableOpacity style={styles.groupCard} onPress={() => onOpen(group)} activeOpacity={0.82}>
        <View style={styles.cardTopRow}>
          <Text style={styles.groupName} numberOfLines={1}>{group.name}</Text>
          <View style={styles.memberChip}>
            <Text style={styles.memberChipText}>
              {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
            </Text>
          </View>
        </View>

        <Text style={styles.tripCount}>
          {group.lastTrip ? '1 trip shared' : 'No trips yet'}
        </Text>

        <View style={styles.cardBottomRow}>
          <View style={styles.avatarsWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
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

export default function HubScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [creating, setCreating] = useState(false);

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
    const g = await loadGroups(user.id);
    setGroups(g);
    g.forEach((_, i) => {
      cardAnims[i].setValue(0);
      setTimeout(() => {
        Animated.timing(cardAnims[i], { toValue: 1, duration: 350, useNativeDriver: true }).start();
      }, 200 + i * 60);
    });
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

  const handleCreateGroup = useCallback(async () => {
    const name = groupName.trim();
    if (!name) {
      Alert.alert('Name required', 'Give your group a name.');
      return;
    }
    if (!user?.id) return;

    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCreating(true);

    const newGroup: Group = {
      id: `g_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      memberCount: 1,
      pendingVotes: 0,
      lastTrip: null,
      createdAt: new Date().toISOString(),
    };

    let updatedGroups: Group[] = [];
    setGroups(prev => {
      updatedGroups = [newGroup, ...prev];
      return updatedGroups;
    });

    try {
      await saveGroups(user.id, updatedGroups);
    } catch (err) {
      console.warn('[Hub] Failed to persist group:', err);
      Alert.alert('Save failed', 'Group created but could not be saved — it may disappear on restart.');
    }

    setGroupName('');
    setShowCreate(false);
    setCreating(false);

    router.push({ pathname: '/(tabs)/hub/[id]', params: { id: newGroup.id, name: newGroup.name } });
  }, [groupName, user?.id, router]);

  const handleOpenGroup = useCallback((group: Group) => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/(tabs)/hub/[id]', params: { id: group.id, name: group.name } });
  }, [router]);

  const handleInvite = useCallback(() => {
    Alert.alert(
      'Invite friends',
      'Share your invite link. You both get 1 free check when they join.',
      [
        { text: 'Copy link', onPress: () => {} },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  }, []);

  const shineTranslate = shineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-W * 0.6, W * 1.6],
  });
  const ring1Scale = ring1Anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });
  const ring2Scale = ring2Anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });

  return (
    <View style={styles.root}>
      {/* Orbs */}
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
          onPress={() => router.push('/(tabs)/profile')}
          activeOpacity={0.7}
        >
          <Ionicons name="person-outline" size={18} color="rgba(255,255,255,0.6)" />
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
                setGroupName('');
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

            <TouchableOpacity style={styles.inviteBtn} onPress={handleInvite} activeOpacity={0.8}>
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
            <TouchableOpacity style={styles.banner} onPress={handleInvite} activeOpacity={0.8}>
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
              {/* Icon with animated rings */}
              <View style={styles.emptyIconOuter}>
                <Animated.View
                  style={[
                    styles.ring2,
                    { opacity: ring2Anim, transform: [{ scale: ring2Scale }] },
                  ]}
                />
                <Animated.View
                  style={[
                    styles.ring1,
                    { opacity: ring1Anim, transform: [{ scale: ring1Scale }] },
                  ]}
                />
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
              />
            ))
          )}
        </ScrollView>
      )}

      {/* Create group modal */}
      <Modal
        visible={showCreate}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreate(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalWrap}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setShowCreate(false)}
          />
          <View style={[styles.modalSheet, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New group</Text>
              <TouchableOpacity style={styles.modalClose} onPress={() => setShowCreate(false)}>
                <Ionicons name="close" size={18} color="rgba(255,255,255,0.5)" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalHint}>
              Give your group a name. You can invite friends after.
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Summer 2025 crew"
              placeholderTextColor="rgba(255,255,255,0.25)"
              value={groupName}
              onChangeText={setGroupName}
              autoFocus
              maxLength={40}
              returnKeyType="done"
              onSubmitEditing={handleCreateGroup}
            />
            <TouchableOpacity
              style={[styles.createGroupBtn, (!groupName.trim() || creating) && { opacity: 0.45 }]}
              onPress={handleCreateGroup}
              disabled={!groupName.trim() || creating}
              activeOpacity={0.8}
            >
              <Text style={styles.createGroupBtnText}>
                {creating ? 'Creating…' : 'Create group'}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },

  orb1: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    backgroundColor: 'rgba(108,99,255,0.25)', top: -80, right: -60,
  },
  orb2: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(0,212,160,0.12)', bottom: 200, left: -40,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  profileBtn: {
    width: 36, height: 36, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16 },

  actionsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  createBtn: {
    flex: 1, height: 50, borderRadius: 16, overflow: 'hidden',
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 6,
  },
  createBtnGradient: {
    flex: 1, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 6,
  },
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
  bannerShine: {
    position: 'absolute', top: 0, bottom: 0,
    width: W * 0.6,
  },
  bannerIconWrap: {
    width: 36, height: 36, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(0,212,160,0.15)',
  },
  bannerTextWrap: { flex: 1 },
  bannerTitle: { fontSize: 13, fontWeight: '700', color: '#fff', marginBottom: 2 },
  bannerSub: { fontSize: 11, color: 'rgba(0,212,160,0.7)' },

  centerWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },

  emptyWrap: {
    alignItems: 'center', paddingTop: 32, paddingHorizontal: 8,
  },
  emptyIconOuter: {
    width: 120, height: 120,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
  },
  emptyIconInner: {
    width: 80, height: 80, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(108,99,255,0.1)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.2)',
  },
  ring1: {
    position: 'absolute',
    width: 100, height: 100, borderRadius: 34,
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.12)',
  },
  ring2: {
    position: 'absolute',
    width: 120, height: 120, borderRadius: 44,
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.06)',
  },
  emptyTitle: {
    fontSize: 20, fontWeight: '800', color: '#fff',
    letterSpacing: -0.5, marginBottom: 10, textAlign: 'center',
  },
  emptySub: {
    fontSize: 14, color: 'rgba(255,255,255,0.4)',
    textAlign: 'center', lineHeight: 22, marginBottom: 24,
  },
  stepsWrap: { width: '100%', gap: 8 },
  stepRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, paddingHorizontal: 14, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  stepNumBadge: {
    width: 26, height: 26, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(108,99,255,0.15)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.25)',
  },
  stepNum: { fontSize: 12, fontWeight: '800', color: ACCENT },
  stepText: { flex: 1, fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 18 },

  groupCard: {
    borderRadius: 20, padding: 16, paddingHorizontal: 18,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  cardTopRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 4,
  },
  groupName: { fontSize: 16, fontWeight: '700', color: '#fff', flex: 1, marginRight: 8 },
  memberChip: {
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999,
    backgroundColor: 'rgba(108,99,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.25)',
  },
  memberChipText: { fontSize: 11, fontWeight: '600', color: '#a78bfa' },
  tripCount: { fontSize: 12, color: 'rgba(255,255,255,0.4)' },
  cardBottomRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  avatarsWrap: { flexDirection: 'row' },
  avatar: {
    width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 2, borderColor: BG,
  },
  avatarText: { fontSize: 11, fontWeight: '700', color: '#fff' },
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

  modalWrap: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)' },
  modalSheet: {
    backgroundColor: '#0F0F1A',
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingTop: 12, paddingHorizontal: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  modalHandle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignSelf: 'center', marginBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 8,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#fff', letterSpacing: -0.4 },
  modalClose: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  modalHint: { fontSize: 14, color: 'rgba(255,255,255,0.5)', lineHeight: 20, marginBottom: 16 },
  modalInput: {
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: '#fff',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginBottom: 16,
  },
  createGroupBtn: {
    borderRadius: 14, paddingVertical: 16,
    alignItems: 'center', backgroundColor: ACCENT,
  },
  createGroupBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
