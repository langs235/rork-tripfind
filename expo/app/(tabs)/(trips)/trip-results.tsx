import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { getDestinationImage } from '@/lib/destinationImage';
import type { TripBundle } from '@/types/supabase';
import { useTheme } from '@/contexts/ThemeContext';

const BG = '#07070D';
const ACCENT = '#6C63FF';
const CARD_BG = 'rgba(255,255,255,0.04)';
const CARD_BORDER = 'rgba(255,255,255,0.07)';

const BUNDLE_META: Record<string, {
  label: string;
  tagline: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  accentColor: string;
  badgeBg: string;
  badgeBorder: string;
}> = {
  cheapest: {
    label: 'Cheapest',
    tagline: 'Best price, great experience',
    icon: 'cash-outline',
    accentColor: '#00D4A0',
    badgeBg: 'rgba(0,212,160,0.12)',
    badgeBorder: 'rgba(0,212,160,0.25)',
  },
  'best-fit': {
    label: 'Best Fit',
    tagline: 'Matched to your preferences',
    icon: 'star-outline',
    accentColor: '#6C63FF',
    badgeBg: 'rgba(108,99,255,0.12)',
    badgeBorder: 'rgba(108,99,255,0.25)',
  },
  'best-value': {
    label: 'Best Value',
    tagline: 'Quality meets affordability',
    icon: 'trophy-outline',
    accentColor: '#FF9500',
    badgeBg: 'rgba(255,149,0,0.12)',
    badgeBorder: 'rgba(255,149,0,0.25)',
  },
};

const ORDER: TripBundle['bundle_type'][] = ['cheapest', 'best-fit', 'best-value'];

export default function TripResultsScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { tripRequestId } = useLocalSearchParams<{ tripRequestId: string }>();
  const insets = useSafeAreaInsets();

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
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={styles.loadingText}>Loading your trips…</Text>
        </View>
      </View>
    );
  }

  if (error || bundles.length === 0) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.loadingCenter}>
          <Ionicons name="alert-circle-outline" size={48} color="rgba(255,255,255,0.3)" />
          <Text style={styles.errorTitle}>No trips found</Text>
          <Text style={styles.errorBody}>
            {error || 'No trip options were generated. Please try again.'}
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => router.back()}>
            <Text style={styles.retryBtnText}>Start over</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const allUnavailable = bundles.every((b) => b.is_unavailable);
  if (allUnavailable) {
    const reason = bundles[0]?.unavailable_reason ?? 'No combinations matched your filters.';
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back-outline" size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.topTitle}>No Trips Available</Text>
          <View style={{ width: 44 }} />
        </View>
        <View style={styles.loadingCenter}>
          <Ionicons name="alert-circle-outline" size={48} color="rgba(108,99,255,0.6)" />
          <Text style={[styles.errorTitle, { marginTop: 12 }]}>No matches found</Text>
          <Text style={styles.errorBody}>{reason}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => router.back()}>
            <Text style={styles.retryBtnText}>Loosen filters</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const destName = bundles[0]?.destination_name ?? '';
  const destCountry = bundles[0]?.destination_country ?? '';
  const destImage = destName ? getDestinationImage(destName, destCountry) : null;

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ headerShown: false }} />

      {destImage ? (
        <View style={styles.heroWrap}>
          <Image source={{ uri: destImage }} style={styles.heroImage} />
          <LinearGradient
            colors={['rgba(7,7,13,0)', 'rgba(7,7,13,0.75)', theme.background] as [string, string, string]}
            style={styles.heroFade}
          />
        </View>
      ) : null}

      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back-outline" size={20} color="#fff" />
        </TouchableOpacity>
        <View style={styles.topCenter}>
          <Text style={styles.topTitle}>Your Trip Options</Text>
          {destName ? (
            <Text style={styles.topSub}>{destName}, {destCountry}</Text>
          ) : null}
        </View>
        <TouchableOpacity
          style={styles.compareBtn}
          onPress={() => router.push({ pathname: '/(tabs)/(trips)/trip-compare', params: { tripRequestId } })}
        >
          <Ionicons name="git-compare-outline" size={18} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {tripRequest ? (
          <TouchableOpacity
            style={styles.adjustBanner}
            onPress={() => router.push({
              pathname: '/(tabs)/(trips)/trip-filters',
              params: {
                destinationName: tripRequest.destination_name as string,
                destinationCountry: tripRequest.destination_country as string,
                source: (tripRequest.created_from as string) ?? 'image',
                startDate: (tripRequest.filter_start_date as string) ?? '',
                endDate: (tripRequest.filter_end_date as string) ?? '',
                vibe: (tripRequest.filter_vibe as string) ?? '',
                pace: (tripRequest.filter_pace as string) ?? '',
                budget: String(tripRequest.filter_budget_eur ?? 1500),
                activitiesEnabled: String(tripRequest.activities_enabled ?? true),
                departureAirport: (tripRequest.departure_airport as string) ?? '',
              },
            })}
            activeOpacity={0.75}
          >
            <Ionicons name="options-outline" size={16} color={ACCENT} />
            <Text style={styles.adjustBannerText}>Not happy with these options? Adjust your filters</Text>
            <Ionicons name="chevron-forward" size={16} color={ACCENT} />
          </TouchableOpacity>
        ) : null}

        {bundles.map((bundle) => {
          if (bundle.is_unavailable) return null;
          const meta = BUNDLE_META[bundle.bundle_type] ?? BUNDLE_META['best-fit'];
          return (
            <TouchableOpacity
              key={bundle.id}
              style={styles.bundleCard}
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/(trips)/trip-detail-view',
                  params: { bundleId: bundle.id },
                })
              }
              activeOpacity={0.8}
            >
              <View style={styles.cardTopRow}>
                <View style={[styles.badge, { backgroundColor: meta.badgeBg, borderColor: meta.badgeBorder }]}>
                  <Ionicons name={meta.icon} size={13} color={meta.accentColor} />
                  <Text style={[styles.badgeLabel, { color: meta.accentColor }]}>{meta.label}</Text>
                </View>
                <Text style={styles.cardTagline}>{meta.tagline}</Text>
              </View>

              {bundle.trip_title ? (
                <Text style={styles.tripTitle}>{bundle.trip_title}</Text>
              ) : null}

              {bundle.trip_summary ? (
                <Text style={styles.tripSummary} numberOfLines={2}>{bundle.trip_summary}</Text>
              ) : null}

              <View style={styles.priceRow}>
                <Ionicons name="cash-outline" size={16} color={meta.accentColor} />
                <Text style={styles.priceTotal}>€{bundle.total_price_eur?.toLocaleString()}</Text>
                {bundle.per_person_eur ? (
                  <Text style={styles.pricePer}>· €{bundle.per_person_eur.toLocaleString()} / person</Text>
                ) : null}
              </View>

              <View style={styles.detailsGrid}>
                {bundle.transport_title ? (
                  <View style={styles.detailPill}>
                    <Ionicons name="airplane-outline" size={13} color="rgba(255,255,255,0.5)" />
                    <Text style={styles.detailText} numberOfLines={1}>{bundle.transport_title}</Text>
                    {bundle.transport_price_eur ? (
                      <Text style={[styles.detailPrice, { color: meta.accentColor }]}>
                        €{bundle.transport_price_eur}
                      </Text>
                    ) : null}
                  </View>
                ) : null}
                {bundle.stay_title ? (
                  <View style={styles.detailPill}>
                    <Ionicons name="bed-outline" size={13} color="rgba(255,255,255,0.5)" />
                    <Text style={styles.detailText} numberOfLines={1}>{bundle.stay_title}</Text>
                    {bundle.stay_price_eur ? (
                      <Text style={[styles.detailPrice, { color: meta.accentColor }]}>
                        €{bundle.stay_price_eur}
                      </Text>
                    ) : null}
                  </View>
                ) : null}
              </View>

              {bundle.route_status === 'calculated' && bundle.route_plan?.summary ? (
                <TouchableOpacity
                  style={styles.routeSummary}
                  onPress={(e) => {
                    e.stopPropagation();
                    router.push({ pathname: '/(tabs)/(trips)/route-plan', params: { bundleId: bundle.id } });
                  }}
                  activeOpacity={0.75}
                >
                  <Ionicons name="navigate-outline" size={13} color={ACCENT} />
                  <Text style={styles.routeText}>
                    {`🚌 Leave ${bundle.route_plan.summary.must_leave_home_by}  ✈️  🏨 Arrive ${bundle.route_plan.summary.arrives_hotel_at}`}
                  </Text>
                  {bundle.route_plan.summary.total_ground_cost_eur > 0 ? (
                    <Text style={styles.routePrice}>€{bundle.route_plan.summary.total_ground_cost_eur.toFixed(0)}</Text>
                  ) : null}
                  <Ionicons name="chevron-forward" size={13} color={ACCENT} />
                </TouchableOpacity>
              ) : null}

              <View style={[styles.cardCta, { borderColor: meta.accentColor }]}>
                <Text style={[styles.ctaText, { color: meta.accentColor }]}>View full itinerary</Text>
                <Ionicons name="chevron-forward" size={16} color={meta.accentColor} />
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },

  heroWrap: { position: 'absolute', top: 0, left: 0, right: 0, height: 260 },
  heroImage: { width: '100%', height: '100%', opacity: 0.4 },
  heroFade: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 140 },

  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, padding: 40 },
  loadingText: { fontSize: 15, color: 'rgba(255,255,255,0.5)' },
  errorTitle: { fontSize: 20, fontWeight: '700', color: '#fff', textAlign: 'center' },
  errorBody: { fontSize: 14, color: 'rgba(255,255,255,0.5)', textAlign: 'center', lineHeight: 20 },
  retryBtn: { backgroundColor: ACCENT, paddingHorizontal: 28, paddingVertical: 13, borderRadius: 12, marginTop: 8 },
  retryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  compareBtn: {
    width: 40, height: 40, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  topCenter: { alignItems: 'center' },
  topTitle: { fontSize: 17, fontWeight: '700', color: '#fff' },
  topSub: { fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 2 },

  scroll: { paddingHorizontal: 18, paddingBottom: 60, gap: 16, paddingTop: 8 },

  adjustBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: 'rgba(108,99,255,0.08)',
    borderColor: 'rgba(108,99,255,0.2)',
  },
  adjustBannerText: { flex: 1, fontSize: 13, fontWeight: '500', color: ACCENT },

  bundleCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    gap: 12,
    backgroundColor: CARD_BG,
    borderColor: CARD_BORDER,
  },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  badgeLabel: { fontSize: 13, fontWeight: '700' },
  cardTagline: { fontSize: 12, color: 'rgba(255,255,255,0.4)' },

  tripTitle: { fontSize: 19, fontWeight: '700', color: '#fff', letterSpacing: -0.3 },
  tripSummary: { fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 19 },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  priceTotal: { fontSize: 22, fontWeight: '800', color: '#fff' },
  pricePer: { fontSize: 13, color: 'rgba(255,255,255,0.4)' },

  detailsGrid: { gap: 8 },
  detailPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  detailText: { flex: 1, fontSize: 13, color: 'rgba(255,255,255,0.6)' },
  detailPrice: { fontSize: 13, fontWeight: '600' },

  routeSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: 'rgba(108,99,255,0.08)',
    borderColor: 'rgba(108,99,255,0.2)',
  },
  routeText: { flex: 1, fontSize: 12, fontWeight: '500', color: 'rgba(196,181,253,0.9)' },
  routePrice: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.4)' },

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
  ctaText: { fontSize: 14, fontWeight: '600' },
});
