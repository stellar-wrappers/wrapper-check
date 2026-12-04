/**
 * Thresholds and TTLs. Values from ARCHITECTURE.md sections 6 and 7.
 *
 * Domain functions never read this module: they take config as an argument
 * (rule: no magic numbers in domain code). Services and the CMC client read it.
 */

import type { DispersionConfig } from "@/lib/domain/types";

/** A wrapper with 24h volume below this is LOW_LIQUIDITY (default is a guess; tune from real data). */
export const MIN_VOLUME_USD = 10_000;

/** Fractional distance from the median price that marks a price SUSPECT_PRICE. */
export const SUSPECT_THRESHOLD = 0.1;

/** Asset-level `asOf` older than this is STALE. */
export const STALE_AFTER_SECONDS = 900;

/** Revalidate windows in seconds (docs upstream TTLs are much shorter). */
export const REVALIDATE = {
  universe: 60 * 60,
  quotes: 5 * 60,
  historical: 6 * 60 * 60,
} as const;

/** Maximum ids per quotes request (docs: 250). */
export const QUOTES_BATCH_SIZE = 250;

/** Retry policy for 429 and 5xx only. */
export const RETRY = {
  maxAttempts: 2,
  baseDelayMs: 250,
  jitterMs: 250,
} as const;

/** Default domain config; tests override individual fields. */
export const DISPERSION_CONFIG: DispersionConfig = {
  minVolumeUsd: MIN_VOLUME_USD,
  suspectThreshold: SUSPECT_THRESHOLD,
  staleAfterSeconds: STALE_AFTER_SECONDS,
};

/** Alert rule (P2, Phase 9). */
export const ALERT = {
  spreadBps: 50,
  consecutivePolls: 3,
  cooldownMinutes: 60,
} as const;
