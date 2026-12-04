import type { Freshness } from "@/lib/domain/types";

/** Placeholder until R-5.1. Must always render `source` and `asOf`. */
export function FreshnessBadge({ freshness }: { freshness: Freshness }) {
  return (
    <span className="rounded border border-neutral-300 px-2 py-1 text-xs text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
      {freshness.source} · {freshness.asOf}
    </span>
  );
}
