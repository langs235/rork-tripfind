import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Share,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { getDestinationImage } from '@/lib/destinationImage';

const BG = '#07070D';
const ACCENT = '#6C63FF';
const SUCCESS = '#00D4A0';
const WARN = '#FF9500';
const DANGER = '#FF4646';

interface GroupMember {
  user_id: string;
  role: string;
}

interface GroupVote {
  id: string;
  user_id: string;
  vote: 'yes' | 'no' | 'maybe';
}

interface GroupTrip {
  id: string;
  destination_name: string;
  destination_country: string;
  reality_score: number | null;
  category: string | null;
  estimated_min_price: number | null;
  estimated_max_price: number | null;
  photo_url: string | null;
  vote_count: number;
  group_votes: GroupVote[];
}

interface Group {
  id: string;
  name: string;
  invite_code: string;
  member_count: number;
}

const CATEGORY_COLOR: Record<string, string> = {
  idea: WARN,
  almost: ACCENT,
  doable: SUCCESS,
};

function initials(userId: string) {
  return userId.replace(/-/g, '').substring(0, 2).toUpperCase();
}

export default function GroupDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const { id, name: paramName } = useLocalSearchParams<{ id: string; name: string }>();

  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [trips, setTrips] = useState<GroupTrip[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!id) return;
    setLoading(true);

    const [groupRes, membersRes, tripsRes] = await Promise.all([
      supabase
        .from('groups')
        .select('id, name, invite_code, member_count')
        .eq('id', id)
        .single(),
      supabase
        .from('group_members')
        .select('user_id, role')
        .eq('group_id', id),
      supabase
        .from('group_trips')
        .select('id, destination_name, destination_country, reality_score, category, estimated_min_price, estimated_max_price, photo_url, vote_count, group_votes(id, user_id, vote)')
        .eq('group_id', id)
        .order('created_at', { ascending: false }),
    ]);

    if (groupRes.data) setGroup(groupRes.data as Group);
    if (membersRes.data) setMembers(membersRes.data as GroupMember[]);
    if (tripsRes.data) setTrips(tripsRes.data as unknown as GroupTrip[]);

    setLoading(false);
  }, [id]);

  useEffect(() => { void fetchData(); }, [fetchData]);

  const handleVote = useCallback(async (groupTripId: string, vote: 'yes' | 'no' | 'maybe') => {
    if (!user?.id) return;
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const currentTrip = trips.find(t => t.id === groupTripId);
    const existingVote = currentTrip?.group_votes.find(v => v.user_id === user.id);
    const isToggleOff = existingVote?.vote === vote;

    // Optimistic update
    setTrips(prev => prev.map(t => {
      if (t.id !== groupTripId) return t;
      let newVotes: GroupVote[];
      if (isToggleOff) {
        newVotes = t.group_votes.filter(v => v.user_id !== user.id);
      } else if (existingVote) {
        newVotes = t.group_votes.map(v => v.user_id === user.id ? { ...v, vote } : v);
      } else {
        newVotes = [...t.group_votes, { id: `opt_${Date.now()}`, user_id: user.id, vote }];
      }
      return { ...t, group_votes: newVotes };
    }));

    if (isToggleOff) {
      await supabase
        .from('group_votes')
        .delete()
        .eq('group_trip_id', groupTripId)
        .eq('user_id', user.id);
    } else {
      await supabase
        .from('group_votes')
        .upsert(
          { group_trip_id: groupTripId, user_id: user.id, vote },
          { onConflict: 'group_trip_id,user_id' }
        );
    }
  }, [user?.id, trips]);

  const handleInvite = useCallback(async () => {
    if (!group) return;
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await Share.share({
      message: `Join "${group.name}" on TripFind!\nhttps://tripfind.app/group/${group.invite_code}`,
    });
  }, [group]);

  const displayName = group?.name ?? paramName ?? 'Group';

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{displayName}</Text>
        <TouchableOpacity style={styles.inviteHeaderBtn} onPress={handleInvite} activeOpacity={0.75}>
          <Ionicons name="person-add-outline" size={16} color={ACCENT} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={ACCENT} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        >
          {/* Members row */}
          <View style={styles.membersRow}>
            <View style={styles.avatarStack}>
              {members.slice(0, 5).map((m, i) => (
                <View key={m.user_id} style={[styles.avatar, { marginLeft: i > 0 ? -8 : 0 }]}>
                  <Text style={styles.avatarText}>{initials(m.user_id)}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.memberCount}>
              {members.length} member{members.length !== 1 ? 's' : ''}
            </Text>
            <TouchableOpacity style={styles.inviteSmallBtn} onPress={handleInvite} activeOpacity={0.75}>
              <Ionicons name="add" size={14} color={ACCENT} />
              <Text style={styles.inviteSmallText}>Invite</Text>
            </TouchableOpacity>
          </View>

          {/* Trips */}
          {trips.length === 0 ? (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIcon}>
                <Ionicons name="map-outline" size={28} color={ACCENT} />
              </View>
              <Text style={styles.emptyTitle}>No trips shared yet</Text>
              <Text style={styles.emptySub}>
                Go to your Trips tab and share one into this group
              </Text>
            </View>
          ) : (
            <View style={styles.tripsList}>
              {trips.map(trip => {
                const myVote = trip.group_votes.find(v => v.user_id === user?.id)?.vote ?? null;
                const yes = trip.group_votes.filter(v => v.vote === 'yes').length;
                const maybe = trip.group_votes.filter(v => v.vote === 'maybe').length;
                const no = trip.group_votes.filter(v => v.vote === 'no').length;
                const total = trip.group_votes.length;
                const catColor = trip.category ? (CATEGORY_COLOR[trip.category] ?? ACCENT) : ACCENT;
                const imageUri = trip.photo_url ?? getDestinationImage(trip.destination_name, trip.destination_country);

                return (
                  <View key={trip.id} style={styles.tripCard}>
                    {/* Photo */}
                    <View style={styles.tripPhotoWrap}>
                      <Image source={{ uri: imageUri }} style={styles.tripPhoto} />
                      <View style={styles.tripPhotoOverlay} />
                      {trip.category && (
                        <View style={[styles.categoryBadge, { backgroundColor: catColor + '22', borderColor: catColor + '44' }]}>
                          <Text style={[styles.categoryBadgeText, { color: catColor }]}>
                            {trip.category.charAt(0).toUpperCase() + trip.category.slice(1)}
                          </Text>
                        </View>
                      )}
                      {trip.reality_score != null && (
                        <View style={styles.scoreBadge}>
                          <Text style={styles.scoreBadgeText}>{trip.reality_score}</Text>
                        </View>
                      )}
                    </View>

                    {/* Info */}
                    <View style={styles.tripInfo}>
                      <Text style={styles.tripDest}>{trip.destination_name}</Text>
                      <Text style={styles.tripCountry}>{trip.destination_country}</Text>
                      {(trip.estimated_min_price != null || trip.estimated_max_price != null) && (
                        <Text style={styles.tripPrice}>
                          €{trip.estimated_min_price ?? '?'}–€{trip.estimated_max_price ?? '?'} / person
                        </Text>
                      )}
                    </View>

                    {/* Vote buttons */}
                    <View style={styles.voteRow}>
                      {([
                        { v: 'yes' as const, label: 'Yes', icon: 'checkmark' as const, color: SUCCESS },
                        { v: 'maybe' as const, label: 'Maybe', icon: 'remove' as const, color: WARN },
                        { v: 'no' as const, label: 'No', icon: 'close' as const, color: DANGER },
                      ]).map(({ v, label, icon, color }) => {
                        const active = myVote === v;
                        return (
                          <TouchableOpacity
                            key={v}
                            style={[
                              styles.voteBtn,
                              {
                                borderColor: active ? color : 'rgba(255,255,255,0.1)',
                                backgroundColor: active ? color + '22' : 'rgba(255,255,255,0.04)',
                              },
                            ]}
                            onPress={() => void handleVote(trip.id, v)}
                            activeOpacity={0.7}
                          >
                            <Ionicons
                              name={icon}
                              size={14}
                              color={active ? color : 'rgba(255,255,255,0.45)'}
                            />
                            <Text style={[styles.voteBtnText, { color: active ? color : 'rgba(255,255,255,0.45)' }]}>
                              {label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    {/* Alignment bar */}
                    {total > 0 && (
                      <View style={styles.alignWrap}>
                        <View style={styles.alignBar}>
                          {yes > 0 && (
                            <View style={[styles.alignSeg, { flex: yes, backgroundColor: SUCCESS }]} />
                          )}
                          {maybe > 0 && (
                            <View style={[styles.alignSeg, { flex: maybe, backgroundColor: WARN }]} />
                          )}
                          {no > 0 && (
                            <View style={[styles.alignSeg, { flex: no, backgroundColor: DANGER }]} />
                          )}
                        </View>
                        <Text style={styles.alignLabel}>
                          {total} of {members.length} voted
                        </Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.07)',
    gap: 12,
  },
  backBtn: { padding: 2 },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.3,
  },
  inviteHeaderBtn: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(108,99,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.25)',
  },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  membersRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    gap: 10,
  },
  avatarStack: { flexDirection: 'row' },
  avatar: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: ACCENT + '33',
    borderWidth: 1.5, borderColor: BG,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 9, fontWeight: '700', color: '#fff', letterSpacing: 0.3 },
  memberCount: { flex: 1, fontSize: 13, color: 'rgba(255,255,255,0.45)', fontWeight: '500' },
  inviteSmallBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 6,
    backgroundColor: 'rgba(108,99,255,0.1)',
    borderRadius: 20, borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.2)',
  },
  inviteSmallText: { fontSize: 12, fontWeight: '600', color: ACCENT },
  emptyWrap: {
    alignItems: 'center', paddingTop: 72,
    paddingHorizontal: 40, gap: 12,
  },
  emptyIcon: {
    width: 64, height: 64, borderRadius: 20,
    backgroundColor: 'rgba(108,99,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#fff', textAlign: 'center' },
  emptySub: {
    fontSize: 14, color: 'rgba(255,255,255,0.4)',
    textAlign: 'center', lineHeight: 20,
  },
  tripsList: { padding: 16, gap: 16 },
  tripCard: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 20, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  tripPhotoWrap: { height: 160, position: 'relative' },
  tripPhoto: { width: '100%', height: '100%' },
  tripPhotoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(7,7,13,0.35)',
  },
  categoryBadge: {
    position: 'absolute', top: 12, left: 12,
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20, borderWidth: 1,
  },
  categoryBadgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  scoreBadge: {
    position: 'absolute', top: 12, right: 12,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
  },
  scoreBadgeText: { fontSize: 13, fontWeight: '800', color: '#fff' },
  tripInfo: { padding: 16, paddingBottom: 12, gap: 2 },
  tripDest: { fontSize: 18, fontWeight: '800', color: '#fff', letterSpacing: -0.4 },
  tripCountry: { fontSize: 13, color: 'rgba(255,255,255,0.45)' },
  tripPrice: { fontSize: 13, color: 'rgba(255,255,255,0.55)', marginTop: 4 },
  voteRow: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingBottom: 14,
  },
  voteBtn: {
    flex: 1, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center',
    gap: 5, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1,
  },
  voteBtnText: { fontSize: 12, fontWeight: '600' },
  alignWrap: { paddingHorizontal: 16, paddingBottom: 14, gap: 6 },
  alignBar: {
    height: 5, borderRadius: 3, overflow: 'hidden',
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  alignSeg: { height: '100%' },
  alignLabel: { fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: '500' },
});
