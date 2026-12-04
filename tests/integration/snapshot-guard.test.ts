import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { isRealSnapshotFile } from "@/lib/cache/snapshot";

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "wrapper-check-"));
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

async function writeSnapshot(name: string, contents: string): Promise<string> {
  const file = path.join(dir, name);
  await writeFile(file, contents, "utf8");
  return file;
}

describe("isRealSnapshotFile", () => {
  it("lets the sample seed run when no snapshot exists", async () => {
    expect(await isRealSnapshotFile(path.join(dir, "missing.json"))).toBe(false);
  });

  it("allows replacing a sample snapshot", async () => {
    const file = await writeSnapshot(
      "sample.json",
      JSON.stringify({ builtAt: "2026-12-04T00:00:00.000Z", sample: true, board: [{}] }),
    );

    expect(await isRealSnapshotFile(file)).toBe(false);
  });

  it("blocks overwriting a real snapshot", async () => {
    const file = await writeSnapshot(
      "real.json",
      JSON.stringify({ builtAt: "2026-12-04T00:00:00.000Z", sample: false, board: [{}] }),
    );

    expect(await isRealSnapshotFile(file)).toBe(true);
  });

  it("blocks when the flag is missing but data is present", async () => {
    const file = await writeSnapshot("unmarked.json", JSON.stringify({ builtAt: "x", board: [{}] }));
    expect(await isRealSnapshotFile(file)).toBe(true);
  });

  it("treats a malformed snapshot as real, so a corrupt fallback is not replaced", async () => {
    const file = await writeSnapshot("broken.json", "{not json");
    expect(await isRealSnapshotFile(file)).toBe(true);
  });

  it("does not treat an empty board as a real snapshot", async () => {
    const file = await writeSnapshot("empty.json", JSON.stringify({ builtAt: "x", board: [] }));
    expect(await isRealSnapshotFile(file)).toBe(false);
  });
});
