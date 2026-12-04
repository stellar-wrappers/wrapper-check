import type { Metadata } from "next";

import { BoardTable, type BoardSort } from "@/components/BoardTable";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { FreshnessBadge, SampleDataNotice } from "@/components/FreshnessBadge";
import { BOARD_SORTS } from "@/lib/config";
import type { AssetType, BoardRow } from "@/lib/domain/types";
import { formatBps, formatUsdCompact } from "@/lib/format";
import { getBoard } from "@/lib/services/board";

export const metadata: Metadata = {
  title: "Board · Wrapper Check",
};

const ASSET_TYPES: AssetType[] = [
  "stock",
  "etf",
  "commodity",
  "currency",
  "government_security",
  "real_estate",
];

function isSort(value: string | undefined): value is BoardSort {
  return value !== undefined && (BOARD_SORTS as readonly string[]).includes(value);
}

function isAssetType(value: string | undefined): value is AssetType {
  return value !== undefined && (ASSET_TYPES as string[]).includes(value);
}

function sortRows(rows: BoardRow[], sort: BoardSort): BoardRow[] {
  const sorted = [...rows];
  switch (sort) {
    case "spread":
      return sorted.sort((a, b) => (b.snapshot.spreadBps ?? -1) - (a.snapshot.spreadBps ?? -1));
    case "wrappers":
      return sorted.sort((a, b) => b.wrapperCount - a.wrapperCount);
    case "asset":
      return sorted.sort((a, b) => a.asset.symbol.localeCompare(b.asset.symbol));
    case "market_cap":
    default:
      return sorted.sort(
        (a, b) => b.totalTokenizedMarketCapUsd - a.totalTokenizedMarketCapUsd,
      );
  }
}

export default async function BoardPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; type?: string }>;
}) {
  const params = await searchParams;
  const sort: BoardSort = isSort(params.sort) ? params.sort : "market_cap";
  const assetType = isAssetType(params.type) ? params.type : undefined;

  const { data, freshness } = await getBoard();
  const rows = sortRows(
    assetType ? data.filter((row) => row.asset.assetType === assetType) : data,
    sort,
  );

  const widestSpread = rows.reduce<number | null>((widest, row) => {
    if (row.snapshot.spreadBps === null) return widest;
    return widest === null ? row.snapshot.spreadBps : Math.max(widest, row.snapshot.spreadBps);
  }, null);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-2xl font-semibold">Same asset, different wrapper</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Assets with two or more tokenized wrappers. Compare how far apart the wrappers are
            in price, and how much of the market each one carries.
          </p>
        </div>
        <FreshnessBadge freshness={freshness} />
      </div>

      <SampleDataNotice freshness={freshness} />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <form method="get" className="flex items-end gap-2 text-sm">
          <input type="hidden" name="sort" value={sort} />
          <label className="space-y-1">
            <span className="block text-xs text-neutral-500">Asset type</span>
            <select
              name="type"
              defaultValue={assetType ?? ""}
              className="rounded border border-neutral-300 bg-transparent px-2 py-1 dark:border-neutral-700"
            >
              <option value="">All types</option>
              {ASSET_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="rounded border border-neutral-300 px-3 py-1 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800">
            Apply
          </button>
        </form>

        <dl className="flex gap-6 text-sm">
          <div>
            <dt className="text-xs text-neutral-500">Assets shown</dt>
            <dd className="tabular-nums">{rows.length}</dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Tokenized market cap</dt>
            <dd className="tabular-nums">
              {formatUsdCompact(rows.reduce((sum, row) => sum + row.totalTokenizedMarketCapUsd, 0))}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Widest spread</dt>
            <dd className="tabular-nums">{formatBps(widestSpread)}</dd>
          </div>
        </dl>
      </div>

      <BoardTable rows={rows} sort={sort} assetType={assetType} />
      <DisclaimerBanner />
    </section>
  );
}
