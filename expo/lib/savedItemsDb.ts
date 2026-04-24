import { supabase } from '@/lib/supabase';

export interface SavedItem {
  id: string;
  user_id: string;
  trip_bundle_id: string | null;
  trip_request_id: string | null;
  destination_name: string;
  destination_country: string;
  destination_lat: number | null;
  destination_lng: number | null;
  destination_emoji: string | null;
  trip_title: string | null;
  trip_summary: string | null;
  total_price_eur: number | null;
  bundle_type: string | null;
  transport_title: string | null;
  stay_title: string | null;
  cover_image_url: string | null;
  cluster_key: string | null;
  saved_at: string;
  notes: string | null;
}

export interface Cluster {
  cluster_key: string;
  destination_name: string;
  destination_country: string;
  destination_emoji: string;
  items: SavedItem[];
  count: number;
  latest_saved_at: string;
}

const COUNTRY_EMOJI: Record<string, string> = {
  'Italy': '🇮🇹', 'France': '🇫🇷', 'Spain': '🇪🇸',
  'Greece': '🇬🇷', 'Croatia': '🇭🇷', 'Portugal': '🇵🇹',
  'Germany': '🇩🇪', 'Austria': '🇦🇹', 'Switzerland': '🇨🇭',
  'Netherlands': '🇳🇱', 'Belgium': '🇧🇪', 'Norway': '🇳🇴',
  'Sweden': '🇸🇪', 'Denmark': '🇩🇰', 'Finland': '🇫🇮',
  'Japan': '🇯🇵', 'Thailand': '🇹🇭', 'Indonesia': '🇮🇩',
  'Turkey': '🇹🇷', 'Morocco': '🇲🇦', 'Egypt': '🇪🇬',
  'United Kingdom': '🇬🇧', 'Ireland': '🇮🇪',
  'Czech Republic': '🇨🇿', 'Hungary': '🇭🇺', 'Poland': '🇵🇱',
  'Slovenia': '🇸🇮', 'Serbia': '🇷🇸', 'Romania': '🇷🇴',
  'Bulgaria': '🇧🇬', 'Estonia': '🇪🇪', 'Latvia': '🇱🇻',
  'Lithuania': '🇱🇹', 'Iceland': '🇮🇸', 'Malta': '🇲🇹',
  'Cyprus': '🇨🇾', 'Albania': '🇦🇱', 'Montenegro': '🇲🇪',
  'United States': '🇺🇸', 'Mexico': '🇲🇽', 'Canada': '🇨🇦',
  'Brazil': '🇧🇷', 'Argentina': '🇦🇷', 'Colombia': '🇨🇴',
  'Australia': '🇦🇺', 'New Zealand': '🇳🇿', 'South Africa': '🇿🇦',
  'Kenya': '🇰🇪', 'Tanzania': '🇹🇿', 'UAE': '🇦🇪',
  'India': '🇮🇳', 'Vietnam': '🇻🇳', 'Cambodia': '🇰🇭',
  'Singapore': '🇸🇬', 'Malaysia': '🇲🇾', 'Philippines': '🇵🇭',
  'South Korea': '🇰🇷', 'Taiwan': '🇹🇼', 'China': '🇨🇳',
};

export function getCountryEmoji(country: string): string {
  return COUNTRY_EMOJI[country] ?? '🌍';
}

export async function isBundleSaved(userId: string, bundleId: string): Promise<boolean> {
  const { data } = await supabase
    .from('saved_items')
    .select('id')
    .eq('user_id', userId)
    .eq('trip_bundle_id', bundleId)
    .maybeSingle();
  return !!data;
}

export async function saveBundleToSupabase(
  userId: string,
  bundle: {
    id: string;
    trip_request_id?: string | null;
    destination_name: string;
    destination_country: string;
    destination_lat?: number | null;
    destination_lng?: number | null;
    trip_title?: string | null;
    trip_summary?: string | null;
    total_price_eur?: number | null;
    bundle_type?: string | null;
    transport_title?: string | null;
    stay_title?: string | null;
  }
): Promise<SavedItem> {
  const clusterKey = bundle.destination_country.toLowerCase().replace(/\s+/g, '_');
  const emoji = getCountryEmoji(bundle.destination_country);

  const { data, error } = await supabase
    .from('saved_items')
    .insert({
      user_id: userId,
      trip_bundle_id: bundle.id,
      trip_request_id: bundle.trip_request_id ?? null,
      destination_name: bundle.destination_name,
      destination_country: bundle.destination_country,
      destination_lat: bundle.destination_lat ?? null,
      destination_lng: bundle.destination_lng ?? null,
      destination_emoji: emoji,
      trip_title: bundle.trip_title ?? null,
      trip_summary: bundle.trip_summary ?? null,
      total_price_eur: bundle.total_price_eur ?? null,
      bundle_type: bundle.bundle_type ?? null,
      transport_title: bundle.transport_title ?? null,
      stay_title: bundle.stay_title ?? null,
      cover_image_url: null,
      cluster_key: clusterKey,
    })
    .select()
    .single();

  if (error) throw error;
  return data as SavedItem;
}

export async function fetchSavedItems(userId: string): Promise<SavedItem[]> {
  const { data, error } = await supabase
    .from('saved_items')
    .select('*')
    .eq('user_id', userId)
    .order('saved_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as SavedItem[];
}

export function groupByCluster(items: SavedItem[]): Cluster[] {
  const map: Record<string, SavedItem[]> = {};
  for (const item of items) {
    const key = item.cluster_key ?? 'other';
    if (!map[key]) map[key] = [];
    map[key].push(item);
  }
  return Object.entries(map)
    .map(([key, clusterItems]) => ({
      cluster_key: key,
      destination_name: clusterItems[0].destination_name,
      destination_country: clusterItems[0].destination_country,
      destination_emoji: clusterItems[0].destination_emoji ?? '🌍',
      items: clusterItems,
      count: clusterItems.length,
      latest_saved_at: clusterItems[0].saved_at,
    }))
    .sort((a, b) => b.count - a.count);
}
