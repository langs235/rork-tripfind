import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Daily generation limits per subscription tier.
// "free" is the default when app_metadata.subscription_tier is absent.
const TIER_LIMITS: Record<string, number> = {
  free:         3,
  starter:      8,
  explorer:     20,
  adventurer:   50,
  unlimited:    Infinity,
};

export interface RateLimitResult {
  allowed: boolean;
  tier: string;
  used: number;
  limit: number;
  resetDate: string; // ISO date of next day (UTC)
}

export async function checkRateLimit(userId: string): Promise<RateLimitResult> {
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD UTC
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);

  // Testing bypass — set DISABLE_RATE_LIMIT=true in Edge Function env to allow
  // unlimited generations regardless of tier or usage.
  if (Deno.env.get('DISABLE_RATE_LIMIT') === 'true') {
    return { allowed: true, tier: 'bypass', used: 0, limit: 9999, resetDate: tomorrow };
  }

  // Read tier from auth.users.app_metadata (service_role can access this)
  const { data: userRow } = await supabase.auth.admin.getUserById(userId);
  const tier: string = (userRow?.user?.app_metadata?.subscription_tier as string) ?? 'free';
  const limit = TIER_LIMITS[tier] ?? TIER_LIMITS.free;

  // Read today's usage (upsert on first access)
  const { data: usage, error } = await supabase
    .from('user_usage')
    .select('trip_generations')
    .eq('user_id', userId)
    .eq('day', today)
    .single();

  if (error && error.code !== 'PGRST116') {
    // PGRST116 = "no rows found" — expected on first use
    console.warn('[rate-limit] usage read failed:', error.message);
  }

  const used = usage?.trip_generations ?? 0;
  const allowed = limit === Infinity || used < limit;

  return { allowed, tier, used, limit: limit === Infinity ? 9999 : limit, resetDate: tomorrow };
}

// Call AFTER a trip is successfully kicked off to increment the counter.
export async function recordGeneration(userId: string): Promise<void> {
  if (Deno.env.get('DISABLE_RATE_LIMIT') === 'true') return;
  const today = new Date().toISOString().slice(0, 10);
  const { error } = await supabase.rpc('increment_trip_generation', {
    p_user_id: userId,
    p_day: today,
  });
  if (error) {
    // Fall back to manual upsert if RPC doesn't exist yet
    await supabase.from('user_usage').upsert(
      { user_id: userId, day: today, trip_generations: 1 },
      { onConflict: 'user_id,day', ignoreDuplicates: false },
    );
  }
}
