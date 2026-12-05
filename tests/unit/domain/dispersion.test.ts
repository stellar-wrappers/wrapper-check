import { describe, expect, it } from "vitest";

import { computeDispersion, computeSpreadBps } from "@/lib/domain/dispersion";
import type { AssetType, DispersionConfig, RwaAsset, WrapperToken } from "@/lib/domain/types";

const config: DispersionConfig = {
  minVolumeUsd: 10_000,
  suspectThreshold: 0.1,
  staleAfterSeconds: 900,
  lowTurnoverThreshold: 0.005,
};

const asOf = "2026-12-04T15:00:00.000Z";
const fetchedAt = "2026-12-04T15:01:00.000Z";

function asset(overrides: Partial<RwaAsset> = {}): RwaAsset {
  return {
    rwaId: 1,
    slug: "nvidia",
    symbol: "NVDA",
    name: "NVIDIA",
    assetType: "stock" as AssetType,
    rank: 1,
    primaryExchange: "NASDAQ",
    ...overrides,
  };
}

function token(overrides: Partial<WrapperToken> & { cryptoId: number }): WrapperToken {
  return {
    symbol: `T${overrides.cryptoId}`,
    name: `Token ${overrides.cryptoId}`,
    issuerId: "8f3a1c9b2d4e5f60718293a4",
    issuerName: "Backed",
    priceUsd: 100,
    marketCapUsd: 1_000_000,
    volume24hUsd: 50_000,
    ...overrides,
  };
}

function run(tokens: WrapperToken[], overrides: Partial<RwaAsset> = {}, at = asOf) {
  return computeDispersion(
    { asset: asset(overrides), tokens, asOf: at, fetchedAt },
    config,
  );
}

describe("computeDispersion", () => {
  it("computes reference, spread and deviations for two liquid wrappers", () => {
    const snapshot = run([token({ cryptoId: 1, priceUsd: 100 }), token({ cryptoId: 2, priceUsd: 101 })]);

    expect(snapshot.referencePriceUsd).toBeCloseTo(100.5, 6);
    expect(snapshot.spreadBps).toBeCloseTo(100, 6);
    expect(snapshot.wrappers.every((wrapper) => wrapper.included)).toBe(true);
    expect(snapshot.wrappers[0].deviationBps).toBeCloseTo(-49.7512, 3);
    expect(snapshot.wrappers[1].deviationBps).toBeCloseTo(49.7512, 3);
  });

  it("weights the reference price by volume", () => {
    const snapshot = run([
      token({ cryptoId: 1, priceUsd: 100, volume24hUsd: 900_000 }),
      token({ cryptoId: 2, priceUsd: 110, volume24hUsd: 100_000 }),
    ]);

    expect(snapshot.referencePriceUsd).toBeCloseTo(101, 6);
  });

  it("excludes a token with no price and keeps the rest usable", () => {
    const snapshot = run([
      token({ cryptoId: 1, priceUsd: 100 }),
      token({ cryptoId: 2, priceUsd: 102 }),
      token({ cryptoId: 3, priceUsd: null, volume24hUsd: null }),
    ]);

    const excluded = snapshot.wrappers[2];
    expect(excluded.included).toBe(false);
    expect(excluded.deviationBps).toBeNull();
    expect(excluded.flags).toContain("LOW_LIQUIDITY");
    expect(snapshot.spreadBps).toBeCloseTo(200, 6);
  });

  it("excludes a zero price", () => {
    const snapshot = run([token({ cryptoId: 1, priceUsd: 0 }), token({ cryptoId: 2, priceUsd: 100 })]);

    expect(snapshot.wrappers[0].included).toBe(false);
    expect(snapshot.wrappers[0].deviationBps).toBeNull();
    expect(snapshot.referencePriceUsd).toBeNull();
    expect(snapshot.spreadBps).toBeNull();
  });

  it("flags and excludes a wrapper below the liquidity floor", () => {
    const snapshot = run([
      token({ cryptoId: 1, priceUsd: 100 }),
      token({ cryptoId: 2, priceUsd: 100.5 }),
      token({ cryptoId: 3, priceUsd: 130, volume24hUsd: 500 }),
    ]);

    expect(snapshot.wrappers[2].included).toBe(false);
    expect(snapshot.wrappers[2].flags).toContain("LOW_LIQUIDITY");
    expect(snapshot.spreadBps).toBeCloseTo(50, 6);
  });

  it("flags an outlier as suspect and excludes it from reference and spread", () => {
    const snapshot = run([
      token({ cryptoId: 1, priceUsd: 100 }),
      token({ cryptoId: 2, priceUsd: 101 }),
      token({ cryptoId: 3, priceUsd: 150 }),
    ]);

    expect(snapshot.wrappers[2].included).toBe(false);
    expect(snapshot.wrappers[2].flags).toContain("SUSPECT_PRICE");
    expect(snapshot.spreadBps).toBeCloseTo(100, 6);
  });

  it("reports a single wrapper without reference or spread", () => {
    const snapshot = run([token({ cryptoId: 1 })]);

    expect(snapshot.referencePriceUsd).toBeNull();
    expect(snapshot.spreadBps).toBeNull();
    expect(snapshot.assetFlags).toContain("SINGLE_WRAPPER");
    expect(snapshot.assetFlags).toContain("LOW_LIQUIDITY");
  });

  it("leaves turnover null when market cap is missing or not positive", () => {
    const snapshot = run([
      token({ cryptoId: 1, marketCapUsd: null }),
      token({ cryptoId: 2, marketCapUsd: 0 }),
      token({ cryptoId: 3, marketCapUsd: 2_000_000, volume24hUsd: 500_000 }),
    ]);

    expect(snapshot.wrappers[0].turnover).toBeNull();
    expect(snapshot.wrappers[1].turnover).toBeNull();
    expect(snapshot.wrappers[2].turnover).toBeCloseTo(0.25, 6);
  });

  it("needs two liquid wrappers before it publishes a reference price", () => {
    const snapshot = run([
      token({ cryptoId: 1, priceUsd: 100 }),
      token({ cryptoId: 2, priceUsd: 101, volume24hUsd: 0 }),
    ]);

    expect(snapshot.referencePriceUsd).toBeNull();
    expect(snapshot.spreadBps).toBeNull();
  });

  it("marks value-accruing asset types as structural", () => {
    const snapshot = run(
      [token({ cryptoId: 1, priceUsd: 10 }), token({ cryptoId: 2, priceUsd: 10.12 })],
      { assetType: "government_security" },
    );

    expect(snapshot.assetFlags).toContain("STRUCTURAL");
    expect(snapshot.wrappers[0].flags).toContain("STRUCTURAL");
    // Still measured: structural assets are shown, just never treated as an anomaly.
    expect(snapshot.spreadBps).toBeCloseTo(120, 6);
  });

  it("marks stale data from the asset timestamp", () => {
    const snapshot = run([token({ cryptoId: 1 }), token({ cryptoId: 2 })], {}, "2026-12-04T14:00:00.000Z");

    expect(snapshot.assetFlags).toContain("STALE");
  });

  it("does not call a closed-session stock stale for an old close price", () => {
    // Friday 18:00 New York: the market closed hours ago, so the last price is old by design.
    const snapshot = computeDispersion(
      {
        asset: asset(),
        tokens: [token({ cryptoId: 1 }), token({ cryptoId: 2 })],
        asOf: "2026-12-04T00:00:00.000Z",
        fetchedAt: "2026-12-04T23:00:00.000Z",
      },
      config,
    );

    expect(snapshot.assetFlags).toContain("OUTSIDE_SESSION");
    expect(snapshot.assetFlags).not.toContain("STALE");
  });

  it("flags a non-US exchange as unknown session", () => {
    const snapshot = run([token({ cryptoId: 1 }), token({ cryptoId: 2 })], {
      primaryExchange: null,
    });

    expect(snapshot.assetFlags).toContain("UNKNOWN_SESSION");
  });

  it("does not apply session flags to commodities", () => {
    const snapshot = run([token({ cryptoId: 1 }), token({ cryptoId: 2 })], {
      assetType: "commodity",
      primaryExchange: null,
    });

    expect(snapshot.assetFlags).not.toContain("UNKNOWN_SESSION");
    expect(snapshot.assetFlags).not.toContain("OUTSIDE_SESSION");
  });
});

describe("computeSpreadBps", () => {
  it.each([
    { name: "two prices", prices: [100, 101], expected: 100 },
    { name: "three prices", prices: [99, 100, 101], expected: (101 - 99) / 99 * 10_000 },
    { name: "identical prices", prices: [100, 100], expected: 0 },
    { name: "one price", prices: [100], expected: null },
    { name: "a null price", prices: [100, null], expected: null },
  ])("$name", ({ prices, expected }) => {
    const tokens = prices.map((priceUsd, index) => ({ priceUsd, cryptoId: index }) as WrapperToken);
    const result = computeSpreadBps(tokens);
    if (expected === null) expect(result).toBeNull();
    else expect(result).toBeCloseTo(expected, 6);
  });
});
