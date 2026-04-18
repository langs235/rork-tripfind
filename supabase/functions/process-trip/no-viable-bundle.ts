import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import type { UnavailableBundle } from './types.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Writes a single is_unavailable bundle row so the frontend can show a clear
// empty-state with the rejection reason rather than a perpetual loading screen.
export async function writeUnavailableBundle(
  tripRequestId: string,
  destinationName: string,
  destinationCountry: string,
  bundle: UnavailableBundle,
): Promise<void> {
  const { error } = await supabase.from('trip_bundles').insert({
    trip_request_id: tripRequestId,
    bundle_type: bundle.bundleType,
    destination_name: destinationName,
    destination_country: destinationCountry,
    total_price_eur: 0,
    per_person_eur: 0,
    activities_enabled: false,
    activities: [],
    is_unavailable: true,
    unavailable_reason: bundle.unavailableReason,
  });

  if (error) {
    console.error('[no-viable-bundle] insert failed:', error.message);
  }
}
