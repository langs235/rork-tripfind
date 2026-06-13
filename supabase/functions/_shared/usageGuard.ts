import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Users who bypass all limits permanently.
const WHITELISTED_USER_IDS = [
  'bed9f095-9e1c-4be2-b96a-29684a9795c9',
];

const TIER_LIMITS = {
  free: {
    detections_per_month: 5,
    trips_per_month: 2,
    cluster_trips_per_month: 1 as number | null,
  },
  basic: {
    detections_per_month: 30,
    trips_per_month: 15,
    cluster_trips_per_month: 5 as number | null,
  },
  premium: {
    detections_per_month: 100,
    trips_per_month: 50,
    cluster_trips_per_month: null as number | null,
  },
};

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export type UsageField = 'detections_used' | 'trips_generated' | 'cluster_trips_generated';
export type LimitField = 'detections_per_month' | 'trips_per_month' | 'cluster_trips_per_month';

export async function checkAndIncrementUsage(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  usageField: UsageField,
  limitField: LimitField,
): Promise<{ allowed: boolean; reason?: string; tier: string }> {

  // Whitelisted users are always allowed; still track usage for analytics.
  if (WHITELISTED_USER_IDS.includes(userId)) {
    await incrementUsage(supabase, userId, usageField);
    return { allowed: true, tier: 'whitelisted' };
  }

  // Read subscription tier from user_subscriptions table.
  const { data: sub } = await supabase
    .from('user_subscriptions')
    .select('tier')
    .eq('user_id', userId)
    .maybeSingle();

  const tier = ((sub?.tier as string) || 'free') as keyof typeof TIER_LIMITS;
  const limits = TIER_LIMITS[tier] ?? TIER_LIMITS.free;
  const limit = limits[limitField];

  // Unlimited tier (null means no cap).
  if (limit === null) {
    await incrementUsage(supabase, userId, usageField);
    return { allowed: true, tier };
  }

  // Check current month usage.
  const month = getCurrentMonth();
  const { data: usage } = await supabase
    .from('user_monthly_usage')
    .select(usageField)
    .eq('user_id', userId)
    .eq('usage_month', month)
    .maybeSingle();

  const currentUsage = (usage?.[usageField] as number) ?? 0;

  if (currentUsage >= limit) {
    return {
      allowed: false,
      reason: `Monthly limit reached (${currentUsage}/${limit})`,
      tier,
    };
  }

  await incrementUsage(supabase, userId, usageField);
  return { allowed: true, tier };
}

async function incrementUsage(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  field: UsageField,
): Promise<void> {
  const month = getCurrentMonth();
  await supabase.rpc('increment_usage', {
    p_user_id: userId,
    p_month: month,
    p_field: field,
  });
}

// Read-only availability check — does NOT increment. Use when the credit should
// only be consumed after the operation succeeds (caller increments via
// incrementUsageField on success).
export async function checkUsageAvailable(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  usageField: UsageField,
  limitField: LimitField,
): Promise<{ allowed: boolean; tier: string; used: number; limit: number | null }> {
  if (WHITELISTED_USER_IDS.includes(userId)) {
    return { allowed: true, tier: 'whitelisted', used: 0, limit: null };
  }

  const { data: sub } = await supabase
    .from('user_subscriptions')
    .select('tier')
    .eq('user_id', userId)
    .maybeSingle();

  const tier = ((sub?.tier as string) || 'free') as keyof typeof TIER_LIMITS;
  const limits = TIER_LIMITS[tier] ?? TIER_LIMITS.free;
  const limit = limits[limitField];

  const month = getCurrentMonth();
  const { data: usage } = await supabase
    .from('user_monthly_usage')
    .select(usageField)
    .eq('user_id', userId)
    .eq('usage_month', month)
    .maybeSingle();

  const used = (usage?.[usageField] as number) ?? 0;

  if (limit === null) return { allowed: true, tier, used, limit: null };
  return { allowed: used < limit, tier, used, limit };
}

// Increment a usage counter directly (use after a successful operation that was
// gated by checkUsageAvailable). Whitelisted users are still tracked.
export async function incrementUsageField(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  field: UsageField,
): Promise<void> {
  await incrementUsage(supabase, userId, field);
}
