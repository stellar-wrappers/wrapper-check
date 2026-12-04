/**
 * Typed wrappers per endpoint (R-2.5). Each returns parsed wire types; callers
 * map them with `mappers.ts`. Batching (250 ids) and `has_more` pagination live
 * here, not in services.
 *
 * TODO(R-2.5): implement each wrapper over `cmcGet`.
 */

import type { z } from "zod";
import type {
  rwaMapResponseSchema,
  rwaInfoResponseSchema,
  rwaQuotesLatestResponseSchema,
  rwaAssetsListResponseSchema,
  rwaHistoricalResponseSchema,
  rwaIssuersListResponseSchema,
  rwaIssuerResponseSchema,
  cryptoHistoricalResponseSchema,
} from "@/lib/cmc/schemas";

export type RwaMapResponse = z.infer<typeof rwaMapResponseSchema>;
export type RwaInfoResponse = z.infer<typeof rwaInfoResponseSchema>;
export type RwaQuotesLatestResponse = z.infer<typeof rwaQuotesLatestResponseSchema>;
export type RwaAssetsListResponse = z.infer<typeof rwaAssetsListResponseSchema>;
export type RwaHistoricalResponse = z.infer<typeof rwaHistoricalResponseSchema>;
export type RwaIssuersListResponse = z.infer<typeof rwaIssuersListResponseSchema>;
export type RwaIssuerResponse = z.infer<typeof rwaIssuerResponseSchema>;
export type CryptoHistoricalResponse = z.infer<typeof cryptoHistoricalResponseSchema>;

/** `GET /v5/real-world-assets/map` */
export async function getRwaMap(): Promise<RwaMapResponse> {
  throw new Error("TODO(R-2.5): getRwaMap is not implemented yet");
}

/** `GET /v5/real-world-assets/info` for up to 250 ids per call. */
export async function getRwaInfo(_rwaIds: number[]): Promise<RwaInfoResponse> {
  throw new Error("TODO(R-2.5): getRwaInfo is not implemented yet");
}

/** `GET /v5/real-world-assets/quotes/latest`, batched. */
export async function getRwaQuotesLatest(_rwaIds: number[]): Promise<RwaQuotesLatestResponse> {
  throw new Error("TODO(R-2.5): getRwaQuotesLatest is not implemented yet");
}

/** `GET /v5/real-world-assets/assets/list` */
export async function getRwaAssetsList(_options?: {
  start?: number;
  limit?: number;
}): Promise<RwaAssetsListResponse> {
  throw new Error("TODO(R-2.5): getRwaAssetsList is not implemented yet");
}

/** `GET /v5/real-world-assets/quotes/historical` (aggregate chart only). */
export async function getRwaHistorical(_rwaId: number): Promise<RwaHistoricalResponse> {
  throw new Error("TODO(R-2.5): getRwaHistorical is not implemented yet");
}

/** `GET /v5/real-world-assets/issuers/list` */
export async function getRwaIssuersList(): Promise<RwaIssuersListResponse> {
  throw new Error("TODO(R-2.5): getRwaIssuersList is not implemented yet");
}

/** `GET /v5/real-world-assets/issuers` for one issuer. */
export async function getRwaIssuer(_issuerId: string): Promise<RwaIssuerResponse> {
  throw new Error("TODO(R-2.5): getRwaIssuer is not implemented yet");
}

/** `GET /v3/cryptocurrency/quotes/historical` for one token, one UTC daily grid. */
export async function getCryptoHistorical(
  _cryptoId: number,
  _timeStart: string,
  _timeEnd: string,
): Promise<CryptoHistoricalResponse> {
  throw new Error("TODO(R-2.5): getCryptoHistorical is not implemented yet");
}

/** Key info utility: read plan limits and credits used (R-1.2). */
export async function getKeyInfo(): Promise<unknown> {
  throw new Error("TODO(R-1.2): getKeyInfo is not implemented yet");
}
