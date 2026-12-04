import Link from "next/link";

import { FlagBadge } from "@/components/FlagBadge";
import type { BoardRow } from "@/lib/domain/types";
import { formatBps, formatUsdCompact } from "@/lib/format";

export type BoardSort = "market_cap" | "spread" | "wrappers" | "asset";

const HEADERS: { key: BoardSort; label: string }[] = [
  { key: "asset", label: "Asset" },
  { key: "wrappers", label: "Wraps" },
  { key: "market_cap", label: "Tokenized mcap" },
  { key: "spread", label: "Spread" },
];

function hrefFor(sort: BoardSort, assetType: string | undefined): string {
  const params = new URLSearchParams({ sort });
  if (assetType) params.set("type", assetType);
  return `/?${params.toString()}`;
}

export function BoardTable({
  rows,
  sort,
  assetType,
}: {
  rows: BoardRow[];
  sort: BoardSort;
  assetType?: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="border-[3px] border-ink bg-white p-8 shadow-[8px_8px_0_#111]">
        <p className="font-display text-xl uppercase">No assets match this filter</p>
        <p className="mt-2 text-sm">Try another asset type, or clear the filter.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border-[3px] border-ink bg-white shadow-[8px_8px_0_#111]">
      <table className="nb-table min-w-[44rem]">
        <caption className="sr-only">
          Real-world assets with two or more tokenized wrappers, with the spread between them.
        </caption>
        <thead>
          <tr>
            {HEADERS.map((header) => {
              const active = header.key === sort;
              return (
                <th key={header.key} scope="col" aria-sort={active ? "descending" : "none"}>
                  <Link
                    href={hrefFor(header.key, assetType)}
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    {header.label}
                    <span aria-hidden className={active ? "opacity-100" : "opacity-25"}>
                      ▾
                    </span>
                  </Link>
                </th>
              );
            })}
            <th scope="col">Flags</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.asset.rwaId}>
              <td>
                <Link
                  href={`/assets/${row.asset.slug}`}
                  className="font-display text-sm uppercase underline decoration-[2px] underline-offset-2 hover:bg-acid"
                >
                  {row.asset.symbol}
                </Link>
                <div className="text-xs font-bold">{row.asset.name}</div>
                <div className="nb-kicker text-neutral-600">
                  {row.asset.assetType.replace(/_/g, " ")}
                </div>
              </td>
              <td className="num text-base font-bold">{row.wrapperCount}</td>
              <td className="num">{formatUsdCompact(row.totalTokenizedMarketCapUsd)}</td>
              <td className="num text-base font-bold">{formatBps(row.snapshot.spreadBps)}</td>
              <td>
                <div className="flex max-w-[16rem] flex-wrap gap-1">
                  {row.snapshot.assetFlags.map((flag) => (
                    <FlagBadge key={flag} flag={flag} />
                  ))}
                  {row.snapshot.assetFlags.length === 0 ? (
                    <span className="text-xs text-neutral-500">—</span>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
