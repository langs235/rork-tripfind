// Centralized, truthful copy for sandbox / estimated travel data.
//
// TripFind has no production provider API access yet, so flights, stays,
// activities and prices shown during development are sample/estimated data.
// These helpers keep the "this is sample data" disclosure consistent and honest
// across the trip screens. Frontend copy only — no stored values are changed.

/** Sandbox disclosure shown on results / detail / compare screens. */
export const SANDBOX_DISCLOSURE =
  'Prices and listings are sample estimates until live providers are connected.';

/** Sample-inventory tags. */
export const SAMPLE_ACCOMMODATION = 'Sample accommodation';
export const EXAMPLE_ACTIVITY = 'Example activity';
export const EXAMPLE_TRANSPORT = 'Example transport option';

const PROVIDER_DISPLAY: Record<string, string> = {
  booking: 'Booking.com',
  skyscanner: 'Skyscanner',
  omio: 'Omio',
  flixbus: 'FlixBus',
  viator: 'Viator',
};

/** Human-readable provider name from a stored provider slug. */
export function providerDisplayName(provider?: string | null): string {
  if (!provider || !provider.trim()) return 'a provider';
  const key = provider.trim().toLowerCase();
  return PROVIDER_DISPLAY[key] ?? provider.charAt(0).toUpperCase() + provider.slice(1);
}

/**
 * Attribution label for unconfirmed sample inventory. Replaces "via {provider}",
 * which implied a confirmed provider offer. e.g. "Search on Booking.com".
 */
export function searchOnProviderLabel(provider?: string | null): string {
  return `Search on ${providerDisplayName(provider)}`;
}

/**
 * Truthful CTA for buttons that open a provider *search* page (not a confirmed
 * bookable offer). Navigation/URL behavior is unchanged; only the label differs.
 */
export function searchActionLabel(kind: 'flights' | 'hotels' | 'activities' | 'provider'): string {
  switch (kind) {
    case 'flights': return 'Search flights';
    case 'hotels': return 'Search hotels';
    case 'activities': return 'Search activities';
    default: return 'Search provider';
  }
}

/**
 * Price-freshness label that never implies a live provider was queried.
 * `relativeAgo` is the caller's existing relative-time formatter (e.g. "2h ago").
 * - no timestamp        -> "Estimated prices"
 * - checked "just now"  -> "Estimated just now"
 * - otherwise           -> "Estimate updated 2h ago"
 */
export function estimatedPriceLabel(
  checkedAtIso: string | null,
  relativeAgo: (iso: string) => string,
): string {
  if (!checkedAtIso) return 'Estimated prices';
  const rel = relativeAgo(checkedAtIso);
  return rel === 'just now' ? 'Estimated just now' : `Estimate updated ${rel}`;
}
