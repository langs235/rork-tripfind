import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Share,
  Dimensions,
  ImageBackground,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import type { TripBundle } from '@/types/supabase';
import { useTheme } from '@/contexts/ThemeContext';
import SandboxNotice from '@/components/SandboxNotice';

const BG = '#07070D';
const ACCENT = '#6C63FF';
const { width: SCREEN_W } = Dimensions.get('window');

const BUNDLE_META: Record<string, {
  label: string;
  typeColor: string;
  typeBg: string;
  typeBorder: string;
  gradientStart: string;
  ctaTextColor: string;
}> = {
  cheapest: {
    label: 'Cheapest',
    typeColor: '#00D4A0',
    typeBg: 'rgba(0,212,160,0.12)',
    typeBorder: 'rgba(0,212,160,0.25)',
    gradientStart: '#0a3028',
    ctaTextColor: '#07070D',
  },
  'best-fit': {
    label: 'Best Fit',
    typeColor: '#a78bfa',
    typeBg: 'rgba(167,139,250,0.12)',
    typeBorder: 'rgba(167,139,250,0.25)',
    gradientStart: '#1e1040',
    ctaTextColor: '#fff',
  },
  'best-value': {
    label: 'Best Value',
    typeColor: '#FF9500',
    typeBg: 'rgba(255,149,0,0.12)',
    typeBorder: 'rgba(255,149,0,0.25)',
    gradientStart: '#2d1800',
    ctaTextColor: '#07070D',
  },
};

const ORDER: TripBundle['bundle_type'][] = ['cheapest', 'best-fit', 'best-value'];

export default function TripResultsScreen() {
  const router = useRouter();
  useTheme();
  const { tripRequestId } = useLocalSearchParams<{ tripRequestId: string }>();
  const insets = useSafeAreaInsets();

  const [bundles, setBundles] = useState<TripBundle[]>([]);
  const [tripRequest, setTripRequest] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoLoadFailed, setPhotoLoadFailed] = useState(false);

  useEffect(() => {
    if (!tripRequestId) {
      setError('No trip request ID found.');
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      // Fetch bundles, trip request details, and the originating photo in parallel.
      // The photo path lives in reality_checks → media_inputs via FK embed.
      const [bundlesRes, requestRes, rcRes] = await Promise.all([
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
        supabase
          .from('reality_checks')
          .select('media_inputs(storage_path)')
          .eq('trip_request_id', tripRequestId)
          .maybeSingle(),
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

      // Resolve the public photo URL from the originating media input.
      const storagePath = (rcRes.data as any)?.media_inputs?.storage_path ?? null;
      if (storagePath) {
        const { data: urlData } = supabase.storage.from('media').getPublicUrl(storagePath as string);
        const resolved = urlData?.publicUrl ?? null;
        setPhotoUrl(resolved);
        if (__DEV__) console.log('[TripResults] background photo URL:', resolved);
      }

      setLoading(false);
    };

    void fetchData();
  }, [tripRequestId]);

  const available = bundles.filter((b) => !b.is_unavailable);

  const handleShare = useCallback(async (bundle: TripBundle) => {
    try {
      const title = bundle.trip_title ?? `${bundle.destination_name} Trip`;
      await Share.share({
        message: `${title} — €${bundle.total_price_eur} total (${bundle.destination_name}, ${bundle.destination_country})`,
      });
    } catch {
      // user cancelled
    }
  }, []);

  if (loading) {
    return (
      <View style={styles.root}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={styles.loadingText}>Loading your trips…</Text>
        </View>
      </View>
    );
  }

  if (error || bundles.length === 0) {
    return (
      <View style={styles.root}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.centered}>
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
      <View style={styles.root}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
            <Ionicons name="arrow-back-outline" size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.topTitle}>No Trips Available</Text>
          <View style={{ width: 44 }} />
        </View>
        <View style={styles.centered}>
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

  const safeIdx = Math.min(activeIdx, available.length - 1);
  const bundle = available[safeIdx];
  const meta = BUNDLE_META[bundle.bundle_type] ?? BUNDLE_META['best-fit'];

  const showTransport =
    !!bundle.transport_title &&
    bundle.transport_title !== 'UNKNOWN' &&
    bundle.transport_from_iata !== 'UNKNOWN';
  const showStay = !!bundle.stay_title && bundle.stay_title !== 'UNKNOWN';
  const destName = bundle.destination_name ?? '';
  const destCountry = bundle.destination_country ?? '';

  const hasPhoto = !!photoUrl && !photoLoadFailed;

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Background layer — photo when available, gradient fallback otherwise */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {hasPhoto ? (
          <>
            <ImageBackground
              source={{ uri: photoUrl! }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
              onError={() => setPhotoLoadFailed(true)}
            />
            {/* Dark overlay for text legibility */}
            <View style={[StyleSheet.absoluteFill, styles.photoDarkOverlay]} />
            {/* Subtle bundle-type tint on top of the dark layer */}
            <View style={[StyleSheet.absoluteFill, { backgroundColor: meta.typeColor + '18' }]} />
          </>
        ) : (
          <LinearGradient
            colors={[meta.gradientStart, BG] as [string, string]}
            locations={[0, 0.55]}
            style={StyleSheet.absoluteFill}
          />
        )}
      </View>

      {/* Glow orb — slightly less opaque over a photo so it doesn't fight the image */}
      <View
        pointerEvents="none"
        style={[
          styles.glowOrb,
          { backgroundColor: meta.typeColor + (hasPhoto ? '0f' : '1a') },
        ]}
      />

      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="arrow-back-outline" size={20} color="#fff" />
        </TouchableOpacity>
        <View style={styles.topCenter}>
          <Text style={styles.topTitle}>{destName}</Text>
          {destCountry ? <Text style={styles.topSub}>{destCountry}</Text> : null}
        </View>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() =>
            router.push({
              pathname: '/(tabs)/(trips)/trip-compare',
              params: { tripRequestId },
            })
          }
        >
          <Ionicons name="git-compare-outline" size={18} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Card content — fills remaining space, pinned to bottom */}
      <View style={styles.content}>
        {/* Type badge */}
        <View style={[styles.typeBadge, { backgroundColor: meta.typeBg, borderColor: meta.typeBorder }]}>
          <Text style={[styles.typeLabel, { color: meta.typeColor }]}>{meta.label}</Text>
        </View>

        {/* Price hero */}
        <Text style={styles.priceHero}>
          €{bundle.total_price_eur?.toLocaleString() ?? '—'}
        </Text>
        {bundle.per_person_eur ? (
          <Text style={styles.perPerson}>
            €{bundle.per_person_eur.toLocaleString()} per person
          </Text>
        ) : null}

        {/* Trip title */}
        {bundle.trip_title ? (
          <Text style={styles.tripTitle} numberOfLines={2}>{bundle.trip_title}</Text>
        ) : null}

        {/* Trip summary */}
        {bundle.trip_summary ? (
          <Text style={styles.tripSummary} numberOfLines={2}>{bundle.trip_summary}</Text>
        ) : null}

        {/* Cost breakdown card — darker glass when photo is behind it */}
        {(showTransport || showStay) ? (
          <View style={styles.breakdownCard}>
            {showTransport ? (
              <View style={styles.breakdownRow}>
                <Ionicons name="airplane-outline" size={15} color="rgba(255,255,255,0.5)" />
                <Text style={styles.breakdownLabel} numberOfLines={1}>{bundle.transport_title}</Text>
                <Text style={[styles.breakdownPrice, { color: meta.typeColor }]}>
                  {bundle.transport_price_eur != null
                    ? `€${bundle.transport_price_eur.toLocaleString()}`
                    : '—'}
                </Text>
              </View>
            ) : null}
            {showTransport && showStay ? <View style={styles.breakdownSep} /> : null}
            {showStay ? (
              <View style={styles.breakdownRow}>
                <Ionicons name="bed-outline" size={15} color="rgba(255,255,255,0.5)" />
                <Text style={styles.breakdownLabel} numberOfLines={1}>{bundle.stay_title}</Text>
                <Text style={[styles.breakdownPrice, { color: meta.typeColor }]}>
                  {bundle.stay_price_eur != null
                    ? `€${bundle.stay_price_eur.toLocaleString()}`
                    : '—'}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* CTA row */}
        <View style={styles.ctaRow}>
          <TouchableOpacity
            style={[styles.ctaMain, { backgroundColor: meta.typeColor }]}
            onPress={() =>
              router.push({
                pathname: '/(tabs)/(trips)/trip-detail-view',
                params: { bundleId: bundle.id },
              })
            }
            activeOpacity={0.85}
          >
            <Text style={[styles.ctaMainText, { color: meta.ctaTextColor }]}>
              View full itinerary
            </Text>
            <Ionicons name="chevron-forward" size={18} color={meta.ctaTextColor} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.ctaShare}
            onPress={() => void handleShare(bundle)}
            activeOpacity={0.85}
          >
            <Ionicons name="share-outline" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Type switcher tabs */}
      <View style={styles.tabsWrap}>
        {available.map((b, idx) => {
          const m = BUNDLE_META[b.bundle_type] ?? BUNDLE_META['best-fit'];
          const isActive = idx === safeIdx;
          return (
            <TouchableOpacity
              key={b.id}
              style={[
                styles.tab,
                isActive && { backgroundColor: m.typeColor, borderColor: m.typeColor },
              ]}
              onPress={() => setActiveIdx(idx)}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {m.label}
              </Text>
              <Text style={[styles.tabPrice, isActive && styles.tabPriceActive]}>
                €{b.total_price_eur?.toLocaleString()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <SandboxNotice tone="dark" style={styles.sandboxNotice} />

      {/* Adjust filters */}
      {tripRequest ? (
        <TouchableOpacity
          style={styles.adjustRow}
          onPress={() =>
            router.push({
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
            })
          }
          activeOpacity={0.7}
        >
          <Ionicons name="options-outline" size={14} color="rgba(255,255,255,0.35)" />
          <Text style={styles.adjustText}>Adjust filters</Text>
          <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.35)" />
        </TouchableOpacity>
      ) : null}

      <View style={{ height: insets.bottom + 8 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },

  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, padding: 40 },
  loadingText: { fontSize: 15, color: 'rgba(255,255,255,0.5)' },
  errorTitle: { fontSize: 20, fontWeight: '700', color: '#fff', textAlign: 'center' },
  errorBody: { fontSize: 14, color: 'rgba(255,255,255,0.5)', textAlign: 'center', lineHeight: 20 },
  retryBtn: { backgroundColor: ACCENT, paddingHorizontal: 28, paddingVertical: 13, borderRadius: 12, marginTop: 8 },
  retryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },

  photoDarkOverlay: { backgroundColor: 'rgba(7,7,13,0.72)' },

  glowOrb: {
    position: 'absolute',
    top: -80,
    left: '50%',
    marginLeft: -130,
    width: 260,
    height: 260,
    borderRadius: 130,
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  iconBtn: {
    width: 40, height: 40, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  topCenter: { alignItems: 'center', flex: 1, paddingHorizontal: 8 },
  topTitle: { fontSize: 17, fontWeight: '700', color: '#fff' },
  topSub: { fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 2 },

  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    justifyContent: 'flex-end',
    paddingBottom: 16,
    gap: 12,
  },

  typeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  typeLabel: { fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },

  priceHero: {
    fontSize: 58,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -2,
    lineHeight: 62,
  },
  perPerson: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.45)',
    marginTop: -4,
  },

  tripTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.3,
  },
  tripSummary: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
    lineHeight: 19,
  },

  // Semi-transparent dark glass — works over both photo and gradient backgrounds
  breakdownCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(7,7,13,0.55)',
    paddingVertical: 4,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  breakdownSep: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginHorizontal: 14,
  },
  breakdownLabel: { flex: 1, fontSize: 13, color: 'rgba(255,255,255,0.6)' },
  breakdownPrice: { fontSize: 13, fontWeight: '600' },

  ctaRow: { flexDirection: 'row', gap: 10 },
  ctaMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 15,
    borderRadius: 16,
  },
  ctaMainText: { fontSize: 15, fontWeight: '700' },
  ctaShare: {
    width: 52, height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },

  tabsWrap: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    gap: 2,
  },
  tabLabel: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.7)' },
  tabLabelActive: { color: '#07070D' },
  tabPrice: { fontSize: 11, color: 'rgba(255,255,255,0.45)' },
  tabPriceActive: { color: '#07070D' },

  adjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 14,
    paddingBottom: 4,
  },
  adjustText: { fontSize: 13, color: 'rgba(255,255,255,0.35)' },
  sandboxNotice: { marginHorizontal: 20, marginTop: 10 },
});
