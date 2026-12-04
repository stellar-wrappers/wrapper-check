import type { Freshness } from "@/lib/domain/types";
import { formatAge, formatUtc } from "@/lib/format";

const SOURCE_LABEL: Record<Freshness["source"], string> = {
  live: "Live CMC data",
  cache: "Cached CMC data",
  snapshot: "Snapshot fallback",
};

export function FreshnessBadge({ freshness }: { freshness: Freshness }) {
  return (
    <div className="space-y-1 text-xs text-neutral-600 dark:text-neutral-400">
      <p>
        <span className="font-medium">{SOURCE_LABEL[freshness.source]}</span> ·{" "}
        {formatAge(freshness.ageSeconds)}
      </p>
      <p className="text-neutral-500">
        As of {formatUtc(freshness.asOf)}
        {freshness.source === "snapshot" ? " (committed fallback)" : ""}
      </p>
    </div>
  );
}

/** Visible, non-dismissible note when the served data is sample data. */
export function SampleDataNotice({ freshness }: { freshness: Freshness }) {
  if (!freshness.sample) return null;
  return (
    <p className="rounded border border-amber-400 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
      Sample snapshot data, not a live CoinMarketCap response. Numbers are illustrative and
      computed with the real formulas. Set <code>CMC_API_KEY</code> and run{" "}
      <code>pnpm build:snapshot</code> to replace it.
    </p>
  );
}
