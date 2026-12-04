/**
 * Issuer rollups (R-3.7, FR-6): token counts, share of tokenized market cap,
 * assets covered. Pure; inputs are already-mapped domain types.
 */

import type { IssuerScore, RwaAsset, WrapperToken } from "@/lib/domain/types";

export interface IssuerInput {
  asset: RwaAsset;
  tokens: WrapperToken[];
}

/** One score per issuer present in the input. */
export function scoreIssuers(_input: IssuerInput[]): IssuerScore[] {
  throw new Error("TODO(R-3.7): scoreIssuers is not implemented yet");
}
