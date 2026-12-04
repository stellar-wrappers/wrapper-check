import { describe, expect, it } from "vitest";

import { isUsMarketOpen, nyParts, sessionFlags } from "@/lib/domain/sessions";

describe("isUsMarketOpen", () => {
  it.each([
    { name: "09:30 New York in winter (EST)", iso: "2026-12-04T14:30:00.000Z", open: true },
    { name: "10:00 New York in winter", iso: "2026-12-04T15:00:00.000Z", open: true },
    { name: "16:00 New York is closed", iso: "2026-12-04T21:00:00.000Z", open: false },
    { name: "09:29 New York is closed", iso: "2026-12-04T14:29:00.000Z", open: false },
    { name: "Saturday", iso: "2026-12-05T15:00:00.000Z", open: false },
    { name: "Christmas Day", iso: "2026-12-25T15:00:00.000Z", open: false },
    { name: "Independence Day observed", iso: "2026-07-03T15:00:00.000Z", open: false },
    // DST starts 2026-03-08: the same wall clock is a different UTC instant.
    { name: "09:30 EST before DST", iso: "2026-03-06T14:30:00.000Z", open: true },
    { name: "09:29 EST before DST", iso: "2026-03-06T14:29:00.000Z", open: false },
    { name: "09:30 EDT after DST", iso: "2026-03-13T13:30:00.000Z", open: true },
    { name: "09:29 EDT after DST", iso: "2026-03-13T13:29:00.000Z", open: false },
  ])("$name", ({ iso, open }) => {
    expect(isUsMarketOpen(iso)).toBe(open);
  });
});

describe("nyParts", () => {
  it("reports the New York calendar day, not the UTC day", () => {
    // 2026-12-04T01:00Z is still 2026-12-03 in New York.
    expect(nyParts("2026-12-04T01:00:00.000Z").date).toBe("2026-12-03");
  });

  it("normalises midnight to minute zero", () => {
    expect(nyParts("2026-12-04T05:00:00.000Z").minutes).toBe(0);
  });
});

describe("sessionFlags", () => {
  const fridayClose = "2026-12-04T23:00:00.000Z";

  it("flags stocks outside the session", () => {
    expect(sessionFlags({ assetType: "stock", primaryExchange: "NASDAQ", now: fridayClose })).toEqual([
      "OUTSIDE_SESSION",
    ]);
  });

  it("accepts ETFs on a known US venue", () => {
    expect(sessionFlags({ assetType: "etf", primaryExchange: "NYSE ARCA", now: fridayClose })).toEqual([
      "OUTSIDE_SESSION",
    ]);
  });

  it("flags an unknown or non-US exchange", () => {
    expect(sessionFlags({ assetType: "stock", primaryExchange: null, now: fridayClose })).toEqual([
      "UNKNOWN_SESSION",
    ]);
    expect(sessionFlags({ assetType: "stock", primaryExchange: "LSE", now: fridayClose })).toEqual([
      "UNKNOWN_SESSION",
    ]);
  });

  it("does not flag commodities or currencies", () => {
    expect(sessionFlags({ assetType: "commodity", primaryExchange: null, now: fridayClose })).toEqual([]);
    expect(sessionFlags({ assetType: "currency", primaryExchange: null, now: fridayClose })).toEqual([]);
  });
});
