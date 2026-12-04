import type { Metadata } from "next";

import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { MIN_INCLUDED_WRAPPERS, MIN_VOLUME_USD, STALE_AFTER_SECONDS, SUSPECT_THRESHOLD } from "@/lib/config";

export const metadata: Metadata = {
  title: "Methodology · Wrapper Check",
};

export default function MethodologyPage() {
  return (
    <section className="space-y-8">
      <div className="max-w-3xl space-y-2">
        <h1 className="text-2xl font-semibold">Methodology</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          What the numbers mean, how flags are assigned, and what this tool cannot tell you.
        </p>
      </div>

      <div className="max-w-3xl space-y-4 text-sm">
        <h2 className="text-lg font-semibold">What is compared</h2>
        <p>
          Tokenized wrappers of one real-world asset: several tokens, often from different
          issuers, that each claim exposure to the same underlying. Wrapper Check compares
          wrappers against each other. It does not compare a wrapper against the underlying asset,
          and it does not show the underlying&apos;s price.
        </p>

        <h2 className="text-lg font-semibold">Terms</h2>
        <dl className="space-y-2">
          <div>
            <dt className="font-medium">Usable token</dt>
            <dd className="text-neutral-600 dark:text-neutral-400">
              Reported price greater than zero.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Liquid token</dt>
            <dd className="text-neutral-600 dark:text-neutral-400">
              Usable and 24h volume of at least {MIN_VOLUME_USD.toLocaleString("en-US")} USD.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Suspect price</dt>
            <dd className="text-neutral-600 dark:text-neutral-400">
              More than {(SUSPECT_THRESHOLD * 100).toFixed(0)}% away from the median price of the
              usable wrappers. Usually a decimals error, a stock split, or a multiplier token.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Reference price</dt>
            <dd className="text-neutral-600 dark:text-neutral-400">
              Volume-weighted mean over the wrappers that are usable, liquid and not suspect.
              Needs at least {MIN_INCLUDED_WRAPPERS} such wrappers; otherwise no reference exists.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Deviation</dt>
            <dd className="text-neutral-600 dark:text-neutral-400">
              <code>(price / reference − 1) × 10,000</code> basis points, per included wrapper.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Spread</dt>
            <dd className="text-neutral-600 dark:text-neutral-400">
              <code>(max − min) / min × 10,000</code> basis points across the included wrappers.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Turnover</dt>
            <dd className="text-neutral-600 dark:text-neutral-400">
              24h volume divided by market cap. Blank when market cap is missing or not positive.
            </dd>
          </div>
        </dl>

        <h2 className="text-lg font-semibold">Flags</h2>
        <ul className="list-disc space-y-1 pl-5 text-neutral-600 dark:text-neutral-400">
          <li>
            <strong>suspect price</strong>: far from the median, excluded from the reference and
            spread.
          </li>
          <li>
            <strong>low liquidity</strong>: volume under the floor, or too few included wrappers
            for an asset.
          </li>
          <li>
            <strong>structural</strong>: government securities and real estate accrue value by
            design, so cross-wrapper gaps are expected and are never treated as an anomaly.
          </li>
          <li>
            <strong>outside session</strong> / <strong>unknown session</strong>: US market hours
            for stocks and ETFs (09:30–16:00 America/New_York, NYSE holidays excluded). Assets
            without a known US exchange get the unknown flag instead.
          </li>
          <li>
            <strong>stale</strong>: the asset update is older than{" "}
            {Math.round(STALE_AFTER_SECONDS / 60)} minutes.
          </li>
        </ul>

        <h2 className="text-lg font-semibold">Limitations</h2>
        <ul className="list-disc space-y-1 pl-5 text-neutral-600 dark:text-neutral-400">
          <li>USD only. No currency conversion.</li>
          <li>
            Session logic covers regular US hours; it does not model early closes or non-US venues.
          </li>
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

      <DisclaimerBanner />
    </section>
  );
}
