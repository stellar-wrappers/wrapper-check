import Link from "next/link";

import { FlagBadge } from "@/components/FlagBadge";
import type { BoardRow } from "@/lib/domain/types";
import { formatBps, formatUsdCompact } from "@/lib/format";

export type BoardSort = "market_cap" | "spread" | "wrappers" | "asset";

const HEADERS: { key: BoardSort; label: string }[] = [
  { key: "asset", label: "Asset" },
  { key: "wrappers", label: "Wrappers" },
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
      <p className="rounded border border-neutral-300 p-6 text-sm text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
        No assets match this filter. Try another asset type, or clear the filter.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[42rem] border-collapse text-sm">
        <caption className="sr-only">
          Real-world assets with two or more tokenized wrappers, with the spread between them.
        </caption>
        <thead>
          <tr className="border-b border-neutral-300 text-left dark:border-neutral-700">
            {HEADERS.map((header) => (
              <th key={header.key} scope="col" className="py-2 pr-4 font-medium">
                <Link
                  href={hrefFor(header.key, assetType)}
                  className={header.key === sort ? "underline" : "hover:underline"}
                  aria-current={header.key === sort ? "true" : undefined}
                >
                  {header.label}
                </Link>
              </th>
            ))}
            <th scope="col" className="py-2 pr-4 font-medium">
              Flags
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.asset.rwaId}
              className="border-b border-neutral-200 align-top dark:border-neutral-800"
            >
              <td className="py-2 pr-4">
                <Link href={`/assets/${row.asset.slug}`} className="font-medium hover:underline">
                  {row.asset.symbol}
                </Link>
                <div className="text-xs text-neutral-600 dark:text-neutral-400">{row.asset.name}</div>
                <div className="text-xs text-neutral-500">{row.asset.assetType.replace(/_/g, " ")}</div>
              </td>
              <td className="py-2 pr-4 tabular-nums">{row.wrapperCount}</td>
              <td className="py-2 pr-4 tabular-nums">
                {formatUsdCompact(row.totalTokenizedMarketCapUsd)}
              </td>
              <td className="py-2 pr-4 tabular-nums">{formatBps(row.snapshot.spreadBps)}</td>
              <td className="py-2 pr-4">
                <div className="flex flex-wrap gap-1">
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
