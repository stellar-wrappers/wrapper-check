import { describe, expect, it } from "vitest";

import { STELLAR_MAPPING, lookupStellarAsset } from "@/lib/stellar/mapping";

describe("STELLAR_MAPPING", () => {
  it("ships no unverified rows", () => {
    expect(Object.keys(STELLAR_MAPPING)).toHaveLength(0);
  });

  it("returns null for an uncurated wrapper", () => {
    expect(lookupStellarAsset(3408)).toBeNull();
  });
});
