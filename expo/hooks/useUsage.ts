import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { TIER_LIMITS, getCurrentMonth, isWhitelisted, Tier } from '@/lib/tierLimits';

export interface UsageState {
  tier: Tier;
  detections_used: number;
  trips_generated: number;
  reality_checks_used: number;
  cluster_trips_generated: number;
  detections_limit: number | null;
  trips_limit: number | null;
  reality_checks_limit: number | null;
  cluster_trips_limit: number | null;
  is_whitelisted: boolean;
  loading: boolean;
}

export function useUsage(userId: string | undefined) {
  const [usage, setUsage] = useState<UsageState>({
    tier: 'free',
    detections_used: 0,
    trips_generated: 0,
    reality_checks_used: 0,
    cluster_trips_generated: 0,
    detections_limit: TIER_LIMITS.free.detections_per_month,
    trips_limit: TIER_LIMITS.free.trips_per_month,
    reality_checks_limit: TIER_LIMITS.free.reality_checks_per_month,
    cluster_trips_limit: TIER_LIMITS.free.cluster_trips_per_month,
    is_whitelisted: false,
    loading: true,
  });

  const fetchUsage = useCallback(async () => {
    if (!userId) {
      setUsage(prev => ({ ...prev, loading: false }));
      return;
    }

    const whitelisted = isWhitelisted(userId);
    const month = getCurrentMonth();

    const [subResult, usageResult] = await Promise.all([
      supabase
        .from('user_subscriptions')
        .select('tier')
        .eq('user_id', userId)
        .maybeSingle(),
      supabase
        .from('user_monthly_usage')
        .select('detections_used, trips_generated, reality_checks_used, cluster_trips_generated')
        .eq('user_id', userId)
        .eq('usage_month', month)
        .maybeSingle(),
    ]);

    const tier = ((subResult.data?.tier as string) || 'free') as Tier;
    const limits = TIER_LIMITS[tier] ?? TIER_LIMITS.free;

    setUsage({
      tier,
      detections_used: usageResult.data?.detections_used ?? 0,
      trips_generated: usageResult.data?.trips_generated ?? 0,
      reality_checks_used: usageResult.data?.reality_checks_used ?? 0,
      cluster_trips_generated: usageResult.data?.cluster_trips_generated ?? 0,
      detections_limit: limits.detections_per_month,
      trips_limit: limits.trips_per_month,
      reality_checks_limit: limits.reality_checks_per_month,
      cluster_trips_limit: limits.cluster_trips_per_month,
      is_whitelisted: whitelisted,
      loading: false,
    });
  }, [userId]);

  useEffect(() => {
    void fetchUsage();
  }, [fetchUsage]);

  const canDetect =
    usage.is_whitelisted ||
    usage.detections_limit === null ||
    usage.detections_used < (usage.detections_limit ?? Infinity);

  const canGenerateTrip =
    usage.is_whitelisted ||
    usage.trips_limit === null ||
    usage.trips_generated < (usage.trips_limit ?? Infinity);

  const canRealityCheck =
    usage.is_whitelisted ||
    usage.reality_checks_limit === null ||
    usage.reality_checks_used < (usage.reality_checks_limit ?? Infinity);

  return { usage, canDetect, canGenerateTrip, canRealityCheck, refetch: fetchUsage };
}
