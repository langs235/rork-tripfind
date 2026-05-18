import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
  ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width: W } = Dimensions.get('window');

export interface RealityCheckData {
  id: string;
  destination_name: string;
  destination_country: string;
  reality_score: number;
  category: 'idea' | 'almost' | 'doable';
  price_score: number;
  logistics_score: number;
  timing_score: number;
  season_score: number;
  vibe_score: number;
  estimated_min_price: number;
  estimated_max_price: number;
  cost_breakdown: {
    transport: number;
    accommodation: number;
    food: number;
    activities: number;
    buffer: number;
  };
  best_trip_format: string;
  logistics_summary: string;
  smart_version: string | null;
  alternatives: Array<{
    name: string;
    reason: string;
    estimated_price: number;
  }>;
}

interface Props {
  realityCheck: RealityCheckData;
  onPlan: () => void;
  onShare: () => void;
  onClose: () => void;
  planDisabled?: boolean;
  photoUrl: string | null;
  remainingChecks: number;
  isWhitelisted?: boolean;
}

const getCategoryColors = (category: string) => {
  switch (category) {
    case 'doable':
      return {
        primary: '#00D4A0',
        bg: 'rgba(0,212,160,0.07)',
        border: 'rgba(0,212,160,0.18)',
        pill_bg: 'rgba(0,212,160,0.2)',
        pill_border: 'rgba(0,212,160,0.4)',
        orb: 'rgba(0,212,160,0.25)',
        tagline: 'You could do this right now',
      };
    case 'almost':
      return {
        primary: '#a78bfa',
        bg: 'rgba(167,139,250,0.07)',
        border: 'rgba(167,139,250,0.18)',
        pill_bg: 'rgba(167,139,250,0.2)',
        pill_border: 'rgba(167,139,250,0.4)',
        orb: 'rgba(167,139,250,0.25)',
        tagline: 'Close — worth planning',
      };
    default:
      return {
        primary: '#FF9500',
        bg: 'rgba(255,149,0,0.07)',
        border: 'rgba(255,149,0,0.18)',
        pill_bg: 'rgba(255,149,0,0.2)',
        pill_border: 'rgba(255,149,0,0.4)',
        orb: 'rgba(255,149,0,0.25)',
        tagline: 'Not quite yet — but keep it',
      };
  }
};

const getFallbackGradient = (country: string): [string, string] => {
  const c = country.toLowerCase();
  if (c.includes('japan') || c.includes('asia')) return ['#1a0a28', '#3d1060'];
  if (c.includes('italy') || c.includes('greece') || c.includes('spain')) return ['#0a1a0a', '#1a3a10'];
  return ['#07070D', '#1a1a2e'];
};

const getCountryFlag = (name: string): string => {
  const n = name.toLowerCase();
  const flags: Record<string, string> = {
    portugal: '🇵🇹', spain: '🇪🇸', italy: '🇮🇹', france: '🇫🇷', greece: '🇬🇷',
    croatia: '🇭🇷', montenegro: '🇲🇪', albania: '🇦🇱', turkey: '🇹🇷',
    japan: '🇯🇵', thailand: '🇹🇭', vietnam: '🇻🇳', indonesia: '🇮🇩', bali: '🇮🇩',
    morocco: '🇲🇦', egypt: '🇪🇬', kenya: '🇰🇪', south: '🇿🇦',
    mexico: '🇲🇽', colombia: '🇨🇴', peru: '🇵🇪', argentina: '🇦🇷', brazil: '🇧🇷',
    germany: '🇩🇪', austria: '🇦🇹', switzerland: '🇨🇭', netherlands: '🇳🇱',
    czech: '🇨🇿', poland: '🇵🇱', hungary: '🇭🇺', romania: '🇷🇴',
    iceland: '🇮🇸', norway: '🇳🇴', sweden: '🇸🇪', denmark: '🇩🇰', finland: '🇫🇮',
    uk: '🇬🇧', ireland: '🇮🇪', scotland: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    usa: '🇺🇸', canada: '🇨🇦',
    india: '🇮🇳', sri: '🇱🇰', maldives: '🇲🇻', nepal: '🇳🇵',
    dubai: '🇦🇪', jordan: '🇯🇴', israel: '🇮🇱',
    australia: '🇦🇺', 'new zealand': '🇳🇿',
  };
  for (const [key, flag] of Object.entries(flags)) {
    if (n.includes(key)) return flag;
  }
  return '🌍';
};

const COST_ICONS: Record<string, React.ComponentProps<typeof Ionicons>['name']> = {
  transport: 'airplane-outline',
  accommodation: 'business-outline',
  food: 'restaurant-outline',
  activities: 'ticket-outline',
  buffer: 'cash-outline',
};

const COST_LABELS: Record<string, string> = {
  transport: 'Flights',
  accommodation: 'Accommodation',
  food: 'Food & drink',
  activities: 'Activities',
  buffer: 'Buffer',
};

export default function RealityCard({
  realityCheck: rc,
  onPlan,
  onShare,
  onClose,
  planDisabled,
  photoUrl,
  remainingChecks,
  isWhitelisted,
}: Props) {
  const cat = getCategoryColors(rc.category);
  const isDoable = rc.category === 'doable';
  const fallback = getFallbackGradient(rc.destination_country);

  // Score bar fill animation
  const barAnim = useRef(new Animated.Value(0)).current;
  // Glow pulse for doable
  const glowAnim = useRef(new Animated.Value(0)).current;
  // Card entrance animations
  const card1Anim = useRef(new Animated.Value(0)).current;
  const card2Anim = useRef(new Animated.Value(0)).current;
  const card3Anim = useRef(new Animated.Value(0)).current;
  const card4Anim = useRef(new Animated.Value(0)).current;
  // Orb scale
  const orbAnim = useRef(new Animated.Value(1)).current;
  // Shine sweep
  const shineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(orbAnim, { toValue: 1.2, duration: 3000, useNativeDriver: true }),
        Animated.timing(orbAnim, { toValue: 1, duration: 3000, useNativeDriver: true }),
      ])
    ).start();

    if (isDoable) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 750, useNativeDriver: false }),
          Animated.timing(glowAnim, { toValue: 0, duration: 750, useNativeDriver: false }),
        ])
      ).start();
    }

    Animated.loop(
      Animated.timing(shineAnim, { toValue: 1, duration: 2000, useNativeDriver: true })
    ).start();

    const stagger = (anim: Animated.Value, delay: number) =>
      Animated.timing(anim, {
        toValue: 1,
        duration: 350,
        delay,
        useNativeDriver: true,
      });

    Animated.parallel([
      stagger(card1Anim, 100),
      stagger(card2Anim, 200),
      stagger(card3Anim, 280),
      stagger(card4Anim, 350),
    ]).start();

    Animated.timing(barAnim, {
      toValue: rc.reality_score / 100,
      duration: 1200,
      delay: 300,
      useNativeDriver: false,
    }).start();
  }, []);

  const cardStyle = (anim: Animated.Value) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
  });

  const shineTX = shineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-W * 0.6, W * 1.6],
  });

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] });

  const total =
    (rc.cost_breakdown.transport ?? 0) +
    (rc.cost_breakdown.accommodation ?? 0) +
    (rc.cost_breakdown.food ?? 0) +
    (rc.cost_breakdown.activities ?? 0);

  const hasSmartVersion =
    rc.smart_version && rc.smart_version !== 'null' && rc.smart_version.trim() !== '';

  const statusIcon: React.ComponentProps<typeof Ionicons>['name'] =
    isDoable ? 'checkmark-outline' : rc.category === 'almost' ? 'flash-outline' : 'bulb-outline';
  const statusLabel = isDoable ? 'Doable' : rc.category === 'almost' ? 'Almost' : 'Idea';

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── HERO ─────────────────────────────────────────────────── */}
        <View style={styles.hero}>
          {photoUrl ? (
            <ImageBackground source={{ uri: photoUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <LinearGradient colors={fallback} style={StyleSheet.absoluteFill} />
          )}

          {/* Bottom-to-top fade */}
          <LinearGradient
            colors={['rgba(7,7,13,1)', 'rgba(7,7,13,0.55)', 'rgba(7,7,13,0.1)']}
            locations={[0, 0.45, 1]}
            start={{ x: 0, y: 1 }}
            end={{ x: 0, y: 0 }}
            style={StyleSheet.absoluteFill}
          />

          {/* Orb top-right */}
          <Animated.View
            style={[
              styles.heroOrb,
              { backgroundColor: cat.orb, transform: [{ scale: orbAnim }] },
            ]}
          />

          {/* Nav row */}
          <View style={styles.navRow}>
            <TouchableOpacity style={styles.navBtn} onPress={onClose} activeOpacity={0.8}>
              <Ionicons name="arrow-back-outline" size={18} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.navBtn} onPress={onShare} activeOpacity={0.8}>
              <Ionicons name="share-outline" size={18} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Status + score */}
          <View style={styles.statusRow}>
            <View style={[styles.statusPill, { backgroundColor: cat.pill_bg, borderColor: cat.pill_border }]}>
              <Ionicons name={statusIcon} size={12} color={cat.primary} />
              <Text style={[styles.statusText, { color: cat.primary }]}>{statusLabel}</Text>
            </View>
            <View style={[styles.scoreBubble, { borderColor: cat.primary + '59' }]}>
              <Text style={[styles.scoreNum, { color: cat.primary }]}>{rc.reality_score}</Text>
              <Text style={[styles.scoreLabel, { color: cat.primary + '99' }]}>SCORE</Text>
            </View>
          </View>

          {/* Destination */}
          <View style={styles.destArea}>
            <View style={styles.countryRow}>
              <Ionicons name="location-outline" size={12} color="rgba(255,255,255,0.45)" />
              <Text style={styles.countryText}>{rc.destination_country.toUpperCase()}</Text>
            </View>
            <Text style={styles.destName}>{rc.destination_name}</Text>
            <View style={styles.statPills}>
              <View style={styles.statPill}>
                <Ionicons name="cash-outline" size={11} color="rgba(255,255,255,0.7)" />
                <Text style={styles.statPillText}>€{rc.estimated_min_price}–{rc.estimated_max_price}/person</Text>
              </View>
              <View style={styles.statPill}>
                <Ionicons name="calendar-outline" size={11} color="rgba(255,255,255,0.7)" />
                <Text style={styles.statPillText}>{rc.best_trip_format}</Text>
              </View>
              <View style={styles.statPill}>
                <Ionicons name="airplane-outline" size={11} color="rgba(255,255,255,0.7)" />
                <Text style={styles.statPillText}>{rc.logistics_summary}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ── CARDS ────────────────────────────────────────────────── */}
        <View style={styles.cards}>
          {/* Score bar */}
          <Animated.View style={[styles.card, { backgroundColor: cat.bg, borderColor: cat.border }, cardStyle(card1Anim)]}>
            <Animated.View
              style={[styles.shine, { transform: [{ translateX: shineTX }] }]}
            >
              <LinearGradient
                colors={['transparent', cat.primary + '0F', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
            <Text style={styles.cardLabel}>REALITY SCORE</Text>
            <View style={styles.barTrack}>
              <Animated.View
                style={[
                  styles.barFill,
                  {
                    width: barAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                  },
                ]}
              >
                <LinearGradient
                  colors={[cat.primary, '#6C63FF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
                <View style={[styles.barDot, { backgroundColor: cat.primary }]} />
              </Animated.View>
            </View>
            <Text style={[styles.barSub, { color: cat.primary + 'B3' }]}>
              {rc.reality_score}/100 · {cat.tagline}
            </Text>
          </Animated.View>

          {/* Cost breakdown */}
          <Animated.View style={[styles.card, styles.cardGlass, cardStyle(card2Anim)]}>
            <Text style={styles.cardLabel}>COST BREAKDOWN</Text>
            {(['transport', 'accommodation', 'food', 'activities'] as const).map((key, i, arr) => (
              <View key={key} style={[styles.costRow, i < arr.length - 1 && styles.costRowBorder]}>
                <View style={styles.costIconWrap}>
                  <Ionicons name={COST_ICONS[key]} size={14} color="rgba(255,255,255,0.5)" />
                </View>
                <Text style={styles.costLabel}>{COST_LABELS[key]}</Text>
                <Text style={styles.costAmount}>€{rc.cost_breakdown[key]}</Text>
              </View>
            ))}
            <View style={styles.costTotal}>
              <Text style={styles.costTotalLabel}>Total estimate</Text>
              <Text style={[styles.costTotalAmount, { color: cat.primary }]}>~€{total}/person</Text>
            </View>
          </Animated.View>

          {/* Smart version */}
          {hasSmartVersion && (
            <Animated.View style={[styles.card, styles.cardSmart, cardStyle(card3Anim)]}>
              <View style={styles.smartIconWrap}>
                <Ionicons name="bulb-outline" size={16} color="#6C63FF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.smartTitle}>SMARTER VERSION</Text>
                <Text style={styles.smartBody}>{rc.smart_version}</Text>
              </View>
            </Animated.View>
          )}

          {/* Alternatives */}
          {rc.alternatives?.length > 0 && (
            <Animated.View style={[styles.card, styles.cardGlass, cardStyle(card4Anim)]}>
              <Text style={styles.cardLabel}>SIMILAR VIBES FOR LESS</Text>
              {rc.alternatives.map((alt, i) => (
                <View
                  key={i}
                  style={[styles.altRow, i < rc.alternatives.length - 1 && styles.altRowBorder]}
                >
                  <Text style={styles.altFlag}>{getCountryFlag(alt.name)}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.altName}>{alt.name}</Text>
                    <Text style={styles.altReason}>{alt.reason}</Text>
                  </View>
                  <Text style={styles.altPrice}>~€{alt.estimated_price}</Text>
                </View>
              ))}
            </Animated.View>
          )}
        </View>
      </ScrollView>

      {/* ── STICKY CTA ───────────────────────────────────────────── */}
      <View style={styles.cta}>
        <View style={styles.ctaRow}>
          <Animated.View style={[styles.planWrap, isDoable && { opacity: glowOpacity }]}>
            <TouchableOpacity
              style={[
                styles.planBtn,
                { backgroundColor: isDoable ? '#00D4A0' : '#6C63FF' },
                planDisabled && styles.planBtnDisabled,
              ]}
              onPress={onPlan}
              disabled={planDisabled}
              activeOpacity={0.85}
            >
              <Ionicons
                name="map-outline"
                size={18}
                color={isDoable ? '#000' : '#fff'}
              />
              <Text style={[styles.planBtnText, { color: isDoable ? '#000' : '#fff' }]}>
                {isDoable ? 'Go — book this trip' : 'Plan this trip'}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity style={styles.shareBtn} onPress={onShare} activeOpacity={0.8}>
            <Ionicons name="share-outline" size={20} color="rgba(255,255,255,0.6)" />
          </TouchableOpacity>
        </View>

        {!isWhitelisted && (
          <Text style={styles.creditNote}>
            Uses 1 trip check · {remainingChecks} check{remainingChecks !== 1 ? 's' : ''} remaining
          </Text>
        )}
        {isWhitelisted && (
          <Text style={styles.creditNote}>∞ checks</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#07070D' },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 120 },

  // Hero
  hero: { height: 300, overflow: 'hidden', position: 'relative' },
  heroOrb: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    top: -40,
    right: -20,
  },
  navRow: {
    position: 'absolute',
    top: 54,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusRow: {
    position: 'absolute',
    top: 105,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    zIndex: 10,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusText: { fontSize: 12, fontWeight: '700' },
  scoreBubble: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderWidth: 1,
    alignItems: 'center',
  },
  scoreNum: { fontSize: 32, fontWeight: '900', lineHeight: 36 },
  scoreLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  destArea: {
    position: 'absolute',
    bottom: 0,
    left: 20,
    right: 20,
    paddingBottom: 16,
    zIndex: 10,
  },
  countryRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 2 },
  countryText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.55)', letterSpacing: 1.5 },
  destName: { fontSize: 40, fontWeight: '900', color: '#fff', letterSpacing: -2, lineHeight: 42 },
  statPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  statPillText: { fontSize: 12, color: 'rgba(255,255,255,0.85)', fontWeight: '500' },

  // Cards area
  cards: { paddingHorizontal: 18, paddingTop: 10, gap: 10 },

  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    overflow: 'hidden',
  },
  cardGlass: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderColor: 'rgba(255,255,255,0.07)',
  },
  cardSmart: {
    backgroundColor: 'rgba(108,99,255,0.07)',
    borderColor: 'rgba(108,99,255,0.18)',
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  cardLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: 'rgba(255,255,255,0.3)',
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  shine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '60%',
  },

  // Bar
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    marginBottom: 8,
  },
  barFill: { height: '100%', borderRadius: 4, overflow: 'hidden', position: 'relative' },
  barDot: {
    position: 'absolute',
    right: 0,
    top: '50%',
    marginTop: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  barSub: { fontSize: 12, fontWeight: '500' },

  // Cost
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 7,
  },
  costRowBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  costIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  costLabel: { flex: 1, fontSize: 13, color: 'rgba(255,255,255,0.6)' },
  costAmount: { fontSize: 13, fontWeight: '700', color: '#fff' },
  costTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 10,
    marginTop: 4,
  },
  costTotalLabel: { fontSize: 14, fontWeight: '700', color: '#fff' },
  costTotalAmount: { fontSize: 16, fontWeight: '900' },

  // Smart
  smartIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(108,99,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  smartTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(108,99,255,0.8)',
    letterSpacing: 1,
    marginBottom: 4,
  },
  smartBody: { fontSize: 13, color: 'rgba(255,255,255,0.6)', lineHeight: 19 },

  // Alternatives
  altRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  altRowBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  altFlag: { fontSize: 22, flexShrink: 0 },
  altName: { fontSize: 14, fontWeight: '700', color: '#fff' },
  altReason: { fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 },
  altPrice: { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.55)' },

  // CTA
  cta: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 32,
    backgroundColor: 'rgba(7,7,13,0.95)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.07)',
  },
  ctaRow: { flexDirection: 'row', gap: 10 },
  planWrap: { flex: 1 },
  planBtn: {
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  planBtnDisabled: { opacity: 0.5 },
  planBtnText: { fontSize: 15, fontWeight: '700' },
  shareBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creditNote: {
    textAlign: 'center',
    marginTop: 8,
    fontSize: 11,
    color: 'rgba(255,255,255,0.22)',
  },
});
