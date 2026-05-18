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
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '@/lib/supabase';

const POLL_INTERVAL_MS = 3000;
const TIMEOUT_MS = 2 * 60 * 1000;

const STEPS: { label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { label: 'Uploading media...', icon: 'cloud-upload-outline' },
  { label: 'Sending to AI...', icon: 'sparkles-outline' },
  { label: 'Detecting location...', icon: 'location-outline' },
  { label: 'Matching landmarks...', icon: 'map-outline' },
  { label: 'Almost there...', icon: 'checkmark-circle-outline' },
];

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
        { transform: [{ rotate: rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] },
      ]}
    />
  );
}

export default function DetectingScreen() {
  const router = useRouter();
  const { mediaId } = useLocalSearchParams<{ mediaId: string }>();

  const [stepIndex, setStepIndex] = useState(0);
  const [timedOut, setTimedOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const orb1Anim = useRef(new Animated.Value(1)).current;
  const orb2Anim = useRef(new Animated.Value(1)).current;
  const scanAnim = useRef(new Animated.Value(0)).current;
  const nameAnim = useRef(new Animated.Value(0)).current;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Orbs
    Animated.loop(
      Animated.sequence([
        Animated.timing(orb1Anim, { toValue: 1.2, duration: 4000, useNativeDriver: true }),
        Animated.timing(orb1Anim, { toValue: 1, duration: 4000, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(orb2Anim, { toValue: 1.2, duration: 5000, useNativeDriver: true }),
        Animated.timing(orb2Anim, { toValue: 1, duration: 5000, useNativeDriver: true }),
      ])
    ).start();

    // Scan ring pulse
    Animated.loop(
      Animated.timing(scanAnim, { toValue: 1, duration: 2000, easing: Easing.out(Easing.ease), useNativeDriver: true })
    ).start();

    // Entrance
    Animated.timing(nameAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();

    // Step cycling
    stepTimerRef.current = setInterval(() => {
      setStepIndex((prev) => Math.min(prev + 1, STEPS.length - 1));
    }, 6000);

    return () => { if (stepTimerRef.current) clearInterval(stepTimerRef.current); };
  }, []);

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

  // Scan ring animation values
  const scanScale = scanAnim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.4] });
  const scanOpacity = scanAnim.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] });

  if (timedOut || errorMessage) {
    return (
      <View style={styles.root}>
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
    <View style={styles.root}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Orbs */}
      <Animated.View style={[styles.orb1, { transform: [{ scale: orb1Anim }] }]} />
      <Animated.View style={[styles.orb2, { transform: [{ scale: orb2Anim }] }]} />

      <View style={styles.center}>
        {/* Scan rings */}
        <View style={styles.scanWrap} pointerEvents="none">
          <Animated.View style={[styles.scanRing, { opacity: scanOpacity, transform: [{ scale: scanScale }] }]} />
          <Animated.View style={[styles.scanRing, styles.scanRing2, { opacity: scanOpacity, transform: [{ scale: scanScale }] }]} />
          <Animated.View style={[styles.scanRing, styles.scanRing3, { opacity: scanOpacity, transform: [{ scale: scanScale }] }]} />

          {/* Center pin icon */}
          <View style={styles.pinWrap}>
            <Ionicons name="location-outline" size={32} color="#6C63FF" />
          </View>
        </View>

        {/* Heading */}
        <Animated.View style={[styles.headingBlock, { opacity: nameAnim }]}>
          <Text style={styles.headline}>Detecting location</Text>
          <Text style={styles.stepLabel}>{STEPS[stepIndex].label}</Text>
        </Animated.View>

        {/* Active step rows */}
        <View style={styles.stepList}>
          {STEPS.map((step, i) => {
            const state: 'done' | 'active' | 'pending' =
              i < stepIndex ? 'done' : i === stepIndex ? 'active' : 'pending';
            const bg =
              state === 'done' ? 'rgba(0,212,160,0.08)' :
              state === 'active' ? 'rgba(255,255,255,0.06)' :
              'rgba(255,255,255,0.03)';
            const border =
              state === 'done' ? 'rgba(0,212,160,0.2)' :
              state === 'active' ? 'rgba(255,255,255,0.12)' :
              'rgba(255,255,255,0.06)';
            const iconBg =
              state === 'done' ? 'rgba(0,212,160,0.15)' :
              state === 'active' ? 'rgba(108,99,255,0.2)' :
              'rgba(255,255,255,0.06)';
            const iconColor =
              state === 'done' ? '#00D4A0' :
              state === 'active' ? '#6C63FF' :
              'rgba(255,255,255,0.2)';
            const labelColor =
              state === 'done' ? '#00D4A0' :
              state === 'active' ? '#fff' :
              'rgba(255,255,255,0.25)';

            return (
              <View key={step.label} style={[styles.stepRow, { backgroundColor: bg, borderColor: border }]}>
                <View style={[styles.stepIconWrap, { backgroundColor: iconBg }]}>
                  <Ionicons name={step.icon} size={15} color={iconColor} />
                </View>
                <Text style={[styles.stepRowLabel, { color: labelColor }]}>{step.label}</Text>
                {state === 'done' && <Ionicons name="checkmark" size={16} color="#00D4A0" />}
                {state === 'active' && <Spinner />}
              </View>
            );
          })}
        </View>

        <Text style={styles.hint}>Powered by AI — takes up to 1 minute</Text>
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
    backgroundColor: 'rgba(0,212,160,0.2)', bottom: 80, left: -60,
  },

  center: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 24, gap: 20,
  },

  // Scan rings
  scanWrap: {
    width: 160, height: 160,
    alignItems: 'center', justifyContent: 'center',
  },
  scanRing: {
    position: 'absolute',
    width: 160, height: 160, borderRadius: 80,
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.35)',
  },
  scanRing2: { borderColor: 'rgba(108,99,255,0.2)' },
  scanRing3: { borderColor: 'rgba(108,99,255,0.1)' },
  pinWrap: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: 'rgba(108,99,255,0.15)',
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
    alignItems: 'center', justifyContent: 'center',
  },

  headingBlock: { alignItems: 'center', gap: 6 },
  headline: { fontSize: 26, fontWeight: '700', color: '#fff', letterSpacing: -0.5, textAlign: 'center' },
  stepLabel: { fontSize: 14, color: 'rgba(255,255,255,0.5)', textAlign: 'center' },

  // Steps
  stepList: { width: '100%', gap: 8 },
  stepRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1,
  },
  stepIconWrap: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  stepRowLabel: { flex: 1, fontSize: 13, fontWeight: '500' },
  spinner: {
    width: 16, height: 16, borderRadius: 8,
    borderWidth: 2, borderColor: 'rgba(108,99,255,0.2)', borderTopColor: '#6C63FF',
  },

  hint: { fontSize: 12, color: 'rgba(255,255,255,0.25)', textAlign: 'center' },

  // Error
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
