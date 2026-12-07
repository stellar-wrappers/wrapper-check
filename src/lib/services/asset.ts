/**
 * Asset detail service (R-4.5, FR-2, R-3.8).
 *
 * Reads the asset through the board service so a page view never costs a second
 * set of quotes. Divergence history is the one deliberate extra cost: one v3
 * call per wrapper, capped at MAX_DIVERGENCE_TOKENS and cached for 6 hours.
 * History is on the per-token UTC daily grid, never mixed with RWA aggregates (D5).
 */

import {
  DIVERGENCE_CACHE_SECONDS,
  DIVERGENCE_WINDOW_DAYS,
  MAX_DIVERGENCE_TOKENS,
  PERSISTENCE_THRESHOLDS,
} from "@/lib/config";
import { getLastGood, lastGoodAgeSeconds, setLastGood } from "@/lib/cache/lastgood";
import { singleflight } from "@/lib/cache/singleflight";
import { cryptoHistoryPoints, getCryptoHistorical } from "@/lib/cmc/endpoints";
import { daysAboveSpread, divergenceSeries, type TokenSeries } from "@/lib/domain/history";
import type {
  DispersionSnapshot,
  DivergencePoint,
  RwaAsset,
  ServiceResult,
  UnderlyingVenue,
} from "@/lib/domain/types";
import { getBoard } from "@/lib/services/board";

export interface AssetView {
  asset: RwaAsset;
  snapshot: DispersionSnapshot;
  wrapperCount: number;
  totalTokenizedMarketCapUsd: number;
  venues: UnderlyingVenue[];
}

export interface DivergenceView {
  points: DivergencePoint[];
  tokens: { cryptoId: number; symbol: string }[];
  /** Wrappers whose history failed or was too sparse to chart. */
  skipped: string[];
  from: string;
  to: string;
  /** How often the spread held above each threshold over the window. */
  persistence: { days: number; above: { thresholdBps: number; days: number }[] };
}

/** Look up one asset by slug (or numeric rwa_id) from the board dataset. */
export async function getAssetBySlug(slug: string): Promise<ServiceResult<AssetView> | null> {
  const board = await getBoard();
  const row = board.data.find(
    (entry) => entry.asset.slug === slug || String(entry.asset.rwaId) === slug,
  );
  if (!row) return null;

  return {
    data: {
      asset: row.asset,
      snapshot: row.snapshot,
      wrapperCount: row.wrapperCount,
      totalTokenizedMarketCapUsd: row.totalTokenizedMarketCapUsd,
      venues: row.venues ?? [],
    },
    freshness: board.freshness,
  };
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Spread across wrappers over time. Returns null when fewer than two wrappers
 * have history, so the page can hide the chart instead of showing an empty box.
 *
 * The assembled view is cached per slug: this is the most expensive request in
 * the app (one metered call per wrapper), so repeat views of the same asset must
 * not re-pay it. History is a daily grid, so a six-hour window loses nothing.
 */
export async function getAssetDivergence(
  slug: string,
): Promise<ServiceResult<DivergenceView> | null> {
  const assetResult = await getAssetBySlug(slug);
  if (!assetResult) return null;

  const cacheKey = `divergence:${slug}`;
  const age = lastGoodAgeSeconds(cacheKey);
  if (age !== null && age < DIVERGENCE_CACHE_SECONDS) {
    const cached = getLastGood<DivergenceView>(cacheKey);
    if (cached) return { data: cached, freshness: assetResult.freshness };
  }

  const view = await singleflight(cacheKey, () => loadDivergence(assetResult.data));
  if (!view) return null;

  setLastGood(cacheKey, view);
  return { data: view, freshness: assetResult.freshness };
}

/** One fan-out to per-token history, plus the grid assembly. */
async function loadDivergence(asset: AssetView): Promise<DivergenceView | null> {
  const wrappers = asset.snapshot.wrappers
    .filter((wrapper) => wrapper.included)
    .sort((a, b) => (b.token.marketCapUsd ?? 0) - (a.token.marketCapUsd ?? 0))
    .slice(0, MAX_DIVERGENCE_TOKENS);

  if (wrappers.length < 2) return null;

  const to = new Date();
  const from = new Date(to.getTime() - DIVERGENCE_WINDOW_DAYS * 86_400_000);
  const timeStart = isoDay(from);
  const timeEnd = isoDay(to);

  const series: TokenSeries[] = [];
  const skipped: string[] = [];

  await Promise.all(
    wrappers.map(async (wrapper) => {
      const { cryptoId, symbol } = wrapper.token;
      try {
        const response = await singleflight(`crypto-history:${cryptoId}`, () =>
          getCryptoHistorical(cryptoId, timeStart, timeEnd),
        );
        const points = cryptoHistoryPoints(response, cryptoId);
        if (points.length < 2) {
          skipped.push(symbol || String(cryptoId));
          return;
        }
        series.push({ cryptoId, points, symbol });
      } catch {
        // One wrapper's history failing must not blank the chart (rule 7).
        skipped.push(symbol || String(cryptoId));
      }
    }),
  );

  if (series.length < 2) return null;

  const points = divergenceSeries(series);
  if (points.length === 0) return null;

  series.sort((a, b) => a.cryptoId - b.cryptoId);

  return {
    points,
    tokens: series.map((entry) => ({
      cryptoId: entry.cryptoId,
      symbol: entry.symbol ?? String(entry.cryptoId),
    })),
    skipped: skipped.sort(),
    from: timeStart,
    to: timeEnd,
    persistence: {
      days: points.length,
      above: PERSISTENCE_THRESHOLDS.map((thresholdBps) => ({
        thresholdBps,
        days: daysAboveSpread(points, thresholdBps),
      })),
    },
  };
}
