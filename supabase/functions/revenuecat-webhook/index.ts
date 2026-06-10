import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { createHmac } from 'https://deno.land/std@0.177.0/node/crypto.ts';

const PRODUCT_TO_TIER: Record<string, 'basic' | 'premium'> = {
  // iOS product IDs (from App Store Connect)
  'com.tripfind.basic_monthly': 'basic',
  'com.tripfind.premium_monthly': 'premium',
  'com.tripfind.basic_yearly': 'basic',
  'com.tripfind.premium_yearly': 'premium',
  // Android product IDs (from Google Play Console)
  'tripfind_basic_monthly': 'basic',
  'tripfind_premium_monthly': 'premium',
  'tripfind_basic_yearly': 'basic',
  'tripfind_premium_yearly': 'premium',
  // RevenueCat entitlement identifiers (fallback)
  'basic': 'basic',
  'premium': 'premium',
};

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    const body = await req.text();

    const signature = req.headers.get('X-RevenueCat-Signature');
    const secret = Deno.env.get('REVENUECAT_WEBHOOK_SECRET');

    if (!secret) {
      console.error('[revenuecat-webhook] REVENUECAT_WEBHOOK_SECRET is not configured');
      return new Response('Webhook secret not configured', { status: 500 });
    }

    const isValid = verifySignature(body, signature, secret);
    if (!isValid) {
      console.error('[revenuecat-webhook] Invalid signature');
      return new Response('Unauthorized', { status: 401 });
    }

    const event = JSON.parse(body);
    const eventType = event?.event?.type as string | undefined;
    const eventData = event?.event;

    console.log(`[revenuecat-webhook] Received event: ${eventType}`);

    const sb = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const appUserId = eventData?.app_user_id as string | undefined;
    if (!appUserId) {
      console.error('[revenuecat-webhook] No app_user_id in event');
      return ok({ skipped: 'no app_user_id' });
    }

    switch (eventType) {

      case 'INITIAL_PURCHASE':
      case 'RENEWAL':
      case 'UNCANCELLATION': {
        const productId = eventData?.product_id as string;
        const tier = PRODUCT_TO_TIER[productId] ?? 'basic';
        const expiresAt = eventData?.expiration_at_ms
          ? new Date(eventData.expiration_at_ms as number).toISOString()
          : null;
        await updateSubscription(sb, appUserId, tier, expiresAt);
        console.log(`[revenuecat-webhook] Upgraded ${appUserId} to ${tier}`);
        break;
      }

      case 'PRODUCT_CHANGE': {
        const newProductId = (eventData?.new_product_id ?? eventData?.product_id) as string;
        const tier = PRODUCT_TO_TIER[newProductId] ?? 'basic';
        const expiresAt = eventData?.expiration_at_ms
          ? new Date(eventData.expiration_at_ms as number).toISOString()
          : null;
        await updateSubscription(sb, appUserId, tier, expiresAt);
        console.log(`[revenuecat-webhook] Plan changed for ${appUserId} to ${tier}`);
        break;
      }

      case 'CANCELLATION': {
        // Subscription still active until expiry — EXPIRATION event triggers downgrade.
        console.log(`[revenuecat-webhook] Cancelled for ${appUserId} — keeping tier until expiry`);
        break;
      }

      case 'EXPIRATION':
      case 'BILLING_ISSUE': {
        await updateSubscription(sb, appUserId, 'free', null);
        console.log(`[revenuecat-webhook] Downgraded ${appUserId} to free`);
        break;
      }

      case 'TRANSFER': {
        const fromUserId = eventData?.transferred_from?.[0] as string | undefined;
        const toUserId = eventData?.transferred_to?.[0] as string | undefined;
        const productId = eventData?.product_id as string;
        const tier = PRODUCT_TO_TIER[productId] ?? 'basic';
        if (fromUserId) await updateSubscription(sb, fromUserId, 'free', null);
        if (toUserId) await updateSubscription(sb, toUserId, tier, null);
        break;
      }

      case 'SUBSCRIBER_ALIAS': {
        console.log(`[revenuecat-webhook] Alias event for ${appUserId} — no action needed`);
        break;
      }

      default: {
        console.log(`[revenuecat-webhook] Unhandled event type: ${eventType}`);
      }
    }

    return ok({ received: true, event_type: eventType });

  } catch (err) {
    console.error('[revenuecat-webhook] Error:', err);
    // Return 200 to prevent RevenueCat from retrying indefinitely.
    return ok({ error: String(err) });
  }
});

async function updateSubscription(
  sb: ReturnType<typeof createClient>,
  userId: string,
  tier: 'free' | 'basic' | 'premium',
  expiresAt: string | null,
): Promise<void> {
  const { error } = await sb
    .from('user_subscriptions')
    .upsert(
      { user_id: userId, tier, expires_at: expiresAt, updated_at: new Date().toISOString() },
      { onConflict: 'user_id' },
    );
  if (error) {
    console.error('[revenuecat-webhook] DB update failed:', error);
    throw error;
  }
}

function verifySignature(body: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  try {
    const hmac = createHmac('sha256', secret);
    hmac.update(body);
    const expected = hmac.digest('hex');
    return signature === expected;
  } catch {
    return false;
  }
}

function ok(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
