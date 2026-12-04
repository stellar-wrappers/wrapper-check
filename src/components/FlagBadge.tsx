import type { Flag } from "@/lib/domain/types";

const LABELS: Record<Flag, { text: string; hint: string }> = {
  SUSPECT_PRICE: { text: "suspect price", hint: "Far from the wrappers' median price; excluded." },
  LOW_LIQUIDITY: { text: "low liquidity", hint: "24h volume below the floor; excluded." },
  STRUCTURAL: { text: "structural", hint: "Value-accruing asset type; gaps are expected." },
  SINGLE_WRAPPER: { text: "single wrapper", hint: "Only one token; no dispersion." },
  OUTSIDE_SESSION: { text: "outside session", hint: "Underlying market is closed." },
  UNKNOWN_SESSION: { text: "unknown session", hint: "No US exchange known for this asset." },
  STALE: { text: "stale", hint: "Older than the freshness window." },
};

export function FlagBadge({ flag }: { flag: Flag }) {
  const label = LABELS[flag];
  return (
    <span
      title={label.hint}
      className="inline-block rounded bg-neutral-200 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
    >
      {label.text}
    </span>
  );
}
