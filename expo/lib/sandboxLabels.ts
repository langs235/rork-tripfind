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
  const trimmed = provider?.trim();
  if (!trimmed) return 'a provider';
  const key = trimmed.toLowerCase();
  return PROVIDER_DISPLAY[key] ?? trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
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

/** Parse an ISO timestamp to epoch ms, or null if missing/blank/invalid. */
function parseTimestampMs(iso?: string | null): number | null {
  if (!iso || !iso.trim()) return null;
  const ms = new Date(iso).getTime();
  return Number.isFinite(ms) ? ms : null;
}

/**
 * Price-freshness label that never implies a live provider was queried, and never
 * emits NaN / negative / future-time wording. `relativeAgo` is the caller's existing
 * relative-time formatter (e.g. "2h ago"), only invoked for a valid, >=1-minute-old
 * timestamp so it can never receive an invalid or future value.
 * - missing / empty / whitespace / invalid timestamp -> "Estimated prices"
 * - future or < 1 minute old                          -> "Estimated just now"
 * - valid recent / old                                -> "Estimate updated 2h ago"
 */
export function estimatedPriceLabel(
  checkedAtIso: string | null | undefined,
  relativeAgo: (iso: string) => string,
): string {
  const ms = parseTimestampMs(checkedAtIso);
  if (ms === null) return 'Estimated prices';
  const diffMs = Date.now() - ms;
  // Clamp future timestamps and anything under a minute to "just now".
  if (diffMs < 60_000) return 'Estimated just now';
  return `Estimate updated ${relativeAgo(checkedAtIso as string)}`;
}
