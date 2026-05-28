import React, { useEffect, useRef, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  ImageBackground,
} from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/contexts/ThemeContext';
import { getDestinationImage } from '@/lib/destinationImage';
import { scheduleCompletionNotification, cancelNotification } from '@/lib/notifications';

const TIMEOUT_MS = 3 * 60 * 1000;
const POLL_INTERVAL_MS = 5000;

const STEPS: { label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { label: 'Searching flights', icon: 'airplane-outline' },
  { label: 'Finding hotels', icon: 'business-outline' },
  { label: 'Selecting activities', icon: 'ticket-outline' },
  { label: 'Scoring combinations', icon: 'bar-chart-outline' },
  { label: 'Writing itinerary', icon: 'document-text-outline' },
  { label: 'Finalizing your plan', icon: 'sparkles-outline' },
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

function StepRow({
  step,
  state,
  animVal,
}: {
  step: typeof STEPS[0];
  state: 'done' | 'active' | 'pending';
  animVal: Animated.Value;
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
    <Animated.View style={[styles.stepRow, { backgroundColor: bg, borderColor: border, opacity: animVal }]}>
      <Animated.View style={[styles.stepIconWrap, { backgroundColor: iconBg, opacity: iconBlink }]}>
        <Ionicons name={step.icon} size={16} color={iconColor} />
      </Animated.View>
      <Text style={[styles.stepLabel, { color: labelColor }]}>{step.label}</Text>
      {state === 'done' && <Ionicons name="checkmark" size={17} color="#00D4A0" />}
      {state === 'active' && <Spinner />}
    </Animated.View>
  );
}

export default function GeneratingScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { tripRequestId, rebundleId } = useLocalSearchParams<{ tripRequestId: string; rebundleId: string }>();

  const [stepIndex, setStepIndex] = useState(0);
  const stepAnims = useRef(STEPS.map(() => new Animated.Value(0))).current;
  const [timedOut, setTimedOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [destinationName, setDestinationName] = useState('');
  const [destinationCountry, setDestinationCountry] = useState('');
  const [notified, setNotified] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  const orb1Anim = useRef(new Animated.Value(1)).current;
  const orb2Anim = useRef(new Animated.Value(1)).current;
  const nameAnim = useRef(new Animated.Value(0)).current;
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const notifIdRef = useRef<string | null>(null);
  const destLoadedRef = useRef(false);
  const loopRefs = useRef<Animated.CompositeAnimation[]>([]);

  useEffect(() => {
    const orb1Loop = Animated.loop(Animated.sequence([
      Animated.timing(orb1Anim, { toValue: 1.2, duration: 4000, useNativeDriver: true }),
      Animated.timing(orb1Anim, { toValue: 1, duration: 4000, useNativeDriver: true }),
    ]));
    const orb2Loop = Animated.loop(Animated.sequence([
      Animated.timing(orb2Anim, { toValue: 1.2, duration: 5000, useNativeDriver: true }),
      Animated.timing(orb2Anim, { toValue: 1, duration: 5000, useNativeDriver: true }),
    ]));
    loopRefs.current = [orb1Loop, orb2Loop];
    orb1Loop.start();
    orb2Loop.start();

    Animated.timing(nameAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    Animated.timing(stepAnims[0], { toValue: 1, duration: 400, useNativeDriver: true }).start();

    stepTimerRef.current = setInterval(() => {
      setStepIndex((prev) => {
        const next = Math.min(prev + 1, STEPS.length - 1);
        Animated.timing(stepAnims[next], { toValue: 1, duration: 400, useNativeDriver: true }).start();
        return next;
      });
    }, 8000);

    return () => {
      loopRefs.current.forEach(l => l.stop());
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    };
  }, []);

  const stopPolling = useCallback(() => {
    if (channelRef.current) { void channelRef.current.unsubscribe(); channelRef.current = null; }
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    if (stepTimerRef.current) clearInterval(stepTimerRef.current);
  }, []);

  const poll = useCallback(async () => {
    if (!tripRequestId) return;
    try {
      if (rebundleId) {
        const { data, error } = await supabase
          .from('rebundle_requests').select('status').eq('id', rebundleId).single();
        if (error) return;
        if (data.status === 'failed') {
          stopPolling(); void cancelNotification(notifIdRef.current);
          setErrorMessage('Re-optimization failed. Please try again.');
        } else if (data.status === 'completed') {
          stopPolling(); void cancelNotification(notifIdRef.current);
          router.replace({ pathname: '/(tabs)/(trips)/trip-results', params: { tripRequestId } });
        }
        return;
      }

      const { data, error } = await supabase
        .from('trip_requests')
        .select('status, destination_name, destination_country')
        .eq('id', tripRequestId).single();
      if (error) return;

      if (data.destination_name && !destLoadedRef.current) {
        destLoadedRef.current = true;
        setDestinationName(data.destination_name.split('(')[0].trim());
        setDestinationCountry(data.destination_country ?? '');
      }

      if (data.status === 'failed') {
        stopPolling(); void cancelNotification(notifIdRef.current);
        setErrorMessage('Trip generation failed. Please try again.');
      } else if (data.status === 'completed') {
        stopPolling(); void cancelNotification(notifIdRef.current);
        router.replace({ pathname: '/(tabs)/(trips)/trip-results', params: { tripRequestId } });
      }
    } catch (err) { console.error('[Generating] Poll error:', err); }
  }, [tripRequestId, rebundleId, router, stopPolling]);

  const startRealtime = useCallback(() => {
    if (!tripRequestId) return;

    if (rebundleId) {
      const channel = supabase
        .channel(`rebundle-${rebundleId}`)
        .on('postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'rebundle_requests', filter: `id=eq.${rebundleId}` },
          (payload) => {
            const row = payload.new as { status?: string };
            if (row.status === 'failed') {
              stopPolling(); void cancelNotification(notifIdRef.current);
              setErrorMessage('Re-optimization failed. Please try again.');
            } else if (row.status === 'completed') {
              stopPolling(); void cancelNotification(notifIdRef.current);
              router.replace({ pathname: '/(tabs)/(trips)/trip-results', params: { tripRequestId } });
            }
          })
        .subscribe();
      channelRef.current = channel;
      return;
    }

    const channel = supabase
      .channel(`trip-${tripRequestId}`)
      .on('postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'trip_requests', filter: `id=eq.${tripRequestId}` },
        (payload) => {
          const row = payload.new as { status?: string; destination_name?: string; destination_country?: string };
          if (row.destination_name && !destLoadedRef.current) {
            destLoadedRef.current = true;
            setDestinationName(row.destination_name.split('(')[0].trim());
            setDestinationCountry(row.destination_country ?? '');
          }
          if (row.status === 'failed') {
            stopPolling(); void cancelNotification(notifIdRef.current);
            setErrorMessage('Trip generation failed. Please try again.');
          } else if (row.status === 'completed') {
            stopPolling(); void cancelNotification(notifIdRef.current);
            router.replace({ pathname: '/(tabs)/(trips)/trip-results', params: { tripRequestId } });
          }
        })
      .subscribe();
    channelRef.current = channel;
  }, [tripRequestId, rebundleId, router, stopPolling]);

  useEffect(() => {
    if (!tripRequestId) { setErrorMessage('No trip request ID provided.'); return; }
    startRealtime();
    void poll();
    pollTimerRef.current = setInterval(() => { void poll(); }, POLL_INTERVAL_MS);
    timeoutRef.current = setTimeout(() => { stopPolling(); setTimedOut(true); }, TIMEOUT_MS);
    return () => stopPolling();
  }, [tripRequestId, poll, stopPolling, startRealtime]);

  const handleRetry = useCallback(async () => {
    if (!tripRequestId) return;
    setIsRetrying(true);
    try {
      const { error } = await supabase
        .from('trip_requests').update({ status: 'pending_inventory' }).eq('id', tripRequestId);
      if (error) throw error;
      setTimedOut(false); setErrorMessage(''); setStepIndex(0);
      destLoadedRef.current = false; notifIdRef.current = null;
      startRealtime(); void poll();
      pollTimerRef.current = setInterval(() => { void poll(); }, POLL_INTERVAL_MS);
      timeoutRef.current = setTimeout(() => { stopPolling(); setTimedOut(true); }, TIMEOUT_MS);
    } catch {
      setErrorMessage('Could not retry. Please start over.');
    } finally { setIsRetrying(false); }
  }, [tripRequestId, poll, stopPolling, startRealtime]);

  const handleNotifyAndLeave = useCallback(async () => {
    const name = destinationName || 'your destination';
    const id = await scheduleCompletionNotification(name, 100);
    notifIdRef.current = id;
    setNotified(true);
    setTimeout(() => { stopPolling(); router.replace('/(tabs)/(trips)'); }, 1200);
  }, [destinationName, stopPolling, router]);

  const destinationImage = destinationName
    ? getDestinationImage(destinationName, destinationCountry)
    : null;

  if (timedOut || errorMessage) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.errorCenter}>
          <Ionicons name="alert-circle-outline" size={52} color="rgba(255,255,255,0.3)" />
          <Text style={styles.errorTitle}>
            {timedOut ? 'Generation timed out' : 'Something went wrong'}
          </Text>
          <Text style={styles.errorBody}>
            {timedOut ? 'The AI took too long. Please try again.' : errorMessage}
          </Text>
          <TouchableOpacity
            style={[styles.retryBtn, isRetrying && { opacity: 0.7 }]}
            onPress={() => void handleRetry()}
            disabled={isRetrying}
          >
            {isRetrying
              ? <ActivityIndicator size="small" color="#fff" />
              : <Text style={styles.retryBtnText}>Try again</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={styles.startOverBtn} onPress={() => router.replace('/(tabs)/create')}>
            <Text style={styles.startOverBtnText}>Start over</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ headerShown: false }} />

      {destinationImage ? (
        <ImageBackground
          source={{ uri: destinationImage }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        >
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(5,5,12,0.75)' }]} />
        </ImageBackground>
      ) : null}

      <Animated.View style={[styles.orb1, { transform: [{ scale: orb1Anim }] }]} />
      <Animated.View style={[styles.orb2, { transform: [{ scale: orb2Anim }] }]} />

      <View style={styles.center}>
        <Animated.View style={[styles.destBlock, { opacity: nameAnim }]}>
          {destinationCountry ? (
            <View style={styles.countryRow}>
              <Ionicons name="location-outline" size={12} color="rgba(255,255,255,0.5)" />
              <Text style={styles.countryText}>{destinationCountry.toUpperCase()}</Text>
            </View>
          ) : null}
          <Text style={styles.destName} numberOfLines={2} adjustsFontSizeToFit>
            {destinationName ? `Building ${destinationName}` : 'Building your trips'}
          </Text>
          <Text style={styles.destSub}>3 personalised bundles · Takes ~2 min</Text>
        </Animated.View>

        <View style={styles.stepList}>
          {STEPS.map((step, i) => {
            const state: 'done' | 'active' | 'pending' =
              i < stepIndex ? 'done' : i === stepIndex ? 'active' : 'pending';
            return <StepRow key={step.label} step={step} state={state} animVal={stepAnims[i]} />;
          })}
        </View>

        <Text style={styles.hint}>Powered by AI — results tailored to you</Text>

        {Platform.OS !== 'web' && !notified ? (
          <TouchableOpacity style={styles.notifyBtn} onPress={() => void handleNotifyAndLeave()}>
            <Ionicons name="notifications-outline" size={16} color="#a78bfa" />
            <Text style={styles.notifyBtnText}>Notify me when ready</Text>
          </TouchableOpacity>
        ) : notified ? (
          <Text style={styles.notifiedText}>We'll notify you! Going back...</Text>
        ) : null}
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
    backgroundColor: 'rgba(0,212,160,0.2)', bottom: 100, left: -60,
  },
  center: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 24, gap: 16,
  },
  destBlock: { alignItems: 'center', gap: 6, marginBottom: 8 },
  countryRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  countryText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.5)', letterSpacing: 2 },
  destName: {
    fontSize: 48, fontWeight: '900', color: '#fff',
    letterSpacing: -2, textAlign: 'center', lineHeight: 52,
  },
  destSub: { fontSize: 13, color: 'rgba(255,255,255,0.45)', textAlign: 'center' },
  stepList: { width: '100%', gap: 8 },
  stepRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 13, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1,
  },
  stepIconWrap: {
    width: 34, height: 34, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
  },
  stepLabel: { flex: 1, fontSize: 13, fontWeight: '600' },
  spinner: {
    width: 17, height: 17, borderRadius: 8.5,
    borderWidth: 2, borderColor: 'rgba(108,99,255,0.2)', borderTopColor: '#6C63FF',
  },
  hint: { fontSize: 12, color: 'rgba(255,255,255,0.25)', textAlign: 'center' },
  notifyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 20, paddingVertical: 12, borderRadius: 999,
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.4)',
    backgroundColor: 'rgba(108,99,255,0.15)',
  },
  notifyBtnText: { fontSize: 14, fontWeight: '600', color: '#a78bfa' },
  notifiedText: { fontSize: 14, color: 'rgba(255,255,255,0.5)', textAlign: 'center' },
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
  startOverBtn: { paddingHorizontal: 32, paddingVertical: 12, borderRadius: 12 },
  startOverBtnText: { color: 'rgba(255,255,255,0.3)', fontSize: 14, fontWeight: '500' },
});
