import React, { useState, useCallback, useEffect } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Users, User, Plus, X, ChevronRight, Vote, Zap, Gift } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColors, SPACING, RADIUS, SHADOWS } from '@/constants/design';
import { useAuth } from '@/contexts/AuthContext';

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

function GroupCard({
  group,
  onOpen,
}: {
  group: Group;
  onOpen: (g: Group) => void;
}) {
  const colors = useColors();

  return (
    <TouchableOpacity
      style={[styles.groupCard, { backgroundColor: colors.surface, borderColor: colors.border }, SHADOWS.card]}
      onPress={() => onOpen(group)}
      activeOpacity={0.82}
    >
      {/* Avatar circle */}
      <View style={[styles.groupAvatar, { backgroundColor: colors.accent + '22' }]}>
        <Users size={20} color={colors.accent} strokeWidth={2} />
      </View>

      <View style={styles.groupInfo}>
        <Text style={[styles.groupName, { color: colors.textPrimary }]} numberOfLines={1}>
          {group.name}
        </Text>
        <Text style={[styles.groupMeta, { color: colors.textSecondary }]}>
          {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
          {group.lastTrip ? ` · ${group.lastTrip}` : ''}
        </Text>
      </View>

      {group.pendingVotes > 0 && (
        <View style={[styles.voteBadge, { backgroundColor: colors.accent }]}>
          <Vote size={11} color="#fff" strokeWidth={2.5} />
          <Text style={styles.voteBadgeText}>{group.pendingVotes}</Text>
        </View>
      )}

      <ChevronRight size={16} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

export default function HubScreen() {
  const colors = useColors();
  const router = useRouter();
  const { user } = useAuth();

  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchGroups = useCallback(async () => {
    if (!user?.id) return;
    const g = await loadGroups(user.id);
    setGroups(g);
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

    // Functional update avoids stale closure — updater runs synchronously so
    // updatedGroups is ready for the persistence call below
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

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Hub</Text>
          <TouchableOpacity
            style={[styles.profileBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => router.push('/(tabs)/profile')}
            activeOpacity={0.7}
          >
            <User size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {!user ? (
          /* Not logged in */
          <View style={styles.emptyWrap}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.accent + '18' }]}>
              <Users size={32} color={colors.accent} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Decide with friends</Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              Sign in to create groups, share trips, and vote together.
            </Text>
          </View>
        ) : (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
            }
          >
            {/* Create group + invite row */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.accent }]}
                onPress={() => {
                  if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setGroupName('');
                  setShowCreate(true);
                }}
                activeOpacity={0.8}
              >
                <Plus size={16} color="#fff" strokeWidth={2.5} />
                <Text style={styles.actionBtnText}>Create group</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.inviteBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={handleInvite}
                activeOpacity={0.8}
              >
                <Gift size={15} color={colors.accent} strokeWidth={2} />
                <Text style={[styles.inviteBtnText, { color: colors.accent }]}>Invite · get 1 check</Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <View style={styles.centerWrap}>
                <ActivityIndicator color={colors.accent} />
              </View>
            ) : groups.length === 0 ? (
              /* Empty groups state */
              <View style={styles.noGroupsWrap}>
                <View style={[styles.noGroupsIcon, { backgroundColor: colors.surfaceRaised }]}>
                  <Users size={28} color={colors.textMuted} />
                </View>
                <Text style={[styles.noGroupsTitle, { color: colors.textPrimary }]}>
                  No groups yet
                </Text>
                <Text style={[styles.noGroupsSub, { color: colors.textSecondary }]}>
                  Create a group, share a checked trip, and vote together. TripFind finds your best match.
                </Text>
              </View>
            ) : (
              <>
                <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>MY GROUPS</Text>
                {groups.map(group => (
                  <GroupCard key={group.id} group={group} onOpen={handleOpenGroup} />
                ))}
              </>
            )}

            {/* Group Boost teaser */}
            {groups.length > 0 && (
              <TouchableOpacity
                style={[styles.boostCard, { backgroundColor: colors.accent + '12', borderColor: colors.accent + '33' }]}
                activeOpacity={0.8}
                onPress={() =>
                  Alert.alert(
                    'Group Boost · €2.99',
                    'After your group shares and votes on 3+ trips, unlock "Find our best trip" — TripFind picks the best match with a full plan.',
                  )
                }
              >
                <View style={[styles.boostIcon, { backgroundColor: colors.accent + '22' }]}>
                  <Zap size={18} color={colors.accent} strokeWidth={2} fill={colors.accent} />
                </View>
                <View style={styles.boostText}>
                  <Text style={[styles.boostTitle, { color: colors.textPrimary }]}>
                    Find your best group trip
                  </Text>
                  <Text style={[styles.boostSub, { color: colors.textSecondary }]}>
                    Share 3+ trips · vote · unlock for €2.99
                  </Text>
                </View>
                <ChevronRight size={16} color={colors.accent} />
              </TouchableOpacity>
            )}
          </ScrollView>
        )}
      </SafeAreaView>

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
          <View style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <View style={[styles.modalHandle, { backgroundColor: colors.border }]} />
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>New group</Text>
              <TouchableOpacity
                style={[styles.modalClose, { backgroundColor: colors.surfaceRaised }]}
                onPress={() => setShowCreate(false)}
              >
                <X size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.modalHint, { color: colors.textSecondary }]}>
              Give your group a name. You can invite friends after.
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                { backgroundColor: colors.surfaceRaised, color: colors.textPrimary, borderColor: colors.border },
              ]}
              placeholder="e.g. Summer 2025 crew"
              placeholderTextColor={colors.textMuted}
              value={groupName}
              onChangeText={setGroupName}
              autoFocus
              maxLength={40}
              returnKeyType="done"
              onSubmitEditing={handleCreateGroup}
            />
            <TouchableOpacity
              style={[
                styles.createGroupBtn,
                { backgroundColor: colors.accent },
                (!groupName.trim() || creating) && { opacity: 0.45 },
              ]}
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
  root: { flex: 1 },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.8 },
  profileBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: SPACING.xxl,
    paddingBottom: SPACING.huge,
    gap: SPACING.md,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.medium,
  },
  actionBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  inviteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.medium,
    borderWidth: 1,
  },
  inviteBtnText: { fontSize: 13, fontWeight: '600' },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  groupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.lg,
    borderRadius: RADIUS.large,
    borderWidth: 1,
  },
  groupAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupInfo: { flex: 1, gap: 2 },
  groupName: { fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  groupMeta: { fontSize: 13 },
  voteBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  voteBadgeText: { fontSize: 11, fontWeight: '800', color: '#fff' },
  centerWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: SPACING.xxxl },
  noGroupsWrap: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
    gap: SPACING.md,
  },
  noGroupsIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  noGroupsTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  noGroupsSub: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  boostCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.lg,
    borderRadius: RADIUS.large,
    borderWidth: 1,
    marginTop: SPACING.sm,
  },
  boostIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boostText: { flex: 1, gap: 2 },
  boostTitle: { fontSize: 15, fontWeight: '700' },
  boostSub: { fontSize: 13 },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxxl,
    paddingBottom: SPACING.huge,
    gap: SPACING.md,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  emptyTitle: { fontSize: 20, fontWeight: '700', marginBottom: SPACING.sm, textAlign: 'center' },
  emptySub: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  modalWrap: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: {
    borderTopLeftRadius: RADIUS.large + 8,
    borderTopRightRadius: RADIUS.large + 8,
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.huge,
  },
  modalHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: SPACING.lg },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', letterSpacing: -0.4 },
  modalClose: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  modalHint: { fontSize: 14, lineHeight: 20, marginBottom: SPACING.lg },
  modalInput: {
    borderRadius: RADIUS.medium,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    fontSize: 15,
    borderWidth: 1,
    marginBottom: SPACING.lg,
  },
  createGroupBtn: {
    borderRadius: RADIUS.medium,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
  createGroupBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
