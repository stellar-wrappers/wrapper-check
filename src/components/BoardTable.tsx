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

const MOBILE_SORTS: { key: BoardSort; label: string }[] = [
  { key: "market_cap", label: "mcap" },
  { key: "spread", label: "spread" },
  { key: "wrappers", label: "wraps" },
  { key: "asset", label: "A-Z" },
];

function hrefFor(sort: BoardSort, assetType: string | undefined): string {
  const params = new URLSearchParams({ sort });
  if (assetType) params.set("type", assetType);
  return `/board?${params.toString()}`;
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
    <div className="space-y-4">
      {/* Phones and tablets: cards. A five-column table cannot be read at 390px. */}
      <div className="lg:hidden">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="nb-kicker text-neutral-600">Sort</span>
          {MOBILE_SORTS.map((option) => (
            <Link
              key={option.key}
              href={hrefFor(option.key, assetType)}
              aria-current={option.key === sort ? "true" : undefined}
              className={`border-2 border-ink px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.08em] ${
                option.key === sort ? "bg-acid shadow-[2px_2px_0_#111]" : "bg-white"
              }`}
            >
              {option.label}
            </Link>
          ))}
        </div>

        <ul className="space-y-3">
          {rows.map((row) => (
            <li
              key={row.asset.rwaId}
              className="border-[3px] border-ink bg-white p-3 shadow-[6px_6px_0_#111]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/assets/${row.asset.slug}`}
                    className="font-display text-xl uppercase underline decoration-[2px] underline-offset-2 hover:bg-acid"
                  >
                    {row.asset.symbol}
                  </Link>
                  <p className="truncate text-xs font-bold">{row.asset.name}</p>
                  <p className="nb-kicker text-neutral-600">
                    {row.asset.assetType.replace(/_/g, " ")}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="nb-label text-[9px]">spread</p>
                  <p className="font-mono text-lg font-bold leading-none">
                    {formatBps(row.snapshot.spreadBps)}
                  </p>
                </div>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-2 border-t-2 border-ink pt-2">
                <div>
                  <dt className="nb-label text-[9px]">wrappers</dt>
                  <dd className="font-mono text-sm font-bold">{row.wrapperCount}</dd>
                </div>
                <div>
                  <dt className="nb-label text-[9px]">tokenized mcap</dt>
                  <dd className="font-mono text-sm font-bold">
                    {formatUsdCompact(row.totalTokenizedMarketCapUsd)}
                  </dd>
                </div>
              </dl>

              {row.snapshot.assetFlags.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1">
                  {row.snapshot.assetFlags.map((flag) => (
                    <FlagBadge key={flag} flag={flag} />
                  ))}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      {/* Wide screens: the sortable table. */}
      <div className="hidden overflow-x-auto border-[3px] border-ink bg-white shadow-[8px_8px_0_#111] lg:block">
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
    </div>
  );
}
