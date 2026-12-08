import type { WrapperToken } from "@/lib/domain/types";
import {
  lookupStellarAsset,
  STELLAR_MAPPING,
  type StellarMapping,
  type StellarMappingTable,
} from "@/lib/stellar/mapping";
import { fetchStellarIdentity, type StellarIdentity } from "@/lib/stellar/metadata";

export interface StellarWrapperIdentity {
  cryptoId: number;
  symbol: string;
  /** Null when the wrapper is mapped but Horizon could not be read. */
  identity: StellarIdentity | null;
}

interface MappedWrapper {
  cryptoId: number;
  symbol: string;
  mapping: StellarMapping;
}

/**
 * Identity for the wrappers that have a curated mapping. Unmapped wrappers are
 * omitted, not reported: the panel is additive context, and an empty result
 * means "hide the panel" rather than "list everything as unmapped".
 *
 * `table` is injectable so tests can exercise the mapped path while production
 * ships only verified rows.
 */
export async function getStellarIdentityForWrappers(
  wrappers: { token: WrapperToken }[],
  table: StellarMappingTable = STELLAR_MAPPING,
): Promise<StellarWrapperIdentity[]> {
  const mapped: MappedWrapper[] = [];
  for (const wrapper of wrappers) {
    const mapping = lookupStellarAsset(wrapper.token.cryptoId, table);
    if (!mapping) continue;
    mapped.push({ cryptoId: wrapper.token.cryptoId, symbol: wrapper.token.symbol, mapping });
  }

  return Promise.all(
    mapped.map(async (entry) => ({
      cryptoId: entry.cryptoId,
      symbol: entry.symbol,
      identity: await fetchStellarIdentity(entry.mapping.code, entry.mapping.issuer),
    })),
  );
}
