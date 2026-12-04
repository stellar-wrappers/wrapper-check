import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { FlagBadge } from "@/components/FlagBadge";
import { FreshnessBadge, SampleDataNotice } from "@/components/FreshnessBadge";
import { WrapperTable } from "@/components/WrapperTable";
import { formatBps, formatUsdCompact, formatUsdPrice } from "@/lib/format";
import { getAssetBySlug } from "@/lib/services/asset";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getAssetBySlug(slug);
  if (!result) return { title: "Asset not found · Wrapper Check" };
  return {
    title: `${result.data.asset.symbol} wrappers · Wrapper Check`,
    description: `Compare ${result.data.wrapperCount} tokenized wrappers of ${result.data.asset.name}.`,
  };
}

export default async function AssetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getAssetBySlug(slug);
  if (!result) notFound();

  const { asset, snapshot, wrapperCount, totalTokenizedMarketCapUsd } = result.data;
  const included = snapshot.wrappers.filter((wrapper) => wrapper.included);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wide text-neutral-500">
            <Link href="/" className="hover:underline">
              Board
            </Link>{" "}
            / {asset.assetType.replace(/_/g, " ")}
          </p>
          <h1 className="text-2xl font-semibold">
            {asset.name} <span className="text-neutral-500">({asset.symbol})</span>
          </h1>
          <div className="flex flex-wrap gap-1 pt-1">
            {snapshot.assetFlags.map((flag) => (
              <FlagBadge key={flag} flag={flag} />
            ))}
          </div>
        </div>
        <FreshnessBadge freshness={result.freshness} />
      </div>

      <SampleDataNotice freshness={result.freshness} />

      <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-neutral-500">Spread across wrappers</dt>
          <dd className="text-lg tabular-nums">{formatBps(snapshot.spreadBps)}</dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">Reference price</dt>
          <dd className="text-lg tabular-nums">{formatUsdPrice(snapshot.referencePriceUsd)}</dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">Wrappers counted</dt>
          <dd className="text-lg tabular-nums">
            {included.length} / {wrapperCount}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">Tokenized market cap</dt>
          <dd className="text-lg tabular-nums">{formatUsdCompact(totalTokenizedMarketCapUsd)}</dd>
        </div>
      </dl>

      <WrapperTable snapshot={snapshot} />

      {snapshot.spreadBps === null ? (
        <p className="rounded border border-neutral-300 p-3 text-sm text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
          No spread is shown because fewer than two wrappers are liquid and not suspect. Check the
          flags above each wrapper.
        </p>
      ) : null}

      <p className="text-xs text-neutral-500">
        Wrappers that are not counted are still listed, with the reason in their flags.
      </p>

      <DisclaimerBanner />
    </section>
  );
}
