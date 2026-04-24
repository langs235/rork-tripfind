// process-cluster-complete: fired by Supabase webhook on trip_requests UPDATE.
// Marks cluster as 'generated' and sends a "your trip is ready" push notification.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
  try {
    const payload = await req.json();
    const tripRequest = payload.record as Record<string, unknown>;

    // Only handle cluster-generated trips that just completed.
    if (tripRequest.created_from !== 'cluster' || tripRequest.status !== 'completed') {
      return ok({ skipped: 'not a completed cluster trip' });
    }

    const sb = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: cluster } = await sb
      .from('clusters')
      .select('*')
      .eq('generated_trip_request_id', tripRequest.id)
      .maybeSingle();

    if (!cluster) return ok({ skipped: 'cluster not found' });

    await sb.from('clusters')
      .update({ status: 'generated', updated_at: new Date().toISOString() })
      .eq('id', cluster.id);

    // "Your trip is ready" push notification.
    const { data: tokenRow } = await sb
      .from('push_tokens')
      .select('token')
      .eq('user_id', cluster.user_id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (tokenRow?.token) {
      const res = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          to: tokenRow.token,
          title: `${cluster.destination_emoji ?? '🌍'} Your ${cluster.destination_country} trip is ready!`,
          body: 'We built a personalized itinerary from your saved trips. Tap to see it.',
          data: {
            screen: 'SavedTrips',
            cluster_key: cluster.cluster_key,
            trip_request_id: tripRequest.id,
          },
          sound: 'default',
          badge: 1,
        }),
      });
      if (!res.ok) console.error('[process-cluster-complete] push failed:', await res.text());
    }

    return ok({ success: true });
  } catch (err) {
    console.error('[process-cluster-complete]', err);
    return ok({ error: String(err) });
  }
});

function ok(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
