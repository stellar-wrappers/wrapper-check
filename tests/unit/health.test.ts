import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { GET } from "@/app/api/v1/health/route";
import { recordBoardSource, resetMetrics } from "@/lib/cache/metrics";

/**
 * Guards the shape of GET /api/v1/health. External monitors depend on the exact
 * top-level keys, so a silent rename must fail here rather than in production.
 *
 * hasKey() reads process.env directly; we set/clear CMC_PRO_API_KEY to drive the
 * `key` boolean without touching the memoised env cache. resetMetrics() keeps the
 * board counters independent across tests and of any network access.
 */

const KEY_ENV = "CMC_PRO_API_KEY";
const ALT_KEY_ENV = "CMC_API_KEY";

const savedPro = process.env[KEY_ENV];
const savedAlt = process.env[ALT_KEY_ENV];

beforeEach(() => {
  resetMetrics();
  delete process.env[KEY_ENV];
  delete process.env[ALT_KEY_ENV];
});

afterEach(() => {
  if (savedPro === undefined) delete process.env[KEY_ENV];
  else process.env[KEY_ENV] = savedPro;

  if (savedAlt === undefined) delete process.env[ALT_KEY_ENV];
  else process.env[ALT_KEY_ENV] = savedAlt;
});

async function readJson(res: Response): Promise<Record<string, unknown>> {
  return (await res.json()) as Record<string, unknown>;
}

describe("GET /api/v1/health", () => {
  it("returns 200 and the exact top-level keys the monitors depend on", async () => {
    const res = await GET();

    expect(res.status).toBe(200);

    const body = await readJson(res);
    // Exact key set: renaming status/key/board must break this test.
    expect(Object.keys(body).sort()).toEqual(["board", "key", "status"]);
    expect(body.status).toBe("ok");
  });

  it("reports key=false when no API key is configured", async () => {
    const res = await GET();
    const body = await readJson(res);

    expect(body.key).toBe(false);
  });

  it("reports key=true when CMC_PRO_API_KEY is set", async () => {
    process.env[KEY_ENV] = "test-key";

    const res = await GET();
    const body = await readJson(res);

    expect(body.key).toBe(true);
  });

  it("reports key=true when the legacy CMC_API_KEY alias is set", async () => {
    process.env[ALT_KEY_ENV] = "test-key";

    const res = await GET();
    const body = await readJson(res);

    expect(body.key).toBe(true);
  });

  it("exposes the board metrics with all four documented fields", async () => {
    recordBoardSource("live");
    recordBoardSource("cache");
    recordBoardSource("snapshot");

    const res = await GET();
    const body = await readJson(res);
    const board = body.board as Record<string, unknown>;

    expect(board).toBeTypeOf("object");
    expect(Object.keys(board).sort()).toEqual([
      "boardCache",
      "boardLive",
      "boardSnapshot",
      "lastSnapshotServeAt",
    ]);
    expect(board.boardLive).toBe(1);
    expect(board.boardCache).toBe(1);
    expect(board.boardSnapshot).toBe(1);
    expect(typeof board.lastSnapshotServeAt).toBe("string");
  });

  it("starts from a zeroed board after reset", async () => {
    const res = await GET();
    const body = await readJson(res);
    const board = body.board as Record<string, unknown>;

    expect(board.boardLive).toBe(0);
    expect(board.boardCache).toBe(0);
    expect(board.boardSnapshot).toBe(0);
    expect(board.lastSnapshotServeAt).toBeNull();
  });
});
