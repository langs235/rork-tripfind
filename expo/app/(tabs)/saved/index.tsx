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
import { Bookmark, ChevronRight, MapPin } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { supabase } from '@/lib/supabase';
import { fetchSavedItems, groupByCluster } from '@/lib/savedItemsDb';
import type { SavedItem, Cluster } from '@/lib/savedItemsDb';

// ── DB cluster type (from clusters table) ─────────────────────────────────────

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

// ── Status config ─────────────────────────────────────────────────────────────

const ALMOST_READY = 3;
const TRIP_READY = 5;

const STATUS_CONFIG: Record<string, { label: string; sublabel: (c: DbCluster) => string; color: string }> = {
  building: {
    label: '📍 Keep saving',
    sublabel: (c) => `${ALMOST_READY - c.save_count} more to unlock`,
    color: '#999',
  },
  almost: {
    label: '🔄 Almost ready',
    sublabel: (c) => `${TRIP_READY - c.save_count} more to unlock`,
    color: '#F5A623',
  },
  ready: {
    label: '✅ Trip ready',
    sublabel: () => 'Building your itinerary...',
    color: '#27AE60',
  },
  generating: {
    label: '⚡ Building your trip...',
    sublabel: () => 'This takes about a minute',
    color: '#3498DB',
  },
  generated: {
    label: '🎉 Your trip is ready!',
    sublabel: () => 'Tap to see your itinerary',
    color: '#9B59B6',
  },
  failed: {
    label: '⚠️ Generation failed',
    sublabel: () => 'Save more trips to retry',
    color: '#E74C3C',
  },
};

// ── Screen ────────────────────────────────────────────────────────────────────

export default function SavedTripsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors, isDarkMode } = useAppSettings();

  const [dbClusters, setDbClusters] = useState<DbCluster[]>([]);
  const [loading, setLoading] = useState(true);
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

  // Refresh every time the tab gains focus.
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const onRefresh = () => void load(true);

  const cardBg = isDarkMode ? 'rgba(255,255,255,0.06)' : '#fff';
  const cardBorder = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(107,78,255,0.08)';

  const handleClusterPress = useCallback(async (cluster: DbCluster) => {
    // Generated clusters go straight to trip results.
    if (cluster.status === 'generated' && cluster.generated_trip_request_id) {
      router.push({
        pathname: '/(tabs)/(trips)/trip-results',
        params: { tripRequestId: cluster.generated_trip_request_id },
      });
      return;
    }

    // All other statuses: show saved items for this cluster.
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
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <SafeAreaView style={styles.center}>
          <ActivityIndicator size="large" color="#6B4EFF" />
        </SafeAreaView>
      </View>
    );
  }

  const generatedClusters = dbClusters.filter((c) => c.status === 'generated');
  const generatingClusters = dbClusters.filter((c) => c.status === 'generating');
  const otherClusters = dbClusters.filter((c) => c.status !== 'generated' && c.status !== 'generating');

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <Bookmark size={22} color="#6B4EFF" strokeWidth={2} />
          <Text style={[styles.title, { color: colors.text }]}>Saved Trips</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6B4EFF" />}
        >
          {dbClusters.length === 0 ? (
            <EmptyState onFindTrip={() => router.push('/(tabs)/create')} colors={colors} />
          ) : (
            <>
              {/* Cluster cards */}
              {otherClusters.map((cluster) => (
                <ClusterCard
                  key={cluster.id}
                  cluster={cluster}
                  cardBg={cardBg}
                  cardBorder={cardBorder}
                  colors={colors}
                  onPress={() => void handleClusterPress(cluster)}
                />
              ))}

              {/* Built just for you section */}
              <View style={[styles.divider, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#E5E0F5' }]} />
              <BuiltForYouSection
                generatedClusters={generatedClusters}
                generatingClusters={generatingClusters}
                cardBg={cardBg}
                cardBorder={cardBorder}
                colors={colors}
                isDarkMode={isDarkMode}
                onGeneratedPress={(c) => void handleClusterPress(c)}
              />
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// ── Cluster card ──────────────────────────────────────────────────────────────

function ClusterCard({
  cluster, cardBg, cardBorder, colors, onPress,
}: {
  cluster: DbCluster;
  cardBg: string;
  cardBorder: string;
  colors: Record<string, string>;
  onPress: () => void;
}) {
  const cfg = STATUS_CONFIG[cluster.status] ?? STATUS_CONFIG.building;
  const tripLabel = cluster.save_count === 1 ? 'trip saved' : 'trips saved';

  return (
    <TouchableOpacity
      style={[styles.clusterCard, { backgroundColor: cardBg, borderColor: cardBorder }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.clusterLeft}>
        <Text style={styles.clusterEmoji}>{cluster.destination_emoji ?? '🌍'}</Text>
        <View style={styles.clusterInfo}>
          <Text style={[styles.clusterCountry, { color: colors.text }]}>{cluster.destination_country}</Text>
          <Text style={[styles.clusterCount, { color: colors.textSecondary }]}>
            {cluster.save_count} {tripLabel}
          </Text>
          <Text style={[styles.clusterStatus, { color: cfg.color }]}>{cfg.label}</Text>
          <Text style={[styles.clusterSublabel, { color: colors.textSecondary }]}>
            {cfg.sublabel(cluster)}
          </Text>
        </View>
      </View>
      {cluster.status === 'generating' ? (
        <ActivityIndicator size="small" color="#3498DB" />
      ) : (
        <ChevronRight size={18} color={colors.textSecondary} />
      )}
    </TouchableOpacity>
  );
}

// ── Built just for you section ────────────────────────────────────────────────

function BuiltForYouSection({
  generatedClusters, generatingClusters, cardBg, cardBorder, colors, isDarkMode, onGeneratedPress,
}: {
  generatedClusters: DbCluster[];
  generatingClusters: DbCluster[];
  cardBg: string;
  cardBorder: string;
  colors: Record<string, string>;
  isDarkMode: boolean;
  onGeneratedPress: (c: DbCluster) => void;
}) {
  return (
    <View style={styles.builtSection}>
      <Text style={[styles.builtTitle, { color: colors.text }]}>✨ Built just for you!</Text>

      {generatingClusters.map((c) => (
        <View key={c.id} style={[styles.generatingCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <ActivityIndicator size="small" color="#3498DB" />
          <Text style={[styles.generatingText, { color: colors.textSecondary }]}>
            Building your {c.destination_emoji} {c.destination_country} trip...
          </Text>
        </View>
      ))}

      {generatedClusters.map((c) => (
        <TouchableOpacity
          key={c.id}
          style={[styles.generatedCard, { backgroundColor: isDarkMode ? 'rgba(155,89,182,0.15)' : '#F5F0FF', borderColor: '#9B59B6' }]}
          onPress={() => onGeneratedPress(c)}
          activeOpacity={0.85}
        >
          <View style={styles.generatedHeader}>
            <Text style={styles.generatedEmoji}>{c.destination_emoji ?? '🌍'}</Text>
            <View style={styles.generatedInfo}>
              <Text style={[styles.generatedCountry, { color: colors.text }]}>{c.destination_country}</Text>
              <Text style={[styles.generatedSub, { color: colors.textSecondary }]}>
                Based on your {c.save_count} saved trips
              </Text>
            </View>
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>New</Text>
            </View>
          </View>
          <Text style={styles.generatedCta}>Tap to see your personalized itinerary →</Text>
        </TouchableOpacity>
      ))}

      {generatedClusters.length === 0 && generatingClusters.length === 0 && (
        <View style={[styles.builtPlaceholder, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <Text style={styles.builtEmoji}>🧠</Text>
          <Text style={[styles.builtBody, { color: colors.textSecondary }]}>
            Save 5 trips to the same destination and we'll build a personalized itinerary automatically.
          </Text>
        </View>
      )}
    </View>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyState({ onFindTrip, colors }: { onFindTrip: () => void; colors: Record<string, string> }) {
  return (
    <View style={styles.emptyWrap}>
      <Text style={styles.emptyEmoji}>🗺️</Text>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>No saved trips yet</Text>
      <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
        Generate a trip and tap "Save Trip" to build your collection.
      </Text>
      <TouchableOpacity style={styles.emptyBtn} onPress={onFindTrip} activeOpacity={0.85}>
        <MapPin size={16} color="#fff" />
        <Text style={styles.emptyBtnText}>Find a trip</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.5 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40, gap: 12 },

  clusterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  clusterLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  clusterEmoji: { fontSize: 38 },
  clusterInfo: { flex: 1, gap: 1 },
  clusterCountry: { fontSize: 17, fontWeight: '700' as const },
  clusterCount: { fontSize: 13, marginTop: 1 },
  clusterStatus: { fontSize: 13, fontWeight: '600' as const, marginTop: 3 },
  clusterSublabel: { fontSize: 11, marginTop: 1 },

  divider: { height: 1, marginVertical: 4 },

  builtSection: { gap: 12 },
  builtTitle: { fontSize: 18, fontWeight: '700' as const },
  builtPlaceholder: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    gap: 10,
  },
  builtEmoji: { fontSize: 36 },
  builtBody: { fontSize: 14, lineHeight: 20, textAlign: 'center' },

  generatingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  generatingText: { fontSize: 14 },

  generatedCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    gap: 10,
  },
  generatedHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  generatedEmoji: { fontSize: 32 },
  generatedInfo: { flex: 1 },
  generatedCountry: { fontSize: 16, fontWeight: '700' as const },
  generatedSub: { fontSize: 12, marginTop: 2 },
  newBadge: { backgroundColor: '#9B59B6', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  newBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700' as const },
  generatedCta: { fontSize: 13, color: '#9B59B6', fontWeight: '600' as const },

  emptyWrap: { alignItems: 'center', gap: 12, paddingTop: 60, paddingBottom: 40 },
  emptyEmoji: { fontSize: 56 },
  emptyTitle: { fontSize: 20, fontWeight: '700' as const },
  emptyBody: { fontSize: 14, textAlign: 'center', lineHeight: 20, paddingHorizontal: 20 },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#6B4EFF',
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 14,
    marginTop: 8,
  },
  emptyBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' as const },
});
