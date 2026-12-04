/**
 * Freshness wrapper (R-4.3).
 *
 * Every service result carries `{ data, freshness }` so the UI can always show
 * where a number came from. `source` is decided here, not in components.
 */

import type { Freshness } from "@/lib/domain/types";

export interface FreshnessInput {
  source: Freshness["source"];
  /** ISO: when the underlying data says it was updated. */
  asOf: string;
  /** ISO now, injected. */
  now: string;
  sample?: boolean;
}

/** Build the freshness descriptor, including a non-negative age in seconds. */
export function buildFreshness(input: FreshnessInput): Freshness {
  const ageMs = Date.parse(input.now) - Date.parse(input.asOf);
  const ageSeconds = Number.isFinite(ageMs) ? Math.max(0, Math.round(ageMs / 1000)) : 0;

  return {
    source: input.source,
    asOf: input.asOf,
    ageSeconds,
    ...(input.sample ? { sample: true } : {}),
  };
}
