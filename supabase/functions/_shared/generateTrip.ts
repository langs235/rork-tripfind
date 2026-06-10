import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { checkAndIncrementUsage } from './usageGuard.ts';
import { runOrchestrator } from '../process-trip/orchestrator.ts';

export interface GenerateTripResult {
  success: boolean;
  blocked?: boolean;
  tier?: string;
  error?: string;
}

export async function generateTrip(params: {
  tripRequestId: string;
  userId: string;
  supabaseServiceClient: ReturnType<typeof createClient>;
}): Promise<GenerateTripResult> {
  const { tripRequestId, userId, supabaseServiceClient: sb } = params;

  // Determine usage bucket (cluster vs. manual trip)
  const { data: tripRequest } = await sb
    .from('trip_requests')
    .select('created_from')
    .eq('id', tripRequestId)
    .single();

  const isCluster = tripRequest?.created_from === 'cluster';

  const usageCheck = await checkAndIncrementUsage(
    sb,
    userId,
    isCluster ? 'cluster_trips_generated' : 'trips_generated',
    isCluster ? 'cluster_trips_per_month' : 'trips_per_month',
  );

  if (!usageCheck.allowed) {
    await sb
      .from('trip_requests')
      .update({ status: 'failed', failure_reason: 'monthly_limit_reached' })
      .eq('id', tripRequestId);
    return { success: false, blocked: true, tier: usageCheck.tier, error: usageCheck.reason };
  }

  try {
    await runOrchestrator(tripRequestId);
    return { success: true };
  } catch (err) {
    console.error('[generateTrip] orchestrator error:', err);
    await sb
      .from('trip_requests')
      .update({ status: 'failed' })
      .eq('id', tripRequestId);
    return { success: false, error: String(err) };
  }
}
