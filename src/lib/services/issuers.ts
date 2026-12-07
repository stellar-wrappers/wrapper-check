/**
 * Issuer service (R-4.6, FR-6). Rolls up tokens already fetched for the board,
 * so it adds no upstream calls.
 */

import { scoreIssuers } from "@/lib/domain/issuers";
import type { IssuerScore, ServiceResult } from "@/lib/domain/types";
import { getBoard } from "@/lib/services/board";

export async function getIssuers(): Promise<ServiceResult<IssuerScore[]>> {
  const board = await getBoard();
  const scores = scoreIssuers(issuerInputs(board.data));

  return { data: scores, freshness: board.freshness };
}

/** Board rows to issuer inputs, carrying which wrappers are flagged. */
function issuerInputs(rows: Awaited<ReturnType<typeof getBoard>>["data"]) {
  return rows.map((row) => ({
    asset: row.asset,
    tokens: row.snapshot.wrappers.map((wrapper) => wrapper.token),
    flaggedCryptoIds: row.snapshot.wrappers
      .filter((wrapper) => wrapper.flags.length > 0)
      .map((wrapper) => wrapper.token.cryptoId),
  }));
}

/** One issuer plus the assets it wraps, derived from the same board dataset. */
export async function getIssuer(
  issuerId: string,
): Promise<ServiceResult<IssuerView> | null> {
  const board = await getBoard();
  const scores = scoreIssuers(issuerInputs(board.data));
  const score = scores.find((entry) => entry.issuerId === issuerId);
  if (!score) return null;

  const rows = board.data.filter((row) =>
    row.snapshot.wrappers.some((wrapper) => wrapper.token.issuerId === issuerId),
  );

  return {
    data: {
      score,
      assets: rows.map((row) => ({
        asset: row.asset,
        spreadBps: row.snapshot.spreadBps,
        wrapperCount: row.wrapperCount,
      })),
    },
    freshness: board.freshness,
  };
}

export interface IssuerView {
  score: IssuerScore;
  assets: { asset: { rwaId: number; slug: string; symbol: string; name: string }; spreadBps: number | null; wrapperCount: number }[];
}
