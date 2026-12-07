/**
 * Committed snapshot fallback (R-4.2).
 *
 * Reads `fixtures/snapshot/board.json` (written by `scripts/build-snapshot.ts`,
 * or by `scripts/sample-snapshot.ts` for the committed sample). This is the
 * floor: with CMC unreachable the app must still render, labelled as snapshot.
 *
 * The path uses literal segments so Turbopack only traces the snapshot folder
 * instead of the whole project (see the build warning fixed on 2026-12-05).
 */

import { readFile } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

import { SNAPSHOT_PATH } from "@/lib/config";
import type { Flag } from "@/lib/domain/types";

/**
 * Every flag the domain can emit. `satisfies` makes the compiler fail when a new
 * flag is added to `Flag` but not here; otherwise a snapshot rebuild writes a
 * file this schema rejects, and the last-resort fallback throws on every page.
 */
const FLAGS = [
  "OUTSIDE_SESSION",
  "LOW_LIQUIDITY",
  "SUSPECT_PRICE",
  "STRUCTURAL",
  "SINGLE_WRAPPER",
  "STALE",
  "UNKNOWN_SESSION",
  "LOW_TURNOVER",
  "CONCENTRATED_VENUE",
] as const satisfies readonly Flag[];

const flagSchema = z.enum(FLAGS);

const tokenSchema = z.object({
  cryptoId: z.number(),
  symbol: z.string(),
  name: z.string(),
  issuerId: z.string().nullable(),
  issuerName: z.string().nullable(),
  priceUsd: z.number().nullable(),
  marketCapUsd: z.number().nullable(),
  volume24hUsd: z.number().nullable(),
});

const wrapperMetricsSchema = z.object({
  token: tokenSchema,
  deviationBps: z.number().nullable(),
  turnover: z.number().nullable(),
  included: z.boolean(),
  flags: z.array(flagSchema),
});

const dispersionSnapshotSchema = z.object({
  rwaId: z.number(),
  asOf: z.string(),
  fetchedAt: z.string(),
  referencePriceUsd: z.number().nullable(),
  spreadBps: z.number().nullable(),
  wrappers: z.array(wrapperMetricsSchema),
  assetFlags: z.array(flagSchema),
});

const assetSchema = z.object({
  rwaId: z.number(),
  slug: z.string(),
  symbol: z.string(),
  name: z.string(),
  assetType: z.enum([
    "stock",
    "commodity",
    "currency",
    "government_security",
    "etf",
    "real_estate",
  ]),
  rank: z.number().nullable(),
  primaryExchange: z.string().nullable(),
});

const venueSchema = z.object({
  name: z.string().nullable(),
  ticker: z.string().nullable(),
  url: z.string().nullable(),
});

const boardRowSchema = z.object({
  asset: assetSchema,
  snapshot: dispersionSnapshotSchema,
  wrapperCount: z.number().int().nonnegative(),
  totalTokenizedMarketCapUsd: z.number(),
  venues: z.array(venueSchema).optional(),
});

export const snapshotFileSchema = z.object({
  builtAt: z.string(),
  /** True when this is hand-built sample data rather than a recorded CMC response. */
  sample: z.boolean().optional(),
  board: z.array(boardRowSchema),
  assets: z.record(z.string(), dispersionSnapshotSchema),
});

export type SnapshotFile = z.infer<typeof snapshotFileSchema>;

let cached: SnapshotFile | null = null;

/** Load and validate the committed snapshot. Throws if it is missing or malformed. */
export async function readSnapshot(): Promise<SnapshotFile> {
  if (cached) return cached;

  const file = path.join(process.cwd(), "fixtures", "snapshot", "board.json");
  const raw = await readFile(file, "utf8");

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`Snapshot at ${SNAPSHOT_PATH} is not valid JSON`);
  }

  const result = snapshotFileSchema.safeParse(parsed);
  if (!result.success) {
    const fields = result.error.issues
      .slice(0, 5)
      .map((issue) => issue.path.join("."))
      .filter(Boolean)
      .join(", ");
    throw new Error(
      `Snapshot at ${SNAPSHOT_PATH} is invalid${fields ? ` (${fields})` : ""}`,
    );
  }

  cached = result.data;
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
