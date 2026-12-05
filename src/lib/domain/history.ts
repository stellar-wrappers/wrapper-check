/**
 * Divergence history (R-3.8, FR-2 chart).
 *
 * Per-token crypto history on ONE UTC daily grid. Never mix in the RWA
 * aggregate grid: daily periods start at different times per asset type (D5).
 * Gaps stay gaps; no silent interpolation.
 */

import { computeSpreadBps } from "@/lib/domain/dispersion";
import type { DivergencePoint } from "@/lib/domain/types";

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
/** One (t, spreadBps) sample for days where a spread could be computed. */
export interface SpreadSample {
  t: string;
  spreadBps: number;
}

/**
 * Collapse a divergence series into the days that actually carry a spread, so the
 * board's core metric has a clean time series (follow-up #2).
 */
export function spreadSeries(points: DivergencePoint[]): SpreadSample[] {
  return points
    .filter((point): point is DivergencePoint & { spreadBps: number } =>
      point.spreadBps !== null && Number.isFinite(point.spreadBps),
    )
    .map((point) => ({ t: point.t, spreadBps: point.spreadBps }));
}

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
