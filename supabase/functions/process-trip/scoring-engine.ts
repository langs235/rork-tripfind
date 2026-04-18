import type {
  TripContext,
  TransportOption,
  StayOption,
  ActivityOption,
  ScoreBreakdown,
  ScoredBundle,
  UnavailableBundle,
  BundleResult,
} from './types.ts';

// ─── Dimension helpers ────────────────────────────────────────────────────────

const VIBE_AFFINITY: Record<string, string[]> = {
  relaxation:  ['romance', 'relaxation', 'nature', 'beach'],
  romance:     ['relaxation', 'romance', 'beach'],
  adventure:   ['adventure', 'nature', 'culture'],
  nature:      ['adventure', 'nature', 'relaxation'],
  culture:     ['culture', 'food', 'history'],
  food:        ['food', 'culture'],
  nightlife:   ['nightlife', 'culture'],
  family:      ['family', 'nature', 'adventure'],
};

function dim_vibeAffinity(activity: ActivityOption | null, vibe: string): number {
  if (!activity) return 0.5;
  const cat = activity.category.toLowerCase();
  if (cat === vibe) return 1.0;
  return (VIBE_AFFINITY[vibe] ?? []).includes(cat) ? 0.7 : 0.2;
}

function dim_paceMatch(
  stay: StayOption,
  activity: ActivityOption | null,
  pace: string,
): number {
  if (pace === 'chill') {
    if (!activity) return 1.0;
    if (activity.walking_intensity === 'low') return 0.95;
    if (activity.walking_intensity === 'medium') return 0.6;
    return 0.3;
  }
  if (pace === 'packed') {
    if (!activity) return 0.4;
    if (activity.walking_intensity === 'high') return 1.0;
    if (activity.walking_intensity === 'medium') return 0.75;
    return 0.5;
  }
  // balanced
  if (!activity) return 0.7;
  if (activity.walking_intensity === 'medium') return 1.0;
  return 0.75;
}

function dim_budgetFit(total: number, budget: number): number {
  if (budget <= 0) return 0;
  if (total <= budget) return Math.max(0, 1 - (budget - total) / budget * 0.5);
  // over budget: penalise proportionally
  return Math.max(0, 1 - (total - budget) / budget);
}

function dim_groupMatch(
  activity: ActivityOption | null,
  travelGroup: string | null,
): number {
  if (!activity) return 0.65;
  const cat = activity.category.toLowerCase();
  const group = (travelGroup ?? '').toLowerCase();
  if (group === 'couple'  && (cat === 'romance' || cat === 'relaxation')) return 1.0;
  if (group === 'family'  && (cat === 'family'  || cat === 'nature'))     return 1.0;
  if (group === 'solo'    && (cat === 'adventure'|| cat === 'culture'))   return 0.9;
  if (group === 'friends' && (cat === 'nightlife'|| cat === 'adventure')) return 1.0;
  return 0.65;
}

function dim_mobilityFit(
  activity: ActivityOption | null,
  stay: StayOption,
  mobility: string,
): number {
  if (mobility === 'standard') return 0.9;
  if (mobility === 'walker') {
    // Reward high-walking activities and central stays
    const actBonus = activity?.walking_intensity === 'high' ? 0.1 : 0;
    const stayBonus = stay.walking_minutes_to_centre <= 10 ? 0.05 : 0;
    return Math.min(1.0, 0.85 + actBonus + stayBonus);
  }
  // limited mobility
  if (activity) {
    if (activity.walking_intensity === 'low')    return 1.0;
    if (activity.walking_intensity === 'medium') return 0.6;
    return 0.2; // high walking — bad for limited mobility
  }
  return 0.8;
}

// Hard filter: returns 0 when overnight transport and overnight_ok is false.
function dim_overnightTolerance(
  transport: TransportOption,
  overnightOk: boolean,
): number {
  if (overnightOk) return 1.0;
  const dep = transport.departs_after;
  if (!dep) return 1.0;
  const [h] = dep.split(':').map(Number);
  // Overnight = departs between 22:00 and 05:59
  if (h >= 22 || h < 6) return 0; // hard reject
  return 1.0;
}

// Hard filter: penalise / reject based on flight preference.
function dim_flightPreferenceFit(
  transport: TransportOption,
  flightPref: string | null,
  avoidEarly: boolean,
): number {
  let score = 1.0;

  if (flightPref === 'direct_only' && transport.mode === 'flight' && !transport.is_direct) {
    return 0; // hard reject
  }
  if (flightPref === 'avoid' && transport.mode === 'flight') {
    score *= 0.1; // strongly penalise
  }
  if (flightPref === 'avoid' && transport.mode !== 'flight') {
    score *= 1.1; // minor bonus for ground transport
  }

  if (avoidEarly && transport.departs_after) {
    const [h] = transport.departs_after.split(':').map(Number);
    if (h < 7) return 0; // hard reject early morning
  }

  return Math.min(1.0, score);
}

// Penalise if total travel duration exceeds user's cap.
function dim_travelHoursFit(
  transport: TransportOption,
  maxTravelHours: number | null,
): number {
  if (!maxTravelHours) return 1.0;
  const maxMinutes = maxTravelHours * 60;
  if (transport.duration_minutes <= maxMinutes) return 1.0;
  const overRatio = (transport.duration_minutes - maxMinutes) / maxMinutes;
  return Math.max(0, 1 - overRatio);
}

// Simple seasonality proxy: hotter destinations score better in summer months.
function dim_seasonality(destinationCountry: string, startDate: string | null): number {
  if (!startDate) return 0.8;
  const month = new Date(startDate).getMonth(); // 0-based
  const isSummer = month >= 5 && month <= 8;
  const isWinter = month === 11 || month <= 1;
  const warmCountries = ['spain', 'portugal', 'italy', 'greece', 'croatia', 'turkey', 'cyprus', 'malta'];
  const coldCountries = ['norway', 'sweden', 'finland', 'iceland'];
  const country = destinationCountry.toLowerCase();
  if (warmCountries.some((c) => country.includes(c))) return isSummer ? 1.0 : isWinter ? 0.5 : 0.8;
  if (coldCountries.some((c) => country.includes(c))) return isSummer ? 0.9 : 0.7;
  return 0.8;
}

// ─── Dimension weights ────────────────────────────────────────────────────────

const DEFAULT_WEIGHTS = {
  vibe_affinity:       0.18,
  pace_match:          0.12,
  budget_fit:          0.18,
  group_match:         0.10,
  mobility_fit:        0.10,
  overnight_tolerance: 0.10,
  travel_hours_fit:    0.08,
  flight_preference:   0.08,
  seasonality:         0.06,
};

// ─── Public API ───────────────────────────────────────────────────────────────

interface CandidateTriple {
  transport: TransportOption;
  stay: StayOption;
  activity: ActivityOption | null;
}

function scoreTriple(
  { transport, stay, activity }: CandidateTriple,
  ctx: TripContext,
  weights: typeof DEFAULT_WEIGHTS,
): ScoreBreakdown & { composite: number } {
  const total = transport.price_eur + stay.price_eur + (activity?.price_eur ?? 0);

  const d = {
    vibe_affinity:       dim_vibeAffinity(activity, ctx.vibe),
    pace_match:          dim_paceMatch(stay, activity, ctx.pace),
    budget_fit:          dim_budgetFit(total * ctx.travelerCount, ctx.budgetEur),
    group_match:         dim_groupMatch(activity, ctx.travelGroup),
    mobility_fit:        dim_mobilityFit(activity, stay, ctx.mobility),
    overnight_tolerance: dim_overnightTolerance(transport, ctx.overnightOk),
    travel_hours_fit:    dim_travelHoursFit(transport, ctx.maxTravelHours),
    flight_preference_fit: dim_flightPreferenceFit(transport, ctx.flightPreference, ctx.avoidEarlyFlights),
    seasonality:         dim_seasonality(ctx.destinationCountry, ctx.startDate),
  };

  const composite =
    d.vibe_affinity       * weights.vibe_affinity +
    d.pace_match          * weights.pace_match +
    d.budget_fit          * weights.budget_fit +
    d.group_match         * weights.group_match +
    d.mobility_fit        * weights.mobility_fit +
    d.overnight_tolerance * weights.overnight_tolerance +
    d.travel_hours_fit    * weights.travel_hours_fit +
    d.flight_preference_fit * weights.flight_preference +
    d.seasonality         * weights.seasonality;

  return { ...d, composite: parseFloat(composite.toFixed(4)) };
}

function isHardRejected(breakdown: ScoreBreakdown): boolean {
  return (
    breakdown.overnight_tolerance === 0 ||
    breakdown.flight_preference_fit === 0
  );
}

export function selectBundles(
  transports: TransportOption[],
  stays: StayOption[],
  activities: ActivityOption[],
  ctx: TripContext,
): BundleResult[] {
  // Build weight vector — shift if rebundle weights provided
  const weights = { ...DEFAULT_WEIGHTS };
  if (ctx.rebundleWeights) {
    const { accommodation: acc, transport: trn, activities: act } = ctx.rebundleWeights;
    weights.budget_fit   = 0.10 + trn * 0.08;
    weights.vibe_affinity = 0.10 + act * 0.15;
    weights.pace_match   = 0.08 + act * 0.08;
    weights.mobility_fit = 0.10 + acc * 0.05;
  }

  const actPool: (ActivityOption | null)[] = ctx.vibe !== 'undefined'
    ? [...activities, null]
    : [null];

  const scored: Array<CandidateTriple & { breakdown: ScoreBreakdown & { composite: number }; total: number }> = [];

  for (const transport of transports) {
    for (const stay of stays) {
      for (const activity of actPool) {
        const breakdown = scoreTriple({ transport, stay, activity }, ctx, weights);
        if (isHardRejected(breakdown)) continue;
        const total = transport.price_eur + stay.price_eur + (activity?.price_eur ?? 0);
        scored.push({ transport, stay, activity, breakdown, total });
      }
    }
  }

  const unavailableReason = buildUnavailableReason(ctx, transports, scored);
  if (scored.length === 0) {
    // All combinations hard-rejected — return unavailable for all three slots
    const reason = unavailableReason ?? 'No combinations match your travel constraints.';
    return [
      { bundleType: 'cheapest',   isUnavailable: true, unavailableReason: reason },
      { bundleType: 'best-fit',   isUnavailable: true, unavailableReason: reason },
      { bundleType: 'best-value', isUnavailable: true, unavailableReason: reason },
    ] as UnavailableBundle[];
  }

  const cheapest  = [...scored].sort((a, b) => a.total - b.total)[0];
  const bestFit   = [...scored].sort((a, b) => b.breakdown.composite - a.breakdown.composite)[0];
  // best-value: highest quality-per-euro (composite / total)
  const bestValue = [...scored].sort(
    (a, b) => (b.breakdown.composite / b.total) - (a.breakdown.composite / a.total)
  )[0];

  const toBundle = (
    triple: typeof scored[0],
    bundleType: ScoredBundle['bundleType'],
  ): ScoredBundle => ({
    bundleType,
    transport: triple.transport,
    stay: triple.stay,
    activity: triple.activity,
    totalPriceEur: triple.total * ctx.travelerCount,
    perPersonEur: triple.total,
    scoreBreakdown: triple.breakdown,
    compositeScore: triple.breakdown.composite,
    isUnavailable: false,
  });

  return [
    toBundle(cheapest,  'cheapest'),
    toBundle(bestFit,   'best-fit'),
    toBundle(bestValue, 'best-value'),
  ];
}

function buildUnavailableReason(
  ctx: TripContext,
  transports: TransportOption[],
  passed: unknown[],
): string | null {
  if (passed.length > 0) return null;

  if (ctx.flightPreference === 'direct_only') {
    const hasDirectFlight = transports.some((t) => t.mode === 'flight' && t.is_direct);
    if (!hasDirectFlight) {
      return `No direct flights found from ${ctx.departureAirport ?? 'your airport'} to ${ctx.destinationName} within your budget. Try removing the "Direct only" filter.`;
    }
  }

  if (!ctx.overnightOk) {
    const hasDaytime = transports.some((t) => {
      const dep = t.departs_after;
      if (!dep) return true;
      const [h] = dep.split(':').map(Number);
      return h >= 6 && h < 22;
    });
    if (!hasDaytime) {
      return `No daytime departures found to ${ctx.destinationName}. Try enabling overnight travel.`;
    }
  }

  if (ctx.maxTravelHours) {
    const hasFast = transports.some(
      (t) => t.duration_minutes <= ctx.maxTravelHours! * 60
    );
    if (!hasFast) {
      return `All routes to ${ctx.destinationName} exceed your ${ctx.maxTravelHours}-hour travel cap. Try increasing the limit.`;
    }
  }

  return 'No combinations match your travel constraints. Try relaxing one or more filters.';
}
