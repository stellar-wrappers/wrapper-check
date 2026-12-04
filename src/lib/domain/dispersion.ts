/**
 * Pure dispersion maths (R-3.2 to R-3.4, R-3.9).
 *
 * Definitions live in ARCHITECTURE.md section 6 and METHODOLOGY.md.
 * TODO(R-3.2): eligibility, liquidity, and suspect classification.
 * TODO(R-3.3): reference price (volume-weighted) plus a median variant to compare.
 * TODO(R-3.4): deviation, spread, turnover.
 * TODO(R-3.9): cross-chain duplicate policy from Q1.
 */

import type {
  DispersionConfig,
  DispersionSnapshot,
  RwaAsset,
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

/** Build the full per-asset snapshot: reference price, spread, per-wrapper metrics, flags. */
export function computeDispersion(
  _input: DispersionInput,
  _config: DispersionConfig,
): DispersionSnapshot {
  throw new Error("TODO(R-3.2): computeDispersion is not implemented yet");
}
