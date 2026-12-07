import { describe, expect, it } from "vitest";

import { MAX_WATCHLIST_ENTRIES, parseWatchlist } from "@/lib/watchlist";

describe("parseWatchlist", () => {
  it("keeps valid entries and drops the rest", () => {
    expect(
      parseWatchlist([
        { slug: "gold", symbol: "PAXG", thresholdBps: 200 },
        { slug: "not a slug", symbol: "X", thresholdBps: 10 },
        { slug: "silver", symbol: "SLV", thresholdBps: 50 },
      ]),
    ).toEqual([
      { slug: "gold", symbol: "PAXG", thresholdBps: 200 },
      { slug: "silver", symbol: "SLV", thresholdBps: 50 },
    ]);
  });

  it("rejects entries with out-of-range or non-finite values", () => {
    expect(parseWatchlist([{ slug: "gold", symbol: "PAXG", thresholdBps: Number.NaN }])).toEqual([]);
    expect(parseWatchlist([{ slug: "gold", symbol: "PAXG", thresholdBps: -1 }])).toEqual([]);
    expect(parseWatchlist([{ slug: "gold", symbol: "", thresholdBps: 10 }])).toEqual([]);
  });

  it("returns nothing for anything that is not a list", () => {
    expect(parseWatchlist(null)).toEqual([]);
    expect(parseWatchlist({ slug: "gold" })).toEqual([]);
    expect(parseWatchlist("nope")).toEqual([]);
  });

  it("caps the list", () => {
    const many = Array.from({ length: MAX_WATCHLIST_ENTRIES + 50 }, (_, index) => ({
      slug: `asset-${index}`,
      symbol: "X",
      thresholdBps: 10,
    }));

    expect(parseWatchlist(many)).toHaveLength(MAX_WATCHLIST_ENTRIES);
  });
});
