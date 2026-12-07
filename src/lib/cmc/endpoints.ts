/**
 * Typed wrappers per endpoint (R-2.5), using the real parameter names
 * (`rwa_id`, `rwa_slug`, `issuer_id`) verified against production on 2026-12-04.
 *
 * Every parsed response has its `status.error_code` checked; a non-zero code
 * becomes a typed `CmcError` instead of silently empty data. Ids are batched by
 * 250 to save credits.
 */

import type { z } from "zod";

import { QUOTES_BATCH_SIZE, REVALIDATE } from "@/lib/config";
import { getEnv } from "@/lib/env";
import { cmcGet } from "@/lib/cmc/client";
import { recordCredits, type CmcOperation } from "@/lib/cmc/credits";
import { CmcError } from "@/lib/cmc/errors";
import {
  cryptoHistoricalResponseSchema,
  keyInfoResponseSchema,
  rwaAssetsListResponseSchema,
  rwaHistoricalResponseSchema,
  rwaInfoResponseSchema,
  rwaIssuerResponseSchema,
  rwaIssuersListResponseSchema,
  rwaMapResponseSchema,
  rwaQuotesLatestResponseSchema,
  statusErrorCode,
  type CmcStatus,
  type KeyInfoResponse,
} from "@/lib/cmc/schemas";

export type RwaMapResponse = z.infer<typeof rwaMapResponseSchema>;
export type RwaInfoResponse = z.infer<typeof rwaInfoResponseSchema>;
export type RwaQuotesLatestResponse = z.infer<typeof rwaQuotesLatestResponseSchema>;
export type RwaAssetsListResponse = z.infer<typeof rwaAssetsListResponseSchema>;
export type RwaHistoricalResponse = z.infer<typeof rwaHistoricalResponseSchema>;
export type RwaIssuersListResponse = z.infer<typeof rwaIssuersListResponseSchema>;
export type RwaIssuerResponse = z.infer<typeof rwaIssuerResponseSchema>;
export type CryptoHistoricalResponse = z.infer<typeof cryptoHistoricalResponseSchema>;

/** Split ids into request-sized chunks. */
export function chunk<T>(items: T[], size: number = QUOTES_BATCH_SIZE): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

async function getParsed<S extends z.ZodType>(
  path: string,
  query: Record<string, string | number | undefined>,
  schema: S,
  operation: CmcOperation,
  revalidateSeconds: number,
): Promise<z.infer<S>> {
  // CACHE_TTL_MULTIPLIER stretches every window after 9 Dec, when the key drops
  // to the Basic tier and the demo still has to survive judge traffic (R-8.4).
  const ttl = Math.round(revalidateSeconds * getEnv().CACHE_TTL_MULTIPLIER);
  const json = await cmcGet({ path, query, revalidateSeconds: ttl });
  const status = (json as { status?: CmcStatus }).status;

  // Check status first: a failed call has no usable `data`, and the error code
  // is more informative than a schema mismatch.
  const errorCode = statusErrorCode(status);
  if (errorCode !== 0) {
    recordCredits(operation, status);
    throw new CmcError("bad_payload", `CMC returned error_code ${errorCode} for ${operation}`, {
      errorCode,
    });
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new CmcError("bad_payload", `CMC response did not match the ${operation} schema`, {
      cause: parsed.error,
    });
  }

  recordCredits(operation, status);
  return parsed.data;
}

/** `GET /v5/real-world-assets/map` */
export async function getRwaMap(): Promise<RwaMapResponse> {
  return getParsed("/v5/real-world-assets/map", {}, rwaMapResponseSchema, "map", REVALIDATE.universe);
}

/** `GET /v5/real-world-assets/info` for up to 250 ids per call. */
export async function getRwaInfo(rwaIds: number[]): Promise<RwaInfoResponse> {
  const rwaAssets: RwaInfoResponse["data"]["rwa_assets"] = [];
  let status: RwaInfoResponse["status"] = {};
  for (const batch of chunk(rwaIds)) {
    const response = await getParsed(
      "/v5/real-world-assets/info",
      { rwa_id: batch.join(",") },
      rwaInfoResponseSchema,
      "info",
      REVALIDATE.universe,
    );
    rwaAssets.push(...response.data.rwa_assets);
    status = response.status;
  }
  return { status, data: { rwa_assets: rwaAssets } };
}

/** `GET /v5/real-world-assets/quotes/latest`, batched by 250 ids. */
export async function getRwaQuotesLatest(rwaIds: number[]): Promise<RwaQuotesLatestResponse> {
  const rwaAssets: RwaQuotesLatestResponse["data"]["rwa_assets"] = [];
  let status: RwaQuotesLatestResponse["status"] = {};
  for (const batch of chunk(rwaIds)) {
    const response = await getParsed(
      "/v5/real-world-assets/quotes/latest",
      { rwa_id: batch.join(",") },
      rwaQuotesLatestResponseSchema,
      "quotes_latest",
      REVALIDATE.quotes,
    );
    rwaAssets.push(...response.data.rwa_assets);
    status = response.status;
  }
  return { status, data: { rwa_assets: rwaAssets } };
}

/** `GET /v5/real-world-assets/assets/list` */
export async function getRwaAssetsList(
  options: { start?: number; limit?: number } = {},
): Promise<RwaAssetsListResponse> {
  return getParsed(
    "/v5/real-world-assets/assets/list",
    { start: options.start, limit: options.limit },
    rwaAssetsListResponseSchema,
    "assets_list",
    REVALIDATE.quotes,
  );
}

/** `GET /v5/real-world-assets/quotes/historical` (aggregate chart only). */
export async function getRwaHistorical(
  rwaId: number,
  timeStart?: string,
  timeEnd?: string,
  interval: "daily" | "hourly" = "daily",
): Promise<RwaHistoricalResponse> {
  return getParsed(
    "/v5/real-world-assets/quotes/historical",
    { rwa_id: rwaId, time_start: timeStart, time_end: timeEnd, interval },
    rwaHistoricalResponseSchema,
    "quotes_historical",
    REVALIDATE.historical,
  );
}

/** `GET /v5/real-world-assets/issuers/list` */
export async function getRwaIssuersList(): Promise<RwaIssuersListResponse> {
  return getParsed(
    "/v5/real-world-assets/issuers/list",
    {},
    rwaIssuersListResponseSchema,
    "issuers_list",
    REVALIDATE.universe,
  );
}

/** `GET /v5/real-world-assets/issuers` for one issuer. */
export async function getRwaIssuer(issuerId: string): Promise<RwaIssuerResponse> {
  return getParsed(
    "/v5/real-world-assets/issuers",
    { issuer_id: issuerId },
    rwaIssuerResponseSchema,
    "issuer",
    REVALIDATE.universe,
  );
}

/** `GET /v3/cryptocurrency/quotes/historical` for one token, one UTC daily grid. */
export async function getCryptoHistorical(
  cryptoId: number,
  timeStart: string,
  timeEnd: string,
): Promise<CryptoHistoricalResponse> {
  return getParsed(
    "/v3/cryptocurrency/quotes/historical",
    { id: cryptoId, time_start: timeStart, time_end: timeEnd, interval: "daily", convert: "USD" },
    cryptoHistoricalResponseSchema,
    "crypto_historical",
    REVALIDATE.historical,
  );
}

/** Pull one token's daily points out of the id-keyed v3 response. */
export function cryptoHistoryPoints(
  response: CryptoHistoricalResponse,
  cryptoId: number,
): { t: string; priceUsd: number }[] {
  const entry = response.data[String(cryptoId)];
  if (!entry) return [];

  return entry.quotes.flatMap((point) => {
    const price = point.quote.USD?.price;
    return typeof price === "number" && price > 0 ? [{ t: point.timestamp, priceUsd: price }] : [];
  });
}

/** Key info utility: read plan limits and credits used (R-1.2). */
export async function getKeyInfo(): Promise<KeyInfoResponse> {
  return getParsed("/v1/key/info", {}, keyInfoResponseSchema, "key_info", 0);
}

/**
 * Plan and usage for `/evidence`, cached for an hour so a page view costs at
 * most one credit per hour per cache window instead of one per request.
 */
export async function getKeyInfoCached(): Promise<KeyInfoResponse> {
  return getParsed("/v1/key/info", {}, keyInfoResponseSchema, "key_info", 60 * 60);
}
