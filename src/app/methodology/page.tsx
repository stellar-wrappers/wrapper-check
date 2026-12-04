import type { Metadata } from "next";

import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { MIN_INCLUDED_WRAPPERS, MIN_VOLUME_USD, STALE_AFTER_SECONDS, SUSPECT_THRESHOLD } from "@/lib/config";

export const metadata: Metadata = {
  title: "Methodology · Wrapper Check",
};

const TERMS: { term: string; body: string }[] = [
  {
    term: "Usable wrapper",
    body: "Reports a price greater than zero.",
  },
  {
    term: "Liquid wrapper",
    body: `Usable and 24h volume of at least ${MIN_VOLUME_USD.toLocaleString("en-US")} USD.`,
  },
  {
    term: "Suspect price",
    body: `More than ${(SUSPECT_THRESHOLD * 100).toFixed(0)}% away from the median price of the usable wrappers. Usually a decimals error, a stock split, or a multiplier token.`,
  },
  {
    term: "Reference price",
    body: `Volume-weighted mean over wrappers that are usable, liquid and not suspect. Needs at least ${MIN_INCLUDED_WRAPPERS}; otherwise no reference exists.`,
  },
  {
    term: "Deviation",
    body: "(price / reference − 1) × 10,000 basis points, per included wrapper.",
  },
  {
    term: "Spread",
    body: "(max − min) / min × 10,000 basis points across the included wrappers.",
  },
  {
    term: "Turnover",
    body: "24h volume divided by market cap. Blank when market cap is missing or not positive.",
  },
];

const FLAGS: { flag: string; body: string }[] = [
  {
    flag: "suspect price",
    body: "Far from the median, excluded from the reference and spread.",
  },
  {
    flag: "low liquidity",
    body: "Volume under the floor, or too few included wrappers for an asset.",
  },
  {
    flag: "structural",
    body: "Government securities and real estate accrue value by design, so cross-wrapper gaps are expected and never treated as an anomaly.",
  },
  {
    flag: "outside / unknown session",
    body: "US market hours for stocks and ETFs (09:30–16:00 New York, NYSE holidays excluded). Assets without a known US exchange get the unknown flag instead.",
  },
  {
    flag: "stale",
    body: `The update is older than ${Math.round(STALE_AFTER_SECONDS / 60)} minutes during an open session. A closed market stopping its last price is not stale.`,
  },
];

export default function MethodologyPage() {
  return (
    <section className="space-y-8">
      <div className="max-w-3xl">
        <p className="nb-kicker inline-block border-2 border-ink bg-ink px-2 py-1 text-paper">
          Methodology
        </p>
        <h1 className="mt-4 text-4xl sm:text-5xl">How the numbers are made</h1>
        <p className="mt-3 text-sm font-medium">
          What is compared, what each metric means, and what this tool cannot tell you.
        </p>
      </div>

      <div className="space-y-6 border-[3px] border-ink bg-white p-5 shadow-[8px_8px_0_#111] sm:p-7">
        <div className="space-y-3">
          <h2 className="text-2xl">What is compared</h2>
          <p className="max-w-3xl text-sm leading-relaxed">
            Tokenized wrappers of one real-world asset: several tokens, often from different
            issuers, that each claim exposure to the same underlying. Wrapper Check compares
            wrappers against each other. It does not compare a wrapper against the underlying
            asset, and it does not show the underlying&apos;s price.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-2xl">Terms</h2>
          <dl className="grid gap-3 sm:grid-cols-2">
            {TERMS.map((item) => (
              <div key={item.term} className="border-[3px] border-ink bg-paper p-3">
                <dt className="nb-label">{item.term}</dt>
                <dd className="mt-1 text-sm leading-snug">{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="space-y-3">
          <h2 className="text-2xl">Flags</h2>
          <ul className="space-y-2">
            {FLAGS.map((item) => (
              <li key={item.flag} className="flex flex-col gap-1 border-b-2 border-ink pb-2 sm:flex-row sm:gap-4">
                <span className="w-48 shrink-0 font-display text-sm uppercase">{item.flag}</span>
                <span className="text-sm leading-snug">{item.body}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-2xl">Staleness and closed markets</h2>
          <p className="max-w-3xl text-sm leading-relaxed">
            The asset-level timestamp stops moving when the underlying market closes, so an old
            timestamp during a closed session is expected, not stale. Data is flagged stale only
            when it is older than the freshness window while its market is otherwise open, or when
            the asset has no session concept, such as a commodity.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-2xl">Limitations</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm">
            <li>USD only. No currency conversion.</li>
            <li>Session logic covers regular US hours; early closes and non-US venues are not modelled.</li>
            <li>
              Prices are aggregated market data, not executable quotes. Fees, redemption terms and
              settlement differ by issuer.
            </li>
            <li>
              With CMC unavailable the app serves a committed snapshot and says so; numbers can be
              old.
            </li>
            <li>Dispersion between wrappers is not an opportunity, and this is not financial advice.</li>
          </ul>
        </div>
      </div>

      <DisclaimerBanner />
    </section>
  );
}
