/**
 * Zod wire schemas, written against real captured responses (2026-12-04).
 *
 * Verified shapes (A11 confirmed for these endpoints):
 *   map            -> data.rwa_assets[]
 *   info           -> data.rwa_assets[]
 *   assets/list    -> data.rwa_assets[] + total_size, has_more
 *   quotes/latest  -> data.rwa_assets[] with tokens[] and tradfi_markets[]
 *   quotes/historical -> data.rwa_assets[] with quotes[]
 *   issuers/list   -> data.issuers[]
 *   issuers        -> data { issuer_id, tokens[] }
 *
 * `status.error_code` is a STRING on the real API (e.g. "0"), so it is parsed as
 * string or number. Wire types stay in this folder (rule 4).
 */

import { z } from "zod";

/** Envelope status present on every response. */
export const cmcStatusSchema = z.object({
  timestamp: z.string().nullish(),
  error_code: z.union([z.number(), z.string()]).nullish(),
  error_message: z.string().nullish(),
  credit_count: z.number().nullish(),
  elapsed: z.number().nullish(),
  total_count: z.number().nullish(),
  notice: z.string().nullish(),
  category: z.string().nullish(),
  error_detail: z.string().nullish(),
});

export type CmcStatus = z.infer<typeof cmcStatusSchema>;

/** Normalised numeric error code: "0" and 0 both mean success. */
export function statusErrorCode(status: CmcStatus | null | undefined): number {
  const raw = status?.error_code;
  if (raw === undefined || raw === null) return 0;
  const code = typeof raw === "string" ? Number(raw) : raw;
  return Number.isFinite(code) ? code : -1;
}

/** Asset classes we map; anything else is quarantined at the boundary. */
export const assetTypeSchema = z.enum([
  "stock",
  "commodity",
  "currency",
  "government_security",
  "etf",
  "real_estate",
]);

/** Fields shared by every RWA record. */
const rwaAssetCoreSchema = z.object({
  rwa_id: z.number(),
  slug: z.string().nullish(),
  symbol: z.string().nullish(),
  name: z.string().nullish(),
  asset_type: z.string().nullish(),
  rwa_rank: z.number().nullish(),
  has_tokens: z.boolean().nullish(),
});

/** `GET /v5/real-world-assets/map` (0 credits). */
export const rwaMapItemSchema = rwaAssetCoreSchema.extend({
  first_historical_data: z.string().nullish(),
  last_historical_data: z.string().nullish(),
});

export const rwaMapResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.object({ rwa_assets: z.array(rwaMapItemSchema) }),
});

/**
 * `GET /v5/real-world-assets/info`.
 *
 * Only the fields we use are declared: `about` is an object on the real API and
 * other descriptive fields change shape, so they are stripped rather than
 * validated. We need the exchange for session logic and nothing else.
 */
export const rwaInfoItemSchema = rwaAssetCoreSchema.extend({
  primary_exchange: z.string().nullish(),
});

export const rwaInfoResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.object({ rwa_assets: z.array(rwaInfoItemSchema) }),
});

/** One converted aggregate quote (USD only). */
export const rwaAggregateQuoteSchema = z.object({
  symbol: z.string().nullish(),
  crypto_id: z.number().nullish(),
  average_tokenized_price: z.number().nullish(),
  tokenized_market_cap: z.number().nullish(),
  tokenized_volume_24h: z.number().nullish(),
  last_updated: z.string().nullish(),
});

/** One tokenized wrapper inside a quotes/latest entry. */
export const rwaQuoteTokenSchema = z.object({
  crypto_id: z.number(),
  symbol: z.string().nullish(),
  name: z.string().nullish(),
  /** 24-char hex string. Never coerced to a number. */
  issuer_id: z.string().nullish(),
  issuer_name: z.string().nullish(),
  price: z.number().nullish(),
  market_cap: z.number().nullish(),
  volume_24h: z.number().nullish(),
});

export type RwaQuoteToken = z.infer<typeof rwaQuoteTokenSchema>;

/** A venue where the underlying trades. Context only, never a price source (D10). */
export const tradfiMarketSchema = z.object({
  exchange: z
    .object({
      slug: z.string().nullish(),
      name: z.string().nullish(),
      exchange_id: z.number().nullish(),
    })
    .nullish(),
  ticker: z.string().nullish(),
  market_url: z.string().nullish(),
});

/** `GET /v5/real-world-assets/quotes/latest` (core call). */
export const rwaQuoteItemSchema = rwaAssetCoreSchema.extend({
  quotes: z.array(rwaAggregateQuoteSchema).nullish(),
  average_tokenized_price: z.number().nullish(),
  tokenized_market_cap: z.number().nullish(),
  tokenized_volume_24h: z.number().nullish(),
  last_updated: z.string().nullish(),
  tokens: z.array(rwaQuoteTokenSchema).nullish(),
  tradfi_markets: z.array(tradfiMarketSchema).nullish(),
});

export const rwaQuotesLatestResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.object({ rwa_assets: z.array(rwaQuoteItemSchema) }),
});

/** `GET /v5/real-world-assets/assets/list` (ranked list with aggregates). */
export const rwaListAssetSchema = rwaAssetCoreSchema.extend({
  quotes: z.array(rwaAggregateQuoteSchema).nullish(),
  average_tokenized_price: z.number().nullish(),
  tokenized_market_cap: z.number().nullish(),
  tokenized_volume_24h: z.number().nullish(),
  last_updated: z.string().nullish(),
});

export const rwaAssetsListResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.object({
    rwa_assets: z.array(rwaListAssetSchema),
    total_size: z.number().nullish(),
    has_more: z.boolean().nullish(),
  }),
});

/** `GET /v5/real-world-assets/quotes/historical` (aggregate only, FR-7). */
export const rwaHistoricalPointSchema = z.object({
  timestamp: z.string(),
  convert_id: z.number().nullish(),
  convert_symbol: z.string().nullish(),
  average_tokenized_price: z.number().nullish(),
  tokenized_market_cap: z.number().nullish(),
  tokenized_volume_24h: z.number().nullish(),
});

export const rwaHistoricalResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.object({
    rwa_assets: z.array(
      rwaAssetCoreSchema.extend({ quotes: z.array(rwaHistoricalPointSchema).nullish() }),
    ),
  }),
});

/** `GET /v5/real-world-assets/issuers/list`. */
export const rwaIssuerItemSchema = z.object({
  issuer_id: z.string(),
  name: z.string().nullish(),
  website: z.string().nullish(),
  logo: z.string().nullish(),
  num_tokens: z.number().nullish(),
});

export const rwaIssuersListResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.object({
    issuers: z.array(rwaIssuerItemSchema),
    total_size: z.number().nullish(),
    has_more: z.boolean().nullish(),
  }),
});

/** `GET /v5/real-world-assets/issuers` (one issuer with linked tokens). */
export const rwaIssuerResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.object({
    issuer_id: z.string(),
    name: z.string().nullish(),
    website: z.string().nullish(),
    num_tokens: z.number().nullish(),
    total_size: z.number().nullish(),
    has_more: z.boolean().nullish(),
    tokens: z
      .array(
        z.object({
          crypto_id: z.number(),
          rwa_id: z.number().nullish(),
          symbol: z.string().nullish(),
          name: z.string().nullish(),
        }),
      )
      .nullish(),
  }),
});

/** `GET /v1/key/info` (plan and usage totals). */
export const keyInfoResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.object({
    plan: z
      .object({
        credit_limit_monthly: z.number().nullish(),
        rate_limit_minute: z.number().nullish(),
        credit_limit_monthly_reset: z.string().nullish(),
      })
      .nullish(),
    usage: z
      .object({
        current_minute: z
          .object({ requests_made: z.number().nullish(), requests_left: z.number().nullish() })
          .nullish(),
        current_day: z.object({ credits_used: z.number().nullish() }).nullish(),
        current_month: z
          .object({ credits_used: z.number().nullish(), credits_left: z.number().nullish() })
          .nullish(),
      })
      .nullish(),
  }),
});

export type KeyInfoResponse = z.infer<typeof keyInfoResponseSchema>;

/** `GET /v3/cryptocurrency/quotes/historical` by `crypto_id` (A5, D5). */
export const cryptoHistoricalPointSchema = z.object({
  timestamp: z.string(),
  quote: z.object({
    USD: z.object({ price: z.number().nullish() }).nullish(),
  }),
});

/**
 * v3 historical keys `data` by crypto id as a STRING (verified 2026-12-04):
 * data["36992"] = { id, name, symbol, quotes: [{ timestamp, quote: { USD: { price } } }] }
 */
export const cryptoHistoricalAssetSchema = z.object({
  id: z.number(),
  name: z.string().nullish(),
  symbol: z.string().nullish(),
  quotes: z.array(cryptoHistoricalPointSchema),
});

export const cryptoHistoricalResponseSchema = z.object({
  status: cmcStatusSchema,
  data: z.record(z.string(), cryptoHistoricalAssetSchema),
});
