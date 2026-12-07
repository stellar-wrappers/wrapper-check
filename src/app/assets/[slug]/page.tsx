import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { DivergenceChart } from "@/components/DivergenceChart";
import { FlagBadge } from "@/components/FlagBadge";
import { FreshnessBadge, SampleDataNotice } from "@/components/FreshnessBadge";
import { StatCard } from "@/components/StatCard";
import { UnderlyingVenues } from "@/components/UnderlyingVenues";
import { WatchToggle } from "@/components/WatchToggle";
import { WrapperTable } from "@/components/WrapperTable";
import { formatBps, formatUsdCompact, formatUsdPrice } from "@/lib/format";
import { SOCIAL_IMAGES } from "@/lib/metadata";
import { getAssetBySlug, getAssetDivergence } from "@/lib/services/asset";
import { getStellarIdentityForWrappers } from "@/lib/services/stellar";
import { StellarIdentity } from "@/components/StellarIdentity";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getAssetBySlug(slug);
  if (!result) notFound();
  const title = `${result.data.asset.symbol} wrappers · Wrapper Check`;
  const description = `Compare ${result.data.wrapperCount} tokenized wrappers of ${result.data.asset.name}.`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      siteName: "Wrapper Check",
      images: SOCIAL_IMAGES,
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

export default async function AssetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getAssetBySlug(slug);
  if (!result) notFound();

  const { asset, snapshot, wrapperCount, totalTokenizedMarketCapUsd, venues } = result.data;
  const included = snapshot.wrappers.filter((wrapper) => wrapper.included);

  const [divergence, stellar] = await Promise.all([
    getAssetDivergence(slug),
    getStellarIdentityForWrappers(snapshot.wrappers),
  ]);

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="nb-kicker">
            <Link href="/board" className="border-b-2 border-ink hover:bg-acid">
              Board
            </Link>{" "}
            / {asset.assetType.replace(/_/g, " ")}
          </p>
          <h1 className="mt-3 text-4xl sm:text-5xl">{asset.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="border-[3px] border-ink bg-ink px-2 py-0.5 font-mono text-sm font-bold text-paper">
              {asset.symbol}
            </span>
            {snapshot.assetFlags.map((flag) => (
              <FlagBadge key={flag} flag={flag} />
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <WatchToggle slug={asset.slug} symbol={asset.symbol} />
          <FreshnessBadge freshness={result.freshness} />
        </div>
      </div>

      <SampleDataNotice freshness={result.freshness} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Spread across wrappers"
          value={formatBps(snapshot.spreadBps)}
          tone="bg-acid"
          note="max-min, included wrappers"
        />
        <StatCard
          label="Reference price"
          value={formatUsdPrice(snapshot.referencePriceUsd)}
          note="volume-weighted"
        />
        <StatCard
          label="Wrappers counted"
          value={`${included.length} / ${wrapperCount}`}
          note="liquid and not suspect"
        />
        <StatCard
          label="Tokenized market cap"
          value={formatUsdCompact(totalTokenizedMarketCapUsd)}
          note="sum of wrappers"
        />
      </div>

      <div className="space-y-3">
        <h2 className="text-2xl">The wrappers</h2>
        <WrapperTable snapshot={snapshot} />
      </div>

      {snapshot.spreadBps === null ? (
        <p className="border-[3px] border-ink bg-amber p-3 text-sm font-bold shadow-[5px_5px_0_#111]">
          No spread is shown: fewer than two wrappers are liquid and not suspect. Check the flags
          on each wrapper.
        </p>
      ) : null}

      {venues.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-2xl">Where the underlying trades</h2>
          <p className="max-w-2xl text-xs text-neutral-700">
            Venues CMC lists for {asset.name} itself. Context only: this is not a price comparison,
            because the API does not supply an underlying price.
          </p>
          <UnderlyingVenues venues={venues} />
        </div>
      ) : null}

      <div className="border-[3px] border-ink bg-white p-4 shadow-[8px_8px_0_#111] sm:p-5">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-2xl">Divergence history</h2>
          {divergence ? (
            <p className="nb-kicker text-neutral-600">
              {divergence.data.from} → {divergence.data.to} · UTC daily
            </p>
          ) : null}
        </div>

        {divergence ? (
          <div className="space-y-3">
            <DivergenceChart
              points={divergence.data.points}
              tokens={divergence.data.tokens}
            />
            <p className="border-2 border-ink bg-white px-2 py-1 text-xs font-bold">
              Persistence over {divergence.data.persistence.days} days:{" "}
              {divergence.data.persistence.above
                .map((entry) => `≥${entry.thresholdBps} bps on ${entry.days} days`)
                .join(" · ")}
              . A spread that held is a different observation from one that appeared today.
            </p>
            {divergence.data.skipped.length > 0 ? (
              <p className="border-2 border-ink bg-paper px-2 py-1 text-xs font-bold">
                Not charted (history unavailable or too sparse):{" "}
                {divergence.data.skipped.join(", ")}
              </p>
            ) : null}
            <p className="text-xs text-neutral-700">
              Per-token history from{" "}
              <code className="font-mono">/v3/cryptocurrency/quotes/historical</code> by{" "}
              <code className="font-mono">crypto_id</code>. The RWA aggregate series is not mixed
              in: its daily periods start on a different clock.
            </p>
          </div>
        ) : (
          <p className="text-sm">
            No divergence history to show. It needs at least two wrappers with daily prices, which
            requires a live CMC key; with the fallback snapshot only, this panel stays empty on
            purpose.
          </p>
        )}
      </div>

      <StellarIdentity entries={stellar} />

      <DisclaimerBanner />
    </section>
  );
}
