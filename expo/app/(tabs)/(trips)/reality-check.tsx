import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Share, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useUsage } from '@/hooks/useUsage';
import { supabase } from '@/lib/supabase';
import RealityCard, { type RealityCheckData } from '@/components/RealityCard';
import PaywallModal from '@/components/PaywallModal';
import { useColors, SPACING, RADIUS } from '@/constants/design';

export default function RealityCheckScreen() {
  const colors = useColors();
  const router = useRouter();
  const { user } = useAuth();
  const { usage, canRealityCheck, canGenerateTrip, refetch } = useUsage(user?.id);

  // C4: Destructure to stable primitive strings — avoids useCallback churn when params object ref changes
  const {
    destination_name: destName,
    destination_city: destCity,
    destination_country: destCountry,
    destination_lat: destLat,
    destination_lng: destLng,
    location_confidence: confidence,
    media_input_id: mediaId,
  } = useLocalSearchParams<{
    destination_name: string;
    destination_city: string;
    destination_country: string;
    destination_lat: string;
    destination_lng: string;
    location_confidence: string;
    media_input_id: string;
  }>();

  const [loading, setLoading] = useState(true);
  const [realityCheck, setRealityCheck] = useState<RealityCheckData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rcPaywallVisible, setRcPaywallVisible] = useState(false);
  const [planPaywallVisible, setPlanPaywallVisible] = useState(false);

  // H6: Ref lets runRealityCheck read latest canRealityCheck without being in its dep array
  const canRealityCheckRef = useRef(canRealityCheck);
  useEffect(() => { canRealityCheckRef.current = canRealityCheck; }, [canRealityCheck]);

  // M6: In-flight guard prevents concurrent edge function calls
  const inFlight = useRef(false);
  // Ensures the edge function fires exactly once after usage finishes loading
  const hasRun = useRef(false);

  const runRealityCheck = useCallback(async () => {
    // H1: Auth guard — redirect rather than silently no-op
    if (!user?.id) {
      router.replace('/(tabs)/(trips)/auth-wall' as any);
      return;
    }

    // H6: Credit check before paying Claude cost
    if (!canRealityCheckRef.current) {
      setRcPaywallVisible(true);
      setLoading(false);
      return;
    }

    // M6: In-flight guard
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
      void refetch(); // M7: Sync local usage count after credit was consumed
    } catch (err) {
      console.error('[reality-check]', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  }, [user?.id, destName, destCity, destCountry, destLat, destLng, confidence, mediaId, router, refetch]);

  // Run exactly once after usage finishes loading
  useEffect(() => {
    if (usage.loading) return;
    if (hasRun.current) return;
    hasRun.current = true;
    void runRealityCheck();
  }, [usage.loading, runRealityCheck]);

  const handlePlan = useCallback(() => {
    if (!canGenerateTrip) {
      setPlanPaywallVisible(true);
      return;
    }

    router.push({
      pathname: '/(tabs)/(trips)/trip-filters',
      params: {
        destinationName: destName,
        destinationCountry: destCountry,
        mediaId: mediaId ?? '',
        source: 'reality_check',
        realityCheckId: realityCheck?.id ?? '',
      },
    });
  }, [canGenerateTrip, router, destName, destCountry, mediaId, realityCheck?.id]);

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

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Checking if this trip works…
        </Text>
        <Text style={[styles.loadingSubtext, { color: colors.textMuted }]}>
          Analysing cost, logistics, and timing
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.textPrimary }]}>{error}</Text>
        {/* M5: Retry button on error */}
        <TouchableOpacity
          style={[styles.retryBtn, { backgroundColor: colors.accent }]}
          onPress={() => {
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

  if (!realityCheck) return null;

  return (
    <>
      <RealityCard
        realityCheck={realityCheck}
        onPlan={handlePlan}
        onShare={handleShare}
        onClose={() => router.back()}
        planDisabled={usage.loading}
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

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxxl,
  },
  loadingText: {
    fontSize: 17,
    fontWeight: '600',
    marginTop: SPACING.xl,
    textAlign: 'center',
  },
  loadingSubtext: {
    fontSize: 14,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  retryBtn: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
  },
  retryBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
});
