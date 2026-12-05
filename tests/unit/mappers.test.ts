import { describe, expect, it } from "vitest";

import { toUnderlyingVenues, toWrapperTokens } from "@/lib/cmc/mappers";
import type { RwaQuoteItem } from "@/lib/cmc/wire";

function quote(overrides: Partial<RwaQuoteItem> = {}): RwaQuoteItem {
  return {
    rwa_id: 1,
    slug: "nvidia",
    tokens: [],
    ...overrides,
  } as RwaQuoteItem;
}

const token = (cryptoId: number, symbol: string) => ({
  crypto_id: cryptoId,
  symbol,
  name: symbol,
  issuer_id: "8f3a1c9b2d4e5f60718293a4",
  issuer_name: "Backed",
  price: 100,
  market_cap: 1_000_000,
  volume_24h: 50_000,
});

describe("toWrapperTokens", () => {
  it("keeps one wrapper per crypto id", () => {
    const { tokens, dropped } = toWrapperTokens(
      quote({ tokens: [token(11, "NVDAX"), token(11, "NVDAX"), token(12, "NVDAon")] }),
    );

    expect(tokens.map((entry) => entry.cryptoId)).toEqual([11, 12]);
    expect(dropped).toBe(0);
  });

  it("quarantines a token that fails the wire schema", () => {
    const { tokens, dropped } = toWrapperTokens(
      quote({ tokens: [token(11, "NVDAX"), { crypto_id: "not-a-number" } as never] }),
    );

    expect(tokens).toHaveLength(1);
    expect(dropped).toBe(1);
  });
});

describe("toUnderlyingVenues", () => {
  it("maps exchange, ticker and url", () => {
    const venues = toUnderlyingVenues(
      quote({
        tradfi_markets: [
          {
            exchange: { slug: "binance", name: "Binance", exchange_id: 270 },
            ticker: "NVDA",
            market_url: "https://example.test/nvda",
          },
        ],
      }),
    );

    expect(venues).toEqual([
      { name: "Binance", ticker: "NVDA", url: "https://example.test/nvda" },
    ]);
  });

  it("deduplicates the same exchange and ticker", () => {
    const market = {
      exchange: { slug: "binance", name: "Binance", exchange_id: 270 },
      ticker: "NVDA",
      market_url: "https://example.test/nvda",
    };
    const venues = toUnderlyingVenues(quote({ tradfi_markets: [market, market] }));

    expect(venues).toHaveLength(1);
  });

  it("drops non-HTTPS market urls", () => {
    const venues = toUnderlyingVenues(
      quote({
        tradfi_markets: [
          {
            exchange: { slug: "bad", name: "Bad", exchange_id: 1 },
            ticker: "NVDA",
            market_url: "javascript:alert(1)",
          },
          {
            exchange: { slug: "plain", name: "Plain", exchange_id: 2 },
            ticker: "NVDA",
            market_url: "http://example.test/nvda",
          },
        ],
      }),
    );

    expect(venues).toEqual([
      { name: "Bad", ticker: "NVDA", url: null },
      { name: "Plain", ticker: "NVDA", url: null },
    ]);
  });

  it("returns an empty list when CMC lists no venue", () => {
    expect(toUnderlyingVenues(quote())).toEqual([]);
  });
});
