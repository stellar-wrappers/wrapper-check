import type { Metadata } from "next";
import Link from "next/link";

import { FreshnessBadge, SampleDataNotice } from "@/components/FreshnessBadge";
import { StatCard } from "@/components/StatCard";
import { formatRatio, formatUsdCompact } from "@/lib/format";
import { getIssuers } from "@/lib/services/issuers";

export const metadata: Metadata = {
  title: "Issuers · Wrapper Check",
};

// Derived from board data, which already revalidates at 60s. ISR keeps judge
// traffic on the CDN instead of spending an upstream call per view.
export const revalidate = 60;

export default async function IssuersPage() {
  const { data, freshness } = await getIssuers();
  const totalTokens = data.reduce((sum, issuer) => sum + issuer.tokenCount, 0);
  const totalMarketCap = data.reduce((sum, issuer) => sum + issuer.totalTokenizedMarketCapUsd, 0);

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          <p className="nb-kicker inline-block border-2 border-ink bg-ink px-2 py-1 text-paper">
            Issuer explorer
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl">Who wraps what</h1>
          <p className="mt-3 max-w-2xl text-sm font-medium leading-relaxed">
            Token counts, assets covered and share of the tokenized market cap. Derived from the
            same quote data as the board, so this page costs no extra API calls.
          </p>
        </div>
        <FreshnessBadge freshness={freshness} />
      </div>

      <SampleDataNotice freshness={freshness} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard label="Issuers" value={String(data.length)} tone="bg-acid" />
        <StatCard label="Wrappers" value={String(totalTokens)} />
        <StatCard
          label="Tokenized market cap"
          value={formatUsdCompact(totalMarketCap)}
          className="col-span-2 sm:col-span-1"
        />
      </div>

      {data.length === 0 ? (
        <div className="border-[3px] border-ink bg-white p-8 shadow-[8px_8px_0_#111]">
          <p className="font-display text-xl uppercase">No issuer data</p>
          <p className="mt-2 text-sm">The current dataset has no wrappers with issuer ids.</p>
        </div>
      ) : (
        <>
          <ul className="space-y-3 lg:hidden">
            {data.map((issuer) => (
              <li
                key={issuer.issuerId}
                className="border-[3px] border-ink bg-white p-3 shadow-[6px_6px_0_#111]"
              >
                <Link
                  href={`/issuers/${issuer.issuerId}`}
                  className="font-display text-lg uppercase leading-tight underline decoration-[2px] underline-offset-2 hover:bg-acid"
                >
                  {issuer.name}
                </Link>
                <p className="mt-0.5 break-all font-mono text-[10px] text-neutral-600">
                  {issuer.issuerId}
                </p>
                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t-2 border-ink pt-2">
                  <div>
                    <dt className="nb-label text-[9px]">wrappers</dt>
                    <dd className="font-mono text-sm font-bold">{issuer.tokenCount}</dd>
                  </div>
                  <div>
                    <dt className="nb-label text-[9px]">assets</dt>
                    <dd className="font-mono text-sm">{issuer.assetsCovered}</dd>
                  </div>
                  <div>
                    <dt className="nb-label text-[9px]">tokenized mcap</dt>
                    <dd className="font-mono text-sm">
                      {formatUsdCompact(issuer.totalTokenizedMarketCapUsd)}
                    </dd>
                  </div>
                  <div>
                    <dt className="nb-label text-[9px]">share</dt>
                    <dd className="font-mono text-sm font-bold">
                      {formatRatio(issuer.shareOfTotalMarketCap)}
                    </dd>
                  </div>
                  <div>
                    <dt className="nb-label text-[9px]">flagged</dt>
                    <dd className="font-mono text-sm">
                      {issuer.flaggedTokenCount}/{issuer.tokenCount}
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto border-[3px] border-ink bg-white shadow-[8px_8px_0_#111] lg:block">
            <table className="nb-table min-w-[36rem]">
            <caption className="sr-only">Issuers ranked by tokenized market cap.</caption>
            <thead>
              <tr>
                <th scope="col">Issuer</th>
                <th scope="col">Wrappers</th>
                <th scope="col">Assets</th>
                <th scope="col">Tokenized mcap</th>
                <th scope="col">Share</th>
                <th scope="col">Flagged</th>
              </tr>
            </thead>
            <tbody>
              {data.map((issuer) => (
                <tr key={issuer.issuerId}>
                  <td>
                    <Link
                      href={`/issuers/${issuer.issuerId}`}
                      className="font-display text-sm uppercase underline decoration-[2px] underline-offset-2 hover:bg-acid"
                    >
                      {issuer.name}
                    </Link>
                    <div className="font-mono text-[10px] text-neutral-600">{issuer.issuerId}</div>
                  </td>
                  <td className="num font-bold">{issuer.tokenCount}</td>
                  <td className="num">{issuer.assetsCovered}</td>
                  <td className="num">{formatUsdCompact(issuer.totalTokenizedMarketCapUsd)}</td>
                  <td className="num font-bold">{formatRatio(issuer.shareOfTotalMarketCap)}</td>
                  <td className="num">
                    {issuer.flaggedTokenCount}/{issuer.tokenCount}
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
