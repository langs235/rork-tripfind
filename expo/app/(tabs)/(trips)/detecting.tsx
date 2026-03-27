import React, { useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MapPin, AlertCircle } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { useState } from 'react';

const POLL_INTERVAL_MS = 3000;
const TIMEOUT_MS = 2 * 60 * 1000; // 2 minutes

const STEPS = [
  'Uploading media...',
  'Sending to AI...',
  'Detecting location...',
  'Matching landmarks...',
  'Almost there...',
];

export default function DetectingScreen() {
  const router = useRouter();
  const { mediaId } = useLocalSearchParams<{ mediaId: string }>();
  const { colors, isDarkMode } = useAppSettings();

  const [stepIndex, setStepIndex] = useState(0);
  const [timedOut, setTimedOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAt = useRef(Date.now());

  // Spin animation
  useEffect(() => {
    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, [spinAnim, pulseAnim]);

  // Cycle through step labels every 6 seconds
  useEffect(() => {
    stepTimerRef.current = setInterval(() => {
      setStepIndex((prev) => Math.min(prev + 1, STEPS.length - 1));
    }, 6000);
    return () => {
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    };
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

      if (error) {
        console.error('[Detecting] Poll error:', error);
        return;
      }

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
    } catch (err) {
      console.error('[Detecting] Unexpected error:', err);
    }
  }, [mediaId, router, stopPolling]);

  useEffect(() => {
    if (!mediaId) {
      setErrorMessage('No media ID provided.');
      return;
    }

    // Start polling immediately, then repeat
    void poll();
    intervalRef.current = setInterval(() => void poll(), POLL_INTERVAL_MS);

    // Timeout guard
    timeoutRef.current = setTimeout(() => {
      stopPolling();
      setTimedOut(true);
    }, TIMEOUT_MS);

    return () => stopPolling();
  }, [mediaId, poll, stopPolling]);

  const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const elapsed = Date.now() - startedAt.current;
  const progressPercent = Math.min((elapsed / TIMEOUT_MS) * 100, 95);

  if (timedOut || errorMessage) {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.errorCenter}>
            <AlertCircle size={52} color="#E8475F" />
            <Text style={[styles.errorTitle, { color: colors.text }]}>
              {timedOut ? 'Detection timed out' : 'Detection failed'}
            </Text>
            <Text style={[styles.errorBody, { color: colors.textSecondary }]}>
              {timedOut
                ? 'The AI took too long to respond. Please try again.'
                : errorMessage}
            </Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => router.replace('/(tabs)/create')}
            >
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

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
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          {/* Spinning ring */}
          <Animated.View style={[styles.spinRing, { transform: [{ rotate: spin }, { scale: pulseAnim }] }]}>
            <LinearGradient
              colors={['#6B4EFF', '#E8475F', '#6B4EFF']}
              style={styles.spinRingGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
          </Animated.View>

          {/* Icon center */}
          <View style={styles.iconCenter}>
            <MapPin size={36} color="#6B4EFF" strokeWidth={2} />
          </View>

          <Text style={[styles.headline, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
            Detecting location
          </Text>
          <Text style={[styles.stepLabel, { color: isDarkMode ? 'rgba(255,255,255,0.55)' : '#8C829E' }]}>
            {STEPS[stepIndex]}
          </Text>

          {/* Progress bar */}
          <View style={[styles.progressTrack, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(107,78,255,0.12)' }]}>
            <Animated.View
              style={[
                styles.progressFill,
                { width: `${progressPercent}%` as `${number}%` },
              ]}
            />
          </View>

          <Text style={[styles.hint, { color: isDarkMode ? 'rgba(255,255,255,0.35)' : '#B5ADC4' }]}>
            Takes up to 1 minute
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 16,
  },
  spinRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
    position: 'absolute',
    top: '30%',
    marginTop: -60,
  },
  spinRingGradient: {
    flex: 1,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: 'transparent',
  },
  iconCenter: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 8,
  },
  headline: {
    fontSize: 24,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  stepLabel: {
    fontSize: 15,
    fontWeight: '400' as const,
    textAlign: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#6B4EFF',
  },
  hint: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
  },
  errorCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 16,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    textAlign: 'center',
  },
  errorBody: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  retryButton: {
    marginTop: 8,
    backgroundColor: '#6B4EFF',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600' as const,
  },
});
