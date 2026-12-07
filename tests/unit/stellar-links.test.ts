import { describe, expect, it } from "vitest";
import { stellarExpertUrl, stellarXUrl, lobstrUrl } from "@/lib/stellar/links";

describe("stellar links", () => {
  it("classic asset", () => {
    const asset = { code: "USDC", issuer: "G" + "A".repeat(55) };
    expect(stellarExpertUrl(asset)).toContain("stellar.expert/explorer/public/asset/USDC-");
    expect(stellarXUrl(asset)).toContain("stellarx.com/markets/USDC:");
    expect(lobstrUrl(asset)).toContain("lobstr.co/trade/USDC:");
  });
  it("contract address", () => {
    const contract = "C" + "A".repeat(55);
    expect(stellarExpertUrl(contract)).toContain("stellar.expert/explorer/public/contract/");
    expect(stellarXUrl(contract)).toContain("stellarx.com/contract/");
    expect(lobstrUrl(contract)).toContain("lobstr.co/contract/");
  });
  it("native XLM", () => {
    expect(stellarExpertUrl({ code: "XLM", issuer: null })).toContain("asset/native");
  });
});
