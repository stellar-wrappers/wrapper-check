import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import type { WrapperToken } from "@/lib/domain/types";
import { StellarIdentity } from "@/components/StellarIdentity";
import { STELLAR_MAPPING, lookupStellarAsset } from "@/lib/stellar/mapping";
import type { StellarWrapperIdentity } from "@/lib/services/stellar";

vi.mock("@/lib/stellar/metadata", () => ({
  fetchStellarIdentity: vi.fn(async (code: string, issuer: string) => ({
    code,
    issuer,
    homeDomain: "circle.com",
    numAccounts: 6,
    authRequired: false,
    authRevocable: true,
    authImmutable: false,
    clawbackEnabled: false,
    lastModified: "2026-12-07T14:48:34Z",
    links: {
      expert: `https://stellar.expert/explorer/public/asset/${code}-${issuer}`,
      stellarx: `https://stellarx.com/markets/${code}:${issuer}`,
      lobstr: `https://lobstr.co/trade/${code}:${issuer}`,
    },
  })),
}));

const { getStellarIdentityForWrappers } = await import("@/lib/services/stellar");

function wrapper(cryptoId: number, symbol: string): { token: WrapperToken } {
  return {
    token: { cryptoId, symbol, name: symbol, issuerId: null, issuerName: null } as WrapperToken,
  };
}

describe("stellar mapping", () => {
  it("exposes the verified sample entry", () => {
    expect(STELLAR_MAPPING[3408]?.code).toBe("USDC");
    expect(lookupStellarAsset(3408)?.issuer).toMatch(/^G[A-Z2-7]{55}$/);
  });

  it("returns null for an uncurated wrapper", () => {
    expect(lookupStellarAsset(999_999)).toBeNull();
  });
});

describe("getStellarIdentityForWrappers", () => {
  it("resolves the mapped path and marks the rest unmapped", async () => {
    const entries = await getStellarIdentityForWrappers([
      wrapper(3408, "USDC"),
      wrapper(999_999, "NVDAX"),
    ]);

    expect(entries[0]).toMatchObject({ cryptoId: 3408, mapped: true });
    expect(entries[0].identity?.homeDomain).toBe("circle.com");
    expect(entries[1]).toEqual({
      cryptoId: 999_999,
      symbol: "NVDAX",
      mapped: false,
      identity: null,
    });
  });
});

describe("StellarIdentity render", () => {
  it("renders identity fields and explorer links for a mapped entry", () => {
    const mapped: StellarWrapperIdentity = {
      cryptoId: 3408,
      symbol: "USDC",
      mapped: true,
      identity: {
        code: "USDC",
        issuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
        homeDomain: "circle.com",
        numAccounts: 6,
        authRequired: false,
        authRevocable: true,
        authImmutable: false,
        clawbackEnabled: false,
        lastModified: "2026-12-07T14:48:34Z",
        links: {
          expert:
            "https://stellar.expert/explorer/public/asset/USDC-GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
          stellarx:
            "https://stellarx.com/markets/USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
          lobstr:
            "https://lobstr.co/trade/USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
        },
      },
    };

    const html = renderToStaticMarkup(createElement(StellarIdentity, { entries: [mapped] }));

    expect(html).toContain("USDC");
    expect(html).toContain("circle.com");
    expect(html).toContain("revocable");
    expect(html).toContain("stellar.expert/explorer/public/asset/USDC-");
    expect(html).toContain("lobstr.co/trade/USDC:");
    expect(html).not.toContain(">unmapped<");
  });

  it("renders an unmapped badge without identity fields", () => {
    const unmapped: StellarWrapperIdentity = {
      cryptoId: 999_999,
      symbol: "NVDAX",
      mapped: false,
      identity: null,
    };

    const html = renderToStaticMarkup(createElement(StellarIdentity, { entries: [unmapped] }));

    expect(html).toContain(">unmapped<");
    expect(html).not.toContain("Home domain");
    expect(html).toContain("No wrappers on this asset have a verified Stellar mapping");
  });
});
