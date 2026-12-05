"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { WatchToggle } from "@/components/WatchToggle";


export const dynamic = "force-dynamic";

interface Entry {
  slug: string;
  symbol: string;
  thresholdBps: number;
}

export default function WatchlistPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [spreads, setSpreads] = useState<Record<string, number | null>>({});

  useEffect(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("wrapper-check:watchlist") ?? "[]") as Entry[];
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEntries(parsed);
    } catch {
      setEntries([]);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const res = await fetch("/api/v1/board", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { assets?: Array<Record<string, unknown>> };
      const list = (data.assets ?? []) as Array<Record<string, unknown>>;
      const map: Record<string, number | null> = {};
      for (const row of list) map[String(row.slug)] = (row.spreadBps as number | null) ?? null;
      if (!cancelled) setSpreads(map);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [entries.length]);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-4xl">Watchlist</h1>
        <p className="mt-2 text-sm">
          Assets you are following, stored in this browser only. No account, no server state.
        </p>
      </div>

      {entries.length === 0 ? (
        <p className="border-[3px] border-ink bg-white p-6 text-sm">
          Nothing watched yet. Open an asset page and use &ldquo;Watch this asset&rdquo;.
        </p>
      ) : (
        <ul className="space-y-3">
          {entries.map((entry) => {
            const spread = spreads[entry.slug] ?? null;
            const triggered = spread !== null && spread >= entry.thresholdBps;
            return (
              <li
                key={entry.slug}
                className="border-[3px] border-ink bg-white p-4 shadow-[6px_6px_0_#111]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Link
                      href={`/assets/${entry.slug}`}
                      className="font-display text-xl uppercase underline decoration-[2px] underline-offset-2 hover:bg-acid"
                    >
                      {entry.symbol}
                    </Link>
                    <p className="text-xs text-neutral-600">
                      threshold {entry.thresholdBps} bps
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="nb-label text-[9px]">spread</p>
                    <p className="font-mono text-lg font-bold">
                      {spread === null ? "—" : `${Math.round(spread)} bps`}
                    </p>
                    {triggered ? (
                      <p className="text-xs font-bold text-hot">above threshold</p>
                    ) : null}
                  </div>
                </div>
                <div className="mt-3">
                  <WatchToggle slug={entry.slug} symbol={entry.symbol} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
