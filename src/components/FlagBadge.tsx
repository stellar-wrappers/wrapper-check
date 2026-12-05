import type { Flag } from "@/lib/domain/types";

const LABELS: Record<Flag, { text: string; hint: string; tone: string }> = {
  SUSPECT_PRICE: {
    text: "suspect price",
    hint: "Far from the wrappers' median price; excluded from the reference and spread.",
    tone: "bg-hot",
  },
  LOW_LIQUIDITY: {
    text: "low liquidity",
    hint: "24h volume below the floor, or too few wrappers for a reference price.",
    tone: "bg-amber",
  },
  STRUCTURAL: {
    text: "structural",
    hint: "Value-accruing asset type; cross-wrapper gaps are expected.",
    tone: "bg-sky",
  },
  SINGLE_WRAPPER: { text: "single wrapper", hint: "Only one token; no dispersion.", tone: "bg-sky" },
  OUTSIDE_SESSION: {
    text: "outside session",
    hint: "The underlying market is closed, so its last price is old by design.",
    tone: "bg-white",
  },
  UNKNOWN_SESSION: {
    text: "unknown session",
    hint: "No US exchange known for this asset, so session hours cannot be applied.",
    tone: "bg-white",
  },
  STALE: { text: "stale", hint: "Older than the freshness window during an open session.", tone: "bg-hot" },
  LOW_TURNOVER: {
    text: "low turnover",
    hint: "Wrapper trades little relative to its market cap; its price is a weak signal.",
    tone: "bg-amber",
  },
  CONCENTRATED_VENUE: {
    text: "concentrated venue",
    hint: "Most listed underlying venues are on one exchange.",
    tone: "bg-sky",
  },
};

export function FlagBadge({ flag }: { flag: Flag }) {
  const label = LABELS[flag];
  return (
    <span
      title={label.hint}
      className={`inline-block border-2 border-ink px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.08em] shadow-[2px_2px_0_#111] ${label.tone}`}
    >
      {label.text}
    </span>
  );
}
