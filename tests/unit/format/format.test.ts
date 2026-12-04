import { describe, expect, it } from "vitest";

import {
  formatAge,
  formatBps,
  formatRatio,
  formatUsdCompact,
  formatUsdPrice,
  formatUtc,
} from "@/lib/format";

describe("formatBps", () => {
  it.each([
    { value: 12.34, expected: "+12.3 bps" },
    { value: -12.34, expected: "-12.3 bps" },
    { value: 0, expected: "0.0 bps" },
    { value: null, expected: "—" },
    { value: Number.NaN, expected: "—" },
  ])("$value -> $expected", ({ value, expected }) => {
    expect(formatBps(value)).toBe(expected);
  });
});

describe("formatRatio", () => {
  it("renders a fraction as a percentage", () => {
    expect(formatRatio(0.1234)).toBe("12.3%");
    expect(formatRatio(null)).toBe("—");
  });
});

describe("formatUsdCompact", () => {
  it.each([
    { value: 1_234_000_000, expected: "$1.23B" },
    { value: 1_234_000, expected: "$1.23M" },
    { value: 12_345, expected: "$12.3K" },
    { value: 12.5, expected: "$12.50" },
    { value: null, expected: "—" },
  ])("$value -> $expected", ({ value, expected }) => {
    expect(formatUsdCompact(value)).toBe(expected);
  });
});

describe("formatUsdPrice", () => {
  it("keeps precision for small prices and groups large ones", () => {
    expect(formatUsdPrice(0.0123)).toBe("$0.0123");
    expect(formatUsdPrice(4021.5)).toBe("$4,021.50");
    expect(formatUsdPrice(null)).toBe("—");
  });
});

describe("formatUtc", () => {
  it("renders a UTC timestamp", () => {
    expect(formatUtc("2026-12-04T14:03:00.000Z")).toBe("2026-12-04 14:03 UTC");
    expect(formatUtc("not-a-date")).toBe("—");
  });
});

describe("formatAge", () => {
  it.each([
    { seconds: 30, expected: "30 s ago" },
    { seconds: 600, expected: "10 min ago" },
    { seconds: 7200, expected: "2 h ago" },
    { seconds: 3 * 86_400, expected: "3 d ago" },
  ])("$seconds -> $expected", ({ seconds, expected }) => {
    expect(formatAge(seconds)).toBe(expected);
  });
});
