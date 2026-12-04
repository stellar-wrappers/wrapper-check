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
}

/** Build the freshness descriptor, including a non-negative age in seconds. */
export function buildFreshness(_input: FreshnessInput): Freshness {
  throw new Error("TODO(R-4.3): buildFreshness is not implemented yet");
}
