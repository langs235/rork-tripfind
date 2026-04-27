import { supabase } from '@/lib/supabase';

const SUPABASE_URL = 'https://tbxbmdlndvemiswbhygk.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRieGJtZGxuZHZlbWlzd2JoeWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MTQ4NzMsImV4cCI6MjA4ODM5MDg3M30.lwTd9A5xaMeKi7ASNL3XkcXHudF-BqE2Vfu-BLaejGo';

export type ShareSourceType = 'tiktok' | 'instagram' | 'url';

const TIKTOK_HOSTS = ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'];
const INSTAGRAM_HOSTS = ['instagram.com', 'www.instagram.com', 'instagr.am'];

export function detectSourceType(url: string): ShareSourceType | null {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (TIKTOK_HOSTS.some(h => host === h || host.endsWith('.' + h))) return 'tiktok';
    if (INSTAGRAM_HOSTS.some(h => host === h || host.endsWith('.' + h))) return 'instagram';
    if (url.startsWith('https://')) return 'url';
  } catch { /* invalid URL */ }
  return null;
}

/**
 * Extract the actual social-media URL from an incoming deep link.
 *
 * Handles:
 *   tripfind://share?url=<encoded>  — from iOS share extension
 *   https://tiktok.com/...          — from Android VIEW intent
 *   rork-app://expo-development-client/?... — Expo dev client wrapper
 */
export function extractSharedUrl(incomingUrl: string): string | null {
  try {
    // iOS share extension: tripfind://share?url=<encoded>
    if (incomingUrl.includes('tripfind://share') || incomingUrl.includes('tripfind:///share')) {
      const parsed = new URL(incomingUrl.replace('tripfind://', 'https://x.invalid/'));
      const urlParam = parsed.searchParams.get('url');
      return urlParam ? decodeURIComponent(urlParam) : null;
    }

    // Android VIEW intent — social domain URL passed directly
    if (incomingUrl.startsWith('https://') || incomingUrl.startsWith('http://')) {
      const type = detectSourceType(incomingUrl);
      if (type === 'tiktok' || type === 'instagram') return incomingUrl;
    }

    // Expo dev-client wrapper: exp+<slug>://expo-development-client/?url=<encoded>
    if (incomingUrl.includes('expo-development-client')) {
      const qs = incomingUrl.split('?')[1] ?? '';
      const params = new URLSearchParams(qs);
      const inner = params.get('url');
      if (inner) return extractSharedUrl(decodeURIComponent(inner));
    }
  } catch { /* ignore */ }
  return null;
}

export function isShareableUrl(url: string): boolean {
  const extracted = extractSharedUrl(url);
  if (!extracted) return false;
  return detectSourceType(extracted) !== null;
}

export interface ShareResult {
  mediaId: string;
  savedItemId: string;
}

export async function processSharedUrl(
  rawUrl: string,
  userId: string,
): Promise<ShareResult> {
  const url = extractSharedUrl(rawUrl) ?? rawUrl;
  const sourceType = detectSourceType(url);
  if (!sourceType) throw new Error('Unsupported URL');

  const mediaType = sourceType === 'tiktok' || sourceType === 'instagram' ? 'tiktok' : 'image';

  // Insert media_inputs row
  const { data: media, error: mediaErr } = await supabase
    .from('media_inputs')
    .insert({
      user_id: userId,
      type: mediaType,
      source_url: url,
      processing_status: 'pending',
    })
    .select('id')
    .single();

  if (mediaErr || !media) throw new Error(`Failed to create media: ${mediaErr?.message}`);

  // Insert saved_items placeholder — destination filled after detection
  const { data: saved, error: savedErr } = await supabase
    .from('saved_items')
    .insert({
      user_id: userId,
      destination_name: 'Detecting location...',
      destination_country: '',
      cluster_key: 'pending',
      source_url: url,
      source_type: sourceType,
      media_input_id: media.id,
      processing_status: 'pending',
    })
    .select('id')
    .single();

  if (savedErr || !saved) throw new Error(`Failed to save item: ${savedErr?.message}`);

  // Fire-and-forget: trigger process-location edge function.
  // n8n handles the 1-minute fallback if this call fails.
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData?.session?.access_token ?? SUPABASE_ANON_KEY;

  fetch(`${SUPABASE_URL}/functions/v1/process-location`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ mediaId: media.id }),
  }).catch(() => { /* background call — n8n fallback covers failures */ });

  return { mediaId: media.id, savedItemId: saved.id };
}
