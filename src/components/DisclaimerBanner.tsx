export function DisclaimerBanner() {
  return (
    <p className="rounded border border-neutral-300 p-3 text-xs text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
      Informational only. Wrapper Check compares tokenized wrappers of the same asset using
      CoinMarketCap API data. It does not provide financial advice, does not show the price of
      the underlying asset, and a price gap between wrappers is not necessarily an opportunity.
    </p>
  );
}
