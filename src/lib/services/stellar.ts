import type { WrapperToken } from "@/lib/domain/types";
import { lookupStellarAsset } from "@/lib/stellar/mapping";
import { fetchStellarIdentity, type StellarIdentity } from "@/lib/stellar/metadata";

export interface StellarWrapperIdentity {
  cryptoId: number;
  symbol: string;
  mapped: boolean;
  identity: StellarIdentity | null;
}

export async function getStellarIdentityForWrappers(
  wrappers: { token: WrapperToken }[],
): Promise<StellarWrapperIdentity[]> {
  return Promise.all(
    wrappers.map(async (wrapper) => {
      const cryptoId = wrapper.token.cryptoId;
      const symbol = wrapper.token.symbol;
      const mapping = lookupStellarAsset(cryptoId);
      if (!mapping) {
        return { cryptoId, symbol, mapped: false, identity: null };
      }
      const identity = await fetchStellarIdentity(mapping.code, mapping.issuer);
      return { cryptoId, symbol, mapped: true, identity };
    }),
  );
}
