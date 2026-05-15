import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors, SPACING, RADIUS } from '@/constants/design';

export interface RealityCheckData {
  id: string;
  destination_name: string;
  destination_country: string;
  reality_score: number;
  category: 'idea' | 'almost' | 'doable';
  estimated_min_price: number;
  estimated_max_price: number;
  cost_breakdown: {
    transport: number;
    accommodation: number;
    food: number;
    activities: number;
    buffer: number;
  };
  best_trip_format: string;
  logistics_summary: string;
  smart_version: string | null;
  alternatives: Array<{
    name: string;
    reason: string;
    estimated_price: number;
  }>;
}

interface Props {
  realityCheck: RealityCheckData;
  onPlan: () => void;
  onShare: () => void;
  onClose: () => void;
}

const CATEGORY_CONFIG = {
  idea: {
    label: 'Idea',
    sublabel: 'Cool, but not now',
    color: '#F59E0B',
    icon: '💭',
    actionLabel: 'Plan anyway',
  },
  almost: {
    label: 'Almost',
    sublabel: 'Close — worth planning',
    color: '#6C63FF',
    icon: '⚡',
    actionLabel: 'Plan this trip',
  },
  doable: {
    label: 'Doable',
    sublabel: 'You could do this',
    color: '#00D4A0',
    icon: '✓',
    actionLabel: 'Go',
  },
} as const;

export default function RealityCard({ realityCheck: rc, onPlan, onShare, onClose }: Props) {
  const colors = useColors();
  const config = CATEGORY_CONFIG[rc.category];

  const scoreColor =
    rc.reality_score >= 75 ? '#00D4A0' : rc.reality_score >= 50 ? '#6C63FF' : '#F59E0B';

  const costEntries = Object.entries(rc.cost_breakdown) as [string, number][];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="arrow-back" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Reality Check</Text>
        <TouchableOpacity onPress={onShare} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="share-outline" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Destination */}
      <Text style={[styles.destination, { color: colors.textPrimary }]}>{rc.destination_name}</Text>
      <Text style={[styles.country, { color: colors.textSecondary }]}>{rc.destination_country}</Text>

      {/* Score card */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <View style={styles.scoreRow}>
          <View>
            <Text style={[styles.scoreLabel, { color: colors.textSecondary }]}>Reality Score</Text>
            <Text style={[styles.scoreValue, { color: scoreColor }]}>
              {rc.reality_score}
              <Text style={[styles.scoreMax, { color: colors.textMuted }]}>/100</Text>
            </Text>
          </View>
          <View style={[styles.categoryBadge, { backgroundColor: config.color + '20' }]}>
            <Text style={styles.categoryIcon}>{config.icon}</Text>
            <View>
              <Text style={[styles.categoryLabel, { color: config.color }]}>{config.label}</Text>
              <Text style={[styles.categorySublabel, { color: colors.textMuted }]}>{config.sublabel}</Text>
            </View>
          </View>
        </View>
        <View style={[styles.scoreBar, { backgroundColor: colors.surfaceRaised }]}>
          <View style={[styles.scoreBarFill, { width: `${rc.reality_score}%` as any, backgroundColor: scoreColor }]} />
        </View>
      </View>

      {/* Cost */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>ESTIMATED COST</Text>
        <Text style={[styles.costRange, { color: colors.textPrimary }]}>
          €{rc.estimated_min_price}–€{rc.estimated_max_price}
          <Text style={[styles.costPerPerson, { color: colors.textSecondary }]}> per person</Text>
        </Text>
        {costEntries.map(([key, value]) => (
          <View key={key} style={styles.costRow}>
            <Text style={[styles.costKey, { color: colors.textSecondary }]}>
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </Text>
            <Text style={[styles.costValue, { color: colors.textPrimary }]}>€{value}</Text>
          </View>
        ))}
      </View>

      {/* Details */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.accent} />
          <Text style={[styles.detailText, { color: colors.textPrimary }]}>{rc.best_trip_format}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="navigate-outline" size={16} color={colors.accent} />
          <Text style={[styles.detailText, { color: colors.textPrimary }]}>
            Logistics: {rc.logistics_summary}
          </Text>
        </View>
        {rc.smart_version ? (
          <View style={[styles.smartVersion, { backgroundColor: colors.accent + '15' }]}>
            <Text style={[styles.smartVersionLabel, { color: colors.accent }]}>💡 Smarter version</Text>
            <Text style={[styles.smartVersionText, { color: colors.textSecondary }]}>
              {rc.smart_version}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Alternatives */}
      {rc.alternatives?.length > 0 && (
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>SIMILAR VIBES</Text>
          {rc.alternatives.map((alt, i) => (
            <View key={i} style={styles.alternativeRow}>
              <View style={styles.alternativeLeft}>
                <Text style={[styles.alternativeName, { color: colors.textPrimary }]}>{alt.name}</Text>
                <Text style={[styles.alternativeReason, { color: colors.textSecondary }]}>{alt.reason}</Text>
              </View>
              <Text style={[styles.alternativePrice, { color: colors.accent }]}>~€{alt.estimated_price}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Action */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.planButton, { backgroundColor: config.color }]}
          onPress={onPlan}
          activeOpacity={0.85}
        >
          <Text style={styles.planButtonText}>{config.actionLabel}</Text>
          <Text style={styles.planButtonCredit}>1 check</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.lg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  closeButton: { padding: 4 },
  headerTitle: { fontSize: 17, fontWeight: '600' },
  destination: { fontSize: 32, fontWeight: '700', marginBottom: 4, letterSpacing: -0.5 },
  country: { fontSize: 17, marginBottom: SPACING.xl },
  section: {
    borderRadius: RADIUS.large,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  scoreLabel: { fontSize: 13, fontWeight: '500', marginBottom: 4 },
  scoreValue: { fontSize: 48, fontWeight: '700', lineHeight: 56 },
  scoreMax: { fontSize: 20, fontWeight: '400' },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.medium,
  },
  categoryIcon: { fontSize: 24 },
  categoryLabel: { fontSize: 17, fontWeight: '700' },
  categorySublabel: { fontSize: 12 },
  scoreBar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  scoreBarFill: { height: '100%', borderRadius: 3 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
  },
  costRange: { fontSize: 28, fontWeight: '700', marginBottom: SPACING.md },
  costPerPerson: { fontSize: 15, fontWeight: '400' },
  costRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  costKey: { fontSize: 15 },
  costValue: { fontSize: 15, fontWeight: '600' },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: 6,
  },
  detailText: { fontSize: 15, flex: 1 },
  smartVersion: { borderRadius: RADIUS.medium, padding: SPACING.md, marginTop: SPACING.md },
  smartVersionLabel: { fontSize: 13, fontWeight: '600', marginBottom: 4 },
  smartVersionText: { fontSize: 14, lineHeight: 20 },
  alternativeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  alternativeLeft: { flex: 1, paddingRight: SPACING.md },
  alternativeName: { fontSize: 15, fontWeight: '600' },
  alternativeReason: { fontSize: 13, marginTop: 2 },
  alternativePrice: { fontSize: 15, fontWeight: '600' },
  actions: { marginTop: SPACING.xl },
  planButton: {
    borderRadius: RADIUS.medium,
    paddingVertical: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  planButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  planButtonCredit: { color: 'rgba(255,255,255,0.65)', fontSize: 13 },
});
