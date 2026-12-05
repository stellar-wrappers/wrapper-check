/**
 * Write timestamped, redacted request/response evidence under `docs/evidence`
 * for the endpoints the app actually calls.
 *
 * Costs credits: run once, not in a loop.
 *
 * Usage: pnpm capture:evidence
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  getCryptoHistorical,
  getRwaInfo,
  getRwaMap,
  getRwaQuotesLatest,
} from "../src/lib/cmc/endpoints";

const OUT_DIR = "docs/evidence";
const DAYS = 7;

async function writeEvidence(name: string, request: string, payload: unknown): Promise<void> {
  const day = new Date().toISOString().slice(0, 10);
  const target = path.join(process.cwd(), OUT_DIR, `${day}-${name}.md`);
  const body = [
    `# Evidence: ${name}, ${day}`,
    "",
    "Captured from production. The key is sent only as the `X-CMC_PRO_API_KEY`",
    "request header and is not reproduced anywhere in this file.",
    "",
    "## Request",
    "",
    "```http",
    request,
    "X-CMC_PRO_API_KEY: <redacted>",
    "```",
    "",
    "## Response",
    "",
    "```json",
    JSON.stringify(payload, null, 2),
    "```",
    "",
  ].join("\n");

  await writeFile(target, body, "utf8");
  console.log(`wrote ${OUT_DIR}/${day}-${name}.md`);
}

async function main(): Promise<void> {
  await mkdir(path.join(process.cwd(), OUT_DIR), { recursive: true });

  const map = await getRwaMap();
  await writeEvidence("map", "GET /v5/real-world-assets/map HTTP/1.1", map);

  const ids = map.data.rwa_assets
    .filter((item) => item.has_tokens !== false)
    .slice(0, 5)
    .map((item) => item.rwa_id);

  if (ids.length === 0) throw new Error("map returned no tokenized assets");

  const info = await getRwaInfo(ids);
  await writeEvidence(
    "info",
    `GET /v5/real-world-assets/info?rwa_id=${ids.join(",")} HTTP/1.1`,
    info,
  );

  const quotes = await getRwaQuotesLatest(ids);
  await writeEvidence(
    "quotes-latest",
    `GET /v5/real-world-assets/quotes/latest?rwa_id=${ids.join(",")} HTTP/1.1`,
    quotes,
  );

  const firstToken = quotes.data.rwa_assets.flatMap((asset) => asset.tokens ?? [])[0];
  if (!firstToken) {
    console.log("no token found in quotes/latest; skipped crypto historical evidence");
    return;
  }

  const end = new Date();
  const start = new Date(end.getTime() - DAYS * 86_400_000);
  const timeStart = start.toISOString().slice(0, 10);
  const timeEnd = end.toISOString().slice(0, 10);
  const history = await getCryptoHistorical(firstToken.crypto_id, timeStart, timeEnd);
  await writeEvidence(
    "crypto-historical",
    `GET /v3/cryptocurrency/quotes/historical?id=${firstToken.crypto_id}&time_start=${timeStart}&time_end=${timeEnd}&interval=daily&convert=USD HTTP/1.1`,
    history,
  );

  console.log("done. Check the diff for anything that is not market data before committing.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

export {};
