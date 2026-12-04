/**
 * Flag derivation (R-3.5, R-3.6).
 *
 * Single place that turns inputs into `Flag[]` so the UI never invents labels.
 */

import type { DispersionConfig, Flag, RwaAsset, WrapperToken } from "@/lib/domain/types";

/** `STRUCTURAL` applies to value-accruing asset types; price gaps there are expected. */
export function structuralFlags(_asset: RwaAsset): Flag[] {
  throw new Error("TODO(R-3.5): structuralFlags is not implemented yet");
}

/** `STALE` when the asset-level `asOf` is older than the configured window. */
export function stalenessFlags(
  _asOf: string,
  _now: string,
  _config: DispersionConfig,
): Flag[] {
  throw new Error("TODO(R-3.5): stalenessFlags is not implemented yet");
}

/** `SINGLE_WRAPPER` and `LOW_LIQUIDITY` markers for an asset with too few usable wrappers. */
export function coverageFlags(_tokens: WrapperToken[]): Flag[] {
  throw new Error("TODO(R-3.5): coverageFlags is not implemented yet");
}
