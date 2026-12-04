import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FreshnessBadge, SampleDataNotice } from "@/components/FreshnessBadge";
import { formatBps, formatRatio, formatUsdCompact } from "@/lib/format";
import { getIssuer } from "@/lib/services/issuers";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const result = await getIssuer(id);
  return { title: result ? `${result.data.score.name} · Wrapper Check` : "Issuer · Wrapper Check" };
}

export default async function IssuerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getIssuer(id);
  if (!result) notFound();

  const { score, assets } = result.data;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wide text-neutral-500">
            <Link href="/issuers" className="hover:underline">
              Issuers
            </Link>
          </p>
          <h1 className="text-2xl font-semibold">{score.name}</h1>
          <p className="font-mono text-xs text-neutral-500">{score.issuerId}</p>
        </div>
        <FreshnessBadge freshness={result.freshness} />
      </div>

      <SampleDataNotice freshness={result.freshness} />

      <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-neutral-500">Wrappers</dt>
          <dd className="text-lg tabular-nums">{score.tokenCount}</dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">Assets covered</dt>
          <dd className="text-lg tabular-nums">{score.assetsCovered}</dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">Tokenized market cap</dt>
          <dd className="text-lg tabular-nums">
            {formatUsdCompact(score.totalTokenizedMarketCapUsd)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">Share of shown market</dt>
          <dd className="text-lg tabular-nums">{formatRatio(score.shareOfTotalMarketCap)}</dd>
        </div>
      </dl>

      <h2 className="text-lg font-semibold">Assets wrapped</h2>
      <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {assets.map(({ asset, spreadBps, wrapperCount }) => (
          <li key={asset.rwaId} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
            <span>
              <Link href={`/assets/${asset.slug}`} className="font-medium hover:underline">
                {asset.symbol}
              </Link>
              <span className="text-neutral-500"> · {asset.name}</span>
            </span>
            <span className="text-neutral-600 dark:text-neutral-400">
              {wrapperCount} wrappers · spread {formatBps(spreadBps)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
