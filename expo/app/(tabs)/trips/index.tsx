import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColors, SPACING, RADIUS } from '@/constants/design';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import TripCard, { type DreamEntry } from '@/components/TripCard';

type Category = 'dreams' | 'ideas' | 'almost' | 'doable';

const CATEGORIES: { id: Category; label: string; lockedSub: string }[] = [
  { id: 'dreams', label: 'Dreams', lockedSub: '' },
  {
    id: 'ideas',
    label: 'Ideas',
    lockedSub: "Trips you've checked that need more time or budget will appear here.",
  },
  {
    id: 'almost',
    label: 'Almost',
    lockedSub: 'Checked trips that are close — possible soon if timing works.',
  },
  {
    id: 'doable',
    label: 'Doable',
    lockedSub: 'Trips with Reality Score 75+ that you could do right now.',
  },
];

export default function TripsScreen() {
  const colors = useColors();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [activeCategory, setActiveCategory] = useState<Category>('dreams');
  const [dreams, setDreams] = useState<DreamEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDreams = useCallback(async () => {
    if (!user?.id) return;

    const { data, error } = await supabase
      .from('clusters')
      .select('id, destination_name, destination_country, destination_emoji')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Dreams fetch error:', error);
      return;
    }

    console.log('Dreams fetched:', data?.length, 'items');
    setDreams(data || []);
  }, [user?.id]);

  // Fires on mount and whenever auth resolves (user?.id changes)
  useEffect(() => {
    if (authLoading) return;
    setLoading(true);
    fetchDreams().finally(() => setLoading(false));
  }, [fetchDreams, authLoading]);

  // Re-fetches silently each time the Trips tab gains focus
  useFocusEffect(
    useCallback(() => {
      if (authLoading || !user?.id) return;
      void fetchDreams();
    }, [fetchDreams, authLoading, user?.id]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchDreams();
    setRefreshing(false);
  }, [fetchDreams]);

  const goFind = useCallback(() => router.push('/(tabs)/find'), [router]);

  const dreamsCount = dreams.length;
  const activeCat = CATEGORIES.find(c => c.id === activeCategory)!;

  const renderDreams = () => {
    if (authLoading || loading) {
      return (
        <View style={styles.centerWrap}>
          <ActivityIndicator color={colors.accent} />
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

    if (dreamsCount === 0) {
      return (
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyIconWrap, { backgroundColor: colors.accent + '1A' }]}>
            <Ionicons name="compass-outline" size={32} color={colors.accent} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No saved trips yet</Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            Save a trip to see it here
          </Text>
          <TouchableOpacity
            style={[styles.emptyBtn, { backgroundColor: colors.accent }]}
            onPress={goFind}
            activeOpacity={0.8}
          >
            <Text style={[styles.emptyBtnText, { color: colors.textPrimary }]}>Find a trip</Text>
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
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
          />
        }
      >
        {dreams.map(item => (
          <TripCard key={item.id} item={item} onCheck={goFind} />
        ))}
      </ScrollView>
    );
  };

  const renderLocked = (sub: string) => (
    <View style={styles.emptyWrap}>
      <View style={[styles.emptyIconWrap, { backgroundColor: colors.surfaceRaised }]}>
        <Ionicons name="lock-closed" size={32} color={colors.textMuted} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
        Check a trip to see it here
      </Text>
      <Text style={[styles.emptySub, { color: colors.textSecondary }]}>{sub}</Text>
      <TouchableOpacity
        style={[styles.emptyBtn, { backgroundColor: colors.accent }]}
        onPress={goFind}
        activeOpacity={0.8}
      >
        <Text style={[styles.emptyBtnText, { color: colors.textPrimary }]}>Check a trip</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* Header */}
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
            const showBadge = cat.id === 'dreams' && dreamsCount > 0 && !loading && !authLoading;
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
                    { color: isActive ? colors.textPrimary : colors.textSecondary },
                  ]}
                >
                  {cat.label}
                </Text>
                {showBadge && (
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor: isActive
                          ? colors.textPrimary + '44'
                          : colors.accent,
                      },
                    ]}
                  >
                    <Text style={[styles.badgeText, { color: colors.textPrimary }]}>
                      {dreamsCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Content */}
        {activeCategory === 'dreams' ? renderDreams() : renderLocked(activeCat.lockedSub)}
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
  badgeText: { fontSize: 11, fontWeight: '700' },
  listScroll: { flex: 1 },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: SPACING.xxl,
    paddingBottom: SPACING.huge,
    gap: SPACING.md,
  },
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
  emptyBtnText: { fontSize: 15, fontWeight: '600' },
});
