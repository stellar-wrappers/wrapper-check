/**
 * Credit accounting (R-2.7).
 *
 * Reads `status.credit_count` from responses and keeps per-process totals by
 * request type. Per instance on serverless, so this is an observability aid,
 * not a budget enforcer. Budget table: ARCHITECTURE.md section 8.
 */

import type { CmcStatus } from "@/lib/cmc/schemas";

export type CmcOperation =
  | "map"
  | "info"
  | "assets_list"
  | "quotes_latest"
  | "quotes_historical"
  | "issuers_list"
  | "issuer"
  | "crypto_historical"
  | "key_info";

const totals = new Map<CmcOperation, number>();
let requests = 0;

/** Record one response. `credit_count` is absent on some plans/endpoints. */
export function recordCredits(operation: CmcOperation, status: CmcStatus | null | undefined): void {
  requests += 1;
  const credits = status?.credit_count ?? 0;
  if (credits > 0) totals.set(operation, (totals.get(operation) ?? 0) + credits);
}

/** Snapshot for `/evidence` and dev logs. */
export function creditReport(): { requests: number; total: number; byOperation: Record<string, number> } {
  const byOperation = Object.fromEntries(totals);
  const total = [...totals.values()].reduce((sum, value) => sum + value, 0);
  return { requests, total, byOperation };
}

/** Reset between tests. */
export function resetCredits(): void {
  totals.clear();
  requests = 0;
}
