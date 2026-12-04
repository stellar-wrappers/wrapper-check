/**
 * Route-level loading state (R-5.9). Rendered while a server page waits on CMC,
 * which can take a couple of seconds on a cold cache.
 */

export function PageSkeleton() {
  return (
    <section aria-busy="true" className="space-y-8">
      <p className="sr-only" role="status">
        Loading data from CoinMarketCap
      </p>

      <div className="space-y-3">
        <div className="h-6 w-40 animate-pulse border-[3px] border-ink bg-ink" />
        <div className="h-12 w-full max-w-2xl animate-pulse border-[3px] border-ink bg-ink/15" />
        <div className="h-4 w-full max-w-xl animate-pulse border-2 border-ink bg-ink/10" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse border-[3px] border-ink bg-white shadow-[6px_6px_0_#111]"
          />
        ))}
      </div>

      <ul className="space-y-3 lg:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <li
            key={index}
            className="h-32 animate-pulse border-[3px] border-ink bg-white shadow-[6px_6px_0_#111]"
          />
        ))}
      </ul>
      <div className="hidden h-72 animate-pulse border-[3px] border-ink bg-white shadow-[8px_8px_0_#111] lg:block" />
    </section>
  );
}
