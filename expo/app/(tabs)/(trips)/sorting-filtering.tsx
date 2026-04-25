import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  DollarSign,
  ArrowUpDown,
  Check,
} from 'lucide-react-native';
import { useAppSettings } from '@/contexts/AppSettingsContext';

type SortKey = 'recommended' | 'price_low' | 'price_high' | 'duration' | 'date';

const SORT_OPTIONS: { id: SortKey; label: string; icon: React.ComponentType<{ size?: number; color?: string }> }[] = [
  { id: 'recommended', label: 'Recommended', icon: ArrowUpDown },
  { id: 'price_low', label: 'Price: Low to High', icon: DollarSign },
  { id: 'price_high', label: 'Price: High to Low', icon: DollarSign },
  { id: 'duration', label: 'Duration', icon: Calendar },
  { id: 'date', label: 'Departure Date', icon: Calendar },
];

const QUICK_FILTERS: { label: string; value: string; icon: React.ComponentType<{ size?: number; color?: string }> }[] = [
  { label: 'Europe', value: 'europe', icon: MapPin },
  { label: 'Jun-Sep', value: 'summer', icon: Calendar },
  { label: 'Under 1500', value: 'budget', icon: DollarSign },
  { label: '3 Days', value: 'short', icon: Calendar },
];

export default function SortingFilteringScreen() {
  const router = useRouter();
  const { colors, isDarkMode } = useAppSettings();

  const [sort, setSort] = useState<SortKey>('recommended');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const toggleFilter = useCallback((value: string) => {
    setActiveFilters((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  }, []);

  const cardBg = isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.88)';
  const cardBorder = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(107,78,255,0.1)';

  return (
    <View style={styles.container} testID="sorting-filtering-screen">
      <LinearGradient
        colors={isDarkMode ? ['#0E0B14', '#12101C', '#170F26'] : ['#EBE3FF', '#E2D8FC', '#F0EAFF']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} testID="back-button">
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.topTitle, { color: colors.text }]}>Sort & Filter</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Sort by</Text>
            <View style={styles.list}>
              {SORT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const selected = sort === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[
                      styles.row,
                      {
                        backgroundColor: selected
                          ? (isDarkMode ? 'rgba(107,78,255,0.18)' : '#EDE8FF')
                          : (isDarkMode ? 'rgba(255,255,255,0.04)' : '#F9F7FF'),
                        borderColor: selected ? '#6B4EFF' : 'transparent',
                      },
                    ]}
                    onPress={() => setSort(opt.id)}
                    testID={`sort-${opt.id}`}
                  >
                    <Icon size={18} color={selected ? '#6B4EFF' : colors.textMuted} />
                    <Text style={[styles.rowLabel, { color: colors.text }]}>{opt.label}</Text>
                    {selected && <Check size={18} color="#6B4EFF" />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Quick filters</Text>
            <View style={styles.chipRow}>
              {QUICK_FILTERS.map((f) => {
                const Icon = f.icon;
                const selected = activeFilters.includes(f.value);
                return (
                  <TouchableOpacity
                    key={f.value}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selected ? '#6B4EFF' : (isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF'),
                        borderColor: selected ? '#6B4EFF' : 'transparent',
                      },
                    ]}
                    onPress={() => toggleFilter(f.value)}
                    testID={`filter-${f.value}`}
                  >
                    <Icon size={14} color={selected ? '#fff' : (isDarkMode ? 'rgba(255,255,255,0.7)' : '#5B47B0')} />
                    <Text style={[styles.chipText, { color: selected ? '#fff' : (isDarkMode ? 'rgba(255,255,255,0.7)' : '#5B47B0') }]}>
                      {f.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <TouchableOpacity
            style={styles.applyBtn}
            onPress={() => router.back()}
            activeOpacity={0.85}
            testID="apply-button"
          >
            <Text style={styles.applyText}>Apply</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.resetBtn}
            onPress={() => { setSort('recommended'); setActiveFilters([]); }}
            testID="reset-button"
          >
            <Text style={[styles.resetText, { color: colors.textMuted }]}>Reset all</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  topTitle: { fontSize: 17, fontWeight: '700' as const },
  scroll: { paddingHorizontal: 20, paddingBottom: 60, gap: 14 },
  card: { borderRadius: 18, padding: 18, borderWidth: 1, gap: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700' as const },
  list: { gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  rowLabel: { flex: 1, fontSize: 14, fontWeight: '600' as const },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  chipText: { fontSize: 13, fontWeight: '600' as const },
  applyBtn: {
    backgroundColor: '#6B4EFF',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
  applyText: { color: '#fff', fontSize: 16, fontWeight: '700' as const },
  resetBtn: { paddingVertical: 12, alignItems: 'center' },
  resetText: { fontSize: 14, fontWeight: '600' as const },
});
