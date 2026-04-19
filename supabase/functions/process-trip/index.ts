// process-trip Edge Function — slim entrypoint. v2
// All orchestration logic lives in orchestrator.ts and its sub-modules.
// n8n remains active as a 1-minute polling fallback for any rows this misses.

import { corsHeaders } from '../_shared/cors.ts';
import { runOrchestrator } from './orchestrator.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  let tripRequestId: string | undefined;

  try {
    const body = await req.json();
    tripRequestId = body.tripRequestId as string;
    if (!tripRequestId) {
      return new Response('missing tripRequestId', { status: 400, headers: corsHeaders });
    }

    const result = await runOrchestrator(tripRequestId);
    return new Response(JSON.stringify({ ok: true, ...result }), { headers: corsHeaders });
  } catch (err) {
    console.error('[process-trip]', err);
    // Mark trip failed if we know the ID
    if (tripRequestId) {
      const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
      const sb = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      );
      await sb.from('trip_requests').update({ status: 'failed' }).eq('id', tripRequestId);
    }
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: corsHeaders,
    });
  }
});
