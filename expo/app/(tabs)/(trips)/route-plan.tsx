import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Navigation, AlertTriangle, Info } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import type { TripBundle, RouteSegment } from '@/types/supabase';

// ─── Mode helpers ─────────────────────────────────────────────────────────────

function modeEmoji(mode: string): string {
  switch (mode.toLowerCase()) {
    case 'walk':     return '🚶';
    case 'bus':      return '🚌';
    case 'train':    return '🚆';
    case 'shuttle':  return '🚐';
    case 'ferry':    return '⛴️';
    case 'flight':   return '✈️';
    case 'taxi':     return '🚕';
    case 'metro':
    case 'subway':   return '🚇';
    default:         return '🚌';
  }
}

function segmentTypeLabel(segment: RouteSegment): string {
  if (segment.type === 'flight') return segment.flight_number ? `${segment.operator ?? 'Flight'} ${segment.flight_number}` : (segment.operator ?? 'Flight');
  return segment.operator ?? segment.mode;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function RoutePlanScreen() {
  const router = useRouter();
  const { bundleId } = useLocalSearchParams<{ bundleId: string }>();
  const { colors, isDarkMode } = useAppSettings();

  const [bundle, setBundle] = useState<TripBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bundleId) { setError('No bundle ID provided.'); setLoading(false); return; }
    supabase
      .from('trip_bundles')
      .select('id, bundle_type, destination_name, destination_country, trip_title, route_plan, route_status, user_origin_name')
      .eq('id', bundleId)
      .single()
      .then(({ data, error: err }) => {
        if (err || !data) { setError('Could not load route plan.'); }
        else { setBundle(data as TripBundle); }
        setLoading(false);
      });
  }, [bundleId]);

  const cardBg = isDarkMode ? 'rgba(255,255,255,0.06)' : '#fff';
  const borderColor = isDarkMode ? 'rgba(255,255,255,0.08)' : '#EEE9FF';

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <ActivityIndicator size="large" color="#6B4EFF" style={{ marginTop: 80 }} />
      </View>
    );
  }

  if (error || !bundle) {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.center}>
            <Text style={[styles.errorTitle, { color: colors.text }]}>Route Not Ready</Text>
            <Text style={[styles.errorBody, { color: colors.textSecondary }]}>
              {bundle?.route_status === 'failed'
                ? 'Route generation failed. The itinerary is still complete — this only affects the door-to-door journey plan.'
                : bundle?.route_status === 'pending'
                  ? 'The door-to-door route is still being calculated. Check back shortly.'
                  : error || 'No route data available for this trip.'}
            </Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => router.back()}>
              <Text style={styles.retryBtnText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const routePlan = bundle.route_plan;

  if (!routePlan || bundle.route_status !== 'calculated') {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.center}>
            <Navigation size={48} color={colors.textMuted} strokeWidth={1.5} />
            <Text style={[styles.errorTitle, { color: colors.text }]}>Route Calculating</Text>
            <Text style={[styles.errorBody, { color: colors.textSecondary }]}>
              Your door-to-door journey plan is being generated. It will appear here when ready.
            </Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => router.back()}>
              <Text style={styles.retryBtnText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const { segments, summary, origin } = routePlan;
  const hasWarnings = summary.warnings && summary.warnings.length > 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.topCenter}>
            <Text style={[styles.topTitle, { color: colors.text }]}>Door-to-Door Route</Text>
            <Text style={[styles.topSub, { color: colors.textSecondary }]}>
              {bundle.destination_name}, {bundle.destination_country}
            </Text>
          </View>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Summary banner */}
          <View style={[styles.summaryCard, { backgroundColor: '#6B4EFF', shadowColor: '#6B4EFF' }]}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Leave home by</Text>
                <Text style={styles.summaryTime}>{summary.must_leave_home_by}</Text>
              </View>
              <View style={styles.summaryArrow}><Text style={styles.summaryArrowText}>→</Text></View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Arrive hotel</Text>
                <Text style={styles.summaryTime}>{summary.arrives_hotel_at}</Text>
              </View>
            </View>
            <View style={styles.summaryFooter}>
              <Text style={styles.summaryFooterText}>
                {formatDuration(summary.total_duration_minutes)} total journey
                {summary.total_ground_cost_eur > 0 ? `  ·  ~€${summary.total_ground_cost_eur.toFixed(0)} ground transport` : ''}
              </Text>
            </View>
          </View>

          {/* Origin label */}
          {origin?.name ? (
            <View style={[styles.originRow, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#F8F6FF', borderColor }]}>
              <Text style={styles.originDot}>📍</Text>
              <Text style={[styles.originText, { color: colors.text }]}>{origin.name}</Text>
            </View>
          ) : null}

          {/* Warnings */}
          {hasWarnings ? (
            <View style={styles.warningsSection}>
              {summary.warnings.map((w, i) => (
                <View key={i} style={styles.warningRow}>
                  <AlertTriangle size={15} color="#F59E0B" />
                  <Text style={styles.warningText}>{w}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {/* Segments timeline */}
          <View style={styles.timeline}>
            {segments.map((seg, idx) => {
              const isLast = idx === segments.length - 1;
              const isFlight = seg.type === 'flight';
              const accentColor = isFlight ? '#6B4EFF' : '#10B981';

              return (
                <View key={seg.segment_number} style={styles.timelineItem}>
                  {/* Connector line */}
                  {!isLast ? <View style={[styles.connector, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : '#E8E4F4' }]} /> : null}

                  {/* Step dot */}
                  <View style={[styles.stepDot, { backgroundColor: accentColor + '20', borderColor: accentColor }]}>
                    <Text style={styles.stepEmoji}>{modeEmoji(seg.mode)}</Text>
                  </View>

                  {/* Content card */}
                  <View style={[styles.segCard, { backgroundColor: cardBg, borderColor }]}>
                    <View style={styles.segHeader}>
                      <View style={styles.segTimes}>
                        <Text style={[styles.segDepartTime, { color: colors.text }]}>{seg.departure_time}</Text>
                        <Text style={[styles.segTimeSep, { color: colors.textMuted }]}>→</Text>
                        <Text style={[styles.segArriveTime, { color: colors.textSecondary }]}>{seg.arrival_time}</Text>
                      </View>
                      <View style={styles.segMeta}>
                        <Text style={[styles.segDuration, { color: colors.textMuted }]}>{formatDuration(seg.duration_minutes)}</Text>
                        {seg.price_eur > 0 ? (
                          <Text style={[styles.segPrice, { color: seg.source === 'estimated' ? colors.textMuted : accentColor }]}>
                            ~€{seg.price_eur.toFixed(2)}
                          </Text>
                        ) : null}
                      </View>
                    </View>

                    <View style={styles.segRoute}>
                      <Text style={[styles.segFrom, { color: colors.text }]} numberOfLines={1}>{seg.from}</Text>
                      <Text style={[styles.segRouteSep, { color: colors.textMuted }]}>›</Text>
                      <Text style={[styles.segTo, { color: colors.text }]} numberOfLines={1}>{seg.to}</Text>
                    </View>

                    <Text style={[styles.segOperator, { color: isFlight ? '#6B4EFF' : colors.textSecondary }]}>
                      {segmentTypeLabel(seg)}
                    </Text>

                    {seg.notes ? (
                      <Text style={[styles.segNotes, { color: colors.textMuted }]}>{seg.notes}</Text>
                    ) : null}
                  </View>
                </View>
              );
            })}

            {/* Hotel arrival marker */}
            <View style={styles.hotelMarker}>
              <View style={[styles.stepDot, { backgroundColor: '#F59E0B20', borderColor: '#F59E0B' }]}>
                <Text style={styles.stepEmoji}>🏨</Text>
              </View>
              <View style={[styles.segCard, { backgroundColor: cardBg, borderColor }]}>
                <Text style={[styles.segDepartTime, { color: colors.text }]}>{summary.arrives_hotel_at}</Text>
                <Text style={[styles.segOperator, { color: '#F59E0B', fontWeight: '700' }]}>Check in to hotel</Text>
              </View>
            </View>
          </View>

          {/* Disclaimer */}
          <View style={[styles.disclaimer, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.04)' : '#F8F6FF', borderColor }]}>
            <Info size={14} color={colors.textMuted} />
            <Text style={[styles.disclaimerText, { color: colors.textMuted }]}>
              Ground transport times and prices are estimates based on typical schedules. Check local operators for exact departures and live pricing.
            </Text>
          </View>

          <View style={[styles.disclaimer, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.04)' : '#F8F6FF', borderColor }]}>
            <Info size={14} color={colors.textMuted} />
            <Text style={[styles.disclaimerText, { color: colors.textMuted }]}>
              Taxis, rideshares, and private transfers are available at the arrivals hall if public transport options are limited.
            </Text>
          </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
  topCenter: { flex: 1, alignItems: 'center' },
  topTitle: { fontSize: 17, fontWeight: '700' },
  topSub: { fontSize: 12, marginTop: 2 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, gap: 12 },
  errorTitle: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  errorBody: { fontSize: 14, textAlign: 'center', lineHeight: 21 },
  retryBtn: { backgroundColor: '#6B4EFF', paddingHorizontal: 28, paddingVertical: 13, borderRadius: 12, marginTop: 8 },
  retryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  scroll: { paddingHorizontal: 18, paddingBottom: 48, gap: 16, paddingTop: 4 },

  // Summary banner
  summaryCard: {
    borderRadius: 18,
    padding: 20,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  summaryItem: { alignItems: 'center', gap: 4 },
  summaryLabel: { fontSize: 11, color: 'rgba(255,255,255,0.65)', fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.5 },
  summaryTime: { fontSize: 28, fontWeight: '800', color: '#fff', letterSpacing: -1 },
  summaryArrow: { alignItems: 'center' },
  summaryArrowText: { fontSize: 22, color: 'rgba(255,255,255,0.5)' },
  summaryFooter: { marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)' },
  summaryFooterText: { fontSize: 12, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },

  // Origin
  originRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1,
  },
  originDot: { fontSize: 16 },
  originText: { fontSize: 14, fontWeight: '500' },

  // Warnings
  warningsSection: { gap: 8 },
  warningRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 12, backgroundColor: '#FEF3C7', borderRadius: 12 },
  warningText: { flex: 1, fontSize: 13, color: '#92400E', lineHeight: 18 },

  // Timeline
  timeline: { gap: 0 },
  timelineItem: { flexDirection: 'row', gap: 12, marginBottom: 4 },
  connector: {
    position: 'absolute',
    left: 19,
    top: 40,
    width: 2,
    bottom: -8,
    zIndex: 0,
  },
  stepDot: {
    width: 40, height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
    zIndex: 1,
    flexShrink: 0,
    marginTop: 4,
  },
  stepEmoji: { fontSize: 16 },
  segCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
    marginBottom: 12,
  },
  segHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  segTimes: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  segDepartTime: { fontSize: 16, fontWeight: '700' },
  segTimeSep: { fontSize: 14 },
  segArriveTime: { fontSize: 14, fontWeight: '500' },
  segMeta: { alignItems: 'flex-end', gap: 2 },
  segDuration: { fontSize: 12 },
  segPrice: { fontSize: 12, fontWeight: '600' },
  segRoute: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  segFrom: { fontSize: 13, fontWeight: '500', flex: 1 },
  segRouteSep: { fontSize: 14 },
  segTo: { fontSize: 13, fontWeight: '500', flex: 1, textAlign: 'right' },
  segOperator: { fontSize: 12 },
  segNotes: { fontSize: 12, lineHeight: 17, fontStyle: 'italic' },

  // Hotel marker
  hotelMarker: { flexDirection: 'row', gap: 12 },

  // Disclaimer
  disclaimer: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: 8, padding: 14,
    borderRadius: 12, borderWidth: 1,
  },
  disclaimerText: { flex: 1, fontSize: 12, lineHeight: 17 },
});
