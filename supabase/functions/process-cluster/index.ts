// process-cluster: fired by Supabase webhook on every saved_items INSERT.
// Upserts the clusters row, checks thresholds, sends push notifications,
// and triggers synthetic trip generation when a cluster becomes trip-ready.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { generateTrip } from '../_shared/generateTrip.ts';

const ALMOST_READY = 3;
const TRIP_READY = 5;

// Statuses that must not be overwritten by a new save-count upsert.
const LOCKED_STATUSES = ['generating', 'generated', 'failed'];

Deno.serve(async (req) => {
  try {
    const payload = await req.json();
    const savedItem = payload.record;

    if (!savedItem?.user_id || !savedItem?.cluster_key) {
      return ok({ skipped: 'missing fields' });
    }

    const sb = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { cluster, previousStatus } = await upsertCluster(sb, savedItem);

    // "Almost ready" notification: fires exactly once, when count first hits 3.
    if (cluster.save_count === ALMOST_READY && previousStatus === 'building') {
      await sendPush(sb, cluster.user_id, {
        title: `${cluster.destination_emoji ?? '🌍'} Almost there!`,
        body: `Save ${TRIP_READY - cluster.save_count} more ${cluster.destination_country} trips to unlock your personalized itinerary.`,
        data: { screen: 'SavedTrips', cluster_key: cluster.cluster_key },
      });
    }

    // "Trip ready" notification + generation: fires once when count first hits 5.
    if (cluster.save_count >= TRIP_READY && cluster.status === 'ready' && !cluster.notification_sent_at) {
      await sendPush(sb, cluster.user_id, {
        title: `${cluster.destination_emoji ?? '🌍'} ${cluster.destination_country} is trip ready!`,
        body: `You've saved ${cluster.save_count} trips. We're building your personalized itinerary now.`,
        data: { screen: 'SavedTrips', cluster_key: cluster.cluster_key },
      });
      await sb.from('clusters')
        .update({ notification_sent_at: new Date().toISOString() })
        .eq('id', cluster.id);

      await triggerGeneration(sb, cluster);
    }

    return ok({ cluster });
  } catch (err) {
    console.error('[process-cluster]', err);
    return ok({ error: String(err) }); // always 200 to stop webhook retries
  }
});

// ── Cluster upsert ────────────────────────────────────────────────────────────

async function upsertCluster(
  sb: ReturnType<typeof createClient>,
  savedItem: Record<string, unknown>,
): Promise<{ cluster: Record<string, unknown>; previousStatus: string }> {
  // Fetch existing cluster to avoid overwriting a locked status.
  const { data: existing } = await sb
    .from('clusters')
    .select('status')
    .eq('user_id', savedItem.user_id)
    .eq('cluster_key', savedItem.cluster_key)
    .maybeSingle();

  const previousStatus = (existing?.status as string) ?? 'building';

  // Count all saves for this user+cluster (source of truth).
  const { count } = await sb
    .from('saved_items')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', savedItem.user_id)
    .eq('cluster_key', savedItem.cluster_key);

  const saveCount = count ?? 1;

  // Only advance status; never regress a locked status.
  const derivedStatus = deriveStatus(saveCount);
  const newStatus = existing && LOCKED_STATUSES.includes(existing.status)
    ? existing.status
    : derivedStatus;

  const { data: cluster, error } = await sb
    .from('clusters')
    .upsert(
      {
        user_id: savedItem.user_id,
        cluster_key: savedItem.cluster_key,
        destination_name: savedItem.destination_name,
        destination_country: savedItem.destination_country,
        destination_emoji: savedItem.destination_emoji,
        destination_lat: savedItem.destination_lat ?? null,
        destination_lng: savedItem.destination_lng ?? null,
        save_count: saveCount,
        status: newStatus,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,cluster_key', ignoreDuplicates: false },
    )
    .select()
    .single();

  if (error) throw error;
  return { cluster: cluster as Record<string, unknown>, previousStatus };
}

function deriveStatus(count: number): string {
  if (count < ALMOST_READY) return 'building';
  if (count < TRIP_READY) return 'almost';
  return 'ready';
}

// ── Trip generation ───────────────────────────────────────────────────────────

async function triggerGeneration(
  sb: ReturnType<typeof createClient>,
  cluster: Record<string, unknown>,
): Promise<void> {
  await sb.from('clusters')
    .update({ status: 'generating', updated_at: new Date().toISOString() })
    .eq('id', cluster.id);

  try {
    const { data: savedItems } = await sb
      .from('saved_items')
      .select('*')
      .eq('user_id', cluster.user_id)
      .eq('cluster_key', cluster.cluster_key)
      .order('saved_at', { ascending: false })
      .limit(10);

    if (!savedItems?.length) throw new Error('No saved items found');

    // Borrow preferences from the most recent linked trip_request.
    const refTripId = savedItems.find((i) => i.trip_request_id)?.trip_request_id;
    let prefs: Record<string, unknown> | null = null;
    if (refTripId) {
      const { data } = await sb.from('trip_requests').select('*').eq('id', refTripId).single();
      prefs = data;
    }

    const synthetic = buildSyntheticRequest(cluster, savedItems, prefs);

    const { data: newTrip, error } = await sb
      .from('trip_requests')
      .insert(synthetic)
      .select()
      .single();

    if (error) throw error;

    await sb.from('clusters')
      .update({ generated_trip_request_id: newTrip.id, updated_at: new Date().toISOString() })
      .eq('id', cluster.id);

    const result = await generateTrip({
      tripRequestId: newTrip.id,
      userId: cluster.user_id as string,
      supabaseServiceClient: sb,
    });

    if (!result.success) {
      throw new Error(result.error ?? 'trip generation failed');
    }

    await sb.from('clusters')
      .update({ status: 'generated', updated_at: new Date().toISOString() })
      .eq('id', cluster.id);
  } catch (err) {
    console.error('[process-cluster] generation failed:', err);
    await sb.from('clusters')
      .update({ status: 'failed', updated_at: new Date().toISOString() })
      .eq('id', cluster.id);
  }
}

function buildSyntheticRequest(
  cluster: Record<string, unknown>,
  savedItems: Record<string, unknown>[],
  prefs: Record<string, unknown> | null,
): Record<string, unknown> {
  const nights = savedItems.length <= 5 ? 4 : savedItems.length <= 10 ? 6 : 8;
  const start = new Date();
  start.setDate(start.getDate() + 30);
  const end = new Date(start);
  end.setDate(end.getDate() + nights);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);

  const savedTitles = savedItems
    .map((i) => i.trip_title || i.destination_name)
    .filter(Boolean)
    .slice(0, 5)
    .join(', ');

  return {
    user_id: cluster.user_id,
    destination_name: cluster.destination_name,
    destination_country: cluster.destination_country,
    destination_lat: cluster.destination_lat ?? null,
    destination_lng: cluster.destination_lng ?? null,
    profile_travel_styles: prefs?.profile_travel_styles ?? ['relaxation', 'culture'],
    profile_budget_per_person: prefs?.profile_budget_per_person ?? 1500,
    profile_usual_trip_duration: prefs?.profile_usual_trip_duration ?? '1 week',
    profile_travel_group: prefs?.profile_travel_group ?? 'couple',
    filter_start_date: fmt(start),
    filter_end_date: fmt(end),
    filter_budget_eur: (prefs?.filter_budget_eur as number) ?? 2000,
    filter_vibe: prefs?.filter_vibe ?? 'relaxation',
    filter_pace: prefs?.filter_pace ?? 'balanced',
    filter_flight_preference: prefs?.filter_flight_preference ?? 'any',
    filter_avoid_early_flights: prefs?.filter_avoid_early_flights ?? false,
    activities_enabled: true,
    departure_airport: prefs?.departure_airport ?? null,
    user_origin_lat: prefs?.user_origin_lat ?? null,
    user_origin_lng: prefs?.user_origin_lng ?? null,
    user_origin_name: prefs?.user_origin_name ?? null,
    status: 'pending_inventory',
    created_from: 'cluster',
    filter_notes: savedTitles
      ? `User has saved trips to: ${savedTitles}. Incorporate these preferences into the itinerary.`
      : null,
  };
}

// ── Push notifications ────────────────────────────────────────────────────────

async function sendPush(
  sb: ReturnType<typeof createClient>,
  userId: unknown,
  notification: { title: string; body: string; data?: Record<string, unknown> },
): Promise<void> {
  const { data } = await sb
    .from('push_tokens')
    .select('token')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!data?.token) return;

  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      to: data.token,
      title: notification.title,
      body: notification.body,
      data: notification.data ?? {},
      sound: 'default',
      badge: 1,
    }),
  });

  if (!res.ok) console.error('[process-cluster] push failed:', await res.text());
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function ok(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
