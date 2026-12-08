import type { WrapperToken } from "@/lib/domain/types";
import { lookupStellarAsset } from "@/lib/stellar/mapping";
import { fetchStellarIdentity, type StellarIdentity } from "@/lib/stellar/metadata";

export interface StellarWrapperIdentity {
  cryptoId: number;
  symbol: string;
  /** Null when the wrapper is mapped but Horizon could not be read. */
  identity: StellarIdentity | null;
}

/**
 * Identity for the wrappers that have a curated mapping. Unmapped wrappers are
 * omitted, not reported: the panel is additive context, and an empty result
 * means "hide the panel" rather than "list everything as unmapped".
 */
export async function getStellarIdentityForWrappers(
  wrappers: { token: WrapperToken }[],
): Promise<StellarWrapperIdentity[]> {
  const mapped = wrappers.flatMap(({ token }) => {
    const mapping = lookupStellarAsset(token.cryptoId);
    return mapping ? [{ cryptoId: token.cryptoId, symbol: token.symbol, mapping }] : [];
  });

  return Promise.all(
    mapped.map(async (entry) => ({
      cryptoId: entry.cryptoId,
      symbol: entry.symbol,
      identity: await fetchStellarIdentity(entry.mapping.code, entry.mapping.issuer),
    })),
  );
}
