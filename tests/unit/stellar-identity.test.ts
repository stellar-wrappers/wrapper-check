import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { StellarIdentity } from "@/components/StellarIdentity";
import type { WrapperToken } from "@/lib/domain/types";
import type { StellarMappingTable } from "@/lib/stellar/mapping";
import type { StellarIdentity as StellarIdentityView } from "@/lib/stellar/metadata";
import { getStellarIdentityForWrappers } from "@/lib/services/stellar";
import type { StellarWrapperIdentity } from "@/lib/services/stellar";

vi.mock("@/lib/stellar/metadata", () => ({
  fetchStellarIdentity: vi.fn(async (code: string, issuer: string) => ({
    code,
    issuer,
    homeDomain: "circle.com",
    subentryCount: 6,
    authRequired: false,
    authRevocable: true,
    authImmutable: true,
    clawbackEnabled: false,
    links: {
      expert: `https://stellar.expert/explorer/public/asset/${code}-${issuer}`,
      stellarx: `https://stellarx.com/markets/${code}:${issuer}`,
      lobstr: `https://lobstr.co/trade/${code}:${issuer}`,
    },
  })),
}));

const ISSUER = "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN";

/** Test-only row: production ships an empty table until H1 curation. */
const SAMPLE_TABLE: StellarMappingTable = {
  3408: { code: "USDC", issuer: ISSUER },
};

function wrapper(cryptoId: number, symbol: string): { token: WrapperToken } {
  return {
    token: { cryptoId, symbol, name: symbol, issuerId: null, issuerName: null } as WrapperToken,
  };
}

function view(overrides: Partial<StellarIdentityView> = {}): StellarIdentityView {
  return {
    code: "USDC",
    issuer: ISSUER,
    homeDomain: "circle.com",
    subentryCount: 6,
    authRequired: false,
    authRevocable: true,
    authImmutable: true,
    clawbackEnabled: false,
    links: {
      expert: `https://stellar.expert/explorer/public/asset/USDC-${ISSUER}`,
      stellarx: `https://stellarx.com/markets/USDC:${ISSUER}`,
      lobstr: `https://lobstr.co/trade/USDC:${ISSUER}`,
    },
    ...overrides,
  };
}

describe("getStellarIdentityForWrappers", () => {
  it("returns only mapped wrappers", async () => {
    const entries = await getStellarIdentityForWrappers(
      [wrapper(3408, "USDC"), wrapper(999_999, "NVDAX")],
      SAMPLE_TABLE,
    );

    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ cryptoId: 3408, symbol: "USDC" });
    expect(entries[0].identity?.homeDomain).toBe("circle.com");
  });

  it("returns nothing when no wrapper is mapped", async () => {
    const entries = await getStellarIdentityForWrappers([wrapper(999_999, "NVDAX")], SAMPLE_TABLE);
    expect(entries).toEqual([]);
  });

  it("returns nothing from the production table, which has no curated rows", async () => {
    const entries = await getStellarIdentityForWrappers([wrapper(3408, "USDC")]);
    expect(entries).toEqual([]);
  });
});

describe("StellarIdentity render", () => {
  it("renders the mapped wrapper with identity fields and links", () => {
    const entries: StellarWrapperIdentity[] = [{ cryptoId: 3408, symbol: "USDC", identity: view() }];
    const html = renderToStaticMarkup(createElement(StellarIdentity, { entries }));

    expect(html).toContain("Stellar identity");
    expect(html).toContain("circle.com");
    expect(html).toContain("Subentries");
    expect(html).toContain("revocable / immutable");
    expect(html).toContain("stellar.expert/explorer/public/asset/USDC-");
    expect(html).toContain("lobstr.co/trade/USDC:");
  });

  it("hides the whole panel when there is nothing mapped", () => {
    const html = renderToStaticMarkup(createElement(StellarIdentity, { entries: [] }));

    expect(html).toBe("");
  });

  it("says the lookup failed when a mapped issuer cannot be read", () => {
    const entries: StellarWrapperIdentity[] = [
      { cryptoId: 3408, symbol: "USDC", identity: null },
    ];
    const html = renderToStaticMarkup(createElement(StellarIdentity, { entries }));

    expect(html).toContain("could not be read");
    expect(html).not.toContain("Home domain");
  });
});
