import { describe, expect, it } from "vitest";

import capturedAccount from "../../fixtures/stellar/horizon-account-usdc.json";
import { toStellarIdentity } from "@/lib/stellar/metadata";

const CODE = "USDC";
const ISSUER = "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN";

describe("toStellarIdentity", () => {
  it("maps a captured Horizon account payload", () => {
    const identity = toStellarIdentity(CODE, ISSUER, capturedAccount);

    expect(identity).toMatchObject({
      code: CODE,
      issuer: ISSUER,
      homeDomain: "circle.com",
      subentryCount: 6,
      authRequired: false,
      authRevocable: true,
      authImmutable: false,
      clawbackEnabled: false,
    });
    expect(identity?.links.expert).toContain(`asset/USDC-${ISSUER}`);
    expect(identity?.links.stellarx).toContain(`markets/USDC:${ISSUER}`);
    expect(identity?.links.lobstr).toContain(`trade/USDC:${ISSUER}`);
  });

  it("reads the clawback flag from auth_clawback_enabled", () => {
    const identity = toStellarIdentity(CODE, ISSUER, {
      ...capturedAccount,
      flags: { ...capturedAccount.flags, auth_clawback_enabled: true },
    });

    expect(identity?.clawbackEnabled).toBe(true);
  });

  it("reads the immutable flag", () => {
    const identity = toStellarIdentity(CODE, ISSUER, {
      ...capturedAccount,
      flags: { ...capturedAccount.flags, auth_immutable: true },
    });

    expect(identity?.authImmutable).toBe(true);
  });

  it("ignores the shorter clawback_enabled name Horizon never sends", () => {
    const identity = toStellarIdentity(CODE, ISSUER, {
      ...capturedAccount,
      flags: { clawback_enabled: true },
    });

    expect(identity?.clawbackEnabled).toBe(false);
  });

  it("defaults missing optional fields instead of inventing values", () => {
    const identity = toStellarIdentity(CODE, ISSUER, { account_id: ISSUER });

    expect(identity).toMatchObject({
      homeDomain: null,
      subentryCount: 0,
      authRequired: false,
      authRevocable: false,
      clawbackEnabled: false,
    });
  });

  it("rejects a payload whose flags are not an object", () => {
    expect(toStellarIdentity(CODE, ISSUER, { ...capturedAccount, flags: "none" })).toBeNull();
    expect(toStellarIdentity(CODE, ISSUER, { subentry_count: "six" })).toBeNull();
  });
});
