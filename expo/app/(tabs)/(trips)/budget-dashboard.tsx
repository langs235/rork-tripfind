import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Hotel, Plane, Ticket, RefreshCw } from 'lucide-react-native';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { TripBundle } from '@/types/supabase';

interface Weights {
  accommodation: number;
  transport: number;
  activities: number;
}

function normalise(w: Weights): Weights {
  const sum = w.accommodation + w.transport + w.activities;
  if (sum === 0) return { accommodation: 0.33, transport: 0.33, activities: 0.34 };
  return {
    accommodation: w.accommodation / sum,
    transport: w.transport / sum,
    activities: w.activities / sum,
  };
}

function SliderRow({
  label,
  icon,
  color,
  value,
  onChange,
  isDarkMode,
  colors,
}: {
  label: string;
  icon: React.ReactNode;
  color: string;
  value: number;
  onChange: (v: number) => void;
  isDarkMode: boolean;
  colors: { text: string; textMuted: string };
}) {
  const trackRef = useRef<View>(null);
  const [trackWidth, setTrackWidth] = useState(0);
  const pct = Math.round(value * 100);

  return (
    <View style={sliderStyles.row}>
      <View style={sliderStyles.header}>
        <View style={sliderStyles.left}>
          {icon}
          <Text style={[sliderStyles.label, { color: colors.text }]}>{label}</Text>
        </View>
        <Text style={[sliderStyles.pct, { color }]}>{pct}%</Text>
      </View>
      <View
        ref={trackRef}
        style={[sliderStyles.track, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : '#E5E7EB' }]}
        onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      >
        <View style={[sliderStyles.fill, { width: `${pct}%` as `${number}%`, backgroundColor: color }]} />
      </View>
      <View style={sliderStyles.btnRow}>
        <TouchableOpacity
          style={[sliderStyles.btn, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF' }]}
          onPress={() => onChange(Math.max(0.05, value - 0.05))}
        >
          <Text style={[sliderStyles.btnTxt, { color: colors.text }]}>−</Text>
        </TouchableOpacity>
        <Text style={[sliderStyles.hint, { color: colors.textMuted }]}>hold to adjust</Text>
        <TouchableOpacity
          style={[sliderStyles.btn, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF' }]}
          onPress={() => onChange(Math.min(0.90, value + 0.05))}
        >
          <Text style={[sliderStyles.btnTxt, { color: colors.text }]}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  void trackWidth; // used via layout event
}

const sliderStyles = StyleSheet.create({
  row: { gap: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  left: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 14, fontWeight: '600' as const },
  pct: { fontSize: 16, fontWeight: '700' as const },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' as const },
  fill: { height: '100%' as const, borderRadius: 4 },
  btnRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  btn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  btnTxt: { fontSize: 20, fontWeight: '600' as const, lineHeight: 24 },
  hint: { fontSize: 11 },
});

export default function BudgetDashboardScreen() {
  const router = useRouter();
  const { tripRequestId, bundleId } = useLocalSearchParams<{ tripRequestId: string; bundleId: string }>();
  const { colors, isDarkMode } = useAppSettings();
  const { user } = useAuth();

  const [bundle, setBundle] = useState<TripBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refinementText, setRefinementText] = useState('');
  const [weights, setWeights] = useState<Weights>({ accommodation: 0.33, transport: 0.33, activities: 0.34 });
  const [originalWeights] = useState<Weights>({ accommodation: 0.33, transport: 0.33, activities: 0.34 });

  useEffect(() => {
    if (!bundleId) { setLoading(false); return; }
    supabase
      .from('trip_bundles')
      .select('*')
      .eq('id', bundleId)
      .single()
      .then(({ data, error }) => {
        if (!error && data) setBundle(data as TripBundle);
        setLoading(false);
      });
  }, [bundleId]);

  const setWeight = useCallback((key: keyof Weights, raw: number) => {
    setWeights((prev) => {
      const updated = { ...prev, [key]: raw };
      return normalise(updated);
    });
  }, []);

  const isDirty =
    Math.abs(weights.accommodation - originalWeights.accommodation) > 0.02 ||
    Math.abs(weights.transport - originalWeights.transport) > 0.02 ||
    Math.abs(weights.activities - originalWeights.activities) > 0.02 ||
    refinementText.trim().length > 0;

  const handleReoptimize = useCallback(async () => {
    if (!user || !tripRequestId) {
      Alert.alert('Error', 'Missing trip data. Please go back and try again.');
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase
        .from('rebundle_requests')
        .insert({
          trip_request_id: tripRequestId,
          user_id: user.id,
          accommodation_weight: weights.accommodation,
          transport_weight: weights.transport,
          activities_weight: weights.activities,
          refinement_text: refinementText.trim() || null,
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;

      // Trigger Edge Function immediately (fire-and-forget)
      void supabase.functions.invoke('process-rebundle', { body: { rebundleId: data.id } });

      router.push({
        pathname: '/(tabs)/(trips)/generating',
        params: { tripRequestId, rebundleId: data.id },
      });
    } catch (err) {
      console.error('[BudgetDashboard] rebundle error:', err);
      Alert.alert('Error', 'Could not start re-optimization. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }, [user, tripRequestId, weights, refinementText, router]);

  const cardBg = isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.88)';
  const cardBorder = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(107,78,255,0.1)';

  const total = bundle?.total_price_eur ?? 0;
  const transport = bundle?.transport_price_eur ?? 0;
  const stay = bundle?.stay_price_eur ?? 0;
  const activitiesCost = bundle
    ? (bundle.activities ?? []).reduce((s, a) => s + (a.price_eur ?? 0), 0)
    : 0;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isDarkMode ? ['#0E0B14', '#12101C', '#170F26'] : ['#EBE3FF', '#E2D8FC', '#F0EAFF']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.topTitle, { color: colors.text }]}>Budget & Re-optimize</Text>
          <View style={{ width: 44 }} />
        </View>

        {loading ? (
          <View style={styles.loadingCenter}>
            <ActivityIndicator size="large" color="#6B4EFF" />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {/* Price breakdown */}
            <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Current bundle cost</Text>
              <Text style={[styles.totalPrice, { color: '#6B4EFF' }]}>€{total.toLocaleString()}</Text>
              {bundle?.per_person_eur ? (
                <Text style={[styles.perPerson, { color: colors.textMuted }]}>
                  €{bundle.per_person_eur.toLocaleString()} per person
                </Text>
              ) : null}
              <View style={styles.breakdownRow}>
                <View style={styles.breakdownItem}>
                  <Plane size={16} color="#6B4EFF" />
                  <Text style={[styles.breakdownLabel, { color: colors.textMuted }]}>Transport</Text>
                  <Text style={[styles.breakdownValue, { color: colors.text }]}>€{transport.toLocaleString()}</Text>
                </View>
                <View style={styles.breakdownDivider} />
                <View style={styles.breakdownItem}>
                  <Hotel size={16} color="#10B981" />
                  <Text style={[styles.breakdownLabel, { color: colors.textMuted }]}>Stay</Text>
                  <Text style={[styles.breakdownValue, { color: colors.text }]}>€{stay.toLocaleString()}</Text>
                </View>
                <View style={styles.breakdownDivider} />
                <View style={styles.breakdownItem}>
                  <Ticket size={16} color="#F59E0B" />
                  <Text style={[styles.breakdownLabel, { color: colors.textMuted }]}>Activities</Text>
                  <Text style={[styles.breakdownValue, { color: colors.text }]}>€{activitiesCost.toLocaleString()}</Text>
                </View>
              </View>
            </View>

            {/* Weight sliders */}
            <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder, gap: 20 }]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Adjust priorities</Text>
              <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>
                Move the sliders to tell AI where to focus your budget.
              </Text>
              <SliderRow
                label="Accommodation"
                icon={<Hotel size={16} color="#10B981" />}
                color="#10B981"
                value={weights.accommodation}
                onChange={(v) => setWeight('accommodation', v)}
                isDarkMode={isDarkMode}
                colors={colors}
              />
              <SliderRow
                label="Transport"
                icon={<Plane size={16} color="#6B4EFF" />}
                color="#6B4EFF"
                value={weights.transport}
                onChange={(v) => setWeight('transport', v)}
                isDarkMode={isDarkMode}
                colors={colors}
              />
              <SliderRow
                label="Activities"
                icon={<Ticket size={16} color="#F59E0B" />}
                color="#F59E0B"
                value={weights.activities}
                onChange={(v) => setWeight('activities', v)}
                isDarkMode={isDarkMode}
                colors={colors}
              />
            </View>

            {/* Refinement text */}
            <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>What would you like to change?</Text>
              <TextInput
                style={[styles.refinementInput, {
                  backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F5F3FF',
                  color: colors.text,
                  borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(107,78,255,0.2)',
                }]}
                placeholder="e.g. better hotel, fewer activities, avoid buses, more scenic spots..."
                placeholderTextColor={colors.textMuted}
                value={refinementText}
                onChangeText={setRefinementText}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            {/* Re-optimize button */}
            <TouchableOpacity
              style={[styles.reoptimizeBtn, (!isDirty || submitting) && { opacity: 0.5 }]}
              onPress={() => void handleReoptimize()}
              disabled={!isDirty || submitting}
              activeOpacity={0.85}
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <RefreshCw size={18} color="#fff" />
                  <Text style={styles.reoptimizeBtnText}>Re-optimize Trip</Text>
                </>
              )}
            </TouchableOpacity>
            {!isDirty && (
              <Text style={[styles.dirtyHint, { color: colors.textMuted }]}>
                Adjust a slider or add a note to enable re-optimization.
              </Text>
            )}
          </ScrollView>
        )}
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
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  topTitle: { fontSize: 17, fontWeight: '700' as const },
  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { paddingHorizontal: 20, paddingBottom: 60, gap: 14 },
  card: { borderRadius: 18, padding: 18, borderWidth: 1, gap: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700' as const },
  cardSubtitle: { fontSize: 13, marginTop: -4 },
  totalPrice: { fontSize: 36, fontWeight: '800' as const, letterSpacing: -1 },
  perPerson: { fontSize: 13, marginTop: -4 },
  breakdownRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  breakdownItem: { flex: 1, alignItems: 'center', gap: 4 },
  breakdownDivider: { width: 1, height: 40, backgroundColor: 'rgba(107,78,255,0.1)' },
  breakdownLabel: { fontSize: 11 },
  breakdownValue: { fontSize: 14, fontWeight: '700' as const },
  refinementInput: {
    borderRadius: 12, borderWidth: 1,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, minHeight: 90,
  },
  reoptimizeBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, backgroundColor: '#6B4EFF',
    borderRadius: 16, paddingVertical: 18, marginTop: 4,
    shadowColor: '#6B4EFF', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 14, elevation: 6,
  },
  reoptimizeBtnText: { fontSize: 16, fontWeight: '700' as const, color: '#fff' },
  dirtyHint: { fontSize: 12, textAlign: 'center' as const, marginTop: -4 },
});
