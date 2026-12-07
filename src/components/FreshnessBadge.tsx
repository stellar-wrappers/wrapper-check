import type { Freshness } from "@/lib/domain/types";
import { formatAge, formatUtc } from "@/lib/format";

const SOURCE: Record<Freshness["source"], { label: string; tone: string }> = {
  live: { label: "Live CMC data", tone: "bg-mint" },
  cache: { label: "Cached CMC data", tone: "bg-acid" },
  snapshot: { label: "Snapshot fallback", tone: "bg-hot" },
};

export function FreshnessBadge({ freshness }: { freshness: Freshness }) {
  const source = SOURCE[freshness.source];
  return (
    <div className="min-w-[13rem] border-[3px] border-ink bg-white shadow-[5px_5px_0_#111]">
      <p
        className={`border-b-[3px] border-ink px-2 py-1 text-[10px] font-black uppercase tracking-[0.1em] ${source.tone}`}
      >
        {source.label}
      </p>
      <div className="space-y-0.5 px-2 py-1.5 font-mono text-[10px] leading-tight">
        <p>as of {formatUtc(freshness.asOf)}</p>
        <p className="text-neutral-600">{formatAge(freshness.ageSeconds)}</p>
        {freshness.source === "snapshot" && freshness.ageSeconds > 48 * 60 * 60 ? (
          <p className="font-bold text-hot">stale fallback, not current market data</p>
        ) : null}
      </div>
    </div>
  );
}

/** Visible, non-dismissible note when the served data is sample data. */
export function SampleDataNotice({ freshness }: { freshness: Freshness }) {
  if (!freshness.sample) return null;
  return (
    <p className="border-[3px] border-ink bg-amber p-3 text-xs font-bold shadow-[5px_5px_0_#111]">
      Sample snapshot data, not a live CoinMarketCap response. Numbers are illustrative and
      computed with the real formulas. Set <code className="font-mono">CMC_PRO_API_KEY</code> and
      run <code className="font-mono">pnpm build:snapshot</code> to replace it.
    </p>
  );
}
