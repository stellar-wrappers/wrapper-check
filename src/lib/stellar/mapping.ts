/**
 * Curated mapping from a CMC wrapper token (`crypto_id`) to its Stellar asset
 * identity (code + issuer). Stellar assets are uniquely identified by code+issuer,
 * and the same code is routinely issued by several anchors — exactly the "wrapper"
 * phenomenon this app measures.
 *
 * This table is the load-bearing piece of the Stellar tailoring (H1): CMC does not
 * expose Stellar identity, so it must be curated. An empty entry means "unmapped"
 * and the UI degrades gracefully (no Stellar panel for that wrapper).
 *
 * Keep entries verified: do not guess an issuer. A wrong mapping is worse than
 * "unmapped".
 */
export interface StellarMapping {
  code: string;
  issuer: string; // G... account
}

export const STELLAR_MAPPING: Readonly<Record<number, StellarMapping>> = {
  // Example (illustrative, replace with verified entries during H1 curation):
  // 12345: { code: "USDC", issuer: "GA..." },
};

export function lookupStellarAsset(cryptoId: number): StellarMapping | null {
  return STELLAR_MAPPING[cryptoId] ?? null;
}
