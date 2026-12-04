export function DisclaimerBanner() {
  return (
    <p className="border-[3px] border-ink bg-paper p-3 text-xs leading-relaxed">
      <span className="mr-2 inline-block border-2 border-ink bg-ink px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.1em] text-paper">
        Note
      </span>
      Informational only. Wrapper Check compares tokenized wrappers of the same asset using
      CoinMarketCap API data. It does not provide financial advice, does not show the price of the
      underlying asset, and a price gap between wrappers is not necessarily an opportunity.
    </p>
  );
}
