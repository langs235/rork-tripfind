import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
  Share,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  Plane,
  Hotel,
  Calendar,
  DollarSign,
  Zap,
  CheckCircle,
  ChevronRight,
  ExternalLink,
  MapPin,
  Clock,
  Share2,
  Star,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { supabase } from '@/lib/supabase';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import type { TripBundle, ItineraryDay, ActivityItem } from '@/types/supabase';

const BUNDLE_ACCENT: Record<string, string> = {
  cheapest: '#10B981',
  'best-fit': '#6B4EFF',
  'best-value': '#D4810B',
};

const BUNDLE_LABEL: Record<string, string> = {
  cheapest: '💸 Cheapest',
  'best-fit': '⭐ Best Fit',
  'best-value': '🏆 Best Value',
};

async function openUrl(url: string | null | undefined) {
  if (!url) return;
  const supported = await Linking.canOpenURL(url);
  if (supported) {
    await Linking.openURL(url);
  } else {
    Alert.alert('Cannot open link', 'The booking link could not be opened.');
  }
}

export default function TripDetailViewScreen() {
  const router = useRouter();
  const { bundleId } = useLocalSearchParams<{ bundleId: string }>();
  const { colors, isDarkMode } = useAppSettings();

  const [bundle, setBundle] = useState<TripBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bundleId) {
      setError('No bundle ID provided.');
      setLoading(false);
      return;
    }

    const fetchBundle = async () => {
      const { data, error: fetchError } = await supabase
        .from('trip_bundles')
        .select('*')
        .eq('id', bundleId)
        .single();

      if (fetchError) {
        setError('Could not load trip details. Please try again.');
        console.error('[TripDetail] Fetch error:', fetchError);
      } else {
        // Parse JSONB fields if they come back as strings
        if (data) {
          if (typeof data.itinerary === 'string') {
            try { data.itinerary = JSON.parse(data.itinerary); } catch { data.itinerary = []; }
          }
          if (typeof data.activities === 'string') {
            try { data.activities = JSON.parse(data.activities); } catch { data.activities = []; }
          }
        }
        setBundle(data);
      }
      setLoading(false);
    };

    void fetchBundle();
  }, [bundleId]);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#6B4EFF" />
          </View>
        </SafeAreaView>
      </View>
    );
  }

  if (error || !bundle) {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.center}>
            <Text style={[styles.errorTitle, { color: colors.text }]}>Trip not found</Text>
            <Text style={[styles.errorBody, { color: colors.textSecondary }]}>{error}</Text>
            <TouchableOpacity style={styles.backBtnLarge} onPress={() => router.back()}>
              <Text style={styles.backBtnLargeText}>Go back</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const accent = BUNDLE_ACCENT[bundle.bundle_type] ?? '#6B4EFF';

  const handleShare = useCallback(async () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    const title = bundle.trip_title ?? `${bundle.destination_name} Trip`;
    const label = BUNDLE_LABEL[bundle.bundle_type] ?? '';
    const price = bundle.total_price_eur ? `€${bundle.total_price_eur.toLocaleString()}` : '';
    try {
      await Share.share({
        title: `${title} – TripFind`,
        message: `Check out my ${label} trip to ${bundle.destination_name}, ${bundle.destination_country}!\n\n${price}${bundle.trip_summary ? `\n\n${bundle.trip_summary}` : ''}\n\nMade with TripFind`,
      });
    } catch {
      // user dismissed share sheet — ignore
    }
  }, [bundle]);
  const itinerary: ItineraryDay[] = Array.isArray(bundle.itinerary) ? bundle.itinerary : [];
  const activities: ActivityItem[] = Array.isArray(bundle.activities) ? bundle.activities : [];

  const cardBg = isDarkMode ? 'rgba(255,255,255,0.055)' : '#fff';
  const cardBorder = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(107,78,255,0.1)';
  const sectionLabel = isDarkMode ? 'rgba(255,255,255,0.45)' : '#9B91AC';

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
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.topCenter}>
            <Text style={[styles.topTitle, { color: colors.text }]} numberOfLines={1}>
              {bundle.trip_title ?? `${bundle.destination_name} Trip`}
            </Text>
            <Text style={[styles.topSub, { color: sectionLabel }]}>
              {BUNDLE_LABEL[bundle.bundle_type] ?? bundle.bundle_type}
            </Text>
          </View>
          <TouchableOpacity onPress={() => void handleShare()} style={styles.backBtn}>
            <Share2 size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* Hero price card */}
          <View style={[styles.heroCard, { backgroundColor: cardBg, borderColor: accent }]}>
            <View style={styles.heroLeft}>
              <View style={styles.heroDestRow}>
                <MapPin size={14} color={accent} />
                <Text style={[styles.heroDestText, { color: accent }]}>
                  {bundle.destination_name}, {bundle.destination_country}
                </Text>
              </View>
              <Text style={[styles.heroPrice, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
                €{bundle.total_price_eur?.toLocaleString()}
              </Text>
              {bundle.per_person_eur ? (
                <Text style={[styles.heroPricePer, { color: sectionLabel }]}>
                  €{bundle.per_person_eur.toLocaleString()} per person
                </Text>
              ) : null}
            </View>
            <View style={[styles.accentBadge, { backgroundColor: accent + '22' }]}>
              <Text style={[styles.accentBadgeText, { color: accent }]}>
                {BUNDLE_LABEL[bundle.bundle_type]?.split(' ')[1] ?? 'Trip'}
              </Text>
            </View>
          </View>

          {/* Why this fits */}
          {bundle.why_this_fits ? (
            <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
              <View style={styles.cardHeaderRow}>
                <Zap size={16} color={accent} />
                <Text style={[styles.cardHeaderText, { color: colors.text }]}>Why this fits you</Text>
              </View>
              <Text style={[styles.bodyText, { color: isDarkMode ? 'rgba(255,255,255,0.7)' : '#555' }]}>
                {bundle.why_this_fits}
              </Text>
            </View>
          ) : null}

          {/* Summary */}
          {bundle.trip_summary ? (
            <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
              <Text style={[styles.bodyText, { color: isDarkMode ? 'rgba(255,255,255,0.7)' : '#555' }]}>
                {bundle.trip_summary}
              </Text>
            </View>
          ) : null}

          {/* Flight */}
          {bundle.transport_title ? (
            <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
              <View style={styles.cardHeaderRow}>
                <Plane size={16} color={accent} />
                <Text style={[styles.cardHeaderText, { color: colors.text }]}>Flight</Text>
              </View>
              <View style={styles.bookingRow}>
                <View style={styles.bookingInfo}>
                  <Text style={[styles.bookingTitle, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
                    {bundle.transport_title}
                  </Text>
                  {bundle.transport_provider ? (
                    <Text style={[styles.bookingProvider, { color: sectionLabel }]}>
                      via {bundle.transport_provider}
                    </Text>
                  ) : null}
                </View>
                {bundle.transport_price_eur ? (
                  <Text style={[styles.bookingPrice, { color: accent }]}>
                    €{bundle.transport_price_eur.toLocaleString()}
                  </Text>
                ) : null}
              </View>
              {bundle.transport_booking_url ? (
                <TouchableOpacity
                  style={[styles.bookNowBtn, { backgroundColor: accent }]}
                  onPress={() => void openUrl(bundle.transport_booking_url)}
                  activeOpacity={0.85}
                >
                  <ExternalLink size={16} color="#fff" />
                  <Text style={styles.bookNowText}>Book Flight</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}

          {/* Hotel */}
          {bundle.stay_title ? (
            <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
              <View style={styles.cardHeaderRow}>
                <Hotel size={16} color={accent} />
                <Text style={[styles.cardHeaderText, { color: colors.text }]}>Stay</Text>
              </View>
              <View style={styles.bookingRow}>
                <View style={styles.bookingInfo}>
                  <Text style={[styles.bookingTitle, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
                    {bundle.stay_title}
                  </Text>
                  {bundle.stay_provider ? (
                    <Text style={[styles.bookingProvider, { color: sectionLabel }]}>
                      via {bundle.stay_provider}
                    </Text>
                  ) : null}
                </View>
                {bundle.stay_price_eur ? (
                  <Text style={[styles.bookingPrice, { color: accent }]}>
                    €{bundle.stay_price_eur.toLocaleString()}
                  </Text>
                ) : null}
              </View>
              {bundle.stay_booking_url ? (
                <TouchableOpacity
                  style={[styles.bookNowBtn, { backgroundColor: accent }]}
                  onPress={() => void openUrl(bundle.stay_booking_url)}
                  activeOpacity={0.85}
                >
                  <ExternalLink size={16} color="#fff" />
                  <Text style={styles.bookNowText}>Book Hotel</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}

          {/* Activities */}
          {bundle.activities_enabled && activities.length > 0 ? (
            <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardHeaderEmoji}>🎯</Text>
                <Text style={[styles.cardHeaderText, { color: colors.text }]}>Activities</Text>
              </View>
              <View style={styles.activitiesList}>
                {activities.map((act, i) => (
                  <View key={i} style={[styles.activityItem, { borderColor: isDarkMode ? 'rgba(255,255,255,0.06)' : '#F0EEFF' }]}>
                    <View style={styles.activityLeft}>
                      <CheckCircle size={14} color={accent} />
                      <View style={styles.activityInfo}>
                        <Text style={[styles.activityName, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
                          {act.name}
                        </Text>
                        {act.duration ? (
                          <Text style={[styles.activityMeta, { color: sectionLabel }]}>{act.duration}</Text>
                        ) : null}
                      </View>
                    </View>
                    <View style={styles.activityRight}>
                      {act.price_eur != null ? (
                        <Text style={[styles.activityPrice, { color: accent }]}>€{act.price_eur}</Text>
                      ) : null}
                      {act.booking_url ? (
                        <TouchableOpacity onPress={() => void openUrl(act.booking_url)}>
                          <ExternalLink size={14} color={sectionLabel} />
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Itinerary */}
          {itinerary.length > 0 ? (
            <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
              <View style={styles.cardHeaderRow}>
                <Calendar size={16} color={accent} />
                <Text style={[styles.cardHeaderText, { color: colors.text }]}>Day-by-Day Itinerary</Text>
              </View>
              <View style={styles.itineraryList}>
                {itinerary.map((day, i) => (
                  <View key={i} style={styles.dayBlock}>
                    {/* Day number badge */}
                    <View style={styles.dayBadgeCol}>
                      <View style={[styles.dayBadge, { backgroundColor: accent }]}>
                        <Text style={styles.dayBadgeNum}>{day.day}</Text>
                      </View>
                      {i < itinerary.length - 1 ? (
                        <View style={[styles.dayLine, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : '#E5E0FF' }]} />
                      ) : null}
                    </View>
                    {/* Day content */}
                    <View style={styles.dayContent}>
                      <Text style={[styles.dayTitle, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
                        {day.title}
                      </Text>
                      {day.activities?.map((act, j) => (
                        <View key={j} style={styles.dayActivity}>
                          <View style={[styles.dayDot, { backgroundColor: accent + '55' }]} />
                          <Text style={[styles.dayActivityText, { color: isDarkMode ? 'rgba(255,255,255,0.65)' : '#555' }]}>
                            {act}
                          </Text>
                        </View>
                      ))}
                      {day.meals?.map((meal, j) => (
                        <View key={`meal-${j}`} style={styles.dayActivity}>
                          <Text style={styles.mealEmoji}>🍽️</Text>
                          <Text style={[styles.dayActivityText, { color: isDarkMode ? 'rgba(255,255,255,0.5)' : '#888' }]}>
                            {meal}
                          </Text>
                        </View>
                      ))}
                      {day.tips ? (
                        <View style={[styles.tipBox, { backgroundColor: isDarkMode ? 'rgba(107,78,255,0.1)' : '#F3F0FF' }]}>
                          <Text style={[styles.tipText, { color: isDarkMode ? 'rgba(255,255,255,0.6)' : '#6B4EFF' }]}>
                            💡 {day.tips}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Bottom Book All CTA */}
          <View style={styles.bottomCtas}>
            {bundle.transport_booking_url ? (
              <TouchableOpacity
                style={[styles.ctaBtn, { backgroundColor: accent }]}
                onPress={() => void openUrl(bundle.transport_booking_url)}
                activeOpacity={0.85}
              >
                <Plane size={18} color="#fff" />
                <Text style={styles.ctaBtnText}>Book Flight</Text>
                <ExternalLink size={15} color="rgba(255,255,255,0.75)" />
              </TouchableOpacity>
            ) : null}
            {bundle.stay_booking_url ? (
              <TouchableOpacity
                style={[styles.ctaBtn, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : '#F3F0FF', borderWidth: 1.5, borderColor: accent }]}
                onPress={() => void openUrl(bundle.stay_booking_url)}
                activeOpacity={0.85}
              >
                <Hotel size={18} color={accent} />
                <Text style={[styles.ctaBtnText, { color: accent }]}>Book Hotel</Text>
                <ExternalLink size={15} color={accent + 'AA'} />
              </TouchableOpacity>
            ) : null}

            {/* Write a review */}
            <TouchableOpacity
              style={[styles.ctaBtn, { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: isDarkMode ? 'rgba(255,255,255,0.15)' : '#E0D9F7' }]}
              onPress={() => router.push({
                pathname: '/(tabs)/profile/write-review',
                params: {
                  tripRequestId: bundle.trip_request_id,
                  bundleId: bundle.id,
                  destinationName: bundle.destination_name,
                  destinationCountry: bundle.destination_country,
                },
              })}
              activeOpacity={0.85}
            >
              <Star size={18} color={accent} />
              <Text style={[styles.ctaBtnText, { color: accent }]}>Write a Review</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14, padding: 40 },
  errorTitle: { fontSize: 20, fontWeight: '700' as const, textAlign: 'center' },
  errorBody: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  backBtnLarge: {
    marginTop: 8,
    backgroundColor: '#6B4EFF',
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 12,
  },
  backBtnLargeText: { color: '#fff', fontSize: 15, fontWeight: '600' as const },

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
  topCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  topTitle: { fontSize: 16, fontWeight: '700' as const, textAlign: 'center' },
  topSub: { fontSize: 12, marginTop: 2 },

  scroll: { paddingHorizontal: 18, paddingBottom: 60, gap: 14, paddingTop: 4 },

  heroCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  heroLeft: { gap: 4 },
  heroDestRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 },
  heroDestText: { fontSize: 13, fontWeight: '600' as const },
  heroPrice: { fontSize: 34, fontWeight: '800' as const, letterSpacing: -1 },
  heroPricePer: { fontSize: 13 },
  accentBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
  },
  accentBadgeText: { fontSize: 13, fontWeight: '700' as const },

  card: {
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardHeaderEmoji: { fontSize: 16 },
  cardHeaderText: { fontSize: 15, fontWeight: '700' as const, letterSpacing: -0.2 },

  bodyText: { fontSize: 14, lineHeight: 21 },

  bookingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  bookingInfo: { flex: 1 },
  bookingTitle: { fontSize: 15, fontWeight: '600' as const },
  bookingProvider: { fontSize: 12, marginTop: 2 },
  bookingPrice: { fontSize: 18, fontWeight: '700' as const },
  bookNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  bookNowText: { color: '#fff', fontSize: 15, fontWeight: '600' as const },

  activitiesList: { gap: 0 },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  activityLeft: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, flex: 1 },
  activityInfo: { flex: 1 },
  activityName: { fontSize: 14, fontWeight: '500' as const },
  activityMeta: { fontSize: 12, marginTop: 2 },
  activityRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  activityPrice: { fontSize: 14, fontWeight: '600' as const },

  itineraryList: { gap: 0 },
  dayBlock: { flexDirection: 'row', gap: 14 },
  dayBadgeCol: { alignItems: 'center', width: 32 },
  dayBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayBadgeNum: { color: '#fff', fontSize: 13, fontWeight: '700' as const },
  dayLine: { width: 2, flex: 1, marginTop: 4, marginBottom: 0, minHeight: 16 },
  dayContent: { flex: 1, paddingBottom: 20, gap: 6 },
  dayTitle: { fontSize: 15, fontWeight: '700' as const, letterSpacing: -0.2, marginTop: 6 },
  dayActivity: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 2 },
  dayDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6 },
  dayActivityText: { flex: 1, fontSize: 13, lineHeight: 19 },
  mealEmoji: { fontSize: 13, marginTop: 2 },
  tipBox: { borderRadius: 8, padding: 10, marginTop: 4 },
  tipText: { fontSize: 12, lineHeight: 18 },

  bottomCtas: { gap: 12, marginTop: 8 },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 17,
    borderRadius: 16,
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  ctaBtnText: { fontSize: 16, fontWeight: '700' as const, color: '#fff' },
});
