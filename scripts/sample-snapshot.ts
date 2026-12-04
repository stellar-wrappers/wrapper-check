/**
 * Build the sample snapshot (`fixtures/snapshot/board.json`) used when there is
 * no CMC key. It is NOT recorded CMC data: hand-built inputs run through the
 * real domain functions, marked `sample: true` and labelled in the UI.
 *
 * Refuses to overwrite a real snapshot: fake numbers must never replace recorded
 * market data that the deployed app falls back to. Use `pnpm build:snapshot` to
 * refresh real data; delete the file deliberately if you truly want samples.
 *
 * Usage: pnpm seed:sample
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { isRealSnapshotFile } from "../src/lib/cache/snapshot";
import { DISPERSION_CONFIG, SNAPSHOT_PATH } from "../src/lib/config";
import { computeDispersion, totalMarketCapUsd } from "../src/lib/domain/dispersion";
import type { AssetType, BoardRow, DispersionSnapshot, WrapperToken } from "../src/lib/domain/types";

interface SampleAsset {
  rwaId: number;
  slug: string;
  symbol: string;
  name: string;
  assetType: AssetType;
  rank: number | null;
  primaryExchange: string | null;
  tokens: WrapperToken[];
}

function token(
  cryptoId: number,
  symbol: string,
  issuerId: string,
  issuerName: string,
  priceUsd: number,
  marketCapUsd: number,
  volume24hUsd: number,
): WrapperToken {
  return {
    cryptoId,
    symbol,
    name: symbol,
    issuerId,
    issuerName,
    priceUsd,
    marketCapUsd,
    volume24hUsd,
  };
}

const SAMPLE: SampleAsset[] = [
  {
    rwaId: 1,
    slug: "nvidia",
    symbol: "NVDA",
    name: "NVIDIA",
    assetType: "stock",
    rank: 1,
    primaryExchange: "NASDAQ",
    tokens: [
      token(101, "NVDAX", "8f3a1c9b2d4e5f60718293a4", "Backed", 187.42, 1_240_000_000, 38_000_000),
      token(102, "NVDAon", "5c2b7e4a9d1f308162738495", "Ondo", 187.65, 980_000_000, 22_000_000),
      token(103, "NVDAx", "9a1d4f7c2b8e605142536a7b", "Swarm", 188.1, 96_000_000, 3_100_000),
    ],
  },
  {
    rwaId: 2,
    slug: "gold",
    symbol: "XAU",
    name: "Gold",
    assetType: "commodity",
    rank: 2,
    primaryExchange: null,
    tokens: [
      token(201, "PAXG", "1b2c3d4e5f60718293a4b5c6", "Paxos", 4021.5, 1_100_000_000, 180_000_000),
      token(202, "XAUt", "6d7e8f901a2b3c4d5e6f7081", "Tether", 4020.9, 1_020_000_000, 95_000_000),
    ],
  },
  {
    rwaId: 3,
    slug: "apple",
    symbol: "AAPL",
    name: "Apple",
    assetType: "stock",
    rank: 3,
    primaryExchange: "NASDAQ",
    tokens: [
      token(301, "AAPLX", "8f3a1c9b2d4e5f60718293a4", "Backed", 246.18, 420_000_000, 14_000_000),
      token(302, "AAPLon", "5c2b7e4a9d1f308162738495", "Ondo", 246.4, 310_000_000, 9_400_000),
    ],
  },
  {
    rwaId: 4,
    slug: "sp500",
    symbol: "SPY",
    name: "S&P 500",
    assetType: "etf",
    rank: 4,
    primaryExchange: "NYSE ARCA",
    tokens: [
      token(401, "SPYx", "9a1d4f7c2b8e605142536a7b", "Swarm", 612.4, 74_000_000, 1_200_000),
      token(402, "SPYon", "5c2b7e4a9d1f308162738495", "Ondo", 612.9, 58_000_000, 840_000),
    ],
  },
  {
    rwaId: 5,
    slug: "us-treasury-3m",
    symbol: "TBILL3M",
    name: "US Treasury 3M",
    assetType: "government_security",
    rank: 5,
    primaryExchange: null,
    tokens: [
      token(501, "USTB3M", "3e4f5a6b7c8d9e0f1a2b3c4d", "Superstate", 10.12, 210_000_000, 4_000_000),
      token(502, "TBILL", "7f8a9b0c1d2e3f4051627384", "OpenEden", 10.0, 96_000_000, 2_200_000),
    ],
  },
  {
    rwaId: 6,
    slug: "manhattan-office",
    symbol: "NYCRE",
    name: "Manhattan Office REIT",
    assetType: "real_estate",
    rank: 8,
    primaryExchange: null,
    tokens: [
      token(601, "NYCRE-A", "4a5b6c7d8e9f0a1b2c3d4e5f", "RealT", 52.3, 21_000_000, 240_000),
      token(602, "NYCRE-B", "0b1c2d3e4f5a6b7c8d9e0f10", "Lofty", 51.1, 14_000_000, 130_000),
    ],
  },
  {
    rwaId: 7,
    slug: "eurc",
    symbol: "EUR",
    name: "Euro",
    assetType: "currency",
    rank: 10,
    primaryExchange: null,
    tokens: [
      token(701, "EURC", "2c3d4e5f6a7b8c9d0e1f2031", "Circle", 1.08, 320_000_000, 74_000_000),
      token(702, "EURS", "5d6e7f809a1b2c3d4e5f6071", "Stasis", 1.081, 62_000_000, 5_900_000),
    ],
  },
];

async function main(): Promise<void> {
  const target = path.join(process.cwd(), SNAPSHOT_PATH);

  if (await isRealSnapshotFile(target)) {
    console.error(
      `refusing to overwrite ${SNAPSHOT_PATH}: it holds a real snapshot, not sample data.\n` +
        "Refresh it from CMC with `pnpm build:snapshot`, or delete the file deliberately if you really want samples.",
    );
    process.exitCode = 1;
    return;
  }

  const builtAt = new Date().toISOString();
  const board: BoardRow[] = [];
  const assets: Record<string, DispersionSnapshot> = {};

  for (const sample of SAMPLE) {
    const { tokens, ...asset } = sample;
    const snapshot = computeDispersion(
      { asset, tokens, asOf: builtAt, fetchedAt: builtAt },
      DISPERSION_CONFIG,
    );

    assets[asset.slug] = snapshot;
    board.push({
      asset,
      snapshot,
      wrapperCount: tokens.length,
      totalTokenizedMarketCapUsd: totalMarketCapUsd(tokens),
    });
  }

  board.sort((a, b) => b.totalTokenizedMarketCapUsd - a.totalTokenizedMarketCapUsd);

  const payload = { builtAt, sample: true, board, assets };
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  console.log(`wrote ${SNAPSHOT_PATH}: ${board.length} assets (sample data)`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

export {};
