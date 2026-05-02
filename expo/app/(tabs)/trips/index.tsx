import React, { useState, useCallback } from 'react';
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
import { fetchSavedItems } from '@/lib/savedItemsDb';
import type { SavedItem } from '@/lib/savedItemsDb';
import TripCard from '@/components/TripCard';

type Category = 'dreams' | 'ideas' | 'almost' | 'doable';

const CATEGORIES: { id: Category; label: string; lockedSub: string }[] = [
  {
    id: 'dreams',
    label: 'Dreams',
    lockedSub: '',
  },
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
  const { user } = useAuth();

  const [activeCategory, setActiveCategory] = useState<Category>('dreams');
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (!user) { setLoading(false); setSavedItems([]); return; }
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const items = await fetchSavedItems(user.id);
      setSavedItems(items);
    } catch (err) {
      console.error('[Trips] load error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const goFind = useCallback(() => router.push('/(tabs)/find'), [router]);

  const dreamsCount = savedItems.length;
  const activeCat = CATEGORIES.find(c => c.id === activeCategory)!;

  const renderDreams = () => {
    if (loading) {
      return (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={colors.accent} />
        </View>
      );
    }

    if (dreamsCount === 0) {
      return (
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyIconWrap, { backgroundColor: colors.accent + '1A' }]}>
            <Ionicons name="bookmark-outline" size={32} color={colors.accent} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
            Save a trip to see it here
          </Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            Upload a photo or link on Find, then save the destinations you like.
          </Text>
          <TouchableOpacity
            style={[styles.emptyBtn, { backgroundColor: colors.accent }]}
            onPress={goFind}
            activeOpacity={0.8}
          >
            <Text style={styles.emptyBtnText}>Drop a trip</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load(true)}
            tintColor={colors.accent}
          />
        }
      >
        {savedItems.map(item => (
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
        <Text style={styles.emptyBtnText}>Check a trip</Text>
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
            const showBadge = cat.id === 'dreams' && dreamsCount > 0 && !loading;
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
                {showBadge && (
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: isActive ? 'rgba(255,255,255,0.3)' : colors.accent },
                    ]}
                  >
                    <Text style={styles.badgeText}>{dreamsCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Content */}
        {activeCategory === 'dreams'
          ? renderDreams()
          : renderLocked(activeCat.lockedSub)}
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
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  loadingWrap: {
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
  emptyBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});
