import { describe, expect, it } from "vitest";

import { divergenceSeries } from "@/lib/domain/history";

describe("divergenceSeries", () => {
  it("aligns both tokens on one UTC daily grid", () => {
    const series = divergenceSeries([
      {
        cryptoId: 1,
        points: [
          { t: "2026-12-01T00:00:00.000Z", priceUsd: 100 },
          { t: "2026-12-02T00:00:00.000Z", priceUsd: 101 },
        ],
      },
      {
        cryptoId: 2,
        points: [
          { t: "2026-12-01T00:00:00.000Z", priceUsd: 100.5 },
          { t: "2026-12-02T00:00:00.000Z", priceUsd: 101 },
        ],
      },
    ]);

    expect(series).toHaveLength(2);
    expect(series[0].t).toBe("2026-12-01T00:00:00.000Z");
    expect(series[0].perToken).toEqual({ 1: 100, 2: 100.5 });
    expect(series[0].spreadBps).toBeCloseTo(50, 6);
    expect(series[1].spreadBps).toBeCloseTo(0, 6);
  });

  it("leaves a single-token day without a spread instead of inventing one", () => {
    const series = divergenceSeries([
      { cryptoId: 1, points: [{ t: "2026-12-01T00:00:00.000Z", priceUsd: 100 }] },
      { cryptoId: 2, points: [{ t: "2026-12-02T00:00:00.000Z", priceUsd: 100 }] },
    ]);

    expect(series.map((point) => point.spreadBps)).toEqual([null, null]);
    expect(series[0].perToken).toEqual({ 1: 100 });
  });

  it("skips non-positive and missing prices", () => {
    const series = divergenceSeries([
      {
        cryptoId: 1,
        points: [
          { t: "2026-12-01T00:00:00.000Z", priceUsd: 0 },
          { t: "2026-12-02T00:00:00.000Z", priceUsd: 100 },
        ],
      },
      { cryptoId: 2, points: [{ t: "2026-12-02T00:00:00.000Z", priceUsd: 101 }] },
    ]);

    expect(series).toHaveLength(1);
    expect(series[0].t).toBe("2026-12-02T00:00:00.000Z");
  });

  it("returns nothing for empty input", () => {
    expect(divergenceSeries([])).toEqual([]);
  });
});

import { spreadSeries } from "@/lib/domain/history";

describe("spreadSeries", () => {
  it("keeps only days with a finite spread", () => {
    const points = divergenceSeries([
      { cryptoId: 1, points: [{ t: "2026-12-01T00:00:00.000Z", priceUsd: 100 }] },
      { cryptoId: 2, points: [{ t: "2026-12-01T00:00:00.000Z", priceUsd: 101 }] },
    ]);
    const samples = spreadSeries(points);
    expect(samples).toHaveLength(1);
    expect(samples[0].spreadBps).toBeCloseTo(100, 6);
  });

  it("returns [] for empty input", () => {
    expect(spreadSeries([])).toEqual([]);
  });
});
