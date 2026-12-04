/**
 * Issuer rollups (R-3.7, FR-6): token counts, share of tokenized market cap,
 * assets covered. Pure; inputs are already-mapped domain types.
 */

import type { IssuerScore, RwaAsset, WrapperToken } from "@/lib/domain/types";

export interface IssuerInput {
  asset: RwaAsset;
  tokens: WrapperToken[];
}

/** One score per issuer present in the input, largest market cap first. */
export function scoreIssuers(inputs: IssuerInput[]): IssuerScore[] {
  const byIssuer = new Map<
    string,
    { name: string; tokenCount: number; marketCapUsd: number; assets: Set<number> }
  >();

  for (const { asset, tokens } of inputs) {
    for (const token of tokens) {
      if (!token.issuerId) continue;
      const entry = byIssuer.get(token.issuerId) ?? {
        name: token.issuerName ?? "Unknown issuer",
        tokenCount: 0,
        marketCapUsd: 0,
        assets: new Set<number>(),
      };
      entry.tokenCount += 1;
      entry.marketCapUsd += token.marketCapUsd ?? 0;
      entry.assets.add(asset.rwaId);
      byIssuer.set(token.issuerId, entry);
    }
  }

  const total = [...byIssuer.values()].reduce((sum, entry) => sum + entry.marketCapUsd, 0);

  return [...byIssuer.entries()]
    .map(([issuerId, entry]) => ({
      issuerId,
      name: entry.name,
      tokenCount: entry.tokenCount,
      totalTokenizedMarketCapUsd: entry.marketCapUsd,
      shareOfTotalMarketCap: total > 0 ? entry.marketCapUsd / total : 0,
      assetsCovered: entry.assets.size,
    }))
    .sort((a, b) => b.totalTokenizedMarketCapUsd - a.totalTokenizedMarketCapUsd);
}
