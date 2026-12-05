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
export function tokenFlags(
  input: {
    suspect: boolean;
    liquid: boolean;
    turnover?: number | null;
  },
  config: Pick<DispersionConfig, "lowTurnoverThreshold">,
): Flag[] {
  const flags: Flag[] = [];
  if (!input.liquid) flags.push("LOW_LIQUIDITY");
  if (input.suspect) flags.push("SUSPECT_PRICE");
  // A wrapper that barely trades relative to its cap is a low-quality price source.
  if (
    input.turnover !== undefined &&
    input.turnover !== null &&
    input.turnover < config.lowTurnoverThreshold
  ) {
    flags.push("LOW_TURNOVER");
  }
  return flags;
}

/** Asset-level flag when the underlying venues are concentrated in one exchange. */
export function venueConcentrationFlags(
  venueNames: readonly (string | null)[],
  threshold: number,
): Flag[] {
  const names = venueNames.filter((name): name is string => Boolean(name));
  if (names.length < 2) return [];
  const counts = new Map<string, number>();
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  const max = Math.max(...counts.values());
  return max / names.length >= threshold ? ["CONCENTRATED_VENUE"] : [];
}

/** Unique flags, in a stable display order. */
export function mergeFlags(...groups: Flag[][]): Flag[] {
  const order: Flag[] = [
    "SUSPECT_PRICE",
    "LOW_LIQUIDITY",
    "LOW_TURNOVER",
    "CONCENTRATED_VENUE",
    "STRUCTURAL",
    "SINGLE_WRAPPER",
    "OUTSIDE_SESSION",
    "UNKNOWN_SESSION",
    "STALE",
  ];
  const seen = new Set(groups.flat());
  return order.filter((flag) => seen.has(flag));
}
