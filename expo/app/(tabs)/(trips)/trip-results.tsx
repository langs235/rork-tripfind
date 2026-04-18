import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Plane, Hotel, ChevronRight, ArrowLeft, DollarSign, SlidersHorizontal, GitCompare, Navigation, AlertCircle } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { getDestinationImage } from '@/lib/destinationImage';
import type { TripBundle } from '@/types/supabase';

const BUNDLE_META: Record<string, { label: string; tagline: string; emoji: string; accentColor: string; badgeBg: string }> = {
  cheapest: {
    label: 'Cheapest',
    tagline: 'Best price, great experience',
    emoji: '💸',
    accentColor: '#10B981',
    badgeBg: '#ECFDF5',
  },
  'best-fit': {
    label: 'Best Fit',
    tagline: 'Matched to your preferences',
    emoji: '⭐',
    accentColor: '#6B4EFF',
    badgeBg: '#F3F0FF',
  },
  'best-value': {
    label: 'Best Value',
    tagline: 'Quality meets affordability',
    emoji: '🏆',
    accentColor: '#D4810B',
    badgeBg: '#FDF8EF',
  },
};

const ORDER: TripBundle['bundle_type'][] = ['cheapest', 'best-fit', 'best-value'];

export default function TripResultsScreen() {
  const router = useRouter();
  const { tripRequestId } = useLocalSearchParams<{ tripRequestId: string }>();
  const { colors, isDarkMode } = useAppSettings();

  const [bundles, setBundles] = useState<TripBundle[]>([]);
  const [tripRequest, setTripRequest] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!tripRequestId) {
      setError('No trip request ID found.');
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      const [bundlesRes, requestRes] = await Promise.all([
        supabase
          .from('trip_bundles')
          .select('*')
          .eq('trip_request_id', tripRequestId)
          .order('created_at', { ascending: true }),
        supabase
          .from('trip_requests')
          .select('destination_name, destination_country, filter_start_date, filter_end_date, filter_budget_eur, filter_vibe, filter_pace, activities_enabled, departure_airport, created_from')
          .eq('id', tripRequestId)
          .single(),
      ]);

      if (bundlesRes.error) {
        setError('Could not load trip options. Please try again.');
        console.error('[TripResults] Fetch error:', bundlesRes.error);
      } else {
        const sorted = [...(bundlesRes.data ?? [])].sort((a, b) =>
          ORDER.indexOf(a.bundle_type) - ORDER.indexOf(b.bundle_type)
        );
        setBundles(sorted);
      }

      if (requestRes.data) {
        setTripRequest(requestRes.data as Record<string, unknown>);
      }

      setLoading(false);
    };

    void fetchData();
  }, [tripRequestId]);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingCenter}>
            <ActivityIndicator size="large" color="#6B4EFF" />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading your trips…</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  if (error || bundles.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingCenter}>
            <Text style={[styles.errorTitle, { color: colors.text }]}>No trips found</Text>
            <Text style={[styles.errorBody, { color: colors.textSecondary }]}>
              {error || 'No trip options were generated. Please try again.'}
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => router.back()}>
              <Text style={styles.retryButtonText}>Start over</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // If every bundle is unavailable, show a dedicated empty state.
  const allUnavailable = bundles.every((b) => b.is_unavailable);
  if (allUnavailable) {
    const reason = bundles[0]?.unavailable_reason ?? 'No combinations matched your filters.';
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
            <View style={styles.topCenter}>
              <Text style={[styles.topTitle, { color: colors.text }]}>No Trips Available</Text>
            </View>
            <View style={{ width: 44 }} />
          </View>
          <View style={styles.loadingCenter}>
            <AlertCircle size={48} color="#6B4EFF" />
            <Text style={[styles.errorTitle, { color: colors.text, marginTop: 12 }]}>
              No matches found
            </Text>
            <Text style={[styles.errorBody, { color: colors.textSecondary }]}>{reason}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => router.back()}
            >
              <Text style={styles.retryButtonText}>Loosen filters</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const destName = bundles[0]?.destination_name ?? '';
  const destCountry = bundles[0]?.destination_country ?? '';
  const destImage = destName ? getDestinationImage(destName, destCountry) : null;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isDarkMode
          ? ['#0E0B14', '#12101C', '#170F26']
          : ['#EBE3FF', '#E2D8FC', '#F0EAFF']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      {/* Destination hero image */}
      {destImage ? (
        <View style={styles.heroImageWrap}>
          <Image source={{ uri: destImage }} style={styles.heroImage} />
          <LinearGradient
            colors={isDarkMode
              ? ['rgba(14,11,20,0)', 'rgba(14,11,20,0.7)', '#0E0B14']
              : ['rgba(235,227,255,0)', 'rgba(235,227,255,0.7)', '#EBE3FF']}
            style={styles.heroImageFade}
          />
        </View>
      ) : null}
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.topCenter}>
            <Text style={[styles.topTitle, { color: colors.text }]}>Your Trip Options</Text>
            <Text style={[styles.topSub, { color: isDarkMode ? 'rgba(255,255,255,0.5)' : '#8C829E' }]}>
              {destName}, {destCountry}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.compareBtn}
            onPress={() => router.push({ pathname: '/(tabs)/(trips)/trip-compare', params: { tripRequestId } })}
          >
            <GitCompare size={18} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Adjust filters banner */}
          {tripRequest ? (
            <TouchableOpacity
              style={[styles.adjustBanner, { backgroundColor: isDarkMode ? 'rgba(107,78,255,0.15)' : 'rgba(107,78,255,0.08)', borderColor: isDarkMode ? 'rgba(107,78,255,0.3)' : 'rgba(107,78,255,0.2)' }]}
              onPress={() => router.push({
                pathname: '/(tabs)/(trips)/trip-filters',
                params: {
                  destinationName: tripRequest.destination_name as string,
                  destinationCountry: tripRequest.destination_country as string,
                  source: tripRequest.created_from as string ?? 'image',
                  startDate: tripRequest.filter_start_date as string ?? '',
                  endDate: tripRequest.filter_end_date as string ?? '',
                  vibe: tripRequest.filter_vibe as string ?? '',
                  pace: tripRequest.filter_pace as string ?? '',
                  budget: String(tripRequest.filter_budget_eur ?? 1500),
                  activitiesEnabled: String(tripRequest.activities_enabled ?? true),
                  departureAirport: tripRequest.departure_airport as string ?? '',
                },
              })}
              activeOpacity={0.75}
            >
              <SlidersHorizontal size={16} color="#6B4EFF" />
              <Text style={styles.adjustBannerText}>Not happy with these options? Adjust your filters</Text>
              <ChevronRight size={16} color="#6B4EFF" />
            </TouchableOpacity>
          ) : null}

          {bundles.map((bundle) => {
            if (bundle.is_unavailable) return null;
            const meta = BUNDLE_META[bundle.bundle_type] ?? BUNDLE_META['best-fit'];
            return (
              <TouchableOpacity
                key={bundle.id}
                style={[
                  styles.bundleCard,
                  {
                    backgroundColor: isDarkMode ? 'rgba(255,255,255,0.06)' : '#fff',
                    borderColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(107,78,255,0.1)',
                  },
                ]}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/(trips)/trip-detail-view',
                    params: { bundleId: bundle.id },
                  })
                }
                activeOpacity={0.8}
              >
                {/* Card header */}
                <View style={styles.cardTopRow}>
                  <View style={[styles.badge, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : meta.badgeBg }]}>
                    <Text style={styles.badgeEmoji}>{meta.emoji}</Text>
                    <Text style={[styles.badgeLabel, { color: meta.accentColor }]}>{meta.label}</Text>
                  </View>
                  <Text style={[styles.cardTagline, { color: isDarkMode ? 'rgba(255,255,255,0.55)' : '#8C829E' }]}>
                    {meta.tagline}
                  </Text>
                </View>

                {/* Trip title */}
                {bundle.trip_title ? (
                  <Text style={[styles.tripTitle, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
                    {bundle.trip_title}
                  </Text>
                ) : null}

                {/* Trip summary */}
                {bundle.trip_summary ? (
                  <Text style={[styles.tripSummary, { color: isDarkMode ? 'rgba(255,255,255,0.6)' : '#666' }]} numberOfLines={2}>
                    {bundle.trip_summary}
                  </Text>
                ) : null}

                {/* Price */}
                <View style={[styles.priceRow, { borderColor: isDarkMode ? 'rgba(255,255,255,0.06)' : '#F0EEFF' }]}>
                  <DollarSign size={16} color={meta.accentColor} />
                  <Text style={[styles.priceTotal, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
                    €{bundle.total_price_eur?.toLocaleString()}
                  </Text>
                  {bundle.per_person_eur ? (
                    <Text style={[styles.pricePer, { color: isDarkMode ? 'rgba(255,255,255,0.45)' : '#8C829E' }]}>
                      · €{bundle.per_person_eur.toLocaleString()} / person
                    </Text>
                  ) : null}
                </View>

                {/* Transport + Stay */}
                <View style={styles.detailsGrid}>
                  {bundle.transport_title ? (
                    <View style={[styles.detailPill, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.06)' : '#F8F6FF' }]}>
                      <Plane size={13} color={isDarkMode ? 'rgba(255,255,255,0.6)' : '#7C5AE2'} />
                      <Text style={[styles.detailText, { color: isDarkMode ? 'rgba(255,255,255,0.65)' : '#5B47B0' }]} numberOfLines={1}>
                        {bundle.transport_title}
                      </Text>
                      {bundle.transport_price_eur ? (
                        <Text style={[styles.detailPrice, { color: meta.accentColor }]}>
                          €{bundle.transport_price_eur}
                        </Text>
                      ) : null}
                    </View>
                  ) : null}
                  {bundle.stay_title ? (
                    <View style={[styles.detailPill, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.06)' : '#F8F6FF' }]}>
                      <Hotel size={13} color={isDarkMode ? 'rgba(255,255,255,0.6)' : '#7C5AE2'} />
                      <Text style={[styles.detailText, { color: isDarkMode ? 'rgba(255,255,255,0.65)' : '#5B47B0' }]} numberOfLines={1}>
                        {bundle.stay_title}
                      </Text>
                      {bundle.stay_price_eur ? (
                        <Text style={[styles.detailPrice, { color: meta.accentColor }]}>
                          €{bundle.stay_price_eur}
                        </Text>
                      ) : null}
                    </View>
                  ) : null}
                </View>

                {/* Route summary — shown when n8n has calculated the door-to-door route */}
                {bundle.route_status === 'calculated' && bundle.route_plan?.summary ? (
                  <TouchableOpacity
                    style={[styles.routeSummary, { backgroundColor: isDarkMode ? 'rgba(107,78,255,0.12)' : '#F3F0FF', borderColor: isDarkMode ? 'rgba(107,78,255,0.25)' : 'rgba(107,78,255,0.18)' }]}
                    onPress={(e) => {
                      e.stopPropagation();
                      router.push({ pathname: '/(tabs)/(trips)/route-plan', params: { bundleId: bundle.id } });
                    }}
                    activeOpacity={0.75}
                  >
                    <Navigation size={13} color="#6B4EFF" />
                    <Text style={[styles.routeText, { color: isDarkMode ? '#C4B5FD' : '#5B47B0' }]}>
                      {`🚌 Leave ${bundle.route_plan.summary.must_leave_home_by}  ✈️  🏨 Arrive ${bundle.route_plan.summary.arrives_hotel_at}`}
                    </Text>
                    {bundle.route_plan.summary.total_ground_cost_eur > 0 ? (
                      <Text style={[styles.routePrice, { color: isDarkMode ? 'rgba(255,255,255,0.4)' : '#8C829E' }]}>
                        €{bundle.route_plan.summary.total_ground_cost_eur.toFixed(0)}
                      </Text>
                    ) : null}
                    <ChevronRight size={13} color="#6B4EFF" />
                  </TouchableOpacity>
                ) : null}

                {/* CTA */}
                <View style={[styles.cardCta, { borderColor: meta.accentColor }]}>
                  <Text style={[styles.ctaText, { color: meta.accentColor }]}>View full itinerary</Text>
                  <ChevronRight size={16} color={meta.accentColor} />
                </View>
              </TouchableOpacity>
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
  heroImageWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 240,
  },
  heroImage: {
    width: '100%',
    height: '100%',
    opacity: 0.45,
  },
  heroImageFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, padding: 40 },
  loadingText: { fontSize: 15 },
  errorTitle: { fontSize: 20, fontWeight: '700' as const, textAlign: 'center' },
  errorBody: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  retryButton: { backgroundColor: '#6B4EFF', paddingHorizontal: 28, paddingVertical: 13, borderRadius: 12, marginTop: 8 },
  retryButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' as const },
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
  topCenter: { alignItems: 'center' },
  topTitle: { fontSize: 17, fontWeight: '700' as const },
  topSub: { fontSize: 12, marginTop: 2 },
  scroll: { paddingHorizontal: 18, paddingBottom: 60, gap: 16, paddingTop: 8 },
  adjustBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  compareBtn: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  adjustBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#6B4EFF',
  },
  bundleCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    gap: 12,
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgeEmoji: { fontSize: 14 },
  badgeLabel: { fontSize: 13, fontWeight: '700' as const },
  cardTagline: { fontSize: 12 },
  tripTitle: { fontSize: 19, fontWeight: '700' as const, letterSpacing: -0.3 },
  tripSummary: { fontSize: 13, lineHeight: 19 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  priceTotal: { fontSize: 22, fontWeight: '800' as const },
  pricePer: { fontSize: 13 },
  detailsGrid: { gap: 8 },
  detailPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  detailText: { flex: 1, fontSize: 13 },
  detailPrice: { fontSize: 13, fontWeight: '600' as const },
  routeSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  routeText: { flex: 1, fontSize: 12, fontWeight: '500' as const },
  routePrice: { fontSize: 12, fontWeight: '600' as const },
  cardCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    marginTop: 4,
  },
  ctaText: { fontSize: 14, fontWeight: '600' as const },
  unavailableCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed' as const,
    alignItems: 'center',
    gap: 10,
  },
  unavailableTitle: { fontSize: 16, fontWeight: '700' as const },
  unavailableBody: { fontSize: 13, textAlign: 'center' as const, lineHeight: 18 },
});
