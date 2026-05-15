import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Share } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useUsage } from '@/hooks/useUsage';
import { supabase } from '@/lib/supabase';
import RealityCard, { type RealityCheckData } from '@/components/RealityCard';
import PaywallModal from '@/components/PaywallModal';
import { useColors, SPACING } from '@/constants/design';

export default function RealityCheckScreen() {
  const colors = useColors();
  const router = useRouter();
  const { user } = useAuth();
  const { usage, canGenerateTrip } = useUsage(user?.id);

  const params = useLocalSearchParams<{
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

  const runRealityCheck = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke(
        'process-reality-check',
        {
          body: {
            user_id: user.id,
            destination_name: params.destination_name,
            destination_city: params.destination_city || null,
            destination_country: params.destination_country,
            destination_lat: params.destination_lat ? parseFloat(params.destination_lat) : null,
            destination_lng: params.destination_lng ? parseFloat(params.destination_lng) : null,
            location_confidence: params.location_confidence
              ? parseFloat(params.location_confidence)
              : null,
            media_input_id: params.media_input_id || null,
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
    } catch (err) {
      console.error('[reality-check]', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user?.id, params]);

  useEffect(() => {
    void runRealityCheck();
  }, [runRealityCheck]);

  const handlePlan = useCallback(() => {
    if (!canGenerateTrip) {
      setPlanPaywallVisible(true);
      return;
    }

    router.push({
      pathname: '/(tabs)/(trips)/trip-filters',
      params: {
        destinationName: params.destination_name,
        destinationCountry: params.destination_country,
        mediaId: params.media_input_id ?? '',
        source: 'reality_check',
        realityCheckId: realityCheck?.id ?? '',
      },
    });
  }, [canGenerateTrip, router, params, realityCheck?.id]);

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
  },
});
