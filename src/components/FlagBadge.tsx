import type { Flag } from "@/lib/domain/types";

/** Placeholder until R-3.5 fixes the label copy. */
export function FlagBadge({ flag }: { flag: Flag }) {
  return (
    <span className="rounded bg-neutral-200 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
      {flag}
    </span>
  );
}
