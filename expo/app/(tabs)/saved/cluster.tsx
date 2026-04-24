import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Plane, Hotel } from 'lucide-react-native';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { formatPrice } from '@/lib/currency';
import type { Cluster, SavedItem } from '@/lib/savedItemsDb';

const BUNDLE_LABEL: Record<string, string> = {
  cheapest: '💸 Cheapest',
  'best-fit': '⭐ Best Fit',
  'best-value': '🏆 Best Value',
};

const BUNDLE_COLOR: Record<string, string> = {
  cheapest: '#10B981',
  'best-fit': '#6B4EFF',
  'best-value': '#D4810B',
};

export default function ClusterDetailScreen() {
  const router = useRouter();
  const { clusterJson } = useLocalSearchParams<{ clusterJson: string }>();
  const { colors, isDarkMode, appSettings } = useAppSettings();
  const currency = appSettings.currency ?? 'EUR';

  const cluster: Cluster | null = (() => {
    try { return JSON.parse(clusterJson ?? ''); } catch { return null; }
  })();

  if (!cluster) {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <SafeAreaView style={styles.center}>
          <Text style={[styles.errorText, { color: colors.text }]}>Could not load saved trips.</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtnLarge}>
            <Text style={styles.backBtnLargeText}>Go back</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    );
  }

  const cardBg = isDarkMode ? 'rgba(255,255,255,0.06)' : '#fff';
  const cardBorder = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(107,78,255,0.08)';

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.topCenter}>
            <Text style={[styles.topEmoji]}>{cluster.destination_emoji}</Text>
            <Text style={[styles.topTitle, { color: colors.text }]}>{cluster.destination_country}</Text>
          </View>
          <View style={{ width: 36 }} />
        </View>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {cluster.count} {cluster.count === 1 ? 'saved trip' : 'saved trips'}
        </Text>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {cluster.items.map((item: SavedItem) => {
            const accent = BUNDLE_COLOR[item.bundle_type ?? ''] ?? '#6B4EFF';
            return (
              <View
                key={item.id}
                style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder, borderLeftColor: accent }]}
              >
                <View style={styles.cardHeader}>
                  <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
                    {item.trip_title ?? item.destination_name}
                  </Text>
                  {item.bundle_type ? (
                    <View style={[styles.bundleBadge, { backgroundColor: accent + '22' }]}>
                      <Text style={[styles.bundleBadgeText, { color: accent }]}>
                        {BUNDLE_LABEL[item.bundle_type] ?? item.bundle_type}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {item.trip_summary ? (
                  <Text style={[styles.cardSummary, { color: colors.textSecondary }]} numberOfLines={3}>
                    {item.trip_summary}
                  </Text>
                ) : null}

                {item.total_price_eur ? (
                  <Text style={[styles.cardPrice, { color: accent }]}>
                    {formatPrice(item.total_price_eur, currency)}
                  </Text>
                ) : null}

                <View style={styles.cardMeta}>
                  {item.transport_title ? (
                    <View style={styles.metaRow}>
                      <Plane size={13} color={colors.textSecondary} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]} numberOfLines={1}>
                        {item.transport_title}
                      </Text>
                    </View>
                  ) : null}
                  {item.stay_title ? (
                    <View style={styles.metaRow}>
                      <Hotel size={13} color={colors.textSecondary} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]} numberOfLines={1}>
                        {item.stay_title}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <Text style={[styles.savedDate, { color: colors.textSecondary }]}>
                  Saved {new Date(item.saved_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </Text>
              </View>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, padding: 20 },
  errorText: { fontSize: 16, textAlign: 'center' },
  backBtnLarge: { backgroundColor: '#6B4EFF', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  backBtnLargeText: { color: '#fff', fontWeight: '600' as const },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  topEmoji: { fontSize: 24 },
  topTitle: { fontSize: 20, fontWeight: '700' as const },
  subtitle: { fontSize: 13, paddingHorizontal: 20, marginBottom: 4 },
  scroll: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40, gap: 14 },

  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderLeftWidth: 4,
    padding: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: { fontSize: 15, fontWeight: '700' as const, flex: 1 },
  bundleBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  bundleBadgeText: { fontSize: 11, fontWeight: '700' as const },
  cardSummary: { fontSize: 13, lineHeight: 18 },
  cardPrice: { fontSize: 18, fontWeight: '700' as const },
  cardMeta: { gap: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 12, flex: 1 },
  savedDate: { fontSize: 11, marginTop: 4 },
});
