import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { fetchSavedItems } from '@/lib/savedItemsDb';
import type { Cluster } from '@/lib/savedItemsDb';

// ── Constants ──────────────────────────────────────────────────────────────────

const ACCENT     = '#6C63FF';
const SUCCESS    = '#00D4A0';
const WARNING    = '#FF9500';
const TEXT_PRIMARY  = '#F0EEFF';
const TEXT_MUTED    = 'rgba(167,139,250,0.55)';
const REQUIRED   = 3;

// ── DB type ────────────────────────────────────────────────────────────────────

interface DbCluster {
  id: string;
  user_id: string;
  cluster_key: string;
  destination_name: string;
  destination_country: string;
  destination_emoji: string | null;
  destination_lat: number | null;
  destination_lng: number | null;
  save_count: number;
  status: 'building' | 'almost' | 'ready' | 'generating' | 'generated' | 'failed';
  generated_trip_request_id: string | null;
  notification_sent_at: string | null;
  created_at: string;
  updated_at: string;
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function DotProgress({ count, isGenerating }: { count: number; isGenerating: boolean }) {
  const isUnlocked = count >= REQUIRED;
  if (isGenerating) {
    return <ActivityIndicator size="small" color={ACCENT} style={{ marginRight: 2 }} />;
  }
  return (
    <View style={styles.dots}>
      {Array.from({ length: REQUIRED }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            isUnlocked
              ? { backgroundColor: SUCCESS, borderWidth: 0 }
              : i < count
              ? { backgroundColor: ACCENT, borderWidth: 0 }
              : { backgroundColor: 'rgba(108,99,255,0.20)', borderWidth: 1, borderColor: 'rgba(108,99,255,0.25)' },
          ]}
        />
      ))}
    </View>
  );
}

function StatusPills({
  count,
  isGenerating,
  isGenerated,
}: {
  count: number;
  isGenerating: boolean;
  isGenerated: boolean;
}) {
  const isUnlocked = count >= REQUIRED;

  if (isGenerating) {
    return (
      <View style={styles.pillRow}>
        <View style={[styles.pill, { backgroundColor: 'rgba(108,99,255,0.15)', borderColor: 'rgba(108,99,255,0.20)' }]}>
          <Text style={[styles.pillText, { color: 'rgba(167,139,250,0.9)' }]}>Building your trip...</Text>
        </View>
      </View>
    );
  }

  if (isGenerated) {
    return (
      <View style={styles.pillRow}>
        <View style={[styles.pill, { backgroundColor: 'rgba(0,212,160,0.10)', borderColor: 'rgba(0,212,160,0.20)' }]}>
          <Text style={[styles.pillText, { color: 'rgba(0,212,160,0.90)' }]}>Trip ready — tap to view</Text>
        </View>
      </View>
    );
  }

  if (isUnlocked) {
    return (
      <View style={styles.pillRow}>
        <View style={[styles.pill, { backgroundColor: 'rgba(0,212,160,0.10)', borderColor: 'rgba(0,212,160,0.20)' }]}>
          <Text style={[styles.pillText, { color: 'rgba(0,212,160,0.90)' }]}>Ready to build</Text>
        </View>
      </View>
    );
  }

  const remaining = REQUIRED - count;
  return (
    <View style={styles.pillRow}>
      <View style={[styles.pill, { backgroundColor: 'rgba(108,99,255,0.15)', borderColor: 'rgba(108,99,255,0.20)' }]}>
        <Text style={[styles.pillText, { color: 'rgba(167,139,250,0.9)' }]}>{count} saved</Text>
      </View>
      <View style={[styles.pill, { backgroundColor: 'rgba(255,149,0,0.10)', borderColor: 'rgba(255,149,0,0.20)' }]}>
        <Text style={[styles.pillText, { color: 'rgba(255,149,0,0.85)' }]}>{remaining} more to unlock</Text>
      </View>
    </View>
  );
}

function DestinationCard({
  cluster,
  isHighlighted,
  onPress,
}: {
  cluster: DbCluster;
  isHighlighted: boolean;
  onPress: () => void;
}) {
  const count       = cluster.save_count;
  const isGenerating = cluster.status === 'generating';
  const isGenerated  = cluster.status === 'generated';

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isHighlighted && styles.cardHighlighted,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Flag box */}
      <View style={[styles.flagBox, isHighlighted && styles.flagBoxHighlighted]}>
        <Text style={styles.flagEmoji}>{cluster.destination_emoji ?? '🌍'}</Text>
      </View>

      {/* Info */}
      <View style={styles.cardInfo}>
        <Text style={styles.cardCountry} numberOfLines={1}>
          {cluster.destination_country}
        </Text>
        <StatusPills count={count} isGenerating={isGenerating} isGenerated={isGenerated} />
      </View>

      {/* Dot progress */}
      <DotProgress count={count} isGenerating={isGenerating} />

      {/* Chevron */}
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

function BuiltForYouBanner() {
  return (
    <View style={styles.banner}>
      <View style={styles.bannerIconBox}>
        <Text style={styles.bannerIcon}>✦</Text>
      </View>
      <View style={styles.bannerText}>
        <Text style={styles.bannerTitle}>Built just for you</Text>
        <Text style={styles.bannerBody}>
          Save 3 trips to the same destination and we'll build a personalized itinerary automatically.
        </Text>
      </View>
    </View>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIconBox}>
        <Ionicons name="bookmark-outline" size={32} color={ACCENT} />
      </View>
      <Text style={styles.emptyTitle}>No saved trips yet</Text>
      <Text style={styles.emptyBody}>
        Generate a trip and save it to start building your collection.
      </Text>
      <TouchableOpacity style={styles.emptyBtn} onPress={onAdd} activeOpacity={0.8}>
        <Ionicons name="add" size={16} color="#fff" />
        <Text style={styles.emptyBtnText}>Find a destination</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Screen ─────────────────────────────────────────────────────────────────────

export default function SavedTripsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { theme } = useTheme();

  const [dbClusters, setDbClusters] = useState<DbCluster[]>([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (!user) { setLoading(false); return; }
    if (isRefresh) setRefreshing(true);
    try {
      const { data, error } = await supabase
        .from('clusters')
        .select('*')
        .eq('user_id', user.id)
        .order('save_count', { ascending: false });
      if (!error && data) setDbClusters(data as DbCluster[]);
    } catch (err) {
      console.error('[SavedTrips] load error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const handleClusterPress = useCallback(async (cluster: DbCluster) => {
    if (cluster.status === 'generated' && cluster.generated_trip_request_id) {
      router.push({
        pathname: '/(tabs)/(trips)/trip-results',
        params: { tripRequestId: cluster.generated_trip_request_id },
      });
      return;
    }
    if (!user) return;
    const items = await fetchSavedItems(user.id);
    const clusterItems = items.filter((i) => i.cluster_key === cluster.cluster_key);
    const legacyCluster: Cluster = {
      cluster_key: cluster.cluster_key,
      destination_name: cluster.destination_name,
      destination_country: cluster.destination_country,
      destination_emoji: cluster.destination_emoji ?? '🌍',
      items: clusterItems,
      count: clusterItems.length,
      latest_saved_at: clusterItems[0]?.saved_at ?? cluster.updated_at,
    };
    router.push({
      pathname: '/(tabs)/saved/cluster',
      params: { clusterJson: JSON.stringify(legacyCluster) },
    });
  }, [user, router]);

  if (loading) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <SafeAreaView style={styles.safe} edges={['top']}>
          <View style={styles.center}>
            <ActivityIndicator size="large" color={ACCENT} />
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const count = dbClusters.length;
  const subtitleText = count > 0
    ? `${count} destination${count !== 1 ? 's' : ''} · save ${REQUIRED} to unlock each`
    : `save ${REQUIRED} to unlock each`;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <SafeAreaView style={styles.safe} edges={['top']}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>Saved Trips</Text>
            <Text style={styles.headerSub}>{subtitleText}</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push('/(tabs)/find')}
            activeOpacity={0.75}
          >
            <Ionicons name="add" size={16} color={ACCENT} />
          </TouchableOpacity>
        </View>

        {/* Gradient divider */}
        <View style={styles.dividerWrap}>
          <LinearGradient
            colors={['transparent', 'rgba(108,99,255,0.25)', 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.divider}
          />
        </View>

        {/* Content */}
        {dbClusters.length === 0 ? (
          <EmptyState onAdd={() => router.push('/(tabs)/find')} />
        ) : (
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => void load(true)}
                tintColor={ACCENT}
              />
            }
          >
            {/* Destination cards */}
            {dbClusters.map((cluster, index) => (
              <DestinationCard
                key={cluster.id}
                cluster={cluster}
                isHighlighted={index === 0}
                onPress={() => void handleClusterPress(cluster)}
              />
            ))}

            {/* Static educational banner */}
            <BuiltForYouBanner />
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  headerLeft: { gap: 3 },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: TEXT_PRIMARY,
    letterSpacing: -0.6,
  },
  headerSub: {
    fontSize: 12,
    color: TEXT_MUTED,
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(108,99,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.30)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Divider
  dividerWrap: {
    paddingHorizontal: 20,
    marginTop: 14,
    marginBottom: 16,
  },
  divider: { height: 1 },

  // Scroll
  scroll: {
    paddingHorizontal: 14,
    paddingBottom: 100,
    gap: 10,
  },

  // Destination card
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.15)',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  cardHighlighted: {
    borderColor: 'rgba(108,99,255,0.30)',
  },

  // Flag box
  flagBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(108,99,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.20)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagBoxHighlighted: {
    backgroundColor: 'rgba(108,99,255,0.18)',
    borderColor: 'rgba(108,99,255,0.35)',
  },
  flagEmoji: { fontSize: 24 },

  // Card info
  cardInfo: { flex: 1, gap: 5 },
  cardCountry: {
    fontSize: 15,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    letterSpacing: -0.2,
  },

  // Pills
  pillRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
  },
  pillText: { fontSize: 10, fontWeight: '600' },

  // Dot progress
  dots: { flexDirection: 'row', gap: 4 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },

  // Chevron
  chevron: {
    fontSize: 16,
    color: 'rgba(108,99,255,0.45)',
    marginLeft: 2,
  },

  // Built for you banner
  banner: {
    marginTop: 16,
    backgroundColor: 'rgba(108,99,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.15)',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  bannerIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(108,99,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerIcon: { fontSize: 18, color: TEXT_PRIMARY },
  bannerText: { flex: 1, gap: 3 },
  bannerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: TEXT_PRIMARY,
  },
  bannerBody: {
    fontSize: 11,
    color: 'rgba(167,139,250,0.60)',
    lineHeight: 16.5,
  },

  // Empty state
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyIconBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(108,99,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.20)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    textAlign: 'center',
  },
  emptyBody: {
    fontSize: 14,
    color: TEXT_MUTED,
    textAlign: 'center',
    lineHeight: 21,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: ACCENT,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
    marginTop: 4,
  },
  emptyBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
