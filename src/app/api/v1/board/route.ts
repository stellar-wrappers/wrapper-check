/**
 * GET /api/v1/board (FR-8, R-6.1).
 * Thin: call the service, serialise. No logic here.
 */

import { getBoard } from "@/lib/services/board";

export async function GET() {
  const { data, freshness } = await getBoard();

  return Response.json(
    {
      freshness,
      assets: data.map((row) => ({
        rwaId: row.asset.rwaId,
        slug: row.asset.slug,
        symbol: row.asset.symbol,
        name: row.asset.name,
        assetType: row.asset.assetType,
        wrapperCount: row.wrapperCount,
        totalTokenizedMarketCapUsd: row.totalTokenizedMarketCapUsd,
        // Per-asset provenance: each asset is updated by CMC independently, so a
        // single top-level asOf would overstate the freshness of some rows.
        asOf: row.snapshot.asOf,
        referencePriceUsd: row.snapshot.referencePriceUsd,
        spreadBps: row.snapshot.spreadBps,
        flags: row.snapshot.assetFlags,
      })),
    },
    { headers: { "cache-control": "public, max-age=60, s-maxage=300" } },
  );
}
