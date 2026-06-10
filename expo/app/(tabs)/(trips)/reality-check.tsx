import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ImageBackground,
  Dimensions,
  Share,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import { useUsage } from '@/hooks/useUsage';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import RealityCard, { type RealityCheckData } from '@/components/RealityCard';
import PaywallModal from '@/components/PaywallModal';

const { width: W, height: H } = Dimensions.get('window');

const WHITELISTED_USER_IDS = ['bed9f095-9e1c-4be2-b96a-29684a9795c9'];

const getFallbackGradient = (country: string): [string, string] => {
  const c = (country || '').toLowerCase();
  if (c.includes('japan') || c.includes('asia') || c.includes('china') || c.includes('korea'))
    return ['#1a0a28', '#3d1060'];
  if (c.includes('italy') || c.includes('greece') || c.includes('spain') || c.includes('france'))
    return ['#0a1a0a', '#1a3a10'];
  return ['#07070D', '#1a1a2e'];
};

const getOrbColor = (country: string): string => {
  const c = (country || '').toLowerCase();
  if (c.includes('japan') || c.includes('asia')) return 'rgba(167,139,250,0.3)';
  if (c.includes('italy') || c.includes('greece')) return 'rgba(0,212,80,0.25)';
  return 'rgba(0,212,160,0.3)';
};

const getPhotoUrl = (storagePath: string | null): string | null => {
  if (!storagePath) return null;
  const { data } = supabase.storage.from('media').getPublicUrl(storagePath);
  return data?.publicUrl || null;
};

// ── Progress step types ───────────────────────────────────────────────────────
type StepState = 'done' | 'active' | 'pending';

interface StepDef {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  name: string;
  desc: string;
}

const STEPS: StepDef[] = [
  { icon: 'location-outline', name: 'Location detected', desc: '' },
  { icon: 'cash-outline', name: 'Estimating cost', desc: 'Flights + stays + activities...' },
  { icon: 'bar-chart-outline', name: 'Calculating Reality Score', desc: 'Almost there...' },
];

// ── Spinner (native) ──────────────────────────────────────────────────────────
function Spinner() {
  const rot = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(rot, { toValue: 1, duration: 800, useNativeDriver: true })
    ).start();
  }, []);
  return (
    <Animated.View
      style={[
        styles.spinner,
        {
          transform: [
            {
              rotate: rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }),
            },
          ],
        },
      ]}
    />
  );
}

// ── Progress step row ─────────────────────────────────────────────────────────
function ProgressStep({
  step,
  state,
  desc,
  anim,
}: {
  step: StepDef;
  state: StepState;
  desc: string;
  anim: Animated.Value;
}) {
  const iconBlink = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (state === 'active') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(iconBlink, { toValue: 0.4, duration: 500, useNativeDriver: true }),
          Animated.timing(iconBlink, { toValue: 1, duration: 500, useNativeDriver: true }),
        ])
      ).start();
    } else {
      iconBlink.setValue(1);
    }
  }, [state]);

  const containerBg =
    state === 'done'
      ? 'rgba(0,212,160,0.1)'
      : state === 'active'
      ? 'rgba(255,255,255,0.07)'
      : 'rgba(255,255,255,0.03)';
  const containerBorder =
    state === 'done'
      ? 'rgba(0,212,160,0.25)'
      : state === 'active'
      ? 'rgba(255,255,255,0.15)'
      : 'rgba(255,255,255,0.07)';
  const iconBg =
    state === 'done'
      ? 'rgba(0,212,160,0.2)'
      : state === 'active'
      ? 'rgba(108,99,255,0.2)'
      : 'rgba(255,255,255,0.06)';
  const iconColor =
    state === 'done' ? '#00D4A0' : state === 'active' ? '#6C63FF' : 'rgba(255,255,255,0.2)';
  const nameColor =
    state === 'done' ? '#00D4A0' : state === 'active' ? '#fff' : 'rgba(255,255,255,0.25)';
  const descColor =
    state === 'done'
      ? 'rgba(0,212,160,0.6)'
      : state === 'active'
      ? 'rgba(255,255,255,0.4)'
      : 'rgba(255,255,255,0.15)';

  return (
    <Animated.View
      style={[
        styles.stepRow,
        { backgroundColor: containerBg, borderColor: containerBorder },
        {
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
        },
      ]}
    >
      <Animated.View style={[styles.stepIconWrap, { backgroundColor: iconBg, opacity: iconBlink }]}>
        <Ionicons name={step.icon} size={16} color={iconColor} />
      </Animated.View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.stepName, { color: nameColor }]}>{step.name}</Text>
        {desc ? <Text style={[styles.stepDesc, { color: descColor }]}>{desc}</Text> : null}
      </View>
      {state === 'done' && <Ionicons name="checkmark" size={17} color="#00D4A0" />}
      {state === 'active' && <Spinner />}
    </Animated.View>
  );
}

// ── Scan ring (one ring) ──────────────────────────────────────────────────────
function ScanRing({ delay, borderOpacity }: { delay: number; borderOpacity: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(anim, { toValue: 1, duration: 2500, delay, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [delay]);
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        styles.scanRing,
        {
          borderColor: `rgba(0,212,160,${borderOpacity})`,
          opacity: anim.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 1, 0] }),
          transform: [
            {
              scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.2] }),
            },
          ],
        },
      ]}
    />
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function RealityCheckScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { usage, canRealityCheck, canGenerateTrip, refetch } = useUsage(user?.id);

  const {
    destination_name: destName,
    destination_city: destCity,
    destination_country: destCountry,
    destination_lat: destLat,
    destination_lng: destLng,
    location_confidence: confidence,
    media_input_id: mediaId,
    reality_check_id: existingCheckId,
  } = useLocalSearchParams<{
    destination_name: string;
    destination_city: string;
    destination_country: string;
    destination_lat: string;
    destination_lng: string;
    location_confidence: string;
    media_input_id: string;
    // When set, the screen displays this existing check instead of running a
    // new one (view mode — no credit is consumed).
    reality_check_id: string;
  }>();

  const [loading, setLoading] = useState(true);
  const [realityCheck, setRealityCheck] = useState<RealityCheckData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rcPaywallVisible, setRcPaywallVisible] = useState(false);
  const [planPaywallVisible, setPlanPaywallVisible] = useState(false);
  // 0=step1done/step2active, 1=step2done/step3active
  const [stepPhase, setStepPhase] = useState(0);

  const canRealityCheckRef = useRef(canRealityCheck);
  useEffect(() => { canRealityCheckRef.current = canRealityCheck; }, [canRealityCheck]);

  const inFlight = useRef(false);
  const hasRun = useRef(false);

  // View mode: media_input_id comes from the stored check row, not the route
  const [viewMediaId, setViewMediaId] = useState<string | null>(null);
  const effectiveMediaId = mediaId || viewMediaId || '';

  // Fetch actual storage_path from media_inputs to construct correct public URL
  const [storagePath, setStoragePath] = useState<string | null>(null);
  useEffect(() => {
    if (!effectiveMediaId) return;
    supabase
      .from('media_inputs')
      .select('storage_path')
      .eq('id', effectiveMediaId)
      .single()
      .then(({ data }) => setStoragePath(data?.storage_path ?? null));
  }, [effectiveMediaId]);

  const photoUrl = getPhotoUrl(storagePath);
  const fallback = getFallbackGradient(destCountry || '');
  const orbColor = getOrbColor(destCountry || '');

  // Loading screen animations
  const chipAnim = useRef(new Animated.Value(0)).current;
  const nameAnim = useRef(new Animated.Value(0)).current;
  const step1Anim = useRef(new Animated.Value(0)).current;
  const step2Anim = useRef(new Animated.Value(0)).current;
  const step3Anim = useRef(new Animated.Value(0)).current;
  const orbScaleAnim = useRef(new Animated.Value(1)).current;
  const dotAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Orb pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(orbScaleAnim, { toValue: 1.3, duration: 4000, useNativeDriver: true }),
        Animated.timing(orbScaleAnim, { toValue: 1, duration: 4000, useNativeDriver: true }),
      ])
    ).start();

    // Dot blink
    Animated.loop(
      Animated.sequence([
        Animated.timing(dotAnim, { toValue: 0.4, duration: 500, useNativeDriver: true }),
        Animated.timing(dotAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      ])
    ).start();

    // Entrance
    Animated.spring(chipAnim, { toValue: 1, tension: 80, friction: 8, delay: 200, useNativeDriver: true }).start();
    Animated.timing(nameAnim, { toValue: 1, duration: 600, delay: 100, useNativeDriver: true }).start();
    Animated.timing(step1Anim, { toValue: 1, duration: 300, delay: 200, useNativeDriver: true }).start();
    Animated.timing(step2Anim, { toValue: 1, duration: 300, delay: 300, useNativeDriver: true }).start();
    Animated.timing(step3Anim, { toValue: 1, duration: 300, delay: 400, useNativeDriver: true }).start();

    // Simulate progress
    const t1 = setTimeout(() => setStepPhase(1), 3000);
    return () => clearTimeout(t1);
  }, []);

  const stepStates: StepState[] = stepPhase === 0
    ? ['done', 'active', 'pending']
    : ['done', 'done', 'active'];

  const confPct = confidence ? Math.round(parseFloat(confidence) * 100) : null;
  const locationLabel = [destCity, destCountry].filter(Boolean).join(', ');

  const runRealityCheck = useCallback(async () => {
    if (!user?.id) {
      router.replace('/(tabs)/(trips)/auth-wall' as any);
      return;
    }
    if (!canRealityCheckRef.current) {
      setRcPaywallVisible(true);
      setLoading(false);
      return;
    }
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke(
        'process-reality-check',
        {
          body: {
            destination_name: destName,
            destination_city: destCity || null,
            destination_country: destCountry,
            destination_lat: destLat ? parseFloat(destLat) : null,
            destination_lng: destLng ? parseFloat(destLng) : null,
            location_confidence: confidence ? parseFloat(confidence) : null,
            media_input_id: mediaId || null,
            user_budget_eur: 1500,
            user_travel_group: 'couple',
            user_home_city: 'Central Europe',
          },
        },
      );

      if (fnError) throw fnError;

      if (data?.error === 'monthly_limit_reached') {
        setRcPaywallVisible(true);
        return;
      }

      setRealityCheck(data.reality_check as RealityCheckData);
      void refetch();
    } catch (err) {
      console.error('[reality-check]', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  }, [user?.id, destName, destCity, destCountry, destLat, destLng, confidence, mediaId, router, refetch]);

  // View mode: load the stored check instead of running a new one
  const loadExistingCheck = useCallback(async () => {
    if (!existingCheckId) return;
    setLoading(true);
    setError(null);
    const { data, error: loadError } = await supabase
      .from('reality_checks')
      .select('*')
      .eq('id', existingCheckId)
      .single();
    if (loadError || !data) {
      console.error('[reality-check] load existing:', loadError);
      setError('Could not load this trip. Please try again.');
    } else {
      setViewMediaId(data.media_input_id ?? null);
      setRealityCheck(data as RealityCheckData);
    }
    setLoading(false);
  }, [existingCheckId]);

  useEffect(() => {
    if (!existingCheckId) return;
    hasRun.current = true;
    void loadExistingCheck();
  }, [existingCheckId, loadExistingCheck]);

  useEffect(() => {
    if (existingCheckId) return;
    if (usage.loading) return;
    if (hasRun.current) return;
    hasRun.current = true;
    void runRealityCheck();
  }, [usage.loading, runRealityCheck, existingCheckId]);

  const handlePlan = useCallback(() => {
    if (!canGenerateTrip) {
      setPlanPaywallVisible(true);
      return;
    }
    router.push({
      pathname: '/(tabs)/(trips)/trip-filters',
      params: {
        destinationName: destName || realityCheck?.destination_name || '',
        destinationCountry: destCountry || realityCheck?.destination_country || '',
        mediaId: effectiveMediaId,
        source: 'reality_check',
        realityCheckId: realityCheck?.id ?? '',
      },
    });
  }, [canGenerateTrip, router, destName, destCountry, effectiveMediaId, realityCheck]);

  const handleShare = useCallback(async () => {
    if (!realityCheck) return;
    try {
      await Share.share({
        message: `${realityCheck.destination_name}: Reality Score ${realityCheck.reality_score}/100 — ${realityCheck.category} • €${realityCheck.estimated_min_price}–€${realityCheck.estimated_max_price}/person via TripFind`,
      });
    } catch {
      // dismissed
    }
  }, [realityCheck]);

  const isWhitelisted = WHITELISTED_USER_IDS.includes(user?.id ?? '');
  const remainingChecks = Math.max(
    0,
    (usage.reality_checks_limit ?? 2) - (usage.reality_checks_used ?? 0),
  );

  // ── ERROR STATE ──────────────────────────────────────────────────────────────
  if (error) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <Ionicons name="alert-circle-outline" size={48} color="rgba(255,255,255,0.3)" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryBtn}
          onPress={() => {
            if (existingCheckId) {
              void loadExistingCheck();
              return;
            }
            inFlight.current = false;
            hasRun.current = false;
            void runRealityCheck();
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.retryBtnText}>Try again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── RESULT STATE ─────────────────────────────────────────────────────────────
  if (!loading && realityCheck) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <RealityCard
          realityCheck={realityCheck}
          onPlan={handlePlan}
          onShare={handleShare}
          onClose={() => router.back()}
          planDisabled={usage.loading}
          photoUrl={photoUrl}
          remainingChecks={remainingChecks}
          isWhitelisted={isWhitelisted}
        />
        <PaywallModal
          visible={rcPaywallVisible}
          onClose={() => { setRcPaywallVisible(false); router.back(); }}
          limitType="reality_check"
          currentTier={usage.tier}
          used={usage.reality_checks_used}
          limit={usage.reality_checks_limit ?? 2}
        />
        <PaywallModal
          visible={planPaywallVisible}
          onClose={() => setPlanPaywallVisible(false)}
          limitType="trip"
          currentTier={usage.tier}
          used={usage.trips_generated}
          limit={usage.trips_limit ?? 2}
        />
      </>
    );
  }

  // ── LOADING STATE (Screen 1) ─────────────────────────────────────────────────
  return (
    <View style={[styles.loadRoot, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Background: photo or gradient */}
      {photoUrl ? (
        <ImageBackground source={{ uri: photoUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <LinearGradient colors={fallback} style={StyleSheet.absoluteFill} />
      )}

      {/* Dark scrim */}
      <View style={[StyleSheet.absoluteFill, styles.scrim]} />

      {/* Bottom fade */}
      <LinearGradient
        colors={['rgba(5,5,12,0.98)', 'transparent']}
        start={{ x: 0, y: 1 }}
        end={{ x: 0, y: 0 }}
        style={styles.bottomFade}
      />

      {/* Animated orb */}
      <Animated.View
        style={[
          styles.loadOrb,
          { backgroundColor: orbColor, transform: [{ scale: orbScaleAnim }] },
        ]}
      />

      {/* Location chip */}
      <Animated.View
        style={[
          styles.chipWrap,
          {
            opacity: chipAnim,
            transform: [
              {
                translateY: chipAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-10, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Animated.View style={[styles.chipDot, { opacity: dotAnim }]} />
        <Text style={styles.chipLocation}>{locationLabel}</Text>
        {confPct !== null && (
          <Text style={styles.chipConf}>{confPct}% match</Text>
        )}
      </Animated.View>

      {/* Scan rings container */}
      <View style={styles.ringsWrap} pointerEvents="none">
        <ScanRing delay={0} borderOpacity={0.25} />
        <ScanRing delay={700} borderOpacity={0.15} />
        <ScanRing delay={1400} borderOpacity={0.08} />
      </View>

      {/* Center content */}
      <View style={styles.centerContent}>
        <View style={styles.countryRow}>
          <Ionicons name="location-outline" size={12} color="rgba(0,212,160,0.7)" />
          <Text style={styles.loadCountry}>{(destCountry || '').toUpperCase()}</Text>
        </View>
        <Animated.Text
          style={[
            styles.loadDestName,
            { opacity: nameAnim },
          ]}
          numberOfLines={2}
          adjustsFontSizeToFit
        >
          {destName}
        </Animated.Text>
        <Text style={styles.loadSubtitle}>Checking if this trip works for you...</Text>
      </View>

      {/* Progress steps */}
      <View style={styles.stepsWrap}>
        <ProgressStep
          step={STEPS[0]}
          state={stepStates[0]}
          desc={confPct !== null ? `${confPct}% confidence · ${locationLabel}` : locationLabel}
          anim={step1Anim}
        />
        <ProgressStep step={STEPS[1]} state={stepStates[1]} desc={STEPS[1].desc} anim={step2Anim} />
        <ProgressStep step={STEPS[2]} state={stepStates[2]} desc={STEPS[2].desc} anim={step3Anim} />
      </View>

      {/* Paywalls shown even during loading when limit reached */}
      <PaywallModal
        visible={rcPaywallVisible}
        onClose={() => { setRcPaywallVisible(false); router.back(); }}
        limitType="reality_check"
        currentTier={usage.tier}
        used={usage.reality_checks_used}
        limit={usage.reality_checks_limit ?? 2}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Loading root
  loadRoot: { flex: 1, backgroundColor: '#07070D' },
  scrim: { backgroundColor: 'rgba(5,5,12,0.72)' },
  bottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: H * 0.5,
  },
  loadOrb: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    top: -60,
    right: -60,
  },

  // Chip
  chipWrap: {
    position: 'absolute',
    top: 58,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxWidth: W - 80,
  },
  chipDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#00D4A0',
  },
  chipLocation: { fontSize: 13, fontWeight: '600', color: '#fff' },
  chipConf: { fontSize: 11, color: 'rgba(0,212,160,0.85)', fontWeight: '500' },

  // Scan rings
  ringsWrap: {
    position: 'absolute',
    top: H * 0.42 - 140,
    left: W / 2 - 140,
    width: 280,
    height: 280,
    zIndex: 12,
  },
  scanRing: {
    borderRadius: 140,
    borderWidth: 1,
  },

  // Center content
  centerContent: {
    position: 'absolute',
    top: H * 0.25,
    left: 28,
    right: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countryRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
  loadCountry: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 2,
  },
  loadDestName: {
    fontSize: 56,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -2,
    lineHeight: 60,
    textAlign: 'center',
    marginBottom: 8,
  },
  loadSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.45)',
    textAlign: 'center',
  },

  // Progress steps
  stepsWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 40,
    gap: 8,
    zIndex: 15,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  stepIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepName: { fontSize: 13, fontWeight: '600' },
  stepDesc: { fontSize: 11, marginTop: 2 },
  spinner: {
    width: 17,
    height: 17,
    borderRadius: 8.5,
    borderWidth: 2,
    borderColor: 'rgba(108,99,255,0.2)',
    borderTopColor: '#6C63FF',
  },

  // Error
  centered: {
    flex: 1,
    backgroundColor: '#07070D',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
  },
  errorText: { fontSize: 15, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  retryBtn: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 999,
  },
  retryBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
});
