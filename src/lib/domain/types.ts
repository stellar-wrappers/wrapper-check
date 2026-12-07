/**
 * Domain types (ARCHITECTURE.md section 5).
 *
 * PURE layer: no I/O, no env, no `Date.now()`, and nothing imported from
 * `cmc`, `services`, `cache`, or `app`. Times are always injected ISO strings.
 *
 * This file is the single source of truth for the view models the rest of the
 * app passes around. Wire shapes belong in `src/lib/cmc/schemas.ts`.
 */

/** Asset classes surfaced by the CMC RWA endpoints. */
export type AssetType =
  | "stock"
  | "commodity"
  | "currency"
  | "government_security"
  | "etf"
  | "real_estate";

/** Asset classes whose cross-wrapper price gaps are expected by design. */
export const STRUCTURAL_ASSET_TYPES: readonly AssetType[] = [
  "government_security",
  "real_estate",
];

/** One real-world asset, keyed on `rwaId`. Never key on symbol. */
export interface RwaAsset {
  /** Stable identifier. The only key used across the app. */
  rwaId: number;
  slug: string;
  symbol: string;
  name: string;
  assetType: AssetType;
  rank: number | null;
  /** From `/v5/real-world-assets/info`; drives session logic. */
  primaryExchange: string | null;
}

/** One tokenized wrapper (a single token) of an RWA. */
export interface WrapperToken {
  cryptoId: number;
  symbol: string;
  name: string;
  /** 24-char hex string, NOT a number. */
  issuerId: string | null;
  issuerName: string | null;
  priceUsd: number | null;
  marketCapUsd: number | null;
  volume24hUsd: number | null;
}

/** Reasons a wrapper or asset is shown differently from the raw numbers. */
export type Flag =
  | "OUTSIDE_SESSION"
  | "LOW_LIQUIDITY"
  | "SUSPECT_PRICE"
  | "STRUCTURAL"
  | "SINGLE_WRAPPER"
  | "STALE"
  | "UNKNOWN_SESSION"
  | "LOW_TURNOVER"
  | "CONCENTRATED_VENUE";

/** A wrapper plus the metrics computed for it. */
export interface WrapperMetrics {
  token: WrapperToken;
  /** vs reference price; null when the token is excluded. */
  deviationBps: number | null;
  /** 24h volume / market cap; null when market cap is missing or <= 0. */
  turnover: number | null;
  /** Whether it counted toward the reference price and spread. */
  included: boolean;
  flags: Flag[];
}

/** Everything the asset page and board need for one asset at one instant. */
export interface DispersionSnapshot {
  rwaId: number;
  /** ISO timestamp of the CMC asset-level update. */
  asOf: string;
  /** ISO timestamp of when we fetched it. */
  fetchedAt: string;
  referencePriceUsd: number | null;
  spreadBps: number | null;
  wrappers: WrapperMetrics[];
  assetFlags: Flag[];
}

/** Issuer rollup (FR-6). */
export interface IssuerScore {
  issuerId: string;
  name: string;
  tokenCount: number;
  /** Wrappers from this issuer carrying at least one quality flag. */
  flaggedTokenCount: number;
  totalTokenizedMarketCapUsd: number;
  /** 0..1 */
  shareOfTotalMarketCap: number;
  assetsCovered: number;
}

/** One point of the divergence series, on one UTC daily grid. */
export interface DivergencePoint {
  /** ISO timestamp on the per-token crypto-historical daily grid. */
  t: string;
  spreadBps: number | null;
  /** cryptoId -> price in USD. */
  perToken: Record<number, number>;
}

/** Where the shown data came from. Render this; never hide it. */
export interface Freshness {
  source: "live" | "cache" | "snapshot";
  asOf: string;
  ageSeconds: number;
  /** True when the shown data is sample data, not a recorded CMC response. */
  sample?: boolean;
}

/** Every service response is wrapped so the UI can always show freshness. */
export interface ServiceResult<T> {
  data: T;
  freshness: Freshness;
}

/** One board row (FR-1). */
export interface BoardRow {
  asset: RwaAsset;
  snapshot: DispersionSnapshot;
  wrapperCount: number;
  /** Sum of `marketCapUsd` over wrappers that report one. */
  totalTokenizedMarketCapUsd: number;
  /** Venues CMC lists for the underlying. Context only, never a price comparison. */
  venues?: UnderlyingVenue[];
}

/**
 * A venue where the underlying is listed, as CMC reports it in
 * `tradfi_markets`. Links only: Wrapper Check never compares a token against an
 * underlying price (D10), because the API does not supply one.
 */
export interface UnderlyingVenue {
  name: string | null;
  ticker: string | null;
  url: string | null;
}

/** Thresholds and toggles the pure domain functions take as an argument. */
export interface DispersionConfig {
  minVolumeUsd: number;
  /** Fraction, e.g. 0.1 for 10%. */
  suspectThreshold: number;
  staleAfterSeconds: number;
  /** Wrapper turnover below this is flagged LOW_TURNOVER. */
  lowTurnoverThreshold: number;
}
