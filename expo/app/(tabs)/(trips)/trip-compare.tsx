import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Plane, Hotel, DollarSign, Star, Zap, Check } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { formatPrice } from '@/lib/currency';
import { checkAndUnlock } from '@/lib/achievements';
import type { TripBundle } from '@/types/supabase';
import SandboxNotice from '@/components/SandboxNotice';

const BUNDLE_META: Record<string, { emoji: string; color: string }> = {
  cheapest:    { emoji: '💸', color: '#10B981' },
  'best-fit':  { emoji: '⭐', color: '#6B4EFF' },
  'best-value':{ emoji: '🏆', color: '#D4810B' },
};

const ORDER = ['cheapest', 'best-fit', 'best-value'] as const;

type Row = { label: string; icon: any; getValue: (b: TripBundle) => string; bestFn?: (vals: string[]) => number };

export default function TripCompareScreen() {
  const router = useRouter();
  const { tripRequestId } = useLocalSearchParams<{ tripRequestId: string }>();
  const { colors, isDarkMode, appSettings } = useAppSettings();
  const currency = appSettings.currency ?? 'EUR';

  const [bundles, setBundles] = useState<TripBundle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tripRequestId) return;
    supabase
      .from('trip_bundles')
      .select('*')
      .eq('trip_request_id', tripRequestId)
      .then(({ data }) => {
        const sorted = [...(data ?? [])].sort(
          (a, b) => ORDER.indexOf(a.bundle_type as any) - ORDER.indexOf(b.bundle_type as any)
        );
        setBundles(sorted);
        setLoading(false);
        // Unlock "Smart Shopper" achievement for comparing bundles
        void checkAndUnlock({ action: 'compare_bundles' });
      });
  }, [tripRequestId]);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <ActivityIndicator size="large" color="#6B4EFF" style={{ marginTop: 80 }} />
      </View>
    );
  }

  const rows: Row[] = [
    {
      label: 'Total Price',
      icon: DollarSign,
      getValue: b => formatPrice(b.total_price_eur, currency),
      bestFn: vals => vals.reduce((best, v, i) => {
        const num = bundles[i]?.total_price_eur ?? Infinity;
        return num < (bundles[best]?.total_price_eur ?? Infinity) ? i : best;
      }, 0),
    },
    {
      label: 'Per Person',
      icon: DollarSign,
      getValue: b => b.per_person_eur ? formatPrice(b.per_person_eur, currency) : '—',
      bestFn: vals => vals.reduce((best, v, i) => {
        const num = bundles[i]?.per_person_eur ?? Infinity;
        return num < (bundles[best]?.per_person_eur ?? Infinity) ? i : best;
      }, 0),
    },
    {
      label: 'Flight',
      icon: Plane,
      getValue: b => b.transport_title ?? '—',
    },
    {
      label: 'Flight Cost',
      icon: DollarSign,
      getValue: b => b.transport_price_eur ? formatPrice(b.transport_price_eur, currency) : '—',
      bestFn: vals => vals.reduce((best, v, i) => {
        const num = bundles[i]?.transport_price_eur ?? Infinity;
        return num < (bundles[best]?.transport_price_eur ?? Infinity) ? i : best;
      }, 0),
    },
    {
      label: 'Hotel',
      icon: Hotel,
      getValue: b => b.stay_title ?? '—',
    },
    {
      label: 'Hotel Cost',
      icon: DollarSign,
      getValue: b => b.stay_price_eur ? formatPrice(b.stay_price_eur, currency) : '—',
      bestFn: vals => vals.reduce((best, v, i) => {
        const num = bundles[i]?.stay_price_eur ?? Infinity;
        return num < (bundles[best]?.stay_price_eur ?? Infinity) ? i : best;
      }, 0),
    },
    {
      label: 'Activities',
      icon: Zap,
      getValue: b => {
        try {
          const acts = typeof b.activities === 'string' ? JSON.parse(b.activities) : (b.activities ?? []);
          return acts.length > 0 ? `${acts.length} included` : 'None';
        } catch { return '—'; }
      },
    },
  ];

  const cardBg = isDarkMode ? 'rgba(255,255,255,0.06)' : '#fff';
  const borderColor = isDarkMode ? 'rgba(255,255,255,0.08)' : '#EEE9FF';

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <SandboxNotice style={styles.sandboxNotice} />
          {/* Bundle headers */}
          <View style={styles.headerRow}>
            <View style={styles.labelCol} />
            {bundles.map(b => {
              const meta = BUNDLE_META[b.bundle_type] ?? BUNDLE_META['best-fit'];
              return (
                <TouchableOpacity
                  key={b.id}
                  style={[styles.bundleCol, styles.bundleHeader, { backgroundColor: cardBg, borderColor }]}
                  onPress={() => router.push({ pathname: '/(tabs)/(trips)/trip-detail-view', params: { bundleId: b.id } })}
                  activeOpacity={0.8}
                >
                  <Text style={styles.bundleEmoji}>{meta.emoji}</Text>
                  <Text style={[styles.bundleType, { color: meta.color }]}>
                    {b.bundle_type.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase())}
                  </Text>
                  <Text style={[styles.viewDetail, { color: meta.color }]}>View →</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Comparison rows */}
          {rows.map(row => {
            const vals = bundles.map(b => row.getValue(b));
            const bestIdx = row.bestFn ? row.bestFn(vals) : -1;
            const Icon = row.icon;
            return (
              <View key={row.label} style={[styles.row, { borderColor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#F0EEFF' }]}>
                <View style={styles.labelCol}>
                  <Icon size={13} color={colors.textMuted} />
                  <Text style={[styles.rowLabel, { color: colors.textSecondary }]}>{row.label}</Text>
                </View>
                {vals.map((val, i) => {
                  const isBest = bestIdx === i;
                  return (
                    <View key={i} style={[styles.bundleCol, styles.cellWrap]}>
                      {isBest && (
                        <View style={styles.bestBadge}>
                          <Check size={9} color="#10B981" />
                        </View>
                      )}
                      <Text
                        style={[
                          styles.cellVal,
                          { color: isBest ? '#10B981' : colors.text },
                          isBest && styles.cellValBest,
                        ]}
                        numberOfLines={2}
                      >
                        {val}
                      </Text>
                    </View>
                  );
                })}
              </View>
            );
          })}

          {/* Why this fits rows */}
          {bundles.some(b => b.why_this_fits) && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Why it fits</Text>
              <View style={styles.headerRow}>
                <View style={styles.labelCol} />
                {bundles.map(b => (
                  <View key={b.id} style={[styles.bundleCol, styles.whyCell, { backgroundColor: cardBg, borderColor }]}>
                    <Text style={[styles.whyText, { color: colors.textSecondary }]} numberOfLines={5}>
                      {b.why_this_fits ?? '—'}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const COL_WIDTH = 110;

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16, gap: 2, paddingBottom: 60 },
  sandboxNotice: { marginBottom: 10 },
  headerRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  labelCol: { width: 90, flexDirection: 'row', alignItems: 'center', gap: 4, paddingRight: 4 },
  bundleCol: { width: COL_WIDTH, flex: 1 },
  bundleHeader: {
    alignItems: 'center', padding: 12, borderRadius: 14,
    borderWidth: 1, gap: 4,
  },
  bundleEmoji: { fontSize: 22 },
  bundleType: { fontSize: 11, fontWeight: '700', textAlign: 'center' },
  viewDetail: { fontSize: 10, fontWeight: '500' },
  row: {
    flexDirection: 'row', gap: 8, paddingVertical: 10,
    borderBottomWidth: 1, alignItems: 'center',
  },
  rowLabel: { fontSize: 11, flex: 1 },
  cellWrap: { alignItems: 'center', position: 'relative' },
  cellVal: { fontSize: 12, textAlign: 'center', flexWrap: 'wrap' },
  cellValBest: { fontWeight: '700' },
  bestBadge: {
    position: 'absolute', top: -6, right: 0,
    backgroundColor: '#ECFDF5', borderRadius: 6,
    width: 14, height: 14, alignItems: 'center', justifyContent: 'center',
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  whyCell: { padding: 10, borderRadius: 10, borderWidth: 1 },
  whyText: { fontSize: 11, lineHeight: 16 },
});
