/**
 * R-2.8: diff the response shapes we rely on against the Zod schemas.
 *
 * Default (free): parse the committed captures in `fixtures/cmc/` and report
 * which fields are present, missing or unknown. Run this after any CMC change.
 *
 * `--live` (costs credits, needs CMC_PRO_API_KEY): call each endpoint through the
 * real client and report the same shape summary from the live response.
 *
 * Usage: pnpm contract-check [--live]
 */

import { readFile } from "node:fs/promises";
import path from "node:path";
import type { z } from "zod";

import {
  rwaHistoricalResponseSchema,
  rwaInfoResponseSchema,
  rwaIssuerResponseSchema,
  rwaIssuersListResponseSchema,
  rwaMapResponseSchema,
  rwaQuotesLatestResponseSchema,
  cryptoHistoricalResponseSchema,
} from "../src/lib/cmc/schemas";

interface Check {
  name: string;
  fixture?: string;
  schema: z.ZodType;
  /** Address of the array whose length is worth reporting. */
  countPath?: string;
}

const CHECKS: Check[] = [
  { name: "map", fixture: "map.json", schema: rwaMapResponseSchema, countPath: "data.rwa_assets" },
  { name: "info", fixture: "info.json", schema: rwaInfoResponseSchema, countPath: "data.rwa_assets" },
  {
    name: "quotes/latest",
    fixture: "quotes-latest.json",
    schema: rwaQuotesLatestResponseSchema,
    countPath: "data.rwa_assets",
  },
  {
    name: "assets/list",
    fixture: undefined,
    schema: rwaMapResponseSchema,
    countPath: "data.rwa_assets",
  },
  {
    name: "issuers/list",
    fixture: "issuers-list.json",
    schema: rwaIssuersListResponseSchema,
    countPath: "data.issuers",
  },
  {
    name: "issuers",
    fixture: "issuer.json",
    schema: rwaIssuerResponseSchema,
    countPath: "data",
  },
  {
    name: "rwa historical",
    fixture: "rwa-historical.json",
    schema: rwaHistoricalResponseSchema,
  },
  {
    name: "crypto historical",
    fixture: undefined,
    schema: cryptoHistoricalResponseSchema,
  },
];

const STATUS_KEYS = new Set(["status", "data", "help"]);

function readPath(value: unknown, dotted: string): unknown {
  return dotted.split(".").reduce<unknown>((current, key) => {
    if (typeof current !== "object" || current === null) return undefined;
    return (current as Record<string, unknown>)[key];
  }, value);
}

function summarise(name: string, payload: unknown, schema: z.ZodType, countPath?: string): boolean {
  const parsed = schema.safeParse(payload);
  const topLevel = typeof payload === "object" && payload !== null ? Object.keys(payload) : [];
  const unknown = topLevel.filter((key) => !STATUS_KEYS.has(key));
  const counted = countPath ? readPath(payload, countPath) : undefined;
  const count = Array.isArray(counted) ? `, ${counted.length} item(s)` : "";

  if (parsed.success) {
    console.log(`  ok    ${name}${count}${unknown.length > 0 ? ` (extra keys: ${unknown.join(", ")})` : ""}`);
    return true;
  }

  console.error(`  FAIL  ${name}: schema mismatch`);
  for (const issue of parsed.error.issues.slice(0, 6)) {
    console.error(`        ${issue.path.join(".") || "(root)"}: ${issue.message}`);
  }
  return false;
}

async function fromFixtures(): Promise<boolean> {
  console.log("contract-check: committed fixtures");
  let allOk = true;

  for (const check of CHECKS) {
    if (!check.fixture) continue;
    const file = path.join("fixtures", "cmc", check.fixture);
    try {
      const payload = JSON.parse(await readFile(file, "utf8")) as unknown;
      if (!summarise(check.name, payload, check.schema, check.countPath)) allOk = false;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        console.log(`  skip  ${check.name}: ${check.fixture} not captured`);
        continue;
      }
      console.error(`  FAIL  ${check.name}: ${(error as Error).message}`);
      allOk = false;
    }
  }

  return allOk;
}

async function fromLive(): Promise<boolean> {
  console.log("contract-check: live endpoints (costs credits)");
  const { getRwaMap, getRwaInfo, getRwaQuotesLatest } = await import("../src/lib/cmc/endpoints");
  const { creditReport } = await import("../src/lib/cmc/credits");

  let allOk = true;
  try {
    const map = await getRwaMap();
    allOk = summarise("map", map, rwaMapResponseSchema, "data.rwa_assets") && allOk;

    const ids = map.data.rwa_assets.slice(0, 5).map((item) => item.rwa_id);
    if (ids.length > 0) {
      const [info, quotes] = await Promise.all([getRwaInfo(ids), getRwaQuotesLatest(ids)]);
      allOk = summarise("info", info, rwaInfoResponseSchema, "data.rwa_assets") && allOk;
      allOk =
        summarise("quotes/latest", quotes, rwaQuotesLatestResponseSchema, "data.rwa_assets") &&
        allOk;
    }
  } catch (error) {
    console.error(`  FAIL  live call failed: ${(error as Error).message}`);
    allOk = false;
  }

  const report = creditReport();
  console.log(`  credits: ${report.total} across ${report.requests} request(s)`);
  return allOk;
}

async function main(): Promise<void> {
  const live = process.argv.includes("--live");
  const ok = live ? await fromLive() : await fromFixtures();

  if (!ok) {
    console.error("contract-check: FAILED");
    process.exitCode = 1;
    return;
  }
  console.log("contract-check: all checked payloads match the schemas");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

export {};
