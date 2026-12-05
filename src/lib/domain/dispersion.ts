/**
 * Pure dispersion maths (R-3.2 to R-3.4).
 *
 * Definitions live in ARCHITECTURE.md section 6 and METHODOLOGY.md. Config is
 * injected; the clock is injected; nothing here touches the network.
 */

import { coverageFlags, mergeFlags, stalenessFlags, structuralFlags, tokenFlags } from "@/lib/domain/flags";
import { sessionFlags } from "@/lib/domain/sessions";
import type {
  DispersionConfig,
  DispersionSnapshot,
  RwaAsset,
  WrapperMetrics,
  WrapperToken,
} from "@/lib/domain/types";

export interface DispersionInput {
  asset: RwaAsset;
  tokens: WrapperToken[];
  /** ISO timestamp from the CMC asset-level response. */
  asOf: string;
  /** ISO timestamp of the fetch. Injected, never read from the clock. */
  fetchedAt: string;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function isUsable(token: WrapperToken): boolean {
  return token.priceUsd !== null && token.priceUsd > 0;
}

function isLiquid(token: WrapperToken, config: DispersionConfig): boolean {
  return token.volume24hUsd !== null && token.volume24hUsd >= config.minVolumeUsd;
}

/** Build the full per-asset snapshot: reference price, spread, per-wrapper metrics, flags. */
export function computeDispersion(
  input: DispersionInput,
  config: DispersionConfig,
): DispersionSnapshot {
  const { asset, tokens, asOf, fetchedAt } = input;
  const now = fetchedAt;

  const usable = tokens.filter(isUsable);
  const medianPrice = median(usable.map((token) => token.priceUsd as number));

  const isSuspect = (token: WrapperToken): boolean => {
    if (medianPrice === null || medianPrice <= 0) return false;
    return Math.abs((token.priceUsd as number) / medianPrice - 1) > config.suspectThreshold;
  };

  const included = usable.filter((token) => isLiquid(token, config) && !isSuspect(token));

  const referencePriceUsd = volumeWeightedMean(included);
  const spreadBps = computeSpreadBps(included);

  const session = sessionFlags({
    assetType: asset.assetType,
    primaryExchange: asset.primaryExchange,
    now,
  });
  const structural = structuralFlags(asset);
  // A closed market legitimately stops updating its last price, so OUTSIDE_SESSION
  // already explains an old timestamp. Staleness is only a problem during a session.
  const stale = session.includes("OUTSIDE_SESSION") ? [] : stalenessFlags(asOf, now, config);

  const wrappers: WrapperMetrics[] = tokens.map((token) => {
    const usableToken = isUsable(token);
    const liquid = usableToken && isLiquid(token, config);
    const suspect = usableToken && isSuspect(token);
    const counts = usableToken && liquid && !suspect;
    const price = token.priceUsd as number;
    const turnover =
      token.marketCapUsd !== null && token.marketCapUsd > 0 && token.volume24hUsd !== null
        ? token.volume24hUsd / token.marketCapUsd
        : null;

    return {
      token,
      deviationBps:
        counts && referencePriceUsd !== null && referencePriceUsd > 0
          ? (price / referencePriceUsd - 1) * 10_000
          : null,
      turnover,
      included: counts,
      flags: mergeFlags(
        tokenFlags({ suspect, liquid, turnover }, config),
        structural,
        stale,
        session,
      ),
    };
  });

  const assetFlags = mergeFlags(
    structural,
    coverageFlags(tokens, included.length),
    stale,
    session,
  );

  return {
    rwaId: asset.rwaId,
    asOf,
    fetchedAt,
    referencePriceUsd,
    spreadBps,
    wrappers,
    assetFlags,
  };
}

/** Volume-weighted mean over the included wrappers, or null when there are too few. */
export function volumeWeightedMean(tokens: WrapperToken[]): number | null {
  if (tokens.length < 2) return null;
  const weighted = tokens.filter((token) => token.priceUsd !== null && (token.volume24hUsd ?? 0) > 0);
  if (weighted.length < 2) return null;

  let weightSum = 0;
  let productSum = 0;
  for (const token of weighted) {
    const volume = token.volume24hUsd as number;
    weightSum += volume;
    productSum += (token.priceUsd as number) * volume;
  }
  return weightSum > 0 ? productSum / weightSum : null;
}

/** `(max - min) / min * 10,000` over the included wrappers; null below two. */
export function computeSpreadBps(tokens: Pick<WrapperToken, "priceUsd">[]): number | null {
  if (tokens.length < 2) return null;
  const prices = tokens
    .map((token) => token.priceUsd)
    .filter((price): price is number => price !== null && price > 0);
  if (prices.length < 2) return null;
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return ((max - min) / min) * 10_000;
}

/** Sum of wrapper market caps, ignoring nulls. */
export function totalMarketCapUsd(tokens: WrapperToken[]): number {
  return tokens.reduce((sum, token) => sum + (token.marketCapUsd ?? 0), 0);
}
