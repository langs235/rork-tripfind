import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Anthropic from 'https://esm.sh/@anthropic-ai/sdk'

const sb = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
)

const anthropic = new Anthropic({
  apiKey: Deno.env.get('ANTHROPIC_API_KEY')!,
})

// L1: Keep in sync with expo/lib/tierLimits.ts WHITELISTED_USER_IDS
const WHITELISTED_USER_IDS = [
  'bed9f095-9e1c-4be2-b96a-29684a9795c9',
]

// L1: Keep in sync with expo/lib/tierLimits.ts TIER_LIMITS.reality_checks_per_month
const TIER_LIMITS: Record<string, number | null> = {
  free: 2,
  basic: 20,
  premium: null,
}

// L5: CORS headers — required for web build
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // L5: Handle OPTIONS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  try {
    // C1: Extract user from JWT — never trust user_id from request body
    const authHeader = req.headers.get('Authorization') ?? ''
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await sb.auth.getUser(token)
    if (authError || !user) return response({ error: 'Unauthorized' }, 401)
    const user_id = user.id

    const {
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

    if (!destination_name || !destination_country) {
      return response({ error: 'Missing required fields' }, 400)
    }

    const isWhitelisted = WHITELISTED_USER_IDS.includes(user_id)

    // Fetch tier once — reused for soft check and final atomic claim
    let tier = 'free'
    let monthlyLimit: number | null = TIER_LIMITS.free

    if (!isWhitelisted) {
      const { data: sub } = await sb
        .from('user_subscriptions')
        .select('tier')
        .eq('user_id', user_id)
        .maybeSingle()
      tier = sub?.tier || 'free'
      monthlyLimit = TIER_LIMITS[tier] ?? 2
    }

    // C3 step 1: Soft read-only check — fast rejection before paying Claude cost
    if (!isWhitelisted && monthlyLimit !== null) {
      const month = getCurrentMonth()
      const { data: usageRow } = await sb
        .from('user_monthly_usage')
        .select('reality_checks_used')
        .eq('user_id', user_id)
        .eq('usage_month', month)
        .maybeSingle()
      const currentUsed =
        (usageRow as { reality_checks_used: number } | null)?.reality_checks_used ?? 0
      if (currentUsed >= monthlyLimit) {
        return response({ error: 'monthly_limit_reached', tier })
      }
    }

    // C3 step 2: Run Claude — credit NOT yet charged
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

    // C3 step 3: Save to DB — credit still NOT charged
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

    // C3 step 4 + C2: Atomically claim credit ONLY after both Claude and DB succeeded
    if (!isWhitelisted) {
      let creditClaimed = true

      if (monthlyLimit === null) {
        // Unlimited tier — just record usage
        await incrementUsage(user_id, 'reality_checks_used')
      } else {
        // C2: Atomic RPC prevents two concurrent requests both claiming the last slot
        creditClaimed = await claimCreditAtomic(user_id, monthlyLimit)
      }

      if (!creditClaimed) {
        // Extremely rare: concurrent request used the last slot while Claude was running.
        // Undo the DB insert to keep data consistent with actual usage.
        await sb.from('reality_checks').delete().eq('id', (saved as { id: string }).id)
        return response({ error: 'monthly_limit_reached', tier })
      }
    }

    return response({ success: true, reality_check: saved })
  } catch (err) {
    console.error('[process-reality-check]', err)
    return response({ error: String(err) }, 500)
  }
})

// ─── Credit Helpers ────────────────────────────────────────────────────────────

// C2: Atomically claim one credit — returns false if limit already reached
async function claimCreditAtomic(userId: string, limit: number): Promise<boolean> {
  const { data, error } = await sb.rpc('claim_reality_check_credit', {
    p_user_id: userId,
    p_month: getCurrentMonth(),
    p_limit: limit,
  })
  // H2: Surface RPC errors instead of swallowing them
  if (error) throw new Error(`Credit claim RPC failed: ${error.message}`)
  return Boolean(data)
}

// H2: Check and surface the error from increment_usage RPC
async function incrementUsage(userId: string, field: string): Promise<void> {
  const { error } = await sb.rpc('increment_usage', {
    p_user_id: userId,
    p_month: getCurrentMonth(),
    p_field: field,
  })
  if (error) throw new Error(`Usage increment failed: ${error.message}`)
}

function getCurrentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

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

Return ONLY a valid JSON object. No preamble, no explanation, no markdown fences. Start with { and end with }.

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
  "smart_version": <JSON null or "one sentence cheaper alternative">,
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

Score weights: price_score 35%, logistics_score 20%, timing_score 20%, season_score 10%, vibe_score 15%.
reality_score = weighted average of component scores.
Provide exactly 2-3 alternatives.
smart_version MUST be JSON null (not the string "null") when not applicable.`

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Claude did not return valid JSON')

  const result = JSON.parse(jsonMatch[0]) as RealityCheckResult

  // Enforce category is consistent with score regardless of what Claude returned
  if (result.reality_score >= 75) result.category = 'doable'
  else if (result.reality_score >= 50) result.category = 'almost'
  else result.category = 'idea'

  // M3: Normalise smart_version — Claude sometimes returns the string "null"
  if (result.smart_version === 'null' || result.smart_version === '') {
    result.smart_version = null
  }

  return result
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
    // L5: CORS headers on every response
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
  })
}
