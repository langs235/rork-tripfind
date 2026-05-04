import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

/**
 * Wraps an async fetch in a Supabase-backed cache.
 *
 * @param provider   Provider name stored alongside the record (for observability).
 * @param key        Unique cache key (deterministic from request params).
 * @param ttlSeconds How long the result is valid.
 * @param fetchFn    Called only on a cache miss.
 */
export async function cachedFetch<T>(
  provider: string,
  key: string,
  ttlSeconds: number,
  fetchFn: () => Promise<T>,
): Promise<T> {
  // 1. Check for a live hit
  const { data: hit } = await supabase
    .from('api_cache')
    .select('response, expires_at')
    .eq('cache_key', key)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  if (hit) {
    console.log(`[cache] HIT  provider=${provider} key=${key}`);
    return hit.response as T;
  }

  // 2. Cache miss — call upstream
  console.log(`[cache] MISS provider=${provider} key=${key}`);
  const result = await fetchFn();

  // 3. Await the upsert so Edge Function shutdown doesn't discard the write.
  //    Errors are swallowed — a failed cache write degrades to a cache miss, not a crash.
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000).toISOString();
  try {
    const { error } = await supabase
      .from('api_cache')
      .upsert({ cache_key: key, provider, response: result as object, expires_at: expiresAt });
    if (error) console.warn('[cache] write failed:', error.message);
  } catch (err) {
    console.warn('[cache] write failed:', err);
  }

  return result;
}

/** Build a stable cache key from sorted params. */
export function cacheKey(parts: Record<string, string | number | boolean | null | undefined>): string {
  return Object.entries(parts)
    .filter(([, v]) => v != null)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('|');
}
