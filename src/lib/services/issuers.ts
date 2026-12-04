/**
 * Issuer service (R-4.6, FR-6). Rolls up tokens already fetched for the board.
 *
 * TODO(R-4.6): implement.
 */

import type { IssuerScore, ServiceResult } from "@/lib/domain/types";

export async function getIssuers(): Promise<ServiceResult<IssuerScore[]>> {
  throw new Error("TODO(R-4.6): getIssuers is not implemented yet");
}
