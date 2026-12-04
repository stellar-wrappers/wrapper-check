import type { Metadata } from "next";
import Link from "next/link";

import { FreshnessBadge, SampleDataNotice } from "@/components/FreshnessBadge";
import { formatRatio, formatUsdCompact } from "@/lib/format";
import { getIssuers } from "@/lib/services/issuers";

export const metadata: Metadata = {
  title: "Issuers · Wrapper Check",
};

// Data comes from CMC at request time; prerendering would bake in a stale copy.
export const dynamic = "force-dynamic";

export default async function IssuersPage() {
  const { data, freshness } = await getIssuers();
  const totalTokens = data.reduce((sum, issuer) => sum + issuer.tokenCount, 0);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">Issuers</h1>
          <p className="max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
            Who wraps which assets, and how concentrated the tokenized market is. Derived from the
            same quote data as the board, so this page costs no extra API calls.
          </p>
        </div>
        <FreshnessBadge freshness={freshness} />
      </div>

      <SampleDataNotice freshness={freshness} />

      {data.length === 0 ? (
        <p className="rounded border border-neutral-300 p-6 text-sm text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
          No issuer data is available in the current dataset.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-sm">
            <caption className="sr-only">Issuers ranked by tokenized market cap.</caption>
            <thead>
              <tr className="border-b border-neutral-300 text-left dark:border-neutral-700">
                <th scope="col" className="py-2 pr-4 font-medium">Issuer</th>
                <th scope="col" className="py-2 pr-4 font-medium">Tokens</th>
                <th scope="col" className="py-2 pr-4 font-medium">Assets covered</th>
                <th scope="col" className="py-2 pr-4 font-medium">Tokenized mcap</th>
                <th scope="col" className="py-2 pr-4 font-medium">Share</th>
              </tr>
            </thead>
            <tbody>
              {data.map((issuer) => (
                <tr key={issuer.issuerId} className="border-b border-neutral-200 dark:border-neutral-800">
                  <td className="py-2 pr-4">
                    <Link href={`/issuers/${issuer.issuerId}`} className="font-medium hover:underline">
                      {issuer.name}
                    </Link>
                    <div className="font-mono text-[10px] text-neutral-500">{issuer.issuerId}</div>
                  </td>
                  <td className="py-2 pr-4 tabular-nums">{issuer.tokenCount}</td>
                  <td className="py-2 pr-4 tabular-nums">{issuer.assetsCovered}</td>
                  <td className="py-2 pr-4 tabular-nums">
                    {formatUsdCompact(issuer.totalTokenizedMarketCapUsd)}
                  </td>
                  <td className="py-2 pr-4 tabular-nums">{formatRatio(issuer.shareOfTotalMarketCap)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="pt-2 text-xs text-neutral-500" colSpan={2}>
                  {totalTokens} wrappers across {data.length} issuers
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
