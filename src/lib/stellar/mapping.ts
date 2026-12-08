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
 *
 * The production table is intentionally empty until H1 curation. No entry means
 * the Stellar panel is not rendered for that asset at all.
 */
export interface StellarMapping {
  code: string;
  issuer: string; // G... account
}

export type StellarMappingTable = Readonly<Record<number, StellarMapping>>;

export const STELLAR_MAPPING: StellarMappingTable = {};

export function lookupStellarAsset(
  cryptoId: number,
  table: StellarMappingTable = STELLAR_MAPPING,
): StellarMapping | null {
  return table[cryptoId] ?? null;
}
