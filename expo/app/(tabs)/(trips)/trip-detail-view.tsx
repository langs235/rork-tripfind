import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
  Platform,
  Image,
  Modal,
  TextInput,
  Animated,
  PanResponder,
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
  Heart,
  Luggage,
  PenLine,
  Navigation,
  Bookmark,
  AlignJustify,
  Plus,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { supabase } from '@/lib/supabase';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { getDestinationImage } from '@/lib/destinationImage';
import { isTripSaved, toggleSavedTrip } from '@/lib/savedTrips';
import { isBundleSaved, saveBundleToSupabase } from '@/lib/savedItemsDb';
import { markTripTaken, getTakenTripIds } from '@/lib/tripStatus';
import { formatPrice } from '@/lib/currency';
import { getTripNote, saveTripNote } from '@/lib/tripNotes';
import { checkAndUnlock } from '@/lib/achievements';
import { buildFlightSearchUrl, buildHotelSearchUrl } from '@/lib/bookingUrls';
import ShareTripModal, { ShareTripData } from '@/components/ShareTripModal';
import type { TripBundle, ItineraryDay, ActivityItem } from '@/types/supabase';

const CONFETTI_COLORS = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#6B4EFF', '#FFEAA7'];

function ConfettiParticle({ color, index }: { color: string; index: number }) {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const angle = (index / 20) * Math.PI * 2;
  const distance = useRef(80 + Math.random() * 80).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateX, { toValue: Math.cos(angle) * distance, duration: 600, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: Math.sin(angle) * distance - 40, duration: 600, useNativeDriver: true }),
      Animated.sequence([
        Animated.delay(300),
        Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        bottom: 120,
        alignSelf: 'center',
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: color,
        transform: [{ translateX }, { translateY }],
        opacity,
      }}
    />
  );
}

function ConfettiBurst() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: 20 }).map((_, i) => (
        <ConfettiParticle key={i} color={CONFETTI_COLORS[i % CONFETTI_COLORS.length]} index={i} />
      ))}
    </View>
  );
}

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

function splitIntoTimeSlots(description: string) {
  const sentences = description.match(/[^.!?]+[.!?]+/g) || [description];
  const third = Math.ceil(sentences.length / 3);
  return {
    morning: sentences.slice(0, third).join(' ').trim(),
    afternoon: sentences.slice(third, third * 2).join(' ').trim(),
    evening: sentences.slice(third * 2).join(' ').trim(),
  };
}

// ── Draggable slot list ───────────────────────────────────────────────────────

const SLOT_KEYS = ['morning', 'afternoon', 'evening'] as const;
type SlotKey = typeof SLOT_KEYS[number];

interface SlotData {
  key: SlotKey;
  emoji: string;
  label: string;
  text: string;
}

const SLOT_GAP = 8;

function DraggableSlotList({
  slots: initialSlots,
  isDarkMode,
  slotBg,
  textColor,
}: {
  slots: SlotData[];
  isDarkMode: boolean;
  slotBg: string;
  textColor: string;
}) {
  const [order, setOrder] = useState<SlotKey[]>(() => initialSlots.map(s => s.key));
  const [draggingKey, setDraggingKey] = useState<SlotKey | null>(null);

  const slotsMap = useMemo(
    () => Object.fromEntries(initialSlots.map(s => [s.key, s])) as Record<SlotKey, SlotData>,
    [initialSlots],
  );

  const orderRef = useRef(order);
  orderRef.current = order;

  const heights = useRef<Record<string, number>>({ morning: 52, afternoon: 52, evening: 52 });
  const dragState = useRef<{ key: SlotKey; targetIdx: number } | null>(null);

  const translateYs = useRef<Record<string, Animated.Value>>({
    morning: new Animated.Value(0),
    afternoon: new Animated.Value(0),
    evening: new Animated.Value(0),
  }).current;

  const scaleAnims = useRef<Record<string, Animated.Value>>({
    morning: new Animated.Value(1),
    afternoon: new Animated.Value(1),
    evening: new Animated.Value(1),
  }).current;

  // Pan responders created once — closures use refs so no stale-capture issues.
  const panRespondersRef = useRef<Record<string, ReturnType<typeof PanResponder.create>> | null>(null);
  if (!panRespondersRef.current) {
    panRespondersRef.current = Object.fromEntries(
      SLOT_KEYS.map(key => {
        const pr = PanResponder.create({
          onStartShouldSetPanResponder: () => true,
          onMoveShouldSetPanResponder: () => true,

          onPanResponderGrant: () => {
            dragState.current = { key, targetIdx: orderRef.current.indexOf(key) };
            setDraggingKey(key);
            Animated.spring(scaleAnims[key], { toValue: 1.03, useNativeDriver: true }).start();
          },

          onPanResponderMove: (_, { dy }) => {
            if (dragState.current?.key !== key) return;
            translateYs[key].setValue(dy);

            const ord = orderRef.current;
            const fromIdx = ord.indexOf(key);
            const dragH = heights.current[key] ?? 52;

            // Absolute y of dragged item's centre
            let fromTop = 0;
            for (let j = 0; j < fromIdx; j++) fromTop += (heights.current[ord[j]] ?? 52) + SLOT_GAP;
            const centerY = fromTop + dragH / 2 + dy;

            // Determine which visual slot the centre is over
            let newTarget = ord.length - 1;
            let runningY = 0;
            for (let i = 0; i < ord.length; i++) {
              const h = heights.current[ord[i]] ?? 52;
              if (centerY < runningY + h) { newTarget = i; break; }
              runningY += h + SLOT_GAP;
            }

            if (newTarget !== dragState.current.targetIdx) {
              dragState.current.targetIdx = newTarget;
              const draggedH = dragH + SLOT_GAP;
              ord.forEach((k, i) => {
                if (k === key) return;
                let offset = 0;
                if (fromIdx < newTarget && i > fromIdx && i <= newTarget) offset = -draggedH;
                else if (fromIdx > newTarget && i < fromIdx && i >= newTarget) offset = draggedH;
                Animated.spring(translateYs[k], { toValue: offset, useNativeDriver: true }).start();
              });
            }
          },

          onPanResponderRelease: () => {
            if (dragState.current?.key !== key) return;
            const fromIdx = orderRef.current.indexOf(key);
            const toIdx = dragState.current.targetIdx;
            dragState.current = null;
            setDraggingKey(null);

            Animated.parallel([
              ...Object.values(translateYs).map(v =>
                Animated.spring(v, { toValue: 0, useNativeDriver: true }),
              ),
              Animated.spring(scaleAnims[key], { toValue: 1, useNativeDriver: true }),
            ]).start(() => {
              if (fromIdx !== toIdx) {
                setOrder(prev => {
                  const next = [...prev];
                  next.splice(fromIdx, 1);
                  next.splice(toIdx, 0, key);
                  return next;
                });
              }
            });
          },

          onPanResponderTerminate: () => {
            if (dragState.current?.key !== key) return;
            dragState.current = null;
            setDraggingKey(null);
            Animated.parallel([
              ...Object.values(translateYs).map(v =>
                Animated.spring(v, { toValue: 0, useNativeDriver: true }),
              ),
              Animated.spring(scaleAnims[key], { toValue: 1, useNativeDriver: true }),
            ]).start();
          },
        });
        return [key, pr];
      }),
    );
  }
  const panResponders = panRespondersRef.current;

  return (
    <View>
      {order.map((key, i) => {
        const slot = slotsMap[key];
        const isDragThis = draggingKey === key;
        return (
          <Animated.View
            key={key}
            style={[
              { marginBottom: i < order.length - 1 ? SLOT_GAP : 0 },
              {
                transform: [{ translateY: translateYs[key] }, { scale: scaleAnims[key] }],
                zIndex: isDragThis ? 10 : 1,
              },
            ]}
            onLayout={e => { heights.current[key] = e.nativeEvent.layout.height; }}
          >
            <View
              style={[
                styles.slotCard,
                { backgroundColor: slotBg },
                isDragThis && styles.slotCardDragging,
              ]}
            >
              <Text style={styles.slotEmoji}>{slot.emoji}</Text>
              <View style={styles.slotTextWrap}>
                <Text style={styles.slotLabel}>{slot.label}</Text>
                <Text style={[styles.slotText, { color: textColor }]}>{slot.text || '—'}</Text>
              </View>
              <View
                {...panResponders[key].panHandlers}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              >
                <AlignJustify
                  size={16}
                  color={isDragThis
                    ? (isDarkMode ? 'rgba(255,255,255,0.6)' : 'rgba(107,78,255,0.6)')
                    : (isDarkMode ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.2)')}
                />
              </View>
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}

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
  const { colors, isDarkMode, appSettings } = useAppSettings();
  const { user } = useAuth();
  const currency = appSettings.currency ?? 'EUR';

  const [bundle, setBundle] = useState<TripBundle | null>(null);
  const [tripRequest, setTripRequest] = useState<{ departure_airport?: string; filter_start_date?: string; filter_end_date?: string } | null>(null);
  const [bookedActivityIds, setBookedActivityIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isTaken, setIsTaken] = useState(false);
  const [reviewStats, setReviewStats] = useState<{ avg: number; count: number } | null>(null);

  // Trip notes
  const [note, setNote] = useState('');
  const [editingNote, setEditingNote] = useState(false);
  const [noteInput, setNoteInput] = useState('');

  // Post-trip rating
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingStars, setRatingStars] = useState(0);
  const [ratingNote, setRatingNote] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  // Supabase save state + animation
  const [isSavedDb, setIsSavedDb] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const saveCardScale = useRef(new Animated.Value(1)).current;
  const saveCardTranslateY = useRef(new Animated.Value(0)).current;
  const saveCardOpacity = useRef(new Animated.Value(1)).current;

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
        if (data && user) {
          const [saved, savedDb, takenIds, existingNote, reqRes] = await Promise.all([
            isTripSaved(user.id, data.trip_request_id),
            isBundleSaved(user.id, data.id),
            getTakenTripIds(),
            getTripNote(data.id),
            supabase
              .from('trip_requests')
              .select('departure_airport, filter_start_date, filter_end_date, booked_activity_ids')
              .eq('id', data.trip_request_id)
              .single(),
          ]);
          setIsSaved(saved);
          setIsSavedDb(savedDb);
          setIsTaken(takenIds.has(data.trip_request_id));
          setNote(existingNote);
          if (reqRes.data) {
            setTripRequest(reqRes.data);
            if (Array.isArray(reqRes.data.booked_activity_ids)) {
              setBookedActivityIds(reqRes.data.booked_activity_ids);
            }
          }
        }
        // Fetch review stats for this destination
        if (data?.destination_name) {
          const { data: reviews } = await supabase
            .from('trip_reviews')
            .select('rating')
            .eq('destination_name', data.destination_name);
          if (reviews && reviews.length > 0) {
            const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
            setReviewStats({ avg, count: reviews.length });
          }
        }
      }
      setLoading(false);
    };

    void fetchBundle();
  }, [bundleId, user]);

  // Callbacks must be declared before any early returns (Rules of Hooks)
  const handleShare = useCallback(() => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setShareModalVisible(true);
  }, []);

  const handleToggleSave = useCallback(async () => {
    if (!bundle || !user) return;
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    const nowSaved = await toggleSavedTrip(user.id, bundle.trip_request_id);
    setIsSaved(nowSaved);
  }, [bundle, user]);

  const handleSaveTrip = useCallback(async () => {
    if (!bundle || !user || isSavedDb || saving) return;
    setSaving(true);
    try {
      if (Platform.OS !== 'web') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      await saveBundleToSupabase(user.id, bundle);
      setIsSavedDb(true);

      // Animation: card shrinks toward bottom nav
      Animated.parallel([
        Animated.timing(saveCardScale, { toValue: 0.15, duration: 380, useNativeDriver: true }),
        Animated.timing(saveCardTranslateY, { toValue: 620, duration: 380, useNativeDriver: true }),
        Animated.timing(saveCardOpacity, { toValue: 0, duration: 380, useNativeDriver: true }),
      ]).start();

      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 700);

      // Navigate to Saved tab
      setTimeout(() => {
        saveCardScale.setValue(1);
        saveCardTranslateY.setValue(0);
        saveCardOpacity.setValue(1);
        setSaving(false);
        router.push('/(tabs)/saved');
      }, 900);
    } catch (err) {
      console.error('[TripDetail] save failed:', err);
      setSaving(false);
      Alert.alert('Save failed', 'Could not save this trip. Please try again.');
    }
  }, [bundle, user, isSavedDb, saving, saveCardScale, saveCardTranslateY, saveCardOpacity, router]);

  const handleBookActivity = useCallback(async (actName: string, bookingUrl: string | undefined) => {
    if (bookingUrl) await openUrl(bookingUrl);
    Alert.alert(
      'Did you book this?',
      `Mark "${actName}" as booked?`,
      [
        { text: 'Not yet', style: 'cancel' },
        {
          text: 'Yes, booked!',
          onPress: async () => {
            if (!bundle) return;
            const updated = [...bookedActivityIds, actName];
            setBookedActivityIds(updated);
            await supabase
              .from('trip_requests')
              .update({ booked_activity_ids: updated })
              .eq('id', bundle.trip_request_id);
          },
        },
      ]
    );
  }, [bundle, bookedActivityIds]);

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

  const shareData: ShareTripData | null = bundle ? {
    id: bundleId ?? '',
    title: bundle.trip_title ?? `${bundle.destination_name} Trip`,
    destination: `${bundle.destination_name}, ${bundle.destination_country}`,
    image: getDestinationImage(bundle.destination_name, bundle.destination_country),
    duration: (() => {
      const days = Array.isArray(bundle.itinerary) ? bundle.itinerary.length : 0;
      return days > 0 ? `${days} days` : 'Multi-day trip';
    })(),
    budget: bundle.total_price_eur ? `€${bundle.total_price_eur.toLocaleString()}` : 'See trip',
    highlights: Array.isArray(bundle.itinerary)
      ? bundle.itinerary.slice(0, 3).map((d: { title?: string }) => d.title ?? '').filter(Boolean)
      : [],
    vibes: [bundle.bundle_type ?? 'trip'],
  } : null;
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
      {/* Destination hero image */}
      {(() => {
        const heroImg = getDestinationImage(bundle.destination_name, bundle.destination_country);
        return (
          <View style={styles.heroImageWrap} pointerEvents="none">
            <Image source={{ uri: heroImg }} style={styles.heroImage} />
            <LinearGradient
              colors={isDarkMode
                ? ['rgba(14,11,20,0)', 'rgba(14,11,20,0.7)', '#0E0B14']
                : ['rgba(235,227,255,0)', 'rgba(235,227,255,0.7)', '#EBE3FF']}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            />
          </View>
        );
      })()}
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
          <View style={styles.topActions}>
            <TouchableOpacity onPress={() => void handleToggleSave()} style={styles.backBtn}>
              <Heart size={20} color={isSaved ? '#FF6B6B' : colors.text} fill={isSaved ? '#FF6B6B' : 'none'} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => void handleShare()} style={styles.backBtn}>
              <Share2 size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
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
                {formatPrice(bundle.total_price_eur, currency)}
              </Text>
              {bundle.per_person_eur ? (
                <Text style={[styles.heroPricePer, { color: sectionLabel }]}>
                  {formatPrice(bundle.per_person_eur, currency)} per person
                </Text>
              ) : null}
            </View>
            <View style={[styles.accentBadge, { backgroundColor: accent + '22' }]}>
              <Text style={[styles.accentBadgeText, { color: accent }]}>
                {BUNDLE_LABEL[bundle.bundle_type]?.split(' ')[1] ?? 'Trip'}
              </Text>
            </View>
          </View>

          {/* Cost breakdown */}
          {(bundle.transport_price_eur || bundle.stay_price_eur || activities.length > 0) ? (() => {
            const flightCost = bundle.transport_price_eur ?? 0;
            const stayCost = bundle.stay_price_eur ?? 0;
            const activitiesCost = activities.reduce((sum, a) => sum + (a.price_eur ?? 0), 0);
            const total = (bundle.total_price_eur ?? (flightCost + stayCost + activitiesCost)) || 1;
            const rows = [
              { label: 'Flight', cost: flightCost, color: '#3B82F6', emoji: '✈️' },
              { label: 'Stay', cost: stayCost, color: '#10B981', emoji: '🏨' },
              { label: 'Activities', cost: activitiesCost, color: '#F59E0B', emoji: '🎯' },
            ].filter(r => r.cost > 0);
            if (rows.length < 2) return null;
            return (
              <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
                <View style={styles.cardHeaderRow}>
                  <DollarSign size={16} color={accent} />
                  <Text style={[styles.cardHeaderText, { color: colors.text }]}>Cost Breakdown</Text>
                </View>
                <View style={styles.breakdownBarRow}>
                  {rows.map((r) => (
                    <View
                      key={r.label}
                      style={[styles.breakdownBarSegment, { backgroundColor: r.color, flex: r.cost / total }]}
                    />
                  ))}
                </View>
                <View style={styles.breakdownLegend}>
                  {rows.map((r) => (
                    <View key={r.label} style={styles.breakdownLegendItem}>
                      <View style={[styles.breakdownDot, { backgroundColor: r.color }]} />
                      <View>
                        <Text style={[styles.breakdownLegendLabel, { color: sectionLabel }]}>{r.emoji} {r.label}</Text>
                        <Text style={[styles.breakdownLegendValue, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
                          €{r.cost.toLocaleString()}
                          <Text style={[styles.breakdownPct, { color: sectionLabel }]}> {Math.round((r.cost / total) * 100)}%</Text>
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            );
          })() : null}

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
                    {formatPrice(bundle.transport_price_eur, currency)}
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
                    {formatPrice(bundle.stay_price_eur, currency)}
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
                      <CheckCircle size={14} color={bookedActivityIds.includes(act.name) ? '#10B981' : accent} />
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
                      {bookedActivityIds.includes(act.name) ? (
                        <View style={styles.bookedBadge}>
                          <Text style={styles.bookedBadgeText}>✓ Booked</Text>
                        </View>
                      ) : (act.booking_url || true) ? (
                        <TouchableOpacity
                          style={[styles.bookBtn, { borderColor: accent }]}
                          onPress={() => void handleBookActivity(act.name, act.booking_url)}
                        >
                          <Text style={[styles.bookBtnText, { color: accent }]}>Book</Text>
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
              <View style={styles.itineraryEditor}>
                {(itinerary as any[]).map((day, i) => {
                  const dayNum = day.day_number ?? day.day ?? i + 1;
                  const rawDesc = day.description ?? (Array.isArray(day.activities) ? (day.activities as string[]).join('. ') : '');
                  const slots = splitIntoTimeSlots(rawDesc);
                  const slotBg = isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(107,78,255,0.05)';
                  const separatorColor = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(107,78,255,0.1)';
                  return (
                    <View
                      key={i}
                      style={[
                        styles.dayEditorBlock,
                        i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: separatorColor },
                      ]}
                    >
                      <Text style={[styles.dayEditorHeader, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
                        Day {dayNum} — {day.title ?? 'Day'}
                      </Text>
                      <DraggableSlotList
                        slots={[
                          { key: 'morning' as const, emoji: '🌅', label: 'Morning', text: slots.morning },
                          { key: 'afternoon' as const, emoji: '☀️', label: 'Afternoon', text: slots.afternoon },
                          { key: 'evening' as const, emoji: '🌙', label: 'Evening', text: slots.evening },
                        ]}
                        isDarkMode={isDarkMode}
                        slotBg={slotBg}
                        textColor={isDarkMode ? 'rgba(255,255,255,0.8)' : '#444'}
                      />
                      <TouchableOpacity style={styles.addSlotBtn} activeOpacity={0.7}>
                        <Plus size={13} color="#6B4EFF" />
                        <Text style={styles.addSlotText}>Add from Discover</Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Trip Notes */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.cardHeaderRow}>
              <PenLine size={16} color={accent} />
              <Text style={[styles.cardHeaderText, { color: colors.text }]}>My Notes</Text>
              <TouchableOpacity
                style={{ marginLeft: 'auto' as any }}
                onPress={() => { setNoteInput(note); setEditingNote(true); }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={[styles.noteEditBtn, { color: accent }]}>{note ? 'Edit' : 'Add note'}</Text>
              </TouchableOpacity>
            </View>
            {editingNote ? (
              <View style={styles.noteEditWrap}>
                <TextInput
                  style={[styles.noteInput, { color: colors.text, borderColor: accent, backgroundColor: isDarkMode ? 'rgba(255,255,255,0.04)' : '#FAFAFA' }]}
                  value={noteInput}
                  onChangeText={setNoteInput}
                  placeholder="Add a personal note for this trip..."
                  placeholderTextColor={isDarkMode ? 'rgba(255,255,255,0.3)' : '#BBB'}
                  multiline
                  autoFocus
                />
                <View style={styles.noteActions}>
                  <TouchableOpacity
                    style={[styles.noteSaveBtn, { backgroundColor: accent }]}
                    onPress={async () => {
                      await saveTripNote(bundleId ?? '', noteInput);
                      setNote(noteInput);
                      setEditingNote(false);
                    }}
                  >
                    <Text style={styles.noteSaveBtnText}>Save</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setEditingNote(false)}>
                    <Text style={[styles.noteCancelText, { color: colors.textSecondary }]}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : note ? (
              <Text style={[styles.noteBody, { color: isDarkMode ? 'rgba(255,255,255,0.65)' : '#555' }]}>{note}</Text>
            ) : (
              <Text style={[styles.notePlaceholder, { color: isDarkMode ? 'rgba(255,255,255,0.25)' : '#CCC' }]}>
                Tap "Add note" to jot down thoughts, reminders, or ideas for this trip.
              </Text>
            )}
          </View>

          {/* Reviews summary card */}
          <TouchableOpacity
            style={[styles.card, styles.reviewsCard, { backgroundColor: cardBg, borderColor: cardBorder }]}
            onPress={() => router.push({
              pathname: '/(tabs)/(trips)/trip-reviews',
              params: {
                destinationName: bundle.destination_name,
                destinationCountry: bundle.destination_country,
                tripRequestId: bundle.trip_request_id,
                bundleId: bundle.id,
              },
            })}
            activeOpacity={0.8}
          >
            <View style={styles.reviewsCardLeft}>
              <Star size={18} color="#F59E0B" fill="#F59E0B" />
              <View style={styles.reviewsCardInfo}>
                {reviewStats ? (
                  <>
                    <Text style={[styles.reviewsCardRating, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
                      {reviewStats.avg.toFixed(1)}
                      <Text style={[styles.reviewsCardCount, { color: sectionLabel }]}>
                        {' '}({reviewStats.count} review{reviewStats.count !== 1 ? 's' : ''})
                      </Text>
                    </Text>
                    <Text style={[styles.reviewsCardSub, { color: sectionLabel }]}>
                      Traveler reviews for {bundle.destination_name}
                    </Text>
                  </>
                ) : (
                  <>
                    <Text style={[styles.reviewsCardRating, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
                      Reviews
                    </Text>
                    <Text style={[styles.reviewsCardSub, { color: sectionLabel }]}>
                      Be the first to review {bundle.destination_name}
                    </Text>
                  </>
                )}
              </View>
            </View>
            <ChevronRight size={18} color={sectionLabel} />
          </TouchableOpacity>

          {/* Bottom Book All CTA */}
          <View style={styles.bottomCtas}>
            {/* Book Flight — always visible, falls back to Google search */}
            <TouchableOpacity
              style={[styles.ctaBtn, { backgroundColor: accent }]}
              onPress={() => void openUrl(
                bundle.transport_booking_url ??
                buildFlightSearchUrl({
                  destinationName: bundle.destination_name ?? '',
                  destinationCountry: bundle.destination_country ?? '',
                  departureAirport: tripRequest?.departure_airport ?? undefined,
                  startDate: tripRequest?.filter_start_date ?? undefined,
                })
              )}
              activeOpacity={0.85}
            >
              <Plane size={18} color="#fff" />
              <Text style={styles.ctaBtnText}>Book Flight</Text>
              <ExternalLink size={15} color="rgba(255,255,255,0.75)" />
            </TouchableOpacity>

            {/* Book Hotel — always visible, falls back to Booking.com search */}
            <TouchableOpacity
              style={[styles.ctaBtn, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : '#F3F0FF', borderWidth: 1.5, borderColor: accent }]}
              onPress={() => void openUrl(
                bundle.stay_booking_url ??
                buildHotelSearchUrl({
                  destinationName: bundle.destination_name ?? '',
                  destinationCountry: bundle.destination_country ?? '',
                  startDate: tripRequest?.filter_start_date ?? undefined,
                  endDate: tripRequest?.filter_end_date ?? undefined,
                })
              )}
              activeOpacity={0.85}
            >
              <Hotel size={18} color={accent} />
              <Text style={[styles.ctaBtnText, { color: accent }]}>Book Hotel</Text>
              <ExternalLink size={15} color={accent + 'AA'} />
            </TouchableOpacity>

            {/* Mark as Taken */}
            <TouchableOpacity
              style={[styles.ctaBtn, {
                backgroundColor: isTaken ? '#10B981' : 'transparent',
                borderWidth: isTaken ? 0 : 1.5,
                borderColor: '#10B981',
              }]}
              onPress={async () => {
                if (isTaken) return;
                if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                await markTripTaken(bundle.trip_request_id);
                setIsTaken(true);
                void checkAndUnlock({ tripsTaken: 1 });
                // Show rating prompt after short delay
                setTimeout(() => setShowRatingModal(true), 600);
              }}
              activeOpacity={0.85}
            >
              <CheckCircle size={18} color={isTaken ? '#fff' : '#10B981'} />
              <Text style={[styles.ctaBtnText, { color: isTaken ? '#fff' : '#10B981' }]}>
                {isTaken ? 'Trip Taken ✓' : 'Mark as Taken'}
              </Text>
            </TouchableOpacity>

            {/* Packing List */}
            <TouchableOpacity
              style={[styles.ctaBtn, { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: isDarkMode ? 'rgba(255,255,255,0.15)' : '#E0D9F7' }]}
              onPress={() => {
                if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push({
                  pathname: '/(tabs)/(trips)/packing-list',
                  params: {
                    bundleId: bundle.id,
                    destination: bundle.destination_name,
                    country: bundle.destination_country,
                    days: String(itinerary.length || 5),
                    activities: JSON.stringify(activities),
                  },
                });
              }}
              activeOpacity={0.85}
            >
              <Luggage size={18} color={accent} />
              <Text style={[styles.ctaBtnText, { color: accent }]}>Packing List</Text>
            </TouchableOpacity>

            {/* Door-to-Door Route */}
            <TouchableOpacity
              style={[styles.ctaBtn, { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: isDarkMode ? 'rgba(255,255,255,0.15)' : '#E0D9F7' }]}
              onPress={() => {
                if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push({ pathname: '/(tabs)/(trips)/route-plan', params: { bundleId: bundle.id } });
              }}
              activeOpacity={0.85}
            >
              <Navigation size={18} color={accent} />
              <Text style={[styles.ctaBtnText, { color: accent }]}>Door-to-Door Route</Text>
            </TouchableOpacity>

            {/* Budget & Re-optimize */}
            <TouchableOpacity
              style={[styles.ctaBtn, { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: isDarkMode ? 'rgba(255,255,255,0.15)' : '#E0D9F7' }]}
              onPress={() => {
                if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push({
                  pathname: '/(tabs)/(trips)/budget-dashboard',
                  params: { tripRequestId: bundle.trip_request_id, bundleId: bundle.id },
                });
              }}
              activeOpacity={0.85}
            >
              <DollarSign size={18} color={accent} />
              <Text style={[styles.ctaBtnText, { color: accent }]}>Budget & Re-optimize</Text>
            </TouchableOpacity>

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

            {/* Save Trip */}
            <Animated.View style={{ transform: [{ scale: saveCardScale }, { translateY: saveCardTranslateY }], opacity: saveCardOpacity }}>
              <TouchableOpacity
                style={[styles.ctaBtn, {
                  backgroundColor: isSavedDb ? '#10B981' : 'transparent',
                  borderWidth: isSavedDb ? 0 : 1.5,
                  borderColor: '#10B981',
                  opacity: saving ? 0.7 : 1,
                }]}
                onPress={() => void handleSaveTrip()}
                disabled={isSavedDb || saving}
                activeOpacity={0.85}
              >
                <Bookmark size={18} color={isSavedDb ? '#fff' : '#10B981'} fill={isSavedDb ? '#fff' : 'none'} />
                <Text style={[styles.ctaBtnText, { color: isSavedDb ? '#fff' : '#10B981' }]}>
                  {saving ? 'Saving...' : isSavedDb ? '✓ Saved' : 'Save Trip'}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>

        </ScrollView>
      </SafeAreaView>

      <ShareTripModal
        visible={shareModalVisible}
        onClose={() => setShareModalVisible(false)}
        trip={shareData}
      />

      {/* Confetti burst */}
      {showConfetti ? <ConfettiBurst /> : null}

      {/* Post-trip rating modal */}
      <Modal visible={showRatingModal} transparent animationType="slide">
        <View style={styles.ratingOverlay}>
          <View style={[styles.ratingSheet, { backgroundColor: isDarkMode ? '#1A1625' : '#fff' }]}>
            <Text style={[styles.ratingTitle, { color: colors.text }]}>How was your trip?</Text>
            <Text style={[styles.ratingDest, { color: colors.textSecondary }]}>
              {bundle?.destination_name}, {bundle?.destination_country}
            </Text>

            {/* Stars */}
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(s => (
                <TouchableOpacity
                  key={s}
                  onPress={() => {
                    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setRatingStars(s);
                  }}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Star
                    size={38}
                    color="#F59E0B"
                    fill={ratingStars >= s ? '#F59E0B' : 'none'}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={[styles.ratingInput, { color: colors.text, borderColor: isDarkMode ? 'rgba(255,255,255,0.1)' : '#E5E5E5', backgroundColor: isDarkMode ? 'rgba(255,255,255,0.04)' : '#F8F8F8' }]}
              placeholder="Share a memory or tip... (optional)"
              placeholderTextColor={isDarkMode ? 'rgba(255,255,255,0.3)' : '#BBB'}
              value={ratingNote}
              onChangeText={setRatingNote}
              multiline
              numberOfLines={3}
            />

            <TouchableOpacity
              style={[styles.ratingSubmitBtn, { backgroundColor: accent, opacity: ratingStars === 0 || submittingRating ? 0.5 : 1 }]}
              disabled={ratingStars === 0 || submittingRating}
              onPress={async () => {
                if (!bundle || !user || ratingStars === 0) return;
                setSubmittingRating(true);
                try {
                  await supabase.from('trip_reviews').insert({
                    user_id: user.id,
                    trip_request_id: bundle.trip_request_id,
                    bundle_id: bundle.id,
                    destination_name: bundle.destination_name,
                    destination_country: bundle.destination_country,
                    rating: ratingStars,
                    content: ratingNote.trim() || null,
                  });
                  void checkAndUnlock({ reviewsWritten: 1 });
                  if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                } catch { /* silent */ } finally {
                  setSubmittingRating(false);
                  setShowRatingModal(false);
                }
              }}
            >
              <Text style={styles.ratingSubmitText}>
                {submittingRating ? 'Submitting...' : 'Submit Rating'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowRatingModal(false)} style={styles.ratingSkipBtn}>
              <Text style={[styles.ratingSkipText, { color: colors.textSecondary }]}>Skip for now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heroImageWrap: { position: 'absolute', top: 0, left: 0, right: 0, height: 220, zIndex: 0 },
  heroImage: { width: '100%', height: '100%', opacity: 0.5 },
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
  topActions: { flexDirection: 'row', gap: 8 },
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
  bookedBadge: { backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  bookedBadgeText: { fontSize: 11, fontWeight: '700' as const, color: '#10B981' },
  bookBtn: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1.5 },
  bookBtnText: { fontSize: 12, fontWeight: '600' as const },

  itineraryEditor: { gap: 0 },
  dayEditorBlock: { paddingTop: 16, paddingBottom: 8, gap: 8 },
  dayEditorHeader: { fontSize: 15, fontWeight: '700' as const, letterSpacing: -0.2, marginBottom: 2 },
  slotCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 12,
    padding: 12,
  },
  slotCardDragging: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 8,
  },
  slotEmoji: { fontSize: 18, marginTop: 1 },
  slotTextWrap: { flex: 1, gap: 3 },
  slotLabel: {
    fontSize: 10,
    fontWeight: '700' as const,
    letterSpacing: 1.2,
    textTransform: 'uppercase' as const,
    color: '#6B4EFF',
  },
  slotText: { fontSize: 13, lineHeight: 18 },
  addSlotBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(107,78,255,0.3)',
    alignSelf: 'flex-start' as const,
    marginTop: 2,
  },
  addSlotText: { fontSize: 12, fontWeight: '600' as const, color: '#6B4EFF' },

  breakdownBarRow: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', gap: 2, marginBottom: 14 },
  breakdownBarSegment: { borderRadius: 3 },
  breakdownLegend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  breakdownLegendItem: { flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: '40%' },
  breakdownDot: { width: 10, height: 10, borderRadius: 5 },
  breakdownLegendLabel: { fontSize: 11, marginBottom: 2 },
  breakdownLegendValue: { fontSize: 14, fontWeight: '600' as const },
  breakdownPct: { fontSize: 11 },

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

  reviewsCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  reviewsCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  reviewsCardInfo: { flex: 1, gap: 2 },
  reviewsCardRating: { fontSize: 15, fontWeight: '700' as const },
  reviewsCardCount: { fontSize: 13, fontWeight: '400' as const },
  reviewsCardSub: { fontSize: 12 },

  // Notes
  noteEditBtn: { fontSize: 13, fontWeight: '600' as const },
  noteBody: { fontSize: 14, lineHeight: 20 },
  notePlaceholder: { fontSize: 13, fontStyle: 'italic' as const },
  noteEditWrap: { gap: 10 },
  noteInput: {
    fontSize: 14, lineHeight: 20, borderWidth: 1, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10, minHeight: 80,
    textAlignVertical: 'top' as const,
  },
  noteActions: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  noteSaveBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  noteSaveBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' as const },
  noteCancelText: { fontSize: 14 },

  // Rating modal
  ratingOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end' as const,
  },
  ratingSheet: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 28, paddingBottom: 44, alignItems: 'center', gap: 16,
  },
  ratingTitle: { fontSize: 22, fontWeight: '700' as const, textAlign: 'center' },
  ratingDest: { fontSize: 14, textAlign: 'center', marginTop: -8 },
  starsRow: { flexDirection: 'row', gap: 12, marginVertical: 4 },
  ratingInput: {
    width: '100%', borderWidth: 1, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 14,
    textAlignVertical: 'top' as const, minHeight: 80,
  },
  ratingSubmitBtn: {
    width: '100%', paddingVertical: 16, borderRadius: 14,
    alignItems: 'center',
  },
  ratingSubmitText: { color: '#fff', fontSize: 16, fontWeight: '700' as const },
  ratingSkipBtn: { paddingVertical: 6 },
  ratingSkipText: { fontSize: 14 },
});
