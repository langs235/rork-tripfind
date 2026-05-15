import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Anthropic from 'https://esm.sh/@anthropic-ai/sdk'

const sb = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

const anthropic = new Anthropic({
  apiKey: Deno.env.get('ANTHROPIC_API_KEY')!,
})

const WHITELISTED_USER_IDS = [
  'bed9f095-9e1c-4be2-b96a-29684a9795c9',
]

Deno.serve(async (req) => {
  try {
    const {
      user_id,
      destination_name,
      destination_city,
      destination_country,
      destination_lat,
      destination_lng,
      location_confidence,
      media_input_id,
      user_budget_eur,
      user_travel_group,
      user_home_city,
    } = await req.json()

    if (!user_id || !destination_name || !destination_country) {
      return response({ error: 'Missing required fields' }, 400)
    }

    // Credit check — skipped for whitelisted users
    if (!WHITELISTED_USER_IDS.includes(user_id)) {
      const creditCheck = await checkAndIncrementUsage(
        user_id,
        'reality_checks_used',
        'reality_checks_per_month',
      )
      if (!creditCheck.allowed) {
        return response({ error: 'monthly_limit_reached', tier: creditCheck.tier })
      }
    }

    const result = await runRealityCheck({
      destination_name,
      destination_city: destination_city || null,
      destination_country,
      destination_lat: destination_lat || null,
      destination_lng: destination_lng || null,
      user_budget_eur: user_budget_eur || 1500,
      user_travel_group: user_travel_group || 'couple',
      user_home_city: user_home_city || 'Central Europe',
    })

    const { data: saved, error: saveError } = await sb
      .from('reality_checks')
      .insert({
        user_id,
        media_input_id: media_input_id || null,
        destination_name,
        destination_city: destination_city || null,
        destination_country,
        destination_lat: destination_lat || null,
        destination_lng: destination_lng || null,
        location_confidence: location_confidence || null,
        reality_score: result.reality_score,
        category: result.category,
        price_score: result.price_score,
        logistics_score: result.logistics_score,
        timing_score: result.timing_score,
        season_score: result.season_score,
        vibe_score: result.vibe_score,
        estimated_min_price: result.estimated_min_price,
        estimated_max_price: result.estimated_max_price,
        cost_breakdown: result.cost_breakdown,
        best_trip_format: result.best_trip_format,
        logistics_summary: result.logistics_summary,
        smart_version: result.smart_version,
        alternatives: result.alternatives,
        credit_spent: true,
      })
      .select()
      .single()

    if (saveError) throw saveError

    return response({ success: true, reality_check: saved })
  } catch (err) {
    console.error('[process-reality-check]', err)
    return response({ error: String(err) }, 500)
  }
})

// ─── Reality Check Logic ───────────────────────────────────────────────────────

async function runRealityCheck(params: {
  destination_name: string
  destination_city: string | null
  destination_country: string
  destination_lat: number | null
  destination_lng: number | null
  user_budget_eur: number
  user_travel_group: string
  user_home_city: string
}): Promise<RealityCheckResult> {
  const prompt = `You are TripFind's Reality Check engine. Analyse this travel destination and return a structured reality assessment.

Destination: ${params.destination_name}, ${params.destination_country}
User's budget: €${params.user_budget_eur} total per person
Travel group: ${params.user_travel_group}
User's home city: ${params.user_home_city}

Return ONLY a JSON object with this exact structure. No preamble, no explanation, just JSON:

{
  "reality_score": <integer 0-100>,
  "category": "<idea|almost|doable>",
  "price_score": <integer 0-100>,
  "logistics_score": <integer 0-100>,
  "timing_score": <integer 0-100>,
  "season_score": <integer 0-100>,
  "vibe_score": <integer 0-100>,
  "estimated_min_price": <integer EUR per person>,
  "estimated_max_price": <integer EUR per person>,
  "cost_breakdown": {
    "transport": <integer EUR>,
    "accommodation": <integer EUR>,
    "food": <integer EUR>,
    "activities": <integer EUR>,
    "buffer": <integer EUR>
  },
  "best_trip_format": "<short string, e.g. Best as a 3-day long weekend>",
  "logistics_summary": "<Easy|Medium|Hard>",
  "smart_version": "<one sentence cheaper alternative, or null>",
  "alternatives": [
    {
      "name": "<destination name>",
      "reason": "<one short sentence why>",
      "estimated_price": <integer EUR per person>
    }
  ]
}

Score bands:
- 0-49  = idea    (category: "idea")
- 50-74 = almost  (category: "almost")
- 75-100 = doable (category: "doable")

Score weights:
- price_score: 35% (does budget cover realistic costs?)
- logistics_score: 20% (how hard to get there?)
- timing_score: 20% (is current timing good?)
- season_score: 10% (is current season suitable?)
- vibe_score: 15% (general appeal)

reality_score = weighted average of all component scores.
Provide exactly 2-3 alternatives. Keep all text fields short and direct.`

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Claude did not return valid JSON')

  const result = JSON.parse(jsonMatch[0]) as RealityCheckResult

  // Enforce category matches score
  if (result.reality_score >= 75) result.category = 'doable'
  else if (result.reality_score >= 50) result.category = 'almost'
  else result.category = 'idea'

  return result
}

// ─── Credit Check ──────────────────────────────────────────────────────────────

const TIER_LIMITS: Record<string, Record<string, number | null>> = {
  free: { reality_checks_per_month: 2 },
  basic: { reality_checks_per_month: 20 },
  premium: { reality_checks_per_month: null },
}

async function checkAndIncrementUsage(
  userId: string,
  usageField: string,
  limitField: string,
): Promise<{ allowed: boolean; tier: string }> {
  const { data: sub } = await sb
    .from('user_subscriptions')
    .select('tier')
    .eq('user_id', userId)
    .maybeSingle()

  const tier = sub?.tier || 'free'
  const limit = TIER_LIMITS[tier]?.[limitField]

  if (limit === null) {
    await incrementUsage(userId, usageField)
    return { allowed: true, tier }
  }

  const month = getCurrentMonth()
  const { data: usage } = await sb
    .from('user_monthly_usage')
    .select(usageField)
    .eq('user_id', userId)
    .eq('usage_month', month)
    .maybeSingle()

  const current = ((usage as Record<string, number> | null)?.[usageField]) ?? 0

  if (current >= (limit as number)) {
    return { allowed: false, tier }
  }

  await incrementUsage(userId, usageField)
  return { allowed: true, tier }
}

async function incrementUsage(userId: string, field: string): Promise<void> {
  const month = getCurrentMonth()
  await sb.rpc('increment_usage', {
    p_user_id: userId,
    p_month: month,
    p_field: field,
  })
}

function getCurrentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

// ─── Types ─────────────────────────────────────────────────────────────────────

interface RealityCheckResult {
  reality_score: number
  category: 'idea' | 'almost' | 'doable'
  price_score: number
  logistics_score: number
  timing_score: number
  season_score: number
  vibe_score: number
  estimated_min_price: number
  estimated_max_price: number
  cost_breakdown: {
    transport: number
    accommodation: number
    food: number
    activities: number
    buffer: number
  }
  best_trip_format: string
  logistics_summary: string
  smart_version: string | null
  alternatives: Array<{
    name: string
    reason: string
    estimated_price: number
  }>
}

// ─── Helper ────────────────────────────────────────────────────────────────────

function response(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}
