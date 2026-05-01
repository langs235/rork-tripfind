import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Layers, Zap } from 'lucide-react-native';
import { useColors, SPACING, RADIUS } from '@/constants/design';

type Category = 'dreams' | 'ideas' | 'almost' | 'doable';

const CATEGORIES: { id: Category; label: string; description: string; action: string }[] = [
  {
    id: 'dreams',
    label: 'Dreams',
    description: 'Trips you've saved but haven't checked yet.',
    action: 'Check it',
  },
  {
    id: 'ideas',
    label: 'Ideas',
    description: 'Checked trips that need more time or budget.',
    action: 'Plan',
  },
  {
    id: 'almost',
    label: 'Almost',
    description: 'Close — possible soon if the timing works.',
    action: 'Plan',
  },
  {
    id: 'doable',
    label: 'Doable',
    description: 'You could do this now. Reality Score 75+.',
    action: 'Go',
  },
];

export default function TripsScreen() {
  const colors = useColors();
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<Category>('dreams');

  const active = CATEGORIES.find(c => c.id === activeCategory)!;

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
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Empty state */}
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.accent + '18' }]}>
            <Layers size={32} color={colors.accent} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
            No {active.label.toLowerCase()} yet
          </Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            {active.description}
          </Text>
          {active.id === 'dreams' && (
            <TouchableOpacity
              style={[styles.emptyBtn, { backgroundColor: colors.accent }]}
              onPress={() => router.push('/(tabs)/find')}
              activeOpacity={0.8}
            >
              <Zap size={16} color={colors.textPrimary} />
              <Text style={[styles.emptyBtnText, { color: colors.textPrimary }]}>Drop a trip</Text>
            </TouchableOpacity>
          )}
        </View>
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
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  chipText: { fontSize: 14, fontWeight: '600' },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxxl,
    paddingBottom: SPACING.huge,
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
  emptySub: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: SPACING.xl },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
  },
  emptyBtnText: { fontSize: 15, fontWeight: '600' },
});
