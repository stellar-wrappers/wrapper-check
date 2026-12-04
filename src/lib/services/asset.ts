/**
 * Asset detail service (R-4.5, FR-2).
 *
 * Reads through the board service so one page view never costs a second set of
 * upstream calls. Divergence history stays lazy (one call per token) and is
 * deferred (P1, cut order 5).
 */

import type {
  DispersionSnapshot,
  RwaAsset,
  ServiceResult,
} from "@/lib/domain/types";
import { getBoard } from "@/lib/services/board";

export interface AssetView {
  asset: RwaAsset;
  snapshot: DispersionSnapshot;
  wrapperCount: number;
  totalTokenizedMarketCapUsd: number;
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
    },
    freshness: board.freshness,
  };
}
