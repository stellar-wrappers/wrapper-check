/**
 * Committed snapshot fallback (R-4.2).
 *
 * Reads `fixtures/snapshot` (built by `scripts/build-snapshot.ts`). This is the
 * floor: with CMC unreachable the app must still render, labelled as snapshot.
 */

import type { BoardRow, DispersionSnapshot } from "@/lib/domain/types";

export interface SnapshotFile {
  builtAt: string;
  board: BoardRow[];
  assets: Record<string, DispersionSnapshot>;
}

/** Load the committed snapshot. Throws only if the file is missing or malformed. */
export async function readSnapshot(): Promise<SnapshotFile> {
  throw new Error("TODO(R-4.2): readSnapshot is not implemented yet");
}
