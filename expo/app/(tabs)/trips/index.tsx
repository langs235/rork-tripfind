// Trips screen — TripFind dark redesign
import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Share,
  Animated,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { type TripEntry, type TripCategory } from '@/components/TripCard';

// ── Types ─────────────────────────────────────────────────────────────────────
type Category = 'dreams' | 'ideas' | 'almost' | 'doable';

interface ExtendedEntry extends TripEntry {
  logistics_summary?: string | null;
  best_trip_format?: string | null;
  photo_url?: string | null;
  // Set on Dream entries when a reality check exists for the same destination
  // country (matched via cluster_key derivation, see savedItemsDb.ts).
  checked_category?: Category | null;
}

// ── Design tokens ─────────────────────────────────────────────────────────────
const C = {
  bg: '#07070D',
  surface: '#141420',
  accent: '#6C63FF',
  success: '#00D4A0',
  warning: '#FF9500',
  almost: '#a78bfa',
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255,255,255,0.55)',
  textMuted: 'rgba(255,255,255,0.25)',
} as const;

const CAT_COLOR: Record<Category, string> = {
  dreams: C.accent,
  ideas: C.warning,
  almost: C.almost,
  doable: C.success,
};

const CAT_TINT: Record<Category, string> = {
  dreams: 'transparent',
  ideas: 'rgba(255,149,0,0.12)',
  almost: 'rgba(167,139,250,0.12)',
  doable: 'rgba(0,212,160,0.12)',
};

const CAT_TINT_COMPACT: Record<Category, string> = {
  dreams: 'transparent',
  ideas: 'rgba(255,149,0,0.10)',
  almost: 'rgba(167,139,250,0.10)',
  doable: 'rgba(0,212,160,0.10)',
};

const ORB1_GRADIENT: Record<Category, [string, string]> = {
  dreams: ['rgba(108,99,255,0.22)', 'rgba(108,99,255,0)'],
  ideas:  ['rgba(255,149,0,0.18)',  'rgba(255,149,0,0)'],
  almost: ['rgba(167,139,250,0.22)','rgba(167,139,250,0)'],
  doable: ['rgba(0,212,160,0.22)',  'rgba(0,212,160,0)'],
};

const STATUS_CFG: Record<Category, { bg: string; border: string; color: string; icon: string; text: string }> = {
  dreams: { bg: 'rgba(255,255,255,0.12)', border: 'rgba(255,255,255,0.2)',  color: 'rgba(255,255,255,0.85)', icon: 'bookmark-outline',   text: 'Dream'  },
  ideas:  { bg: 'rgba(255,149,0,0.2)',    border: 'rgba(255,149,0,0.35)',   color: '#FF9500',                icon: 'bulb-outline',        text: 'Idea'   },
  almost: { bg: 'rgba(167,139,250,0.2)',  border: 'rgba(167,139,250,0.35)', color: '#a78bfa',                icon: 'flash-outline',       text: 'Almost' },
  doable: { bg: 'rgba(0,212,160,0.2)',    border: 'rgba(0,212,160,0.35)',   color: '#00D4A0',                icon: 'checkmark-outline',   text: 'Doable' },
};

const HERO_CTA: Record<Category, { label: string; bg: string; border?: string; color: string }> = {
  dreams: { label: 'Check it',    bg: 'rgba(108,99,255,0.2)', border: 'rgba(108,99,255,0.4)', color: '#a78bfa' },
  ideas:  { label: 'Plan anyway', bg: 'rgba(255,149,0,0.15)', border: 'rgba(255,149,0,0.35)', color: '#FF9500' },
  almost: { label: 'Plan',        bg: '#6C63FF',                                               color: '#fff'    },
  doable: { label: 'Go →',        bg: '#00D4A0',                                               color: '#000'    },
};

const COMPACT_CTA: Record<Category, { label: string; bg: string; border: string; color: string }> = {
  dreams: { label: 'Check', bg: 'rgba(108,99,255,0.15)', border: 'rgba(108,99,255,0.3)', color: '#a78bfa' },
  ideas:  { label: 'Plan',  bg: 'rgba(255,149,0,0.12)',  border: 'rgba(255,149,0,0.25)', color: '#FF9500' },
  almost: { label: 'Plan',  bg: 'rgba(108,99,255,0.2)',  border: 'rgba(108,99,255,0.35)',color: '#a78bfa' },
  doable: { label: 'Go →',  bg: 'rgba(0,212,160,0.15)', border: 'rgba(0,212,160,0.3)',  color: '#00D4A0' },
};

const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'dreams', label: 'Dreams' },
  { id: 'ideas',  label: 'Ideas'  },
  { id: 'almost', label: 'Almost' },
  { id: 'doable', label: 'Doable' },
];

// Maps DB category values to the local Category union (DB stores singular, UI uses plural).
const DB_CAT_MAP: Record<string, Category> = {
  idea:   'ideas',
  almost: 'almost',
  doable: 'doable',
  dream:  'dreams',
};

// Must stay in sync with savedItemsDb.ts saveBundleToSupabase — cluster_key is
// derived from country, so a reality check links to a Dream via this same key.
function countryToClusterKey(country: string | null | undefined): string {
  return (country ?? '').toLowerCase().replace(/\s+/g, '_');
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function getFallbackGradient(country: string): [string, string] {
  const c = (country ?? '').toLowerCase();
  if (/mont|serb|croat|bosn|alban|bulg/.test(c))                         return ['#061a2e', '#0d3d35'];
  if (/japan|korea|china|taiwan|thai|vietnam|indon|philipp/.test(c))     return ['#1a0a28', '#3d1060'];
  if (/ital|franc|spain|portug|greec|turk|moroc/.test(c))               return ['#0a1a0a', '#1a3a10'];
  return ['#0f0f1a', '#1a1a3a'];
}

function extractDays(fmt: string | null | undefined): string | null {
  if (!fmt) return null;
  const m = fmt.match(/(\d+(?:-\d+)?)\s*d/i);
  if (m) return `${m[1]}d`;
  if (/weekend/i.test(fmt)) return '2-3d';
  return null;
}

// ── Sub-components ────────────────────────────────────────────────────────────
function StatusPill({ cat }: { cat: Category }) {
  const cfg = STATUS_CFG[cat];
  return (
    <View style={[styles.pill, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
      <Ionicons name={cfg.icon as any} size={10} color={cfg.color} />
      <Text style={[styles.pillText, { color: cfg.color }]}>{cfg.text}</Text>
    </View>
  );
}

function ScorePill({ score, cat }: { score?: number; cat: Category }) {
  if (score == null || cat === 'dreams') return null;
  const color = CAT_COLOR[cat];
  return (
    <View style={[styles.pill, { backgroundColor: color + '26', borderColor: color + '4D' }]}>
      <Ionicons name={cat === 'doable' ? 'star' : 'bar-chart-outline'} size={10} color={color} />
      <Text style={[styles.pillText, { color }]}>{score}/100</Text>
    </View>
  );
}

function StatRow({
  entry, cat, compact,
}: { entry: ExtendedEntry; cat: Category; compact?: boolean }) {
  const ts = compact ? styles.statTxtSm : styles.statTxt;
  const sz = compact ? 9 : 11;
  const dot = <Text style={[ts, { opacity: 0.3 }]}> · </Text>;

  if (cat === 'dreams') {
    if (entry.checked_category) {
      const cc = entry.checked_category;
      const color = CAT_COLOR[cc];
      const label = STATUS_CFG[cc].text;
      return (
        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <Ionicons name="checkmark-circle-outline" size={sz} color={color} />
            <Text style={[ts, { color }]}>
              Checked · {label}{entry.reality_score != null ? ` ${entry.reality_score}/100` : ''}
            </Text>
          </View>
        </View>
      );
    }
    return <Text style={[ts, { color: 'rgba(255,255,255,0.35)' }]}>Not checked yet</Text>;
  }

  const price = entry.estimated_min_price != null && entry.estimated_max_price != null
    ? `€${entry.estimated_min_price}–${entry.estimated_max_price}` : null;
  const days = extractDays(entry.best_trip_format);
  const logi = entry.logistics_summary
    ? entry.logistics_summary.slice(0, compact ? 18 : 26) : null;

  return (
    <View style={styles.statRow}>
      {price && (
        <View style={styles.statItem}>
          <Ionicons name="cash-outline" size={sz} color="rgba(255,255,255,0.45)" />
          <Text style={ts}>{price}</Text>
        </View>
      )}
      {price && days ? dot : null}
      {days && (
        <View style={styles.statItem}>
          <Ionicons name="calendar-outline" size={sz} color="rgba(255,255,255,0.45)" />
          <Text style={ts}>{days}</Text>
        </View>
      )}
      {(price || days) && logi ? dot : null}
      {logi && (
        <View style={styles.statItem}>
          <Ionicons name="airplane-outline" size={sz} color="rgba(255,255,255,0.45)" />
          <Text style={ts} numberOfLines={1}>{logi}</Text>
        </View>
      )}
    </View>
  );
}

function HeroCard({ entry, cat, onPress }: { entry: ExtendedEntry; cat: Category; onPress: () => void }) {
  const pressScale = useRef(new Animated.Value(1)).current;
  const glowAnim  = useRef(new Animated.Value(0.5)).current;
  const isDoable  = cat === 'doable';
  const fallback  = getFallbackGradient(entry.destination_country ?? '');
  const isCheckedDream = cat === 'dreams' && !!entry.checked_category;
  const cta       = isCheckedDream ? { ...HERO_CTA[cat], label: 'View' } : HERO_CTA[cat];
  const tint      = CAT_TINT[cat];

  useEffect(() => {
    if (!isDoable) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(glowAnim, { toValue: 1,   duration: 1500, useNativeDriver: true }),
      Animated.timing(glowAnim, { toValue: 0.5, duration: 1500, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [isDoable]);

  const pressIn  = () => Animated.spring(pressScale, { toValue: 0.98, tension: 80, friction: 8, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(pressScale, { toValue: 1,    tension: 80, friction: 8, useNativeDriver: true }).start();

  return (
    <TouchableOpacity activeOpacity={1} onPressIn={pressIn} onPressOut={pressOut} onPress={onPress}>
      <Animated.View style={[styles.heroCard, { transform: [{ scale: pressScale }] }]}>
        {/* Gradient always rendered so a failed image load degrades gracefully */}
        <LinearGradient colors={fallback} start={{ x: 0.3, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        {entry.photo_url ? (
          <Image source={{ uri: entry.photo_url }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : null}

        <LinearGradient
          colors={['rgba(0,0,0,0.92)', 'rgba(0,0,0,0.3)', 'transparent']}
          start={{ x: 0.5, y: 1 }} end={{ x: 0.5, y: 0 }}
          style={StyleSheet.absoluteFill}
        />

        {tint !== 'transparent' && <View style={[StyleSheet.absoluteFill, { backgroundColor: tint }]} />}

        {isDoable && (
          <Animated.View style={[styles.heroBorder, { opacity: glowAnim }]} />
        )}

        <View style={styles.heroTopRow}>
          <StatusPill cat={cat} />
          <ScorePill score={entry.reality_score} cat={cat} />
        </View>

        <View style={styles.heroBottom}>
          <View style={styles.locRow}>
            <Ionicons name="location-outline" size={12} color="rgba(255,255,255,0.45)" />
            <Text style={styles.heroCountry}>{(entry.destination_country ?? '').toUpperCase()}</Text>
          </View>
          <Text style={styles.heroName}>{entry.destination_name}</Text>
          <View style={styles.heroFooter}>
            <View style={{ flex: 1 }}>
              <StatRow entry={entry} cat={cat} />
            </View>
            <TouchableOpacity
              style={[
                styles.ctaHero,
                { backgroundColor: cta.bg },
                cta.border ? { borderWidth: 1, borderColor: cta.border } : undefined,
                isDoable ? styles.ctaDoableShadow : undefined,
              ]}
              onPress={onPress}
              activeOpacity={0.8}
            >
              {cat === 'dreams' && <Ionicons name="sparkles-outline" size={12} color={cta.color} />}
              <Text style={[styles.ctaHeroTxt, { color: cta.color, fontWeight: isDoable ? '800' : '700' }]}>
                {cta.label}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

function CompactCard({ entry, cat, onPress }: { entry: ExtendedEntry; cat: Category; onPress: () => void }) {
  const pressScale = useRef(new Animated.Value(1)).current;
  const fallback   = getFallbackGradient(entry.destination_country ?? '');
  const accentBar  = CAT_COLOR[cat];
  const isCheckedDream = cat === 'dreams' && !!entry.checked_category;
  const cta        = isCheckedDream ? { ...COMPACT_CTA[cat], label: 'View' } : COMPACT_CTA[cat];
  const scoreColor = cat !== 'dreams' ? CAT_COLOR[cat] : null;

  const compactTint = CAT_TINT_COMPACT[cat];
  const pressIn  = () => Animated.spring(pressScale, { toValue: 0.98, tension: 80, friction: 8, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(pressScale, { toValue: 1,    tension: 80, friction: 8, useNativeDriver: true }).start();

  return (
    <TouchableOpacity activeOpacity={1} onPressIn={pressIn} onPressOut={pressOut} onPress={onPress}>
      <Animated.View style={[styles.compactCard, { transform: [{ scale: pressScale }] }]}>
        {/* Gradient always rendered so a failed image load degrades gracefully */}
        <LinearGradient colors={fallback} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        {entry.photo_url ? (
          <Image source={{ uri: entry.photo_url }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : null}

        <LinearGradient
          colors={['rgba(0,0,0,0.88)', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.15)']}
          start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />

        {compactTint !== 'transparent' && (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: compactTint }]} />
        )}

        <View style={[styles.accentBar, { backgroundColor: accentBar }]} />

        <View style={styles.compactContent}>
          <View style={styles.compactLeft}>
            <View style={styles.locRow}>
              <Ionicons name="location-outline" size={9} color="rgba(255,255,255,0.35)" />
              <Text style={styles.compactCountry}>{(entry.destination_country ?? '').toUpperCase()}</Text>
            </View>
            <Text style={styles.compactName} numberOfLines={1}>{entry.destination_name}</Text>
            <StatRow entry={entry} cat={cat} compact />
          </View>

          <View style={styles.compactRight}>
            {scoreColor && entry.reality_score != null && (
              <>
                <Text style={[styles.compactScore, { color: scoreColor }]}>{entry.reality_score}</Text>
                <Text style={[styles.compactScoreLbl, { color: scoreColor + '99' }]}>SCORE</Text>
              </>
            )}
            <TouchableOpacity
              style={[styles.ctaCompact, { backgroundColor: cta.bg, borderColor: cta.border }]}
              onPress={onPress}
              activeOpacity={0.8}
            >
              {cat === 'dreams' && <Ionicons name="sparkles-outline" size={10} color={cta.color} />}
              <Text style={[styles.ctaCompactTxt, { color: cta.color }]}>{cta.label}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

function EmptyState({ cat, onAction }: { cat: Category; onAction: () => void }) {
  const isDreams = cat === 'dreams';
  return (
    <View style={styles.emptyWrap}>
      <Ionicons name={isDreams ? 'bookmark-outline' : 'sparkles-outline'} size={48} color="rgba(108,99,255,0.4)" />
      <Text style={styles.emptyTitle}>{isDreams ? 'No saved trips yet' : 'Nothing here yet'}</Text>
      <Text style={styles.emptySub}>
        {isDreams
          ? 'Drop a trip in the Find tab\nto start your collection'
          : 'Run a Reality Check on your\nDreams to see them here'}
      </Text>
      <TouchableOpacity style={styles.emptyBtn} onPress={onAction} activeOpacity={0.8}>
        <Text style={styles.emptyBtnTxt}>{isDreams ? 'Go to Find' : 'Go to Dreams'}</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function TripsScreen() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { theme } = useTheme();

  const [activeCategory, setActiveCategory] = useState<Category>('dreams');
  const [dreams, setDreams]         = useState<ExtendedEntry[]>([]);
  const [checkedTrips, setCheckedTrips] = useState<ExtendedEntry[]>([]);
  const [loading, setLoading]       = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // ── Orb animations ─────────────────────────────────────────────────────────
  const orb1Scale = useRef(new Animated.Value(1)).current;
  const orb2Scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const orb1Loop = Animated.loop(Animated.sequence([
      Animated.timing(orb1Scale, { toValue: 1.2, duration: 2000, useNativeDriver: true }),
      Animated.timing(orb1Scale, { toValue: 1,   duration: 2000, useNativeDriver: true }),
    ]));
    const orb2Loop = Animated.loop(Animated.sequence([
      Animated.timing(orb2Scale, { toValue: 1.3, duration: 2500, useNativeDriver: true }),
      Animated.timing(orb2Scale, { toValue: 1,   duration: 2500, useNativeDriver: true }),
    ]));
    orb1Loop.start();
    orb2Loop.start();
    return () => { orb1Loop.stop(); orb2Loop.stop(); };
  }, []);

  // ── Entrance animations (run once on mount) ───────────────────────────────
  const headerOp  = useRef(new Animated.Value(0)).current;
  const headerY   = useRef(new Animated.Value(20)).current;
  const tabsOp    = useRef(new Animated.Value(0)).current;
  const tabsY     = useRef(new Animated.Value(20)).current;
  const heroOp    = useRef(new Animated.Value(0)).current;
  const heroY     = useRef(new Animated.Value(40)).current;
  const heroSc    = useRef(new Animated.Value(0.93)).current;
  const c1Op      = useRef(new Animated.Value(0)).current;
  const c1X       = useRef(new Animated.Value(-20)).current;
  const c2Op      = useRef(new Animated.Value(0)).current;
  const c2X       = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    const t = (val: Animated.Value, to: number, dur: number, delay = 0) =>
      Animated.timing(val, { toValue: to, duration: dur, delay, useNativeDriver: true });
    const sp = (val: Animated.Value, to: number, delay = 0) =>
      Animated.spring(val, { toValue: to, tension: 80, friction: 8, delay, useNativeDriver: true });
    Animated.parallel([
      t(headerOp, 1, 300, 0),   sp(headerY, 0, 0),
      t(tabsOp,   1, 300, 50),  sp(tabsY, 0, 50),
      t(heroOp,   1, 400, 100), sp(heroY, 0, 100), sp(heroSc, 1, 100),
      t(c1Op,     1, 350, 200), sp(c1X, 0, 200),
      t(c2Op,     1, 350, 280), sp(c2X, 0, 280),
    ]).start();
  }, []);

  // ── Counts ─────────────────────────────────────────────────────────────────
  const counts: Record<Category, number> = {
    dreams: dreams.length,
    ideas:  checkedTrips.filter(t => DB_CAT_MAP[t.category as string] === 'ideas').length,
    almost: checkedTrips.filter(t => DB_CAT_MAP[t.category as string] === 'almost').length,
    doable: checkedTrips.filter(t => DB_CAT_MAP[t.category as string] === 'doable').length,
  };

  // ── Data fetch ─────────────────────────────────────────────────────────────
  const fetchAbortRef = useRef<{ aborted: boolean }>({ aborted: false });

  const fetchAll = useCallback(async () => {
    if (!user?.id) return;

    // Cancel any in-flight fetch from a previous call
    fetchAbortRef.current.aborted = true;
    const guard = { aborted: false };
    fetchAbortRef.current = guard;

    setFetchError(null);

    // Clusters (Dreams) and reality_checks load in parallel — reality_checks
    // are needed to annotate Dreams with their checked status.
    const [clusterRes, rcRes] = await Promise.all([
      supabase
        .from('clusters')
        .select('id, destination_name, destination_country, destination_emoji, cluster_key')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(100),
      supabase
        .from('reality_checks')
        .select('id, destination_name, destination_country, reality_score, category, estimated_min_price, estimated_max_price, trip_request_id, logistics_summary, best_trip_format, media_input_id, media_inputs(storage_path)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50),
    ]);

    if (guard.aborted) return;

    // ── Checked trips ──
    let checkedEntries: ExtendedEntry[] = [];
    // Most recent reality check per destination country — links checks to Dreams.
    const checkByCountryKey: Record<string, ExtendedEntry> = {};

    if (rcRes.error) {
      console.warn('[Trips] reality_checks:', rcRes.error.message);
      setFetchError('Could not load checked trips. Pull to refresh.');
      setCheckedTrips([]);
    } else {
      checkedEntries = (rcRes.data ?? []).map((rc: any) => {
        const storagePath = rc.media_inputs?.storage_path ?? null;
        const photoUrl = storagePath
          ? supabase.storage.from('media').getPublicUrl(storagePath).data.publicUrl
          : null;
        if (!DB_CAT_MAP[rc.category]) {
          console.warn('[Trips] Unexpected reality_check category:', rc.category);
        }
        return {
          id: rc.id,
          reality_check_id: rc.id,
          destination_name: rc.destination_name,
          destination_country: rc.destination_country,
          destination_emoji: null,
          // Raw singular DB value ('idea' | 'almost' | 'doable') — DB_CAT_MAP
          // translates to the plural tab Category at filter time.
          category: rc.category as TripCategory,
          reality_score: rc.reality_score,
          estimated_min_price: rc.estimated_min_price ?? undefined,
          estimated_max_price: rc.estimated_max_price ?? undefined,
          trip_request_id: rc.trip_request_id ?? undefined,
          logistics_summary: rc.logistics_summary ?? null,
          best_trip_format: rc.best_trip_format ?? null,
          photo_url: photoUrl,
        };
      });
      // Backfill the routing link for checks whose trip_request_id was lost by an
      // earlier un-awaited write. Match a completed trip_request by destination so
      // the card opens the existing bundle instead of re-running generation.
      const unlinked = checkedEntries.filter(e => !e.trip_request_id);
      if (unlinked.length > 0) {
        const { data: reqs } = await supabase
          .from('trip_requests')
          .select('id, destination_name, destination_country')
          .eq('user_id', user.id)
          .eq('status', 'completed')
          .order('created_at', { ascending: false });
        if (!guard.aborted && reqs && reqs.length > 0) {
          for (const e of unlinked) {
            const match = reqs.find(r =>
              r.destination_name === e.destination_name &&
              (r.destination_country ?? '') === (e.destination_country ?? ''));
            if (match) e.trip_request_id = match.id as string;
          }
        }
      }

      // rcData is ordered created_at DESC, so the first entry per key wins (latest check)
      checkedEntries.forEach(e => {
        const key = countryToClusterKey(e.destination_country);
        if (key && !checkByCountryKey[key]) checkByCountryKey[key] = e;
      });
      setCheckedTrips(checkedEntries);
    }

    // ── Dreams ──
    if (clusterRes.error) {
      console.warn('[Trips] clusters:', clusterRes.error.message);
      setFetchError('Could not load your trips. Pull to refresh.');
      setDreams([]);
      return;
    }

    const clusterData = clusterRes.data ?? [];

    // Build a photo map via saved_items → media_inputs FK join
    const clusterKeys = clusterData.map(c => (c as any).cluster_key).filter(Boolean);
    let photoMap: Record<string, string> = {};
    if (clusterKeys.length > 0) {
      const { data: siData, error: siErr } = await supabase
        .from('saved_items')
        .select('cluster_key, media_inputs(storage_path)')
        .in('cluster_key', clusterKeys)
        .eq('user_id', user.id)
        .not('media_input_id', 'is', null)
        .limit(clusterKeys.length * 3);

      if (guard.aborted) return;

      if (siErr) {
        console.warn('[Trips] saved_items photo fetch:', siErr.message);
      } else {
        (siData ?? []).forEach((si: any) => {
          if (si.cluster_key && !photoMap[si.cluster_key]) {
            const sp = si.media_inputs?.storage_path;
            if (sp) {
              photoMap[si.cluster_key] = supabase.storage.from('media').getPublicUrl(sp).data.publicUrl;
            }
          }
        });
      }
    }

    setDreams(clusterData.map((c: any) => {
      const check = checkByCountryKey[c.cluster_key] ?? null;
      return {
        id: c.id,
        destination_name: c.destination_name,
        destination_country: c.destination_country,
        destination_emoji: c.destination_emoji,
        category: 'dream' as TripCategory,
        // Dream photo falls back to its reality check's photo if the cluster has none
        photo_url: photoMap[c.cluster_key] ?? check?.photo_url ?? null,
        checked_category: check ? DB_CAT_MAP[check.category as string] ?? null : null,
        reality_score: check?.reality_score,
        reality_check_id: check?.reality_check_id,
        trip_request_id: check?.trip_request_id,
      };
    }));
  }, [user?.id]);

  // ── Focus effect: refresh data only ───────────────────────────────────────
  const hasData = dreams.length > 0 || checkedTrips.length > 0;
  useFocusEffect(useCallback(() => {
    if (authLoading || !user?.id) { setDreams([]); setCheckedTrips([]); return; }
    if (!hasData) setLoading(true);
    void fetchAll().finally(() => setLoading(false));
  }, [fetchAll, authLoading, user?.id, hasData]));

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAll();
    setRefreshing(false);
  }, [fetchAll]);

  const handleShare = useCallback(async (item: ExtendedEntry) => {
    try {
      await Share.share({
        message: `Check out ${item.destination_name}, ${item.destination_country} on TripFind! Reality Score: ${item.reality_score ?? 'unknown'}.`,
      });
    } catch { /* dismissed */ }
  }, []);

  const handlePress = useCallback((item: ExtendedEntry, cat: Category) => {
    if (cat === 'dreams' && !item.checked_category) {
      // Unchecked dream → run a reality check
      router.push({
        pathname: '/(tabs)/(trips)/reality-check',
        params: {
          destination_name:    item.destination_name,
          destination_city:    item.destination_name,
          destination_country: item.destination_country ?? '',
          destination_lat:     '',
          destination_lng:     '',
          location_confidence: '',
          media_input_id:      '',
        },
      });
    } else if (item.trip_request_id) {
      router.push({ pathname: '/(tabs)/(trips)/trip-results', params: { tripRequestId: item.trip_request_id } });
    } else if (item.reality_check_id) {
      // Checked but not yet planned → show the stored reality check result
      // (view mode — does not run a new check or open the planning form).
      router.push({
        pathname: '/(tabs)/(trips)/reality-check',
        params: {
          reality_check_id:    item.reality_check_id,
          destination_name:    item.destination_name,
          destination_city:    '',
          destination_country: item.destination_country ?? '',
          destination_lat:     '',
          destination_lng:     '',
          location_confidence: '',
          media_input_id:      '',
        },
      });
    }
  }, [router]);

  const goFind   = useCallback(() => router.push('/(tabs)/find'), [router]);
  const goDreams = useCallback(() => setActiveCategory('dreams'), []);

  const displayedItems: ExtendedEntry[] =
    activeCategory === 'dreams'
      ? dreams
      : checkedTrips.filter(t => DB_CAT_MAP[t.category as string] === activeCategory);

  // ── Card list renderer ─────────────────────────────────────────────────────
  const renderCards = () => {
    if (authLoading || loading) {
      return <View style={styles.center}><ActivityIndicator color={C.accent} /></View>;
    }
    if (fetchError) {
      return (
        <View style={styles.emptyWrap}>
          <Ionicons name="cloud-offline-outline" size={40} color={C.textMuted} />
          <Text style={styles.emptyTitle}>Something went wrong</Text>
          <Text style={styles.emptySub}>{fetchError}</Text>
        </View>
      );
    }
    if (!user) {
      return (
        <View style={styles.emptyWrap}>
          <Ionicons name="person-outline" size={48} color="rgba(108,99,255,0.4)" />
          <Text style={styles.emptyTitle}>Sign in to see your trips</Text>
          <Text style={styles.emptySub}>Create an account to save and track your dream destinations.</Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={goFind} activeOpacity={0.8}>
            <Text style={styles.emptyBtnTxt}>Get started</Text>
          </TouchableOpacity>
        </View>
      );
    }
    if (displayedItems.length === 0) {
      return (
        <EmptyState
          cat={activeCategory}
          onAction={activeCategory === 'dreams' ? goFind : goDreams}
        />
      );
    }

    const [hero, ...rest] = displayedItems;
    const cat = activeCategory;

    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.accent} />}
      >
        {/* Hero */}
        <Animated.View style={{ opacity: heroOp, transform: [{ translateY: heroY }, { scale: heroSc }] }}>
          <HeroCard entry={hero} cat={cat} onPress={() => handlePress(hero, cat)} />
        </Animated.View>

        {/* First two compact cards — animated */}
        {rest.slice(0, 2).map((item, i) => {
          const op = i === 0 ? c1Op : c2Op;
          const x  = i === 0 ? c1X  : c2X;
          return (
            <Animated.View key={item.id} style={{ opacity: op, transform: [{ translateX: x }] }}>
              <CompactCard entry={item} cat={cat} onPress={() => handlePress(item, cat)} />
            </Animated.View>
          );
        })}

        {/* Remaining compact cards */}
        {rest.slice(2).map(item => (
          <CompactCard key={item.id} entry={item} cat={cat} onPress={() => handlePress(item, cat)} />
        ))}
      </ScrollView>
    );
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>

      {/* Animated orbs */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Animated.View style={[styles.orb1, { transform: [{ scale: orb1Scale }] }]}>
          <LinearGradient
            colors={ORB1_GRADIENT[activeCategory]}
            start={{ x: 0.5, y: 0.2 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.orb1Circle}
          />
        </Animated.View>
        <Animated.View style={[styles.orb2, { transform: [{ scale: orb2Scale }] }]}>
          <LinearGradient
            colors={['rgba(0,212,160,0.1)', 'rgba(0,212,160,0)']}
            start={{ x: 0.5, y: 0.2 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.orb2Circle}
          />
        </Animated.View>
      </View>

      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: headerOp, transform: [{ translateY: headerY }] }]}>
          <Text style={styles.headerTitle}>Your Trips</Text>
          <Ionicons name="options-outline" size={22} color="rgba(255,255,255,0.3)" />
        </Animated.View>

        {/* Category underline tabs */}
        <Animated.View style={[styles.catRow, { opacity: tabsOp, transform: [{ translateY: tabsY }] }]}>
          {CATEGORIES.map(cat => {
            const isActive = cat.id === activeCategory;
            const color    = CAT_COLOR[cat.id];
            const count    = counts[cat.id];
            return (
              <TouchableOpacity
                key={cat.id}
                style={styles.catItem}
                onPress={() => setActiveCategory(cat.id)}
                activeOpacity={0.7}
              >
                <Text style={[styles.catCount, { color: isActive ? color : 'rgba(255,255,255,0.15)' }]}>
                  {count}
                </Text>
                <Text style={[styles.catLabel, { color: isActive ? color : 'rgba(255,255,255,0.3)' }]}>
                  {cat.label}
                </Text>
                <View style={[styles.catUnderline, { backgroundColor: color, opacity: isActive ? 1 : 0 }]} />
              </TouchableOpacity>
            );
          })}
        </Animated.View>

        {renderCards()}
      </SafeAreaView>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // Orbs
  orb1: { position: 'absolute', top: -80, right: -60 },
  orb1Circle: { width: 280, height: 280, borderRadius: 140 },
  orb2: { position: 'absolute', top: 350, left: -40 },
  orb2Circle: { width: 200, height: 200, borderRadius: 100 },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
    marginBottom: 4,
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: C.textPrimary, letterSpacing: -0.5 },

  // Category tabs
  catRow: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    marginBottom: 14,
  },
  catItem: { flex: 1, alignItems: 'center', gap: 6, paddingBottom: 12, position: 'relative' },
  catCount: { fontSize: 18, fontWeight: '800' },
  catLabel: { fontSize: 12, fontWeight: '600' },
  catUnderline: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, borderRadius: 1 },

  // Status / score pills
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 999, borderWidth: 1,
  },
  pillText: { fontSize: 11, fontWeight: '700' },

  // Hero card
  heroCard: { borderRadius: 26, height: 220, overflow: 'hidden' },
  heroBorder: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    borderRadius: 26, borderWidth: 1.5, borderColor: 'rgba(0,212,160,0.4)',
  },
  heroTopRow: {
    position: 'absolute', top: 14, left: 14, right: 14,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  heroBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 14, paddingHorizontal: 16 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 2 },
  heroCountry: { fontSize: 11, fontWeight: '600', color: 'rgba(255,255,255,0.5)', letterSpacing: 1 },
  heroName: { fontSize: 28, fontWeight: '900', color: '#fff', letterSpacing: -1, lineHeight: 30, marginBottom: 8 },
  heroFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  ctaHero: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 17, paddingVertical: 9, borderRadius: 999 },
  ctaHeroTxt: { fontSize: 12 },
  ctaDoableShadow: { shadowColor: '#00D4A0', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.45, shadowRadius: 20, elevation: 8 },

  // Stat rows
  statRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  statTxt: { fontSize: 11, color: 'rgba(255,255,255,0.55)' },
  statTxtSm: { fontSize: 10, color: 'rgba(255,255,255,0.45)' },

  // Compact card
  compactCard: { borderRadius: 18, height: 100, overflow: 'hidden' },
  accentBar: { position: 'absolute', left: 0, top: 12, bottom: 12, width: 3, borderRadius: 2 },
  compactContent: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    padding: 12, paddingHorizontal: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  compactLeft: { flex: 1, paddingLeft: 8, gap: 2 },
  compactCountry: { fontSize: 10, fontWeight: '600', color: 'rgba(255,255,255,0.4)', letterSpacing: 1 },
  compactName: { fontSize: 18, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  compactRight: { alignItems: 'flex-end', gap: 4 },
  compactScore: { fontSize: 20, fontWeight: '900' },
  compactScoreLbl: { fontSize: 9, fontWeight: '600', letterSpacing: 1 },
  ctaCompact: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  ctaCompactTxt: { fontSize: 11, fontWeight: '700' },

  // Scroll
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 18, paddingBottom: 100, gap: 10 },

  // Empty states
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingBottom: 60, gap: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: 'rgba(255,255,255,0.6)', textAlign: 'center' },
  emptySub: { fontSize: 14, color: 'rgba(255,255,255,0.35)', textAlign: 'center', lineHeight: 21 },
  emptyBtn: { marginTop: 4, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 999, backgroundColor: C.accent },
  emptyBtnTxt: { fontSize: 14, fontWeight: '600', color: '#fff' },
});
