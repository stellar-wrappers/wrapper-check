"use client";

/** Placeholder until R-5.9 defines copy and tone. */
export function DisclaimerBanner() {
  return (
    <p className="rounded border border-neutral-300 p-3 text-xs text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
      Informational only. Wrapper Check compares tokenized wrappers of the same asset from
      CoinMarketCap API data. It is not financial advice and does not show the underlying
      asset&apos;s price.
    </p>
  );
}
