/**
 * Board service (R-4.4, FR-1).
 *
 * Orchestration only: load the universe (map + info), fetch quotes in batches,
 * hand each asset to the domain, exclude single-wrapper assets, return rows with
 * freshness. On upstream failure it must fall back to cache, then snapshot, and
 * never throw to the page.
 *
 * TODO(R-4.4): implement over cache + endpoints + domain.
 */

import type { BoardRow, ServiceResult } from "@/lib/domain/types";

export async function getBoard(): Promise<ServiceResult<BoardRow[]>> {
  throw new Error("TODO(R-4.4): getBoard is not implemented yet");
}
