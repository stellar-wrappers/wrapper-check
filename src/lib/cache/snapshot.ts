/**
 * Committed snapshot fallback (R-4.2).
 *
 * Reads `fixtures/snapshot/board.json` (written by `scripts/build-snapshot.ts`,
 * or by `scripts/sample-snapshot.ts` for the committed sample). This is the
 * floor: with CMC unreachable the app must still render, labelled as snapshot.
 */

import { readFile } from "node:fs/promises";
import path from "node:path";

import { SNAPSHOT_PATH } from "@/lib/config";
import type { BoardRow, DispersionSnapshot } from "@/lib/domain/types";

export interface SnapshotFile {
  builtAt: string;
  /** True when this is hand-built sample data rather than a recorded CMC response. */
  sample?: boolean;
  board: BoardRow[];
  assets: Record<string, DispersionSnapshot>;
}

let cached: SnapshotFile | null = null;

function isValid(value: unknown): value is SnapshotFile {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<SnapshotFile>;
  return typeof candidate.builtAt === "string" && Array.isArray(candidate.board);
}

/** Load the committed snapshot. Throws only if the file is missing or malformed. */
export async function readSnapshot(): Promise<SnapshotFile> {
  if (cached) return cached;

  const file = path.join(process.cwd(), SNAPSHOT_PATH);
  const raw = await readFile(file, "utf8");
  const parsed = JSON.parse(raw) as unknown;

  if (!isValid(parsed)) {
    throw new Error(`Snapshot at ${SNAPSHOT_PATH} is missing required fields`);
  }

  cached = parsed;
  return cached;
}

/**
 * True when a snapshot file already holds recorded data rather than samples.
 *
 * A missing file is not "real", so the sample seed can create one. A malformed
 * file counts as real, so a corrupt fallback is never silently replaced by
 * sample numbers. `scripts/sample-snapshot.ts` refuses to write in that case.
 */
export async function isRealSnapshotFile(filePath: string): Promise<boolean> {
  try {
    const parsed = JSON.parse(await readFile(filePath, "utf8")) as {
      sample?: boolean;
      board?: unknown[];
    };
    return parsed.sample !== true && Array.isArray(parsed.board) && parsed.board.length > 0;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    return true;
  }
}

/** Test helper. */
export function resetSnapshotCache(): void {
  cached = null;
}
