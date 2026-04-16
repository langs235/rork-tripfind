import React, { useEffect, useRef, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  ActivityIndicator,
  Easing,
  Image,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Sparkles, AlertCircle, Bell } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { getDestinationImage } from '@/lib/destinationImage';
import { scheduleCompletionNotification, cancelNotification } from '@/lib/notifications';

const TIMEOUT_MS = 3 * 60 * 1000; // 3 minutes
const POLL_INTERVAL_MS = 5000; // 5-second fallback poll

const STEPS = [
  { label: 'Searching flights', icon: '✈️' },
  { label: 'Finding hotels', icon: '🏨' },
  { label: 'Selecting activities', icon: '🎯' },
  { label: 'Scoring combinations', icon: '⚡' },
  { label: 'Writing itinerary', icon: '📋' },
  { label: 'Finalizing your plan', icon: '✨' },
];

export default function GeneratingScreen() {
  const router = useRouter();
  const { tripRequestId, rebundleId } = useLocalSearchParams<{ tripRequestId: string; rebundleId: string }>();
  const { colors, isDarkMode } = useAppSettings();

  const [stepIndex, setStepIndex] = useState(0);
  const stepAnims = useRef(STEPS.map(() => new Animated.Value(0))).current;
  const [timedOut, setTimedOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [destinationName, setDestinationName] = useState('');
  const [destinationCountry, setDestinationCountry] = useState('');
  const [notified, setNotified] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.92)).current;
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const notifIdRef = useRef<string | null>(null);
  const destLoadedRef = useRef(false);

  useEffect(() => {
    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 2400,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.12, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.92, duration: 1000, useNativeDriver: true }),
      ])
    ).start();

    // Fade in first step immediately
    Animated.timing(stepAnims[0], { toValue: 1, duration: 400, useNativeDriver: true }).start();

    stepTimerRef.current = setInterval(() => {
      setStepIndex((prev) => {
        const next = Math.min(prev + 1, STEPS.length - 1);
        Animated.timing(stepAnims[next], { toValue: 1, duration: 400, useNativeDriver: true }).start();
        return next;
      });
    }, 8000);

    return () => {
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    };
  }, [spinAnim, pulseAnim]);

  const stopPolling = useCallback(() => {
    if (channelRef.current) {
      void channelRef.current.unsubscribe();
      channelRef.current = null;
    }
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    if (stepTimerRef.current) clearInterval(stepTimerRef.current);
  }, []);

  // One-shot poll: checks current status immediately (catches trips already done)
  const poll = useCallback(async () => {
    if (!tripRequestId) return;
    try {
      // When re-bundling, poll rebundle_requests status instead
      if (rebundleId) {
        const { data, error } = await supabase
          .from('rebundle_requests')
          .select('status')
          .eq('id', rebundleId)
          .single();
        if (error) return;
        if (data.status === 'failed') {
          stopPolling();
          void cancelNotification(notifIdRef.current);
          setErrorMessage('Re-optimization failed. Please try again.');
        } else if (data.status === 'completed') {
          stopPolling();
          void cancelNotification(notifIdRef.current);
          router.replace({ pathname: '/(tabs)/(trips)/trip-results', params: { tripRequestId } });
        }
        return;
      }

      const { data, error } = await supabase
        .from('trip_requests')
        .select('status, destination_name, destination_country')
        .eq('id', tripRequestId)
        .single();

      if (error) return;

      if (data.destination_name && !destLoadedRef.current) {
        destLoadedRef.current = true;
        setDestinationName(data.destination_name.split('(')[0].trim());
        setDestinationCountry(data.destination_country ?? '');
      }

      if (data.status === 'failed') {
        stopPolling();
        void cancelNotification(notifIdRef.current);
        setErrorMessage('Trip generation failed. Please try again.');
      } else if (data.status === 'completed') {
        stopPolling();
        void cancelNotification(notifIdRef.current);
        router.replace({ pathname: '/(tabs)/(trips)/trip-results', params: { tripRequestId } });
      }
    } catch (err) {
      console.error('[Generating] Poll error:', err);
    }
  }, [tripRequestId, rebundleId, router, stopPolling]);

  // Sets up Supabase Realtime subscription for status changes
  const startRealtime = useCallback(() => {
    if (!tripRequestId) return;

    // When re-bundling, listen on rebundle_requests instead
    if (rebundleId) {
      const channel = supabase
        .channel(`rebundle-${rebundleId}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'rebundle_requests', filter: `id=eq.${rebundleId}` },
          (payload) => {
            const row = payload.new as { status?: string };
            if (row.status === 'failed') {
              stopPolling();
              void cancelNotification(notifIdRef.current);
              setErrorMessage('Re-optimization failed. Please try again.');
            } else if (row.status === 'completed') {
              stopPolling();
              void cancelNotification(notifIdRef.current);
              router.replace({ pathname: '/(tabs)/(trips)/trip-results', params: { tripRequestId } });
            }
          },
        )
        .subscribe();
      channelRef.current = channel;
      return;
    }

    const channel = supabase
      .channel(`trip-${tripRequestId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'trip_requests', filter: `id=eq.${tripRequestId}` },
        (payload) => {
          const row = payload.new as { status?: string; destination_name?: string; destination_country?: string };

          if (row.destination_name && !destLoadedRef.current) {
            destLoadedRef.current = true;
            setDestinationName(row.destination_name.split('(')[0].trim());
            setDestinationCountry(row.destination_country ?? '');
          }

          if (row.status === 'failed') {
            stopPolling();
            void cancelNotification(notifIdRef.current);
            setErrorMessage('Trip generation failed. Please try again.');
          } else if (row.status === 'completed') {
            stopPolling();
            void cancelNotification(notifIdRef.current);
            router.replace({ pathname: '/(tabs)/(trips)/trip-results', params: { tripRequestId } });
          }
        },
      )
      .subscribe();

    channelRef.current = channel;
  }, [tripRequestId, rebundleId, router, stopPolling]);

  useEffect(() => {
    if (!tripRequestId) {
      setErrorMessage('No trip request ID provided.');
      return;
    }

    // Subscribe first (avoid missing events), then check current state
    startRealtime();
    void poll();

    // Periodic fallback poll — catches status changes when Realtime doesn't fire
    // (Realtime requires the table to have replication enabled in Supabase)
    pollTimerRef.current = setInterval(() => { void poll(); }, POLL_INTERVAL_MS);

    timeoutRef.current = setTimeout(() => {
      stopPolling();
      setTimedOut(true);
    }, TIMEOUT_MS);

    return () => stopPolling();
  }, [tripRequestId, poll, stopPolling, startRealtime]);

  const handleRetry = useCallback(async () => {
    if (!tripRequestId) return;
    setIsRetrying(true);
    try {
      const { error } = await supabase
        .from('trip_requests')
        .update({ status: 'pending_inventory' })
        .eq('id', tripRequestId);
      if (error) throw error;
      // Reset state and restart polling
      setTimedOut(false);
      setErrorMessage('');
      setStepIndex(0);
      destLoadedRef.current = false;
      notifIdRef.current = null;
      startRealtime();
      void poll();
      pollTimerRef.current = setInterval(() => { void poll(); }, POLL_INTERVAL_MS);
      timeoutRef.current = setTimeout(() => {
        stopPolling();
        setTimedOut(true);
      }, TIMEOUT_MS);
    } catch {
      setErrorMessage('Could not retry. Please start over.');
    } finally {
      setIsRetrying(false);
    }
  }, [tripRequestId, poll, stopPolling, startRealtime]);

  const handleNotifyAndLeave = useCallback(async () => {
    const name = destinationName || 'your destination';
    const id = await scheduleCompletionNotification(name, 100);
    notifIdRef.current = id;
    setNotified(true);
    setTimeout(() => {
      stopPolling();
      router.replace('/(tabs)/(trips)');
    }, 1200);
  }, [destinationName, stopPolling, router]);

  const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const destinationImage = destinationName
    ? getDestinationImage(destinationName, destinationCountry)
    : null;

  if (timedOut || errorMessage) {
    return (
      <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.errorCenter}>
            <AlertCircle size={52} color="#E8475F" />
            <Text style={[styles.errorTitle, { color: colors.text }]}>
              {timedOut ? 'Generation timed out' : 'Something went wrong'}
            </Text>
            <Text style={[styles.errorBody, { color: colors.textSecondary }]}>
              {timedOut
                ? 'The AI took too long. Please try again.'
                : errorMessage}
            </Text>
            <TouchableOpacity
              style={[styles.retryButton, isRetrying && { opacity: 0.7 }]}
              onPress={() => void handleRetry()}
              disabled={isRetrying}
            >
              {isRetrying
                ? <ActivityIndicator size="small" color="#fff" />
                : <Text style={styles.retryButtonText}>Try again</Text>
              }
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.startOverButton}
              onPress={() => router.replace('/(tabs)/create')}
            >
              <Text style={styles.startOverButtonText}>Start over</Text>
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
          ? ['#0E0B14', '#12101C', '#1A0D2E']
          : ['#EBE3FF', '#E2D8FC', '#F0EAFF']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>

          {destinationImage ? (
            <View style={styles.destImageWrap}>
              <Image source={{ uri: destinationImage }} style={styles.destImage} />
              <LinearGradient
                colors={['transparent', isDarkMode ? '#0E0B14' : '#EBE3FF']}
                style={styles.destImageFade}
              />
            </View>
          ) : null}

          <Animated.View style={[styles.outerRing, { transform: [{ rotate: spin }] }]}>
            <View style={styles.outerRingInner} />
          </Animated.View>

          <Animated.View style={[styles.iconCircle, { transform: [{ scale: pulseAnim }] }]}>
            <Sparkles size={40} color="#6B4EFF" strokeWidth={1.8} />
          </Animated.View>

          <Text style={[styles.headline, { color: isDarkMode ? '#fff' : '#1A1A1A' }]}>
            {destinationName ? `Building your ${destinationName} trips` : 'Building your trips'}
          </Text>
          <Text style={[styles.stepSubLabel, { color: isDarkMode ? 'rgba(255,255,255,0.45)' : '#8C829E' }]}>
            3 personalised bundles • Takes ~2 min
          </Text>

          {/* Step checklist */}
          <View style={[styles.stepList, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.6)', borderColor: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(107,78,255,0.08)' }]}>
            {STEPS.map((step, i) => {
              const isDone = i < stepIndex;
              const isActive = i === stepIndex;
              return (
                <Animated.View
                  key={step.label}
                  style={[styles.stepRow, { opacity: stepAnims[i] }]}
                >
                  <View style={[
                    styles.stepDot,
                    isDone && { backgroundColor: '#10B981' },
                    isActive && { backgroundColor: '#6B4EFF' },
                    !isDone && !isActive && { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : '#E5E5E5' },
                  ]}>
                    {isDone
                      ? <Text style={styles.stepDotText}>✓</Text>
                      : <Text style={styles.stepDotText}>{step.icon}</Text>
                    }
                  </View>
                  <Text style={[
                    styles.stepRowLabel,
                    { color: isDone ? '#10B981' : isActive ? (isDarkMode ? '#fff' : '#1A1A1A') : (isDarkMode ? 'rgba(255,255,255,0.3)' : '#CCC') },
                    isActive && { fontWeight: '600' as const },
                  ]}>
                    {step.label}
                  </Text>
                  {isDone && <Text style={styles.stepCheck}>✓</Text>}
                  {isActive && (
                    <Animated.View style={[styles.activePulse, { transform: [{ scale: pulseAnim }] }]}>
                      <View style={styles.activePulseDot} />
                    </Animated.View>
                  )}
                </Animated.View>
              );
            })}
          </View>

          <Text style={[styles.hint, { color: isDarkMode ? 'rgba(255,255,255,0.3)' : '#C4BBC8' }]}>
            Powered by AI — results tailored to you
          </Text>

          {Platform.OS !== 'web' && !notified ? (
            <TouchableOpacity style={styles.notifyBtn} onPress={() => void handleNotifyAndLeave()}>
              <Bell size={16} color="#6B4EFF" />
              <Text style={styles.notifyBtnText}>Notify me when ready</Text>
            </TouchableOpacity>
          ) : notified ? (
            <Text style={[styles.notifiedText, { color: isDarkMode ? 'rgba(255,255,255,0.5)' : '#8C829E' }]}>
              We'll notify you! Going back...
            </Text>
          ) : null}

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
    gap: 14,
  },
  destImageWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
    overflow: 'hidden',
  },
  destImage: {
    width: '100%',
    height: '100%',
    opacity: 0.35,
  },
  destImageFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  outerRing: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    borderColor: 'transparent',
    borderTopColor: '#6B4EFF',
    borderRightColor: '#E8475F',
    top: '35%',
    marginTop: -80,
  },
  outerRingInner: {
    position: 'absolute',
    inset: 6,
    borderRadius: 74,
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderBottomColor: 'rgba(107,78,255,0.3)',
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 8,
  },
  headline: { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.5, textAlign: 'center' },
  stepSubLabel: { fontSize: 13, textAlign: 'center', marginTop: -6 },
  stepList: {
    width: '100%', borderRadius: 18, borderWidth: 1,
    paddingVertical: 8, marginTop: 8, gap: 0,
  },
  stepRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingVertical: 12,
  },
  stepDot: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  stepDotText: { fontSize: 14 },
  stepRowLabel: { flex: 1, fontSize: 14 },
  stepCheck: { fontSize: 14, color: '#10B981', fontWeight: '700' as const },
  activePulse: { width: 8, height: 8, alignItems: 'center', justifyContent: 'center' },
  activePulseDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#6B4EFF' },
  hint: { fontSize: 12, textAlign: 'center', marginTop: 4 },
  notifyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#6B4EFF',
    backgroundColor: 'rgba(107,78,255,0.06)',
  },
  notifyBtnText: { fontSize: 14, fontWeight: '600' as const, color: '#6B4EFF' },
  notifiedText: { fontSize: 14, marginTop: 24, textAlign: 'center' },
  errorCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 16,
  },
  errorTitle: { fontSize: 22, fontWeight: '700' as const, textAlign: 'center' },
  errorBody: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  retryButton: {
    marginTop: 8,
    backgroundColor: '#6B4EFF',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    minWidth: 160,
    alignItems: 'center',
  },
  retryButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' as const },
  startOverButton: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
  },
  startOverButtonText: { color: '#888', fontSize: 14, fontWeight: '500' as const },
});
