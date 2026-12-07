import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FreshnessBadge, SampleDataNotice } from "@/components/FreshnessBadge";
import { StatCard } from "@/components/StatCard";
import { formatBps, formatRatio, formatUsdCompact } from "@/lib/format";
import { getIssuer } from "@/lib/services/issuers";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const result = await getIssuer(id);
  // Metadata resolves before the streamed shell, so a 404 here keeps the right
  // status even though this segment has a loading skeleton.
  if (!result) notFound();
  return { title: `${result.data.score.name} · Wrapper Check` };
}

export default async function IssuerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getIssuer(id);
  if (!result) notFound();

  const { score, assets } = result.data;

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="nb-kicker">
            <Link href="/issuers" className="border-b-2 border-ink hover:bg-acid">
              Issuers
            </Link>{" "}
            / detail
          </p>
          <h1 className="mt-3 text-4xl sm:text-5xl">{score.name}</h1>
          <p className="mt-2 border-2 border-ink bg-white px-2 py-1 font-mono text-[11px]">
            {score.issuerId}
          </p>
        </div>
        <FreshnessBadge freshness={result.freshness} />
      </div>

      <SampleDataNotice freshness={result.freshness} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Wrappers" value={String(score.tokenCount)} tone="bg-acid" />
        <StatCard label="Assets covered" value={String(score.assetsCovered)} />
        <StatCard
          label="Tokenized market cap"
          value={formatUsdCompact(score.totalTokenizedMarketCapUsd)}
        />
        <StatCard label="Share of shown market" value={formatRatio(score.shareOfTotalMarketCap)} />
        <StatCard
          label="Flagged wrappers"
          value={`${score.flaggedTokenCount} / ${score.tokenCount}`}
          note="thin, suspect, stale or concentrated"
        />
      </div>

      <div className="space-y-3">
        <h2 className="text-2xl">Assets wrapped</h2>
        <ul className="divide-y-[2px] divide-ink border-[3px] border-ink bg-white shadow-[8px_8px_0_#111]">
          {assets.map(({ asset, spreadBps, wrapperCount }) => (
            <li
              key={asset.rwaId}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm"
            >
              <span>
                <Link
                  href={`/assets/${asset.slug}`}
                  className="font-display text-sm uppercase underline decoration-[2px] underline-offset-2 hover:bg-acid"
                >
                  {asset.symbol}
                </Link>
                <span className="ml-2 text-neutral-700">{asset.name}</span>
              </span>
              <span className="font-mono text-xs">
                {wrapperCount} wrappers · spread {formatBps(spreadBps)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
