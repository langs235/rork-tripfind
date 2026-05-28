import React, { useEffect, useRef, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Easing,
} from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/contexts/ThemeContext';

const POLL_INTERVAL_MS = 3000;
const TIMEOUT_MS = 2 * 60 * 1000;

const STEPS = [
  'Uploading media...',
  'Sending to AI...',
  'Detecting location...',
  'Matching landmarks...',
  'Almost there...',
];

function ScanRing({ delay }: { delay: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const t = setTimeout(() => {
      Animated.loop(
        Animated.timing(anim, {
          toValue: 1, duration: 2500,
          easing: Easing.out(Easing.ease), useNativeDriver: true,
        })
      ).start();
    }, delay);
    return () => clearTimeout(t);
  }, []);
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.3] });
  const opacity = anim.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 0] });
  return <Animated.View style={[styles.scanRing, { opacity, transform: [{ scale }] }]} />;
}

export default function DetectingScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { mediaId } = useLocalSearchParams<{ mediaId: string }>();

  const [stepIndex, setStepIndex] = useState(0);
  const [timedOut, setTimedOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const orb1Anim = useRef(new Animated.Value(1)).current;
  const orb2Anim = useRef(new Animated.Value(1)).current;
  const nameAnim = useRef(new Animated.Value(0)).current;
  const iconGlow = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const loopRefs = useRef<Animated.CompositeAnimation[]>([]);

  useEffect(() => {
    const orb1Loop = Animated.loop(Animated.sequence([
      Animated.timing(orb1Anim, { toValue: 1.2, duration: 4000, useNativeDriver: true }),
      Animated.timing(orb1Anim, { toValue: 1, duration: 4000, useNativeDriver: true }),
    ]));
    const orb2Loop = Animated.loop(Animated.sequence([
      Animated.timing(orb2Anim, { toValue: 1.3, duration: 5000, useNativeDriver: true }),
      Animated.timing(orb2Anim, { toValue: 1, duration: 5000, useNativeDriver: true }),
    ]));
    const glowLoop = Animated.loop(Animated.sequence([
      Animated.timing(iconGlow, { toValue: 0.4, duration: 1000, useNativeDriver: true }),
      Animated.timing(iconGlow, { toValue: 1, duration: 1000, useNativeDriver: true }),
    ]));
    loopRefs.current = [orb1Loop, orb2Loop, glowLoop];
    orb1Loop.start();
    orb2Loop.start();
    glowLoop.start();
    Animated.timing(nameAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();

    stepTimerRef.current = setInterval(() => {
      setStepIndex((prev) => Math.min(prev + 1, STEPS.length - 1));
    }, 6000);

    return () => {
      loopRefs.current.forEach(l => l.stop());
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    };
  }, []);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: (stepIndex + 1) / STEPS.length,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [stepIndex]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (stepTimerRef.current) clearInterval(stepTimerRef.current);
  }, []);

  const poll = useCallback(async () => {
    if (!mediaId) return;
    try {
      const { data, error } = await supabase
        .from('media_inputs')
        .select('processing_status, detected_place, detection_status, alternative_locations, reasoning')
        .eq('id', mediaId)
        .single();

      if (error) { console.error('[Detecting] Poll error:', error); return; }

      if (data.processing_status === 'failed') {
        stopPolling();
        setErrorMessage('Location detection failed. Please try again.');
        return;
      }

      if (data.processing_status === 'completed') {
        stopPolling();
        router.replace({
          pathname: '/(tabs)/(trips)/location-confirm',
          params: {
            mediaId,
            detectedPlace: data.detected_place ?? '',
            detectionStatus: data.detection_status ?? 'completed',
            alternatives: JSON.stringify(data.alternative_locations ?? []),
            reasoning: data.reasoning ?? '',
          },
        });
      }
    } catch (err) { console.error('[Detecting] Unexpected error:', err); }
  }, [mediaId, router, stopPolling]);

  useEffect(() => {
    if (!mediaId) { setErrorMessage('No media ID provided.'); return; }
    void poll();
    intervalRef.current = setInterval(() => void poll(), POLL_INTERVAL_MS);
    timeoutRef.current = setTimeout(() => { stopPolling(); setTimedOut(true); }, TIMEOUT_MS);
    return () => stopPolling();
  }, [mediaId, poll, stopPolling]);

  if (timedOut || errorMessage) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.errorCenter}>
          <Ionicons name="alert-circle-outline" size={52} color="rgba(255,255,255,0.3)" />
          <Text style={styles.errorTitle}>
            {timedOut ? 'Detection timed out' : 'Detection failed'}
          </Text>
          <Text style={styles.errorBody}>
            {timedOut ? 'The AI took too long to respond. Please try again.' : errorMessage}
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => router.replace('/(tabs)/create')}>
            <Text style={styles.retryBtnText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ headerShown: false }} />

      <Animated.View style={[styles.orb1, { transform: [{ scale: orb1Anim }] }]} />
      <Animated.View style={[styles.orb2, { transform: [{ scale: orb2Anim }] }]} />

      <View style={styles.center}>
        {/* Scan rings + center icon */}
        <View style={styles.scanWrap} pointerEvents="none">
          <ScanRing delay={0} />
          <ScanRing delay={700} />
          <ScanRing delay={1400} />
          <Animated.View style={[styles.pinWrap, { opacity: iconGlow }]}>
            <Ionicons name="location-outline" size={28} color="#6C63FF" />
          </Animated.View>
        </View>

        <Animated.View style={[styles.headingBlock, { opacity: nameAnim }]}>
          <Text style={styles.headline}>Detecting location</Text>
          <Text style={styles.stepLabel}>{STEPS[stepIndex]}</Text>
        </Animated.View>

        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>

        <Text style={styles.hint}>Takes up to 1 minute</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#07070D' },

  orb1: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    backgroundColor: 'rgba(108,99,255,0.3)', top: -60, right: -60,
  },
  orb2: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(0,212,160,0.2)', bottom: 100, left: -40,
  },

  center: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 32, gap: 24,
  },

  scanWrap: {
    width: 180, height: 180,
    alignItems: 'center', justifyContent: 'center',
  },
  scanRing: {
    position: 'absolute',
    width: 180, height: 180, borderRadius: 90,
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
  },
  pinWrap: {
    width: 60, height: 60, borderRadius: 18,
    backgroundColor: 'rgba(108,99,255,0.2)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.4)',
    alignItems: 'center', justifyContent: 'center',
  },

  headingBlock: { alignItems: 'center', gap: 8 },
  headline: { fontSize: 24, fontWeight: '800', color: '#fff', letterSpacing: -0.5, textAlign: 'center' },
  stepLabel: { fontSize: 15, color: 'rgba(255,255,255,0.5)', textAlign: 'center' },

  progressTrack: {
    width: '100%', height: 3, borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%', borderRadius: 2,
    backgroundColor: '#6C63FF',
  },

  hint: { fontSize: 13, color: 'rgba(255,255,255,0.3)', textAlign: 'center' },

  errorCenter: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 40, gap: 16,
  },
  errorTitle: { fontSize: 22, fontWeight: '700', color: '#fff', textAlign: 'center' },
  errorBody: { fontSize: 15, color: 'rgba(255,255,255,0.55)', textAlign: 'center', lineHeight: 22 },
  retryBtn: {
    marginTop: 8, backgroundColor: '#6C63FF',
    paddingHorizontal: 32, paddingVertical: 14,
    borderRadius: 12, minWidth: 160, alignItems: 'center',
  },
  retryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});
