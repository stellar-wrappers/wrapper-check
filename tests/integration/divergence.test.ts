import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/services/board", () => ({ getBoard: vi.fn() }));
vi.mock("@/lib/cmc/endpoints", () => ({
  getCryptoHistorical: vi.fn(),
  cryptoHistoryPoints: vi.fn(),
}));

import { resetLastGood } from "@/lib/cache/lastgood";
import { resetSingleflight } from "@/lib/cache/singleflight";
import { cryptoHistoryPoints, getCryptoHistorical } from "@/lib/cmc/endpoints";
import type { BoardRow, WrapperMetrics } from "@/lib/domain/types";
import { getAssetDivergence } from "@/lib/services/asset";
import { getBoard } from "@/lib/services/board";

function wrapper(cryptoId: number, symbol: string, marketCapUsd: number): WrapperMetrics {
  return {
    token: {
      cryptoId,
      symbol,
      name: symbol,
      issuerId: "8f3a1c9b2d4e5f60718293a4",
      issuerName: "Backed",
      priceUsd: 100,
      marketCapUsd,
      volume24hUsd: 1_000_000,
    },
    deviationBps: 0,
    turnover: 0.1,
    included: true,
    flags: [],
  };
}

function boardRow(): BoardRow {
  return {
    asset: {
      rwaId: 1,
      slug: "nvidia",
      symbol: "NVDA",
      name: "NVIDIA",
      assetType: "stock",
      rank: 1,
      primaryExchange: "NASDAQ",
    },
    snapshot: {
      rwaId: 1,
      asOf: "2026-12-04T00:00:00.000Z",
      fetchedAt: "2026-12-04T00:00:00.000Z",
      referencePriceUsd: 100,
      spreadBps: 100,
      wrappers: [wrapper(11, "NVDAX", 900_000), wrapper(12, "NVDAon", 500_000), wrapper(13, "NVDAx", 300_000)],
      assetFlags: [],
    },
    wrapperCount: 3,
    totalTokenizedMarketCapUsd: 1_700_000,
  };
}

const twoDays = (base: number) => [
  { t: "2026-12-01T00:00:00.000Z", priceUsd: base },
  { t: "2026-12-02T00:00:00.000Z", priceUsd: base + 1 },
];

beforeEach(() => {
  vi.resetAllMocks();
  // The service caches the assembled view per slug, so each case starts cold.
  resetLastGood();
  resetSingleflight();
  vi.mocked(getBoard).mockResolvedValue({
    data: [boardRow()],
    freshness: { source: "live", asOf: "2026-12-04T00:00:00.000Z", ageSeconds: 0 },
  });
  vi.mocked(getCryptoHistorical).mockResolvedValue({} as never);
});

describe("getAssetDivergence", () => {
  it("aligns tokens and returns the spread series", async () => {
    vi.mocked(cryptoHistoryPoints).mockImplementation((_response, cryptoId) => {
      if (cryptoId === 11) return twoDays(100);
      if (cryptoId === 12) return twoDays(100.5);
      return twoDays(100.5); // third token identical to the second
    });

    const result = await getAssetDivergence("nvidia");

    expect(result).not.toBeNull();
    expect(result?.data.points).toHaveLength(2);
    expect(result?.data.points[0].spreadBps).toBeCloseTo(50, 6);
    expect(result?.data.tokens.map((token) => token.symbol)).toEqual(["NVDAX", "NVDAon", "NVDAx"]);
    expect(result?.data.skipped).toEqual([]);
  });

  it("keeps the chart alive when one wrapper's history fails", async () => {
    vi.mocked(getCryptoHistorical).mockImplementation(async (cryptoId) => {
      if (cryptoId === 13) throw new Error("plan limit");
      return {} as never;
    });
    vi.mocked(cryptoHistoryPoints).mockImplementation((_response, cryptoId) =>
      cryptoId === 11 ? twoDays(100) : twoDays(101),
    );

    const result = await getAssetDivergence("nvidia");

    expect(result).not.toBeNull();
    expect(result?.data.tokens).toHaveLength(2);
    expect(result?.data.skipped).toEqual(["NVDAx"]);
    expect(result?.data.points[0].spreadBps).toBeCloseTo(100, 6);
  });

  it("drops a wrapper whose history is too sparse to chart", async () => {
    vi.mocked(cryptoHistoryPoints).mockImplementation((_response, cryptoId) =>
      cryptoId === 13 ? [{ t: "2026-12-01T00:00:00.000Z", priceUsd: 100 }] : twoDays(100),
    );

    const result = await getAssetDivergence("nvidia");

    expect(result?.data.tokens).toHaveLength(2);
    expect(result?.data.skipped).toEqual(["NVDAx"]);
  });

  it("returns null when fewer than two wrappers have history", async () => {
    vi.mocked(getCryptoHistorical).mockRejectedValue(new Error("plan limit"));

    expect(await getAssetDivergence("nvidia")).toBeNull();
  });

  it("returns null for an unknown slug", async () => {
    expect(await getAssetDivergence("nope")).toBeNull();
  });
});
