import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColors, SPACING, RADIUS } from '@/constants/design';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import TripCard, {
  type TripEntry,
  type TripCategory,
} from '@/components/TripCard';

type Category = 'dreams' | 'ideas' | 'almost' | 'doable';

const CATEGORIES: { id: Category; label: string; emptyTitle: string; emptySub: string }[] = [
  {
    id: 'dreams',
    label: 'Dreams',
    emptyTitle: 'No dreams yet',
    emptySub: 'Save trips from Inspire or upload a photo to start.',
  },
  {
    id: 'ideas',
    label: 'Ideas',
    emptyTitle: 'No Ideas yet',
    emptySub: 'Checked trips with Reality Score under 50 will appear here.',
  },
  {
    id: 'almost',
    label: 'Almost',
    emptyTitle: 'Nothing Almost yet',
    emptySub: 'Checked trips scoring 50–74 — close but not quite — will appear here.',
  },
  {
    id: 'doable',
    label: 'Doable',
    emptyTitle: 'No Doable trips yet',
    emptySub: 'Trips with Reality Score 75+ that you could book right now.',
  },
];

export default function TripsScreen() {
  const colors = useColors();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [activeCategory, setActiveCategory] = useState<Category>('dreams');
  const [dreams, setDreams] = useState<TripEntry[]>([]);
  const [checkedTrips, setCheckedTrips] = useState<TripEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Counts for badges
  const counts: Record<Category, number> = {
    dreams: dreams.length,
    ideas: checkedTrips.filter(t => t.category === 'idea').length,
    almost: checkedTrips.filter(t => t.category === 'almost').length,
    doable: checkedTrips.filter(t => t.category === 'doable').length,
  };

  const fetchAll = useCallback(async () => {
    if (!user?.id) return;
    setFetchError(null);

    // Dreams: from clusters table
    const { data: clusterData, error: clusterErr } = await supabase
      .from('clusters')
      .select('id, destination_name, destination_country, destination_emoji')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (clusterErr) {
      console.warn('[Trips] clusters fetch error:', clusterErr.message);
      setDreams([]);
      setFetchError('Could not load your trips. Pull to refresh.');
    } else {
      setDreams(
        (clusterData ?? []).map(c => ({
          id: c.id,
          destination_name: c.destination_name,
          destination_country: c.destination_country,
          destination_emoji: c.destination_emoji,
          category: 'dream' as TripCategory,
        })),
      );
    }

    // Checked trips: from reality_checks table
    const { data: rcData, error: rcErr } = await supabase
      .from('reality_checks')
      .select(
        'id, destination_name, destination_country, reality_score, category, estimated_min_price, estimated_max_price, trip_request_id',
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (rcErr) {
      console.warn('[Trips] reality_checks fetch error:', rcErr.message);
      setCheckedTrips([]);
      setFetchError('Could not load your trips. Pull to refresh.');
      return;
    }

    const entries: TripEntry[] = (rcData ?? []).map(rc => ({
      id: rc.id,
      reality_check_id: rc.id,
      destination_name: rc.destination_name,
      destination_country: rc.destination_country,
      destination_emoji: null,
      category: rc.category as TripCategory,
      reality_score: rc.reality_score,
      estimated_min_price: rc.estimated_min_price ?? undefined,
      estimated_max_price: rc.estimated_max_price ?? undefined,
      trip_request_id: rc.trip_request_id ?? undefined,
    }));

    setCheckedTrips(entries);
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      if (authLoading) return;
      if (!user?.id) {
        setDreams([]);
        setCheckedTrips([]);
        return;
      }
      setLoading(true);
      void fetchAll().finally(() => setLoading(false));
    }, [fetchAll, authLoading, user?.id]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAll();
    setRefreshing(false);
  }, [fetchAll]);

  const goFind = useCallback(() => router.push('/(tabs)/find'), [router]);

  const handleShare = useCallback(async (item: TripEntry) => {
    try {
      await Share.share({
        message: `Check out ${item.destination_name}, ${item.destination_country} on TripFind! Reality Score: ${item.reality_score ?? 'unknown'}.`,
      });
    } catch {
      // User dismissed
    }
  }, []);

  const handleOpen = useCallback((item: TripEntry) => {
    if (item.trip_request_id) {
      router.push({
        pathname: '/(tabs)/(trips)/trip-results',
        params: { tripRequestId: item.trip_request_id },
      });
    } else if (item.reality_check_id) {
      router.push({
        pathname: '/(tabs)/(trips)/trip-filters',
        params: {
          destinationName: item.destination_name,
          destinationCountry: item.destination_country,
          mediaId: '',
          source: 'reality_check',
          realityCheckId: item.reality_check_id,
        },
      });
    }
  }, [router]);

  const displayedItems: TripEntry[] =
    activeCategory === 'dreams'
      ? dreams
      : checkedTrips.filter(t => {
          if (activeCategory === 'ideas') return t.category === 'idea';
          if (activeCategory === 'almost') return t.category === 'almost';
          if (activeCategory === 'doable') return t.category === 'doable';
          return false;
        });

  const activeCat = CATEGORIES.find(c => c.id === activeCategory)!;

  const renderContent = () => {
    if (authLoading || loading) {
      return (
        <View style={styles.centerWrap}>
          <ActivityIndicator color={colors.accent} />
        </View>
      );
    }

    if (fetchError) {
      return (
        <View style={styles.emptyWrap}>
          <Ionicons name="cloud-offline-outline" size={32} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Something went wrong</Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>{fetchError}</Text>
        </View>
      );
    }

    if (!user) {
      return (
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyIconWrap, { backgroundColor: colors.surfaceRaised }]}>
            <Ionicons name="person-outline" size={32} color={colors.textMuted} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
            Sign in to see your trips
          </Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            Create an account to save and track your dream destinations.
          </Text>
        </View>
      );
    }

    if (displayedItems.length === 0) {
      return (
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyIconWrap, { backgroundColor: colors.accent + '1A' }]}>
            <Ionicons name="compass-outline" size={32} color={colors.accent} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
            {activeCat.emptyTitle}
          </Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            {activeCat.emptySub}
          </Text>
          <TouchableOpacity
            style={[styles.emptyBtn, { backgroundColor: colors.accent }]}
            onPress={goFind}
            activeOpacity={0.8}
          >
            <Text style={styles.emptyBtnText}>
              {activeCategory === 'dreams' ? 'Find a trip' : 'Check a trip'}
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <ScrollView
        style={styles.listScroll}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
        }
      >
        {displayedItems.map(item => (
          <TripCard
            key={item.id}
            item={item}
            onCheck={goFind}
            onPlan={() => handleOpen(item)}
            onGo={() => handleOpen(item)}
            onShare={() => handleShare(item)}
          />
        ))}
      </ScrollView>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Trips</Text>
        </View>

        {/* Category chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsScroll}
          contentContainerStyle={styles.chipsContent}
        >
          {CATEGORIES.map(cat => {
            const isActive = cat.id === activeCategory;
            const count = counts[cat.id];
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isActive ? colors.accent : colors.surface,
                    borderColor: isActive ? colors.accent : colors.border,
                  },
                ]}
                onPress={() => setActiveCategory(cat.id)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: isActive ? '#fff' : colors.textSecondary },
                  ]}
                >
                  {cat.label}
                </Text>
                {count > 0 && (
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor: isActive
                          ? 'rgba(255,255,255,0.3)'
                          : colors.accent,
                      },
                    ]}
                  >
                    <Text style={styles.badgeText}>{count}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {renderContent()}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  header: {
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.8 },
  chipsScroll: { flexGrow: 0 },
  chipsContent: {
    paddingHorizontal: SPACING.xxl,
    gap: SPACING.sm,
    paddingBottom: SPACING.lg,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  chipText: { fontSize: 14, fontWeight: '600' },
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  listScroll: { flex: 1 },
  listContent: {
    paddingHorizontal: SPACING.xxl,
    paddingBottom: SPACING.huge,
    gap: SPACING.md,
  },
  centerWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxxl,
    paddingBottom: SPACING.huge,
    gap: SPACING.md,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  emptyTitle: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  emptySub: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  emptyBtn: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
  },
  emptyBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
});
