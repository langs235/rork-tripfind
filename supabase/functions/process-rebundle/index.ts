// process-rebundle Edge Function
// Handles re-optimization requests from the Budget Dashboard.
// Reads rebundle_requests row (weights + refinement_text) and delegates to
// the shared orchestrator with weight overrides — same pipeline, different scoring.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
import { runOrchestrator } from '../process-trip/orchestrator.ts';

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

  let rebundleId: string | undefined;

  try {
    const body = await req.json();
    rebundleId = body.rebundleId as string;
    if (!rebundleId) {
      return new Response('missing rebundleId', { status: 400, headers: corsHeaders });
    }

    // 1. Load the rebundle_requests row (only columns we actually use)
    const { data: rb, error: rbErr } = await supabase
      .from('rebundle_requests')
      .select('id, trip_request_id, user_id, status, accommodation_weight, transport_weight, activities_weight, refinement_text')
      .eq('id', rebundleId)
      .single();

    if (rbErr || !rb) throw new Error(`Rebundle not found: ${rbErr?.message}`);

    // BOLA guard: caller must own this rebundle request
    if (rb.user_id !== callerUser.id) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: corsHeaders });
    }

    // 2. Atomically claim the rebundle row (idempotency guard)
    const { error: claimErr, count } = await supabase
      .from('rebundle_requests')
      .update({ status: 'processing' })
      .eq('id', rebundleId)
      .eq('status', 'pending');

    if (claimErr) throw claimErr;
    if (count === 0) {
      return new Response(JSON.stringify({ skipped: true }), { headers: corsHeaders });
    }

    // 3. Reset the parent trip_requests row to pending so the orchestrator
    //    can claim it again and write fresh bundles.
    await supabase
      .from('trip_requests')
      .update({ status: 'pending_inventory' })
      .eq('id', rb.trip_request_id);

    // 4. Delete old bundles for this trip so results screen shows fresh ones.
    //    This happens AFTER step 3 — if the orchestrator fails, step 5 marks
    //    rebundle 'failed' and the trip_request stays in pending_inventory,
    //    allowing the n8n polling fallback to retry the generation.
    await supabase
      .from('trip_bundles')
      .delete()
      .eq('trip_request_id', rb.trip_request_id);

    // 5. Run the shared orchestrator with rebundle weight + refinement overrides
    const result = await runOrchestrator(rb.trip_request_id as string, {
      rebundleWeights: {
        accommodation: rb.accommodation_weight as number,
        transport:     rb.transport_weight as number,
        activities:    rb.activities_weight as number,
      },
      rebundleRefinement: (rb.refinement_text as string) ?? null,
    });

    // 6. Mark rebundle completed
    await supabase
      .from('rebundle_requests')
      .update({ status: 'completed' })
      .eq('id', rebundleId);

    return new Response(JSON.stringify({ ok: true, ...result }), { headers: corsHeaders });
  } catch (err) {
    console.error('[process-rebundle]', err);
    if (rebundleId) {
      await supabase
        .from('rebundle_requests')
        .update({ status: 'failed' })
        .eq('id', rebundleId);
    }
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: corsHeaders,
    });
  }
});
