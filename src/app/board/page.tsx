import type { Metadata } from "next";

import { BoardTable, type BoardSort } from "@/components/BoardTable";
import { ExportBoard } from "@/components/ExportBoard";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { FreshnessBadge, SampleDataNotice } from "@/components/FreshnessBadge";
import { StatCard } from "@/components/StatCard";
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
      return sorted.sort((a, b) => b.totalTokenizedMarketCapUsd - a.totalTokenizedMarketCapUsd);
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

  const totalMarketCap = rows.reduce((sum, row) => sum + row.totalTokenizedMarketCapUsd, 0);

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          <p className="nb-kicker inline-block border-2 border-ink bg-ink px-2 py-1 text-paper">
            RWA dispersion board
          </p>
          <h1 className="mt-4 text-4xl sm:text-6xl">
            Same asset,
            <br />
            <span className="bg-acid px-1">different wrapper.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm font-medium leading-relaxed">
            One underlying, several tokenized wrappers, often from different issuers. This board
            puts them side by side and measures the spread between the ones that actually trade.
          </p>
        </div>
        <FreshnessBadge freshness={freshness} />
      </div>

      <SampleDataNotice freshness={freshness} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard
          label="Assets with 2+ wrappers"
          value={String(rows.length)}
          tone="bg-acid"
          note={assetType ? `filtered: ${assetType.replace(/_/g, " ")}` : "all asset types"}
        />
        <StatCard
          label="Tokenized market cap"
          value={formatUsdCompact(totalMarketCap)}
          note="sum of wrapper caps shown"
        />
        <StatCard
          label="Widest spread"
          value={formatBps(widestSpread)}
          tone="bg-white"
          note="highest max-min gap in view"
          className="col-span-2 sm:col-span-1"
        />
      </div>

      <form
        method="get"
        className="flex flex-wrap items-end gap-4 border-[3px] border-ink bg-white p-3 shadow-[6px_6px_0_#111]"
      >
        <input type="hidden" name="sort" value={sort} />
        <label className="space-y-1">
          <span className="nb-label">Asset type</span>
          <select name="type" defaultValue={assetType ?? ""} className="nb-input block">
            <option value="">All types</option>
            {ASSET_TYPES.map((type) => (
              <option key={type} value={type}>
                {type.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="nb-btn">
          Apply filter
        </button>
        <p className="nb-kicker ml-auto hidden text-neutral-600 lg:block">
          sort: click a column header
        </p>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="nb-kicker text-neutral-600">{rows.length} rows</p>
        <ExportBoard rows={rows} />
      </div>
      <BoardTable rows={rows} sort={sort} assetType={assetType} />
      <DisclaimerBanner />
    </section>
  );
}
