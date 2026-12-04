/**
 * Zod wire schemas for the CMC endpoints we use (R-2.1).
 *
 * DRAFT: these shapes come from the published RWA reference, not from recorded
 * responses. A11 says docs examples may not match production, so treat this file
 * as provisional until `fixtures/cmc` exists (R-1.1). When the two disagree,
 * fixtures win. Parse per item with `safeParse` so one bad record cannot fail an
 * entire response.
 *
 * Wire types stay in this folder (rule 4). Nothing outside `src/lib/cmc` may
 * import from here.
 */

import { z } from "zod";

/** Envelope fields present on every v1/v5 response. */
export const cmcStatusSchema = z.object({
  timestamp: z.string().nullish(),
  error_code: z.number().nullish(),
  error_message: z.string().nullish(),
  credit_count: z.number().nullish(),
  elapsed: z.number().nullish(),
  total_count: z.number().nullish(),
  notice: z.string().nullish(),
});

export type CmcStatus = z.infer<typeof cmcStatusSchema>;

/** Asset classes we care about; unknown values are quarantined rather than mapped. */
export const assetTypeSchema = z.enum([
  "stock",
  "commodity",
  "currency",
  "government_security",
  "etf",
  "real_estate",
]);

/** `GET /v5/real-world-assets/map` (0 credits). */
export const rwaMapItemSchema = z.object({
  id: z.number(),
  slug: z.string().nullish(),
  symbol: z.string().nullish(),
  name: z.string().nullish(),
  rank: z.number().nullish(),
  type: z.string().nullish(),
  has_tokens: z.boolean().nullish(),
});

export const rwaMapResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.array(rwaMapItemSchema),
});

/** `GET /v5/real-world-assets/info` (1 credit per 250 assets). */
export const rwaInfoItemSchema = z.object({
  id: z.number(),
  slug: z.string().nullish(),
  symbol: z.string().nullish(),
  name: z.string().nullish(),
  rank: z.number().nullish(),
  type: z.string().nullish(),
  primary_exchange: z.string().nullish(),
  last_updated: z.string().nullish(),
});

export const rwaInfoResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.array(rwaInfoItemSchema),
});

/** One tokenized wrapper inside a `quotes/latest` entry. */
export const rwaQuoteTokenSchema = z.object({
  crypto_id: z.number(),
  symbol: z.string().nullish(),
  name: z.string().nullish(),
  /** 24-char hex string. Nullable; never coerced to a number. */
  issuer_id: z.string().nullish(),
  issuer_name: z.string().nullish(),
  price: z.number().nullish(),
  market_cap: z.number().nullish(),
  volume_24h: z.number().nullish(),
  last_updated: z.string().nullish(),
});

export type RwaQuoteToken = z.infer<typeof rwaQuoteTokenSchema>;

/** A venue where the underlying trades. Links only; never a price source (D10). */
export const tradfiMarketSchema = z.object({
  exchange: z.string().nullish(),
  ticker: z.string().nullish(),
  market_type: z.string().nullish(),
});

/** `GET /v5/real-world-assets/quotes/latest` (core call). */
export const rwaQuoteItemSchema = z.object({
  id: z.number(),
  slug: z.string().nullish(),
  symbol: z.string().nullish(),
  name: z.string().nullish(),
  type: z.string().nullish(),
  last_updated: z.string().nullish(),
  price: z.number().nullish(),
  market_cap: z.number().nullish(),
  volume_24h: z.number().nullish(),
  tokens: z.array(rwaQuoteTokenSchema).nullish(),
  tradfi_markets: z.array(tradfiMarketSchema).nullish(),
});

export const rwaQuotesLatestResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.array(rwaQuoteItemSchema),
});

/** `GET /v5/real-world-assets/assets/list` (ranked list with aggregates). */
export const rwaListAssetSchema = z.object({
  id: z.number(),
  slug: z.string().nullish(),
  symbol: z.string().nullish(),
  name: z.string().nullish(),
  type: z.string().nullish(),
  rank: z.number().nullish(),
  market_cap: z.number().nullish(),
  volume_24h: z.number().nullish(),
  token_count: z.number().nullish(),
  last_updated: z.string().nullish(),
});

export const rwaAssetsListResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.array(rwaListAssetSchema),
});

/** `GET /v5/real-world-assets/quotes/historical` (aggregate only, FR-7). */
export const rwaHistoricalPointSchema = z.object({
  t: z.string(),
  price: z.number().nullish(),
  market_cap: z.number().nullish(),
  volume_24h: z.number().nullish(),
});

export const rwaHistoricalResponseSchema = z.object({
  status: cmcStatusSchema,
  // TODO(R-2.1): confirm whether `data` is an array or an object keyed by time.
  data: z.array(rwaHistoricalPointSchema),
});

/** `GET /v5/real-world-assets/issuers/list`. */
export const rwaIssuerItemSchema = z.object({
  id: z.string(),
  name: z.string().nullish(),
  token_count: z.number().nullish(),
  active: z.boolean().nullish(),
});

export const rwaIssuersListResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.array(rwaIssuerItemSchema),
});

/** `GET /v5/real-world-assets/issuers` (one issuer with linked tokens). */
export const rwaIssuerResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.object({
    id: z.string(),
    name: z.string().nullish(),
    tokens: z.array(rwaQuoteTokenSchema).nullish(),
  }),
});

/** `GET /v3/cryptocurrency/quotes/historical` by `crypto_id` (A5, D5). */
export const cryptoHistoricalPointSchema = z.object({
  timestamp: z.string(),
  quote: z.object({
    USD: z.object({ price: z.number().nullish() }).nullish(),
  }),
});

export const cryptoHistoricalResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.object({
    id: z.number(),
    quotes: z.array(cryptoHistoricalPointSchema),
  }),
});
