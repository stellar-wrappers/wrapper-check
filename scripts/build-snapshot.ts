/**
 * R-4.2 / R-8.5: build `fixtures/snapshot/board.json` from live CMC data so the
 * app survives the Basic-tier reversion and any outage.
 *
 * Refuses to write when the data did not come from a live call, so a failed
 * fetch cannot silently overwrite the committed fallback with stale rows.
 *
 * Usage: pnpm build:snapshot
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { SNAPSHOT_PATH } from "../src/lib/config";
import type { DispersionSnapshot } from "../src/lib/domain/types";
import { getBoard } from "../src/lib/services/board";

async function main(): Promise<void> {
  const { data, freshness } = await getBoard();

  if (freshness.source !== "live") {
    throw new Error(
      `refusing to write a snapshot from ${freshness.source} data; check CMC_API_KEY and connectivity`,
    );
  }

  const assets: Record<string, DispersionSnapshot> = {};
  for (const row of data) assets[row.asset.slug] = row.snapshot;

  const payload = { builtAt: freshness.asOf, sample: false, board: data, assets };
  const target = path.join(process.cwd(), SNAPSHOT_PATH);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  console.log(`wrote ${SNAPSHOT_PATH}: ${data.length} assets at ${freshness.asOf}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

export {};
