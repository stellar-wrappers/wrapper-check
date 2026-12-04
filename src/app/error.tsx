"use client";

/**
 * Route-level error state (R-5.9).
 *
 * Services already degrade to cache or snapshot, so reaching this boundary means
 * something unexpected broke. It still must not show a blank page or a stack
 * trace: offer a retry and a way back to the board.
 */

import Link from "next/link";
import { useEffect } from "react";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Digest only: the message may hold upstream detail the UI must not render.
    console.error(`[ui] route error ${error.digest ?? ""}`);
  }, [error.digest]);

  return (
    <section className="space-y-6">
      <p className="nb-kicker inline-block border-2 border-ink bg-hot px-2 py-1">Error</p>
      <h1 className="text-4xl sm:text-5xl">That page could not be built</h1>
      <p className="max-w-2xl text-sm font-medium leading-relaxed">
        The data request failed in a way the fallbacks could not cover. Nothing was charged twice
        for a page view. Try again, or go back to the board, which keeps serving the last good data
        or the committed snapshot.
      </p>
      {error.digest ? (
        <p className="font-mono text-xs text-neutral-600">Reference: {error.digest}</p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="nb-btn">
          Try again
        </button>
        <Link href="/board" className="border-[3px] border-ink bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.08em] shadow-[4px_4px_0_#111] hover:bg-acid">
          Back to the board
        </Link>
      </div>
    </section>
  );
}
