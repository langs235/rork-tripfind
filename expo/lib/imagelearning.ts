import { supabase } from './supabase';

export interface ConfirmedExample {
  image_url: string | null;
  confirmed_place_name: string | null;
  confirmed_city: string | null;
  confirmed_country: string | null;
  claude_signal_types: unknown;
}

/**
 * Fetch recent high-confidence confirmed detections to use as few-shot
 * reference examples in Claude's location detection prompt.
 *
 * Only returns rows where claude_was_correct = true and confidence >= 0.8
 * so that n8n injects only verified, high-quality examples.
 *
 * Never throws — returns [] on any error so it never blocks uploads.
 */
export async function getRecentConfirmedExamples(limit = 5): Promise<ConfirmedExample[]> {
  try {
    const { data, error } = await supabase
      .from('confirmed_detections')
      .select('image_url, confirmed_place_name, confirmed_city, confirmed_country, claude_signal_types')
      .eq('claude_was_correct', true)
      .gte('claude_confidence', 0.8)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) return [];
    return data as ConfirmedExample[];
  } catch {
    return [];
  }
}
