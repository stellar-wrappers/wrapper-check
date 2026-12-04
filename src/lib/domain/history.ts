/**
 * Divergence history (R-3.8, FR-2 chart).
 *
 * Per-token crypto history on ONE UTC daily grid. Never mix in the RWA
 * aggregate grid: daily periods start at different times per asset type (D5).
 * Gaps stay gaps; no silent interpolation.
 */

import type { DivergencePoint } from "@/lib/domain/types";

export interface TokenSeries {
  cryptoId: number;
  /** Sparse, ascending. Missing days are absent, not zero. */
  points: { t: string; priceUsd: number }[];
}

/** Align per-token series on one UTC daily grid and compute spread per point. */
export function divergenceSeries(_series: TokenSeries[]): DivergencePoint[] {
  throw new Error("TODO(R-3.8): divergenceSeries is not implemented yet");
}
