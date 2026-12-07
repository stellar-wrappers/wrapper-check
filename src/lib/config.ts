/**
 * Thresholds and TTLs. Values from ARCHITECTURE.md sections 6 and 7.
 *
 * Domain functions never read this module: they take config as an argument
 * (rule: no magic numbers in domain code). Services and the CMC client read it.
 */

import type { DispersionConfig } from "@/lib/domain/types";

/** A wrapper with 24h volume below this is LOW_LIQUIDITY. Tune from real data (R-1.3). */
export const MIN_VOLUME_USD = 10_000;

/** Fractional distance from the median price that marks a price SUSPECT_PRICE. */
export const SUSPECT_THRESHOLD = 0.1;

/** Asset-level `asOf` older than this is STALE. */
export const STALE_AFTER_SECONDS = 900;

/** Fewer included wrappers than this means no reference price and no spread. */
export const MIN_INCLUDED_WRAPPERS = 2;

/** Wrapper turnover below this (24h volume / market cap) is flagged LOW_TURNOVER. */
export const LOW_TURNOVER_THRESHOLD = 0.005;

/** Share of listed underlying venues on one exchange that counts as CONCENTRATED_VENUE. */
export const VENUE_CONCENTRATION_THRESHOLD = 0.75;

/** How long an in-memory last-good value may be served before falling through. */
export const LAST_GOOD_MAX_AGE_SECONDS = 6 * 60 * 60;

/** How long an assembled divergence series is reused per asset slug. */
export const DIVERGENCE_CACHE_SECONDS = 6 * 60 * 60;

/** Spread thresholds shown as persistence on an asset page (days held above). */
export const PERSISTENCE_THRESHOLDS: readonly number[] = [25, 50];

/** Exchanges we can reason about for US session hours. Anything else is UNKNOWN_SESSION. */
export const US_EXCHANGES: readonly string[] = [
  "NASDAQ",
  "NYSE",
  "NYSE ARCA",
  "NYSE AMERICAN",
  "AMEX",
  "CBOE",
  "BATS",
];

/** Revalidate windows in seconds (docs upstream TTLs are much shorter). */
export const REVALIDATE = {
  universe: 60 * 60,
  quotes: 5 * 60,
  historical: 6 * 60 * 60,
} as const;

/** Maximum ids per quotes request (docs: 250). */
export const QUOTES_BATCH_SIZE = 250;

/** Retry policy for 5xx and transport errors only. `maxAttempts` counts total attempts. */
export const RETRY = {
  maxAttempts: 2,
  baseDelayMs: 250,
  jitterMs: 250,
} as const;

/** Per-request timeout. */
export const REQUEST_TIMEOUT_MS = 10_000;

/** Committed fallback data (R-4.2). */
export const SNAPSHOT_PATH = "fixtures/snapshot/board.json";

/** Divergence chart window in days, and the most tokens to fetch history for. */
export const DIVERGENCE_WINDOW_DAYS = 90;
export const MAX_DIVERGENCE_TOKENS = 4;

/** Default domain config; tests override individual fields. */
export const DISPERSION_CONFIG: DispersionConfig = {
  minVolumeUsd: MIN_VOLUME_USD,
  suspectThreshold: SUSPECT_THRESHOLD,
  staleAfterSeconds: STALE_AFTER_SECONDS,
  lowTurnoverThreshold: LOW_TURNOVER_THRESHOLD,
};

/** Board sort keys exposed in the URL. */
export const BOARD_SORTS = ["market_cap", "spread", "wrappers", "asset"] as const;
export type BoardSort = (typeof BOARD_SORTS)[number];

/** Alert rule (P2, Phase 9). */
export const ALERT = {
  spreadBps: 50,
  consecutivePolls: 3,
  cooldownMinutes: 60,
} as const;
