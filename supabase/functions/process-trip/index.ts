// process-trip Edge Function — slim entrypoint. v2
// All orchestration logic lives in orchestrator.ts and its sub-modules.
// n8n remains active as a 1-minute polling fallback for any rows this misses.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
import { checkAndIncrementUsage } from '../_shared/usageGuard.ts';
import { runOrchestrator } from './orchestrator.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  // Verify caller JWT
  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.replace('Bearer ', '');
  const { data: { user: callerUser }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !callerUser) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders });
  }

  let tripRequestId: string | undefined;

  try {
    const body = await req.json();
    tripRequestId = body.tripRequestId as string;
    if (!tripRequestId) {
      return new Response('missing tripRequestId', { status: 400, headers: corsHeaders });
    }

    // Fetch trip to get user_id and source type for limit routing
    const { data: tripRequest } = await supabase
      .from('trip_requests')
      .select('user_id, created_from')
      .eq('id', tripRequestId)
      .single();

    // BOLA guard: caller must own this trip request
    if (tripRequest && tripRequest.user_id !== callerUser.id) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: corsHeaders });
    }

    if (tripRequest) {
      const isCluster = tripRequest.created_from === 'cluster';

      const usageCheck = await checkAndIncrementUsage(
        supabase,
        tripRequest.user_id,
        isCluster ? 'cluster_trips_generated' : 'trips_generated',
        isCluster ? 'cluster_trips_per_month' : 'trips_per_month',
      );

      if (!usageCheck.allowed) {
        await supabase
          .from('trip_requests')
          .update({ status: 'failed', failure_reason: 'monthly_limit_reached' })
          .eq('id', tripRequestId);

        return new Response(
          JSON.stringify({ blocked: true, reason: usageCheck.reason, tier: usageCheck.tier }),
          { headers: corsHeaders },
        );
      }
    }

    const result = await runOrchestrator(tripRequestId);
    return new Response(JSON.stringify({ ok: true, ...result }), { headers: corsHeaders });
  } catch (err) {
    console.error('[process-trip]', err);
    if (tripRequestId) {
      await supabase
        .from('trip_requests')
        .update({ status: 'failed' })
        .eq('id', tripRequestId);
    }
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: corsHeaders,
    });
  }
});
