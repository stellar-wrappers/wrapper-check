import type { Metadata } from "next";
import Link from "next/link";

import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { FreshnessBadge, SampleDataNotice } from "@/components/FreshnessBadge";
import { formatBps, formatUsdCompact } from "@/lib/format";
import { SOCIAL_IMAGES } from "@/lib/metadata";
import { getBoard } from "@/lib/services/board";

// Keep the landing proof numbers fresh; it is the page that says "live right now".
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Wrapper Check — dispersion across tokenized RWA wrappers",
  description:
    "Compare tokenized wrappers of the same real-world asset — NVDAX vs NVDAon, PAXG vs XAUt — and see the spread between them, measured from CoinMarketCap API data.",
  openGraph: {
    title: "Wrapper Check — one asset, several wrappers, one spread",
    description:
      "A live board of real-world assets with two or more tokenized wrappers, and the dispersion between them.",
    type: "website",
    siteName: "Wrapper Check",
    images: SOCIAL_IMAGES,
  },
};

const STEPS = [
  {
    number: "01",
    title: "Read every wrapper",
    body: "One CMC quotes call per 250 assets returns each wrapper's price, market cap, volume and issuer.",
  },
  {
    number: "02",
    title: "Filter what cannot be compared",
    body: "Thin volume, suspect prices and value-accruing asset types are flagged and kept out of the reference price.",
  },
  {
    number: "03",
    title: "Measure the spread",
    body: "A volume-weighted reference price, each wrapper's deviation, and the max-min spread in basis points.",
  },
];

const FEATURES = [
  {
    title: "The board",
    body: "Every asset with two or more wrappers, sorted by tokenized market cap or by the spread itself.",
    href: "/board",
    cta: "Open the board",
    tone: "bg-acid",
  },
  {
    title: "Asset detail",
    body: "Wrapper-by-wrapper prices, deviations, flags, the venues CMC lists, and 90 days of divergence history.",
    href: "/assets/nvidia",
    cta: "See an example",
    tone: "bg-sky",
  },
  {
    title: "The method",
    body: "Every formula and threshold, written down: reference price, spread, turnover, sessions, exclusions.",
    href: "/methodology",
    cta: "Read the method",
    tone: "bg-amber",
  },
];

export default async function LandingPage() {
  const { data, freshness } = await getBoard();
  const wrappers = data.reduce((sum, row) => sum + row.wrapperCount, 0);
  const widest = data.reduce<number | null>((best, row) => {
    if (row.snapshot.spreadBps === null) return best;
    return best === null ? row.snapshot.spreadBps : Math.max(best, row.snapshot.spreadBps);
  }, null);
  const examples = data.filter((row) => row.snapshot.spreadBps !== null).slice(0, 3);

  return (
    <div className="space-y-14 sm:space-y-20">
      {/* Hero: one promise, one primary action. */}
      <section className="space-y-6">
        <p className="nb-kicker inline-block border-2 border-ink bg-ink px-2 py-1 text-paper">
          Real world assets · CoinMarketCap API
        </p>
        <h1 className="max-w-4xl text-4xl leading-[0.95] sm:text-6xl">
          One asset.
          <br />
          <span className="bg-acid px-1">Many wrappers.</span>
          <br />
          One spread.
        </h1>
        <p className="max-w-2xl text-base font-medium leading-relaxed sm:text-lg">
          NVDAX and NVDAon both track Nvidia. PAXG and XAUt both track gold. Wrapper Check puts the
          wrappers of the same real-world asset side by side and measures how far apart they trade,
          in basis points, from live CoinMarketCap data.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/board" className="nb-btn text-sm">
            Open the live board →
          </Link>
          <Link
            href="/methodology"
            className="border-[3px] border-ink bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.08em] shadow-[4px_4px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-paper"
          >
            How it is measured
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <FreshnessBadge freshness={freshness} />
          <p className="max-w-xs font-mono text-[11px] leading-snug text-neutral-700">
            Data comes from CMC on the server. The browser never holds the API key.
          </p>
        </div>
        <SampleDataNotice freshness={freshness} />
      </section>

      {/* Proof before features: the numbers that exist right now. */}
      <section aria-labelledby="live-numbers" className="space-y-4">
        <h2 id="live-numbers" className="text-2xl sm:text-3xl">
          What is live right now
        </h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Assets with 2+ wrappers", value: String(data.length), tone: "bg-acid" },
            { label: "Wrappers compared", value: String(wrappers), tone: "bg-white" },
            { label: "Widest spread", value: formatBps(widest), tone: "bg-white" },
            {
              label: "Tokenized market cap",
              value: formatUsdCompact(
                data.reduce((sum, row) => sum + row.totalTokenizedMarketCapUsd, 0),
              ),
              tone: "bg-white",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`border-[3px] border-ink px-3 py-3 shadow-[5px_5px_0_#111] ${stat.tone}`}
            >
              <dt className="nb-label text-[10px]">{stat.label}</dt>
              <dd className="mt-1 break-words font-mono text-xl font-bold leading-none sm:text-2xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Concrete examples, so the hero is not abstract. */}
      {examples.length > 0 ? (
        <section aria-labelledby="examples" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 id="examples" className="text-2xl sm:text-3xl">
              A few spreads from the board
            </h2>
            <Link
              href="/board?sort=spread"
              className="font-mono text-xs font-bold underline decoration-[2px] underline-offset-4 hover:bg-acid"
            >
              see all by spread →
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3">
            {examples.map((row) => (
              <li key={row.asset.rwaId}>
                <Link
                  href={`/assets/${row.asset.slug}`}
                  className="block h-full border-[3px] border-ink bg-white p-3 shadow-[6px_6px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-paper"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-lg uppercase">{row.asset.symbol}</span>
                    <span className="font-mono text-lg font-bold">
                      {formatBps(row.snapshot.spreadBps)}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs font-bold">{row.asset.name}</p>
                  <p className="nb-kicker mt-2 text-neutral-600">
                    {row.asset.assetType.replace(/_/g, " ")} · {row.wrapperCount} wrappers
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* What the app gives you, as three destinations rather than a feature list. */}
      <section aria-labelledby="inside" className="space-y-4">
        <h2 id="inside" className="text-2xl sm:text-3xl">
          Inside
        </h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {FEATURES.map((feature) => (
            <li
              key={feature.href}
              className={`flex h-full flex-col border-[3px] border-ink p-4 shadow-[6px_6px_0_#111] ${feature.tone}`}
            >
              <h3 className="font-display text-lg uppercase">{feature.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed">{feature.body}</p>
              <Link
                href={feature.href}
                className="mt-3 inline-block border-2 border-ink bg-white px-2 py-1 text-[10px] font-black uppercase tracking-[0.08em] shadow-[2px_2px_0_#111] hover:bg-ink hover:text-paper"
              >
                {feature.cta} →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* How it works: the shortest honest explanation. */}
      <section aria-labelledby="how" className="space-y-4">
        <h2 id="how" className="text-2xl sm:text-3xl">
          How the number is made
        </h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.number} className="border-[3px] border-ink bg-white p-4 shadow-[6px_6px_0_#111]">
              <p className="font-mono text-2xl font-bold text-neutral-400">{step.number}</p>
              <h3 className="mt-1 font-display text-base uppercase">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>
        <p className="max-w-3xl text-sm text-neutral-700">
          Excluded wrappers stay visible with their flag, so you can see what was left out and why.
          Every page shows where its numbers came from: live, cached, or the committed snapshot.
        </p>
      </section>

      {/* Scope and honesty, before the final ask. */}
      <section aria-labelledby="scope" className="grid gap-3 sm:grid-cols-2">
        <div className="border-[3px] border-ink bg-white p-4 shadow-[6px_6px_0_#111]">
          <h2 id="scope" className="text-xl">
            What it is
          </h2>
          <p className="mt-2 text-sm leading-relaxed">
            A comparison and measurement tool for tokenized wrappers of the same asset. It shows
            dispersion between wrappers and links to where the underlying trades.
          </p>
        </div>
        <div className="border-[3px] border-ink bg-hot p-4 shadow-[6px_6px_0_#111]">
          <h2 className="text-xl">What it is not</h2>
          <p className="mt-2 text-sm leading-relaxed">
            Not financial advice, not a trading signal, and not a comparison against the underlying
            price: CMC does not supply one. A gap between wrappers is not an opportunity.
          </p>
        </div>
      </section>

      <section className="border-[3px] border-ink bg-ink p-6 text-paper shadow-[8px_8px_0_#111] sm:p-8">
        <h2 className="text-2xl text-paper sm:text-3xl">Start with the board</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper/90">
          {data.length} assets, {wrappers} wrappers, sorted by market cap or by the widest spread.
          No sign-up, no account, no key in your browser.
        </p>
        <Link href="/board" className="nb-btn mt-4 inline-block text-sm">
          Open the board →
        </Link>
      </section>

      <DisclaimerBanner />
    </div>
  );
}
