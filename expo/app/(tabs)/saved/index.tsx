import React, { useEffect, useState, useCallback } from 'react';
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
import { useRouter } from 'expo-router';
import { Bookmark, ChevronRight, MapPin } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { fetchSavedItems, groupByCluster } from '@/lib/savedItemsDb';
import type { Cluster } from '@/lib/savedItemsDb';

export default function SavedTripsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors, isDarkMode } = useAppSettings();

  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      const items = await fetchSavedItems(user.id);
      setClusters(groupByCluster(items));
    } catch (err) {
      console.error('[SavedTrips] load error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => { void load(); }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    void load();
  };

  const cardBg = isDarkMode ? 'rgba(255,255,255,0.06)' : '#fff';
  const cardBorder = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(107,78,255,0.08)';

  const readinessLabel = (count: number) =>
    count >= 5 ? '✅ Trip ready' :
    count >= 3 ? '🔄 Almost ready' :
    '📍 Keep saving';

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <SafeAreaView style={styles.center}>
          <ActivityIndicator size="large" color="#6B4EFF" />
        </SafeAreaView>
      </View>
    );
  }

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
          {clusters.length === 0 ? (
            <EmptyState onFindTrip={() => router.push('/(tabs)/create')} colors={colors} />
          ) : (
            <>
              {clusters.map((cluster) => (
                <TouchableOpacity
                  key={cluster.cluster_key}
                  style={[styles.clusterCard, { backgroundColor: cardBg, borderColor: cardBorder }]}
                  onPress={() => router.push({ pathname: '/(tabs)/saved/cluster', params: { clusterKey: cluster.cluster_key, clusterJson: JSON.stringify(cluster) } })}
                  activeOpacity={0.8}
                >
                  <View style={styles.clusterLeft}>
                    <Text style={styles.clusterEmoji}>{cluster.destination_emoji}</Text>
                    <View style={styles.clusterInfo}>
                      <Text style={[styles.clusterCountry, { color: colors.text }]}>{cluster.destination_country}</Text>
                      <Text style={[styles.clusterCount, { color: colors.textSecondary }]}>
                        {cluster.count} {cluster.count === 1 ? 'trip saved' : 'trips saved'}
                      </Text>
                      <Text style={[styles.clusterReadiness, { color: colors.textSecondary }]}>
                        {readinessLabel(cluster.count)}
                      </Text>
                    </View>
                  </View>
                  <ChevronRight size={18} color={colors.textSecondary} />
                </TouchableOpacity>
              ))}

              <View style={[styles.divider, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#E5E0F5' }]} />

              {/* Built just for you section */}
              <View style={styles.builtSection}>
                <Text style={[styles.builtTitle, { color: colors.text }]}>✨ Built just for you!</Text>
                <View style={[styles.builtPlaceholder, { backgroundColor: cardBg, borderColor: cardBorder }]}>
                  <Text style={styles.builtEmoji}>🧠</Text>
                  <Text style={[styles.builtBody, { color: colors.textSecondary }]}>
                    Save more trips and we'll build personalized itineraries based on your taste.
                  </Text>
                </View>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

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
  clusterInfo: { flex: 1, gap: 2 },
  clusterCountry: { fontSize: 17, fontWeight: '700' as const },
  clusterCount: { fontSize: 13, marginTop: 1 },
  clusterReadiness: { fontSize: 12, marginTop: 3 },

  divider: { height: 1, marginVertical: 8 },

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
