import { readFile } from "node:fs/promises";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { readSnapshot, snapshotFileSchema } from "@/lib/cache/snapshot";

const SNAPSHOT = path.join(process.cwd(), "fixtures", "snapshot", "board.json");

interface RawSnapshot {
  board: {
    snapshot: { assetFlags: string[]; wrappers: { flags: string[] }[] };
  }[];
}

describe("committed snapshot", () => {
  it("parses with the schema the fallback relies on", async () => {
    const snapshot = await readSnapshot();
    expect(snapshot.board.length).toBeGreaterThan(0);
  });

  it("accepts the flags a snapshot rebuild writes", async () => {
    const raw = JSON.parse(await readFile(SNAPSHOT, "utf8")) as RawSnapshot;
    const row = raw.board[0];
    if (!row) throw new Error("snapshot has no board rows");

    // `pnpm build:snapshot` writes getBoard() output, which carries these. If the
    // schema rejected them, the documented refresh would break the fallback.
    row.snapshot.assetFlags.push("CONCENTRATED_VENUE");
    row.snapshot.wrappers[0]?.flags.push("LOW_TURNOVER");

    const result = snapshotFileSchema.safeParse(raw);
    expect(result.success).toBe(true);
  });
});
