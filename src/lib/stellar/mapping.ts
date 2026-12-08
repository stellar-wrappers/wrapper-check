/**
 * Curated mapping from a CMC wrapper token (`crypto_id`) to its Stellar asset
 * identity (code + issuer). Stellar assets are uniquely identified by code+issuer,
 * and the same code is routinely issued by several anchors — exactly the "wrapper"
 * phenomenon this app measures.
 *
 * This table is the load-bearing piece of the Stellar tailoring (H1): CMC does not
 * expose Stellar identity, so it must be curated.
 *
 * Keep entries verified: do not guess an issuer. A wrong mapping is worse than
 * "unmapped". Verify against Horizon before adding a row:
 *   GET /accounts/{issuer}   (exists, expected home_domain)
 *   GET /assets?asset_code={code}&asset_issuer={issuer}
 */
export interface StellarMapping {
  code: string;
  issuer: string; // G... account
}

export const STELLAR_MAPPING: Readonly<Record<number, StellarMapping>> = {
  // Sample entry: USDC (CMC 3408) on Stellar, issued by Circle. Verified against
  // Horizon on 2026-12-07 (home_domain "circle.com", flags include
  // auth_revocable). Demonstrates the mapped render path end-to-end; RWA wrapper
  // rows still need H1 curation.
  3408: {
    code: "USDC",
    issuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
  },
};

export function lookupStellarAsset(cryptoId: number): StellarMapping | null {
  return STELLAR_MAPPING[cryptoId] ?? null;
}
