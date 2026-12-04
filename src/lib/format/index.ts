/**
 * Pure formatting helpers (bps, USD, percentages, dates).
 * Presentational only: no data fetching, no domain rules.
 */

/** 12.34 -> "+12.3 bps" (sign always shown; null -> em dash). */
export function formatBps(_bps: number | null): string {
  throw new Error("TODO(R-5.1): formatBps is not implemented yet");
}

/** 0.1234 -> "12.3%". */
export function formatRatio(_ratio: number | null): string {
  throw new Error("TODO(R-5.1): formatRatio is not implemented yet");
}

/** Compact USD, e.g. 1_234_000 -> "$1.23M"; null -> em dash. */
export function formatUsdCompact(_value: number | null): string {
  throw new Error("TODO(R-5.1): formatUsdCompact is not implemented yet");
}

/** ISO instant -> "2026-12-04 14:03 UTC". */
export function formatUtc(_iso: string): string {
  throw new Error("TODO(R-5.1): formatUtc is not implemented yet");
}
