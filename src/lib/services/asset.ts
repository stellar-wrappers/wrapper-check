/**
 * Asset detail service (R-4.5, FR-2).
 *
 * One asset's wrapper metrics plus, lazily on request, its divergence history.
 * History is never fetched for the board: it costs one call per token.
 *
 * TODO(R-4.5): implement.
 */

import type { DispersionSnapshot, DivergencePoint, ServiceResult } from "@/lib/domain/types";

export async function getAssetBySlug(_slug: string): Promise<ServiceResult<DispersionSnapshot> | null> {
  throw new Error("TODO(R-4.5): getAssetBySlug is not implemented yet");
}

export async function getAssetDivergence(
  _rwaId: number,
): Promise<ServiceResult<DivergencePoint[]> | null> {
  throw new Error("TODO(R-4.5): getAssetDivergence is not implemented yet");
}
