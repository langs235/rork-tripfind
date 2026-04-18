// Input sanitization — protects Claude prompts from injection attempts.
// Applied to all user-supplied free-text before it reaches any Claude call.

const MAX_TEXT_LEN = 500;

// Patterns that indicate a prompt-injection attempt.
const INJECTION_PATTERNS = [
  /^\s*system\s*:/i,
  /^\s*assistant\s*:/i,
  /^\s*human\s*:/i,
  /^\s*user\s*:/i,
  /```[\s\S]*?```/g,           // code fences with content
  /<\|.*?\|>/g,                // special tokens
  /ignore (previous|all|above|prior)/i,
  /disregard (previous|all|above|prior)/i,
  /you are now/i,
  /new instruction/i,
  /\[INST\]/i,
  /\[\/INST\]/i,
];

/** Strip or truncate a free-text field. Returns null for empty results. */
export function sanitizeText(raw: string | null | undefined): string | null {
  if (!raw) return null;

  let text = raw.trim().slice(0, MAX_TEXT_LEN * 2); // rough pre-trim

  // Remove code fences
  text = text.replace(/```[\s\S]*?```/g, '');

  // Remove special tokens
  text = text.replace(/<\|.*?\|>/g, '');

  // Check for role markers and injection phrases — truncate the field to
  // everything before the suspicious phrase rather than passing it through.
  for (const pattern of INJECTION_PATTERNS) {
    if (typeof pattern === 'object' && 'test' in pattern && pattern.flags.includes('g')) continue;
    const match = text.search(pattern);
    if (match > 0) {
      text = text.slice(0, match);
    } else if (match === 0) {
      return null; // entire string is injection attempt
    }
  }

  text = text.trim().slice(0, MAX_TEXT_LEN);
  return text.length > 0 ? text : null;
}

/** Sanitize an array of destination city strings. */
export function sanitizeDestinations(
  destinations: Array<{ city: string; nights: number }> | null | undefined,
): Array<{ city: string; nights: number }> | null {
  if (!destinations?.length) return null;
  return destinations
    .map((d) => ({
      city: sanitizeText(d.city) ?? '',
      nights: Math.max(1, Math.min(30, Math.round(d.nights))),
    }))
    .filter((d) => d.city.length > 0)
    .slice(0, 10); // cap at 10 stops
}

/** Sanitize all free-text fields in a TripContext-like object in place. */
export function sanitizeContext(ctx: {
  additionalContext: string | null;
  travelBio: string | null;
  destinations: Array<{ city: string; nights: number }> | null;
  rebundleRefinement?: string | null;
}): void {
  ctx.additionalContext = sanitizeText(ctx.additionalContext);
  ctx.travelBio = sanitizeText(ctx.travelBio);
  ctx.destinations = sanitizeDestinations(ctx.destinations);
  if ('rebundleRefinement' in ctx) {
    ctx.rebundleRefinement = sanitizeText(ctx.rebundleRefinement ?? null);
  }
}
