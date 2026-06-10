// Supabase Edge Function: process-location
// Translates the "Location Discovery" n8n workflow.
// Called directly from the app after a media_inputs row is inserted.
// n8n remains active as a 1-minute fallback for any records this misses.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
import { callClaude, parseJsonResponse } from '../_shared/claude.ts';
import { checkAndIncrementUsage } from '../_shared/usageGuard.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  // Verify caller JWT
  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.replace('Bearer ', '');
  if (!token) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders });
  }
  const { data: { user: callerUser }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !callerUser) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders });
  }

  let mediaId: string | undefined;

  try {
    const body = await req.json();
    mediaId = body.mediaId as string;
    if (!mediaId) return new Response('missing mediaId', { status: 400, headers: corsHeaders });

    // Fetch media row
    const { data: media, error: fetchErr } = await supabase
      .from('media_inputs')
      .select('*')
      .eq('id', mediaId)
      .single();

    if (fetchErr || !media) {
      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: corsHeaders });
    }

    // BOLA guard — caller must own this media input
    if (media.user_id !== callerUser.id) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: corsHeaders });
    }

    // Atomic claim — only proceed if still pending
    const { error: claimErr, count } = await supabase
      .from('media_inputs')
      .update({ processing_status: 'processing' })
      .eq('id', mediaId)
      .eq('processing_status', 'pending');

    if (claimErr) throw claimErr;
    if (count === 0) {
      // Already claimed by n8n or another invocation — that's fine
      return new Response(JSON.stringify({ skipped: true }), { headers: corsHeaders });
    }

    // Server-side usage limit check (enforced even if frontend is bypassed)
    const usageCheck = await checkAndIncrementUsage(
      supabase,
      media.user_id,
      'detections_used',
      'detections_per_month',
    );

    if (!usageCheck.allowed) {
      await markFailed(mediaId);
      return new Response(
        JSON.stringify({ blocked: true, reason: usageCheck.reason, tier: usageCheck.tier }),
        { status: 402, headers: corsHeaders },
      );
    }

    // Validate URL
    if (!media.source_url?.startsWith('https://')) {
      await markFailed(mediaId);
      return new Response('invalid source_url', { status: 422, headers: corsHeaders });
    }

    let requestBody: object;

    if (media.type === 'tiktok') {
      // Fetch oEmbed thumbnail
      const oembedUrl = media.source_url.includes('instagram')
        ? `https://www.instagram.com/oembed/?url=${encodeURIComponent(media.source_url)}`
        : `https://www.tiktok.com/oembed?url=${encodeURIComponent(media.source_url)}`;

      const oembedRes = await fetch(oembedUrl);
      if (!oembedRes.ok) {
        await markFailed(mediaId);
        throw new Error(`oEmbed failed: ${oembedRes.status}`);
      }
      const oembed = await oembedRes.json();
      if (!oembed.thumbnail_url) {
        await markFailed(mediaId);
        throw new Error('No thumbnail_url in oEmbed response');
      }

      const prompt = `You are a world-class travel location detective. Analyze this video thumbnail and identify the exact travel destination shown.\n\nReturn ONLY a JSON object with this exact structure:\n{\n  "place_name": "specific landmark or place name",\n  "city": "city or region name",\n  "country": "country name",\n  "confidence": 0.95,\n  "detection_status": "completed",\n  "reasoning": "brief explanation of visual clues",\n  "signal_types": ["architecture", "landscape"],\n  "alternative_locations": ["Alternative City, Country"]\n}\n\nRules: confidence is 0.0–1.0. detection_status is "completed" if confidence >= 0.7, else "needs_confirmation". No markdown, just JSON.${oembed.title ? `\n\nVideo title: "${oembed.title}"` : ''}`;

      requestBody = {
        model: 'claude-sonnet-4-6',
        max_tokens: 800,
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'url', url: oembed.thumbnail_url } },
            { type: 'text', text: prompt },
          ],
        }],
      };
    } else {
      // Image — inject reference examples for context
      let examplesBlock = '';
      try {
        const examples = media.reference_examples
          ? (typeof media.reference_examples === 'string'
              ? JSON.parse(media.reference_examples)
              : media.reference_examples)
          : [];
        if (Array.isArray(examples) && examples.length > 0) {
          const lines = examples
            .map((e: Record<string, string>) =>
              `- ${e.confirmed_place_name ?? ''}, ${e.confirmed_city ?? ''}, ${e.confirmed_country ?? ''}`)
            .join('\n');
          examplesBlock = `\n\nFor reference, here are recently confirmed detections from this app — use as geographic context if relevant:\n${lines}`;
        }
      } catch { /* best-effort */ }

      const prompt = `You are a world-class travel location detective. Analyze this image carefully and identify the specific travel destination shown.${examplesBlock}\n\nReturn ONLY a JSON object with this exact structure:\n{\n  "place_name": "specific landmark or place name",\n  "city": "city or region name",\n  "country": "country name",\n  "confidence": 0.95,\n  "detection_status": "completed",\n  "reasoning": "brief explanation of visual clues",\n  "signal_types": ["architecture", "landscape"],\n  "alternative_locations": ["Alternative City, Country"]\n}\n\nRules:\n- confidence is a float 0.0–1.0\n- detection_status is "completed" if confidence >= 0.7, otherwise "needs_confirmation"\n- signal_types are visual clues used\n- alternative_locations has 1–2 plausible alternatives if confidence < 0.9, otherwise empty array\n- No markdown, no extra text — just the JSON object.`;

      requestBody = {
        model: 'claude-sonnet-4-6',
        max_tokens: 800,
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'url', url: media.source_url } },
            { type: 'text', text: prompt },
          ],
        }],
      };
    }

    // Call Claude Vision
    const claudeRes = await callClaude(requestBody);
    const result = parseJsonResponse(claudeRes.content[0].text) as Record<string, unknown>;

    const confidenceRaw = result.confidence;
    const confidenceFloat = typeof confidenceRaw === 'number'
      ? confidenceRaw
      : confidenceRaw === 'high' ? 0.9 : confidenceRaw === 'medium' ? 0.65 : 0.4;

    const detectionStatus = (result.detection_status as string)
      ?? (confidenceFloat >= 0.7 ? 'completed' : 'needs_confirmation');

    const detectedPlace = detectionStatus !== 'needs_confirmation'
      ? [result.place_name, result.city, result.country].filter(Boolean).join(', ')
      : null;

    await supabase.from('media_inputs').update({
      processing_status: 'completed',
      detected_place: detectedPlace,
      reasoning: result.reasoning ?? null,
      detection_status: detectionStatus,
      place_name: result.place_name ?? null,
      city: result.city ?? null,
      country: result.country ?? null,
      confidence: confidenceFloat,
      signal_types: result.signal_types ?? null,
      alternative_locations: result.alternative_locations ?? null,
    }).eq('id', mediaId);

    // Back-fill the saved_items placeholder created by the share handler
    const destinationName = [result.place_name, result.city]
      .filter(Boolean).join(', ') || (result.city as string) || 'Unknown';
    const destinationCountry = (result.country as string) || '';
    const clusterKey = destinationCountry.toLowerCase().replace(/\s+/g, '_') || 'unknown';

    await supabase
      .from('saved_items')
      .update({
        destination_name: destinationName,
        destination_country: destinationCountry,
        cluster_key: clusterKey,
        processing_status: detectionStatus === 'completed' ? 'completed' : 'pending',
      })
      .eq('media_input_id', mediaId)
      .eq('processing_status', 'pending');

    return new Response(JSON.stringify({ ok: true, detectionStatus }), { headers: corsHeaders });
  } catch (err) {
    console.error('[process-location]', err);
    if (mediaId) await markFailed(mediaId);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500, headers: corsHeaders });
  }
});

async function markFailed(mediaId: string) {
  await supabase.from('media_inputs').update({
    processing_status: 'failed',
    detection_status: 'failed',
  }).eq('id', mediaId);
}
