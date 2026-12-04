/**
 * R-1.1: fetch real responses and record them under `fixtures/cmc`.
 *
 * Only parsed response bodies are written. Headers are never captured, and the
 * API key is only ever sent as a header, so it cannot reach a fixture. The
 * writer refuses to write anything containing a key-like string as a backstop.
 *
 * Costs credits: run once, not in a loop.
 *
 * Usage: pnpm capture:fixtures
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  getRwaHistorical,
  getRwaInfo,
  getRwaIssuersList,
  getRwaIssuer,
  getRwaMap,
  getRwaQuotesLatest,
} from "../src/lib/cmc/endpoints";

const OUT_DIR = "fixtures/cmc";
const TOP_N = 25;

/** Backstop against ever committing a credential. */
function assertNoKeyLikeString(payload: unknown): void {
  const text = JSON.stringify(payload);
  const looksLikeKey = /[A-Za-z0-9]{32,}/.test(text);
  if (looksLikeKey) {
    throw new Error("refusing to write a fixture that contains a key-like string");
  }
}

async function write(name: string, payload: unknown): Promise<void> {
  assertNoKeyLikeString(payload);
  const target = path.join(process.cwd(), OUT_DIR, name);
  await writeFile(target, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`wrote ${OUT_DIR}/${name}`);
}

async function main(): Promise<void> {
  await mkdir(path.join(process.cwd(), OUT_DIR), { recursive: true });

  const map = await getRwaMap();
  await write("map.json", map);

  const tracked = map.data.rwa_assets.filter((item) => item.has_tokens !== false).slice(0, TOP_N);
  const ids = tracked.map((item) => item.rwa_id);
  if (ids.length === 0) throw new Error("map returned no tokenized assets");

  await write("info.json", await getRwaInfo(ids));
  await write("quotes-latest.json", await getRwaQuotesLatest(ids));

  const issuers = await getRwaIssuersList();
  await write("issuers-list.json", issuers);

  const firstIssuer = issuers.data.issuers[0];
  if (firstIssuer) await write("issuer.json", await getRwaIssuer(firstIssuer.issuer_id));

  await write("rwa-historical.json", await getRwaHistorical(ids[0]));

  console.log("done. Check the diff for anything that is not market data before committing.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

export {};
