import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/cmc/endpoints", () => ({
  getRwaMap: vi.fn(),
  getRwaInfo: vi.fn(),
  getRwaQuotesLatest: vi.fn(),
}));

import { resetLastGood } from "@/lib/cache/lastgood";
import { resetSingleflight } from "@/lib/cache/singleflight";
import { resetSnapshotCache } from "@/lib/cache/snapshot";
import { getRwaInfo, getRwaMap, getRwaQuotesLatest } from "@/lib/cmc/endpoints";
import { getBoard } from "@/lib/services/board";

const mapResponse = {
  status: { credit_count: 0 },
  data: {
    rwa_assets: [
      { rwa_id: 1, slug: "nvidia", symbol: "NVDA", name: "NVIDIA", rwa_rank: 1, asset_type: "stock", has_tokens: true },
    ],
  },
};

const infoResponse = {
  status: { credit_count: 1 },
  data: { rwa_assets: [{ rwa_id: 1, primary_exchange: "NASDAQ" }] },
};

const quotesResponse = {
  status: { credit_count: 1 },
  data: {
    rwa_assets: [
      {
        rwa_id: 1,
        slug: "nvidia",
        symbol: "NVDA",
        name: "NVIDIA",
        asset_type: "stock",
        last_updated: new Date().toISOString(),
        tokens: [
          { crypto_id: 11, symbol: "NVDAX", issuer_id: "8f3a1c9b2d4e5f60718293a4", issuer_name: "Backed", price: 100, market_cap: 1_000_000, volume_24h: 50_000 },
          { crypto_id: 12, symbol: "NVDAon", issuer_id: "5c2b7e4a9d1f308162738495", issuer_name: "Ondo", price: 101, market_cap: 900_000, volume_24h: 40_000 },
        ],
      },
    ],
  },
};

beforeEach(() => {
  vi.resetAllMocks();
  resetLastGood();
  resetSingleflight();
  resetSnapshotCache();
});

describe("getBoard", () => {
  it("returns live rows from CMC", async () => {
    vi.mocked(getRwaMap).mockResolvedValue(mapResponse);
    vi.mocked(getRwaInfo).mockResolvedValue(infoResponse);
    vi.mocked(getRwaQuotesLatest).mockResolvedValue(quotesResponse);

    const result = await getBoard();

    expect(result.freshness.source).toBe("live");
    expect(result.data).toHaveLength(1);
    expect(result.data[0].wrapperCount).toBe(2);
    expect(result.data[0].snapshot.spreadBps).toBeCloseTo(100, 6);
    expect(result.freshness.sample).toBeUndefined();
  });

  it("degrades rather than showing an empty board when every asset has one wrapper", async () => {
    vi.mocked(getRwaMap).mockResolvedValue(mapResponse);
    vi.mocked(getRwaInfo).mockResolvedValue(infoResponse);
    vi.mocked(getRwaQuotesLatest).mockResolvedValue({
      ...quotesResponse,
      data: {
        rwa_assets: [
          {
            ...quotesResponse.data.rwa_assets[0],
            tokens: [quotesResponse.data.rwa_assets[0].tokens![0]],
          },
        ],
      },
    });

    const result = await getBoard();
    expect(result.freshness.source).toBe("snapshot");
    expect(result.data.length).toBeGreaterThan(0);
  });

  it("serves the committed snapshot when CMC fails and nothing is cached", async () => {
    vi.mocked(getRwaMap).mockRejectedValue(new Error("upstream down"));
    vi.mocked(getRwaInfo).mockRejectedValue(new Error("upstream down"));
    vi.mocked(getRwaQuotesLatest).mockRejectedValue(new Error("upstream down"));

    const result = await getBoard();

    expect(result.freshness.source).toBe("snapshot");
    // Whatever is committed, the snapshot must be usable and honestly labelled.
    expect(result.freshness.sample).not.toBe(true);
    expect(result.data.length).toBeGreaterThan(0);
  });

  it("serves last-good data when a later call fails", async () => {
    vi.mocked(getRwaMap).mockResolvedValue(mapResponse);
    vi.mocked(getRwaInfo).mockResolvedValue(infoResponse);
    vi.mocked(getRwaQuotesLatest).mockResolvedValue(quotesResponse);
    const live = await getBoard();
    expect(live.freshness.source).toBe("live");

    vi.mocked(getRwaMap).mockRejectedValue(new Error("upstream down"));
    const cached = await getBoard();

    expect(cached.freshness.source).toBe("cache");
    expect(cached.data[0].asset.slug).toBe("nvidia");
  });
});
