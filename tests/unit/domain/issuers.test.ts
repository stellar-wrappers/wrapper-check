import { describe, expect, it } from "vitest";

import { scoreIssuers } from "@/lib/domain/issuers";
import type { RwaAsset, WrapperToken } from "@/lib/domain/types";

function asset(rwaId: number): RwaAsset {
  return {
    rwaId,
    slug: `asset-${rwaId}`,
    symbol: `A${rwaId}`,
    name: `Asset ${rwaId}`,
    assetType: "stock",
    rank: null,
    primaryExchange: null,
  };
}

function token(issuerId: string | null, marketCapUsd: number | null, cryptoId: number): WrapperToken {
  return {
    cryptoId,
    symbol: `T${cryptoId}`,
    name: `T${cryptoId}`,
    issuerId,
    issuerName: issuerId ? `Issuer ${issuerId}` : null,
    priceUsd: 10,
    marketCapUsd,
    volume24hUsd: 20_000,
  };
}

describe("scoreIssuers", () => {
  it("aggregates tokens, market cap and distinct assets per issuer", () => {
    const scores = scoreIssuers([
      { asset: asset(1), tokens: [token("aaa", 100, 1), token("bbb", 300, 2)] },
      { asset: asset(2), tokens: [token("aaa", 100, 3)] },
    ]);

    expect(scores).toHaveLength(2);
    expect(scores[0]).toMatchObject({
      issuerId: "bbb",
      tokenCount: 1,
      totalTokenizedMarketCapUsd: 300,
      shareOfTotalMarketCap: 0.6,
      assetsCovered: 1,
    });
    expect(scores[1]).toMatchObject({
      issuerId: "aaa",
      tokenCount: 2,
      totalTokenizedMarketCapUsd: 200,
      shareOfTotalMarketCap: 0.4,
      assetsCovered: 2,
    });
  });

  it("skips tokens with no issuer id", () => {
    const scores = scoreIssuers([{ asset: asset(1), tokens: [token(null, 100, 1)] }]);
    expect(scores).toEqual([]);
  });

  it("ignores null market caps instead of poisoning the total", () => {
    const scores = scoreIssuers([
      { asset: asset(1), tokens: [token("aaa", null, 1), token("aaa", 50, 2)] },
    ]);

    expect(scores[0].totalTokenizedMarketCapUsd).toBe(50);
    expect(scores[0].tokenCount).toBe(2);
  });

  it("returns a zero share when nothing has a market cap", () => {
    const scores = scoreIssuers([{ asset: asset(1), tokens: [token("aaa", null, 1)] }]);
    expect(scores[0].shareOfTotalMarketCap).toBe(0);
  });

  it("counts flagged wrappers per issuer without changing the totals", () => {
    const scores = scoreIssuers([
      {
        asset: asset(1),
        tokens: [token("aaa", 100, 1), token("aaa", 100, 2), token("bbb", 100, 3)],
        flaggedCryptoIds: [2, 3],
      },
    ]);

    expect(scores.find((entry) => entry.issuerId === "aaa")).toMatchObject({
      tokenCount: 2,
      flaggedTokenCount: 1,
    });
    expect(scores.find((entry) => entry.issuerId === "bbb")).toMatchObject({
      tokenCount: 1,
      flaggedTokenCount: 1,
    });
  });

  it("reports zero flagged wrappers when nothing is flagged", () => {
    const scores = scoreIssuers([{ asset: asset(1), tokens: [token("aaa", 100, 1)] }]);
    expect(scores[0].flaggedTokenCount).toBe(0);
  });
});
