/**
 * Flag derivation (R-3.5, R-3.6).
 *
 * Single place that turns inputs into `Flag[]` so the UI never invents labels.
 */

import { MIN_INCLUDED_WRAPPERS } from "@/lib/config";
import { STRUCTURAL_ASSET_TYPES } from "@/lib/domain/types";
import type {
  DispersionConfig,
  Flag,
  RwaAsset,
  WrapperToken,
} from "@/lib/domain/types";

/** `STRUCTURAL` applies to value-accruing asset types; price gaps there are expected. */
export function structuralFlags(asset: RwaAsset): Flag[] {
  return STRUCTURAL_ASSET_TYPES.includes(asset.assetType) ? ["STRUCTURAL"] : [];
}

/** `STALE` when the asset-level `asOf` is older than the configured window. */
export function stalenessFlags(
  asOf: string,
  now: string,
  config: DispersionConfig,
): Flag[] {
  const ageSeconds = (Date.parse(now) - Date.parse(asOf)) / 1000;
  if (!Number.isFinite(ageSeconds)) return ["STALE"];
  return ageSeconds > config.staleAfterSeconds ? ["STALE"] : [];
}

/** `SINGLE_WRAPPER` and `LOW_LIQUIDITY` markers for an asset with too few usable wrappers. */
export function coverageFlags(tokens: WrapperToken[], includedCount: number): Flag[] {
  const flags: Flag[] = [];
  if (tokens.length < 2) flags.push("SINGLE_WRAPPER");
  if (includedCount < MIN_INCLUDED_WRAPPERS) flags.push("LOW_LIQUIDITY");
  return flags;
}

/** Per-token liquidity and outlier flags. */
export function tokenFlags(input: { suspect: boolean; liquid: boolean }): Flag[] {
  const flags: Flag[] = [];
  if (!input.liquid) flags.push("LOW_LIQUIDITY");
  if (input.suspect) flags.push("SUSPECT_PRICE");
  return flags;
}

/** Unique flags, in a stable display order. */
export function mergeFlags(...groups: Flag[][]): Flag[] {
  const order: Flag[] = [
    "SUSPECT_PRICE",
    "LOW_LIQUIDITY",
    "STRUCTURAL",
    "SINGLE_WRAPPER",
    "OUTSIDE_SESSION",
    "UNKNOWN_SESSION",
    "STALE",
  ];
  const seen = new Set(groups.flat());
  return order.filter((flag) => seen.has(flag));
}
