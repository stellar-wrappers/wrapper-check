/**
 * Wire types to domain types (R-2.6). Wire types must not leak past this file.
 * Nulls are preserved rather than defaulted; the domain decides what is usable.
 *
 * Verified against production 2026-12-04: `rwa_id`, `asset_type`, `rwa_rank`,
 * `primary_exchange`, and the token-level `issuer_id` (24-char hex).
 */

import { assetTypeSchema, rwaQuoteTokenSchema } from "@/lib/cmc/schemas";
import type { RwaInfoItem, RwaMapItem, RwaQuoteItem, RwaQuoteToken } from "@/lib/cmc/wire";
import type { RwaAsset, UnderlyingVenue, WrapperToken } from "@/lib/domain/types";

/** Merge a `map` entry with its optional `info` entry. Returns null for unknown asset types. */
export function toRwaAsset(map: RwaMapItem, info: RwaInfoItem | null): RwaAsset | null {
  const type = assetTypeSchema.safeParse(map.asset_type ?? info?.asset_type);
  if (!type.success) return null;

  return {
    rwaId: map.rwa_id,
    slug: map.slug ?? info?.slug ?? String(map.rwa_id),
    symbol: map.symbol ?? info?.symbol ?? "",
    name: map.name ?? info?.name ?? "",
    assetType: type.data,
    rank: map.rwa_rank ?? info?.rwa_rank ?? null,
    primaryExchange: info?.primary_exchange ?? null,
  };
}

/** One wrapper. `issuer_id` stays a string; nulls stay null. */
export function toWrapperToken(token: RwaQuoteToken): WrapperToken {
  return {
    cryptoId: token.crypto_id,
    symbol: token.symbol ?? "",
    name: token.name ?? "",
    issuerId: token.issuer_id ?? null,
    issuerName: token.issuer_name ?? null,
    priceUsd: token.price ?? null,
    marketCapUsd: token.market_cap ?? null,
    volume24hUsd: token.volume_24h ?? null,
  };
}

/**
 * All wrappers of one asset. Each token is parsed with `safeParse`, so one bad
 * record is quarantined instead of failing the response. Returns the tokens and
 * the number dropped, which the caller logs.
 */
export function toWrapperTokens(quote: RwaQuoteItem): { tokens: WrapperToken[]; dropped: number } {
  const tokens: WrapperToken[] = [];
  const seen = new Set<number>();
  let dropped = 0;

  for (const raw of quote.tokens ?? []) {
    const parsed = rwaQuoteTokenSchema.safeParse(raw);
    if (!parsed.success) {
      dropped += 1;
      continue;
    }
    // R-3.9: a wrapper is one crypto id. CMC gives one id per token across
    // chains, so a repeated id is the same wrapper echoed twice, never a second
    // chain: counting it twice would inflate the wrapper count and the cap.
    if (seen.has(parsed.data.crypto_id)) continue;
    seen.add(parsed.data.crypto_id);
    tokens.push(toWrapperToken(parsed.data));
  }

  return { tokens, dropped };
}

/**
 * Venues CMC lists for the underlying (FR-11). Deduplicated by
 * exchange+ticker; links only, because no underlying price is supplied (D10).
 */
export function toUnderlyingVenues(quote: RwaQuoteItem): UnderlyingVenue[] {
  const seen = new Set<string>();
  const venues: UnderlyingVenue[] = [];

  for (const market of quote.tradfi_markets ?? []) {
    const name = market.exchange?.name ?? null;
    const ticker = market.ticker ?? null;
    const key = `${name ?? ""}|${ticker ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    // CMC controls this URL; only allow HTTPS so an upstream change cannot
    // turn a venue link into a data: or javascript: payload.
    const url = market.market_url?.startsWith("https://") ? market.market_url : null;
    venues.push({ name, ticker, url });
  }

  return venues;
}
