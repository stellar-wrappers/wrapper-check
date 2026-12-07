/**
 * Divergence history (R-3.8, FR-2 chart).
 *
 * Per-token crypto history on ONE UTC daily grid. Never mix in the RWA
 * aggregate grid: daily periods start at different times per asset type (D5).
 * Gaps stay gaps; no silent interpolation.
 */

import { computeSpreadBps } from "@/lib/domain/dispersion";
import type { DivergencePoint } from "@/lib/domain/types";

/**
 * Days whose spread was at or above a threshold. Persistence is what separates a
 * signal from a single instant: a 50 bps gap that held for 20 of 30 days is a
 * different observation from one that appeared this morning.
 */
export function daysAboveSpread(points: DivergencePoint[], thresholdBps: number): number {
  return points.filter(
    (point) => point.spreadBps !== null && point.spreadBps >= thresholdBps,
  ).length;
}

export interface TokenSeries {
  cryptoId: number;
  /** Sparse, ascending. Missing days are absent, not zero. */
  points: { t: string; priceUsd: number }[];
  /** Echoed for labelling only. */
  symbol?: string;
}

/** UTC calendar day of an ISO timestamp. */
function utcDay(iso: string): string {
  return iso.slice(0, 10);
}

/**
 * Align per-token series on one UTC daily grid and compute spread per point.
 * A day is only emitted when at least two tokens report a price that day, so a
 * one-token day never produces a misleading zero spread.
 */
export function divergenceSeries(series: TokenSeries[]): DivergencePoint[] {
  const byDay = new Map<string, Map<number, number>>();

  for (const tokenSeries of series) {
    for (const point of tokenSeries.points) {
      if (!(point.priceUsd > 0)) continue;
      const day = utcDay(point.t);
      const prices = byDay.get(day) ?? new Map<number, number>();
      prices.set(tokenSeries.cryptoId, point.priceUsd);
      byDay.set(day, prices);
    }
  }

  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, prices]) => {
      const perToken = Object.fromEntries(prices) as Record<number, number>;
      const tokenPrices = [...prices.values()].map((priceUsd) => ({ priceUsd }));
      return {
        t: `${day}T00:00:00.000Z`,
        spreadBps: prices.size >= 2 ? computeSpreadBps(tokenPrices) : null,
        perToken,
      };
    });
}
