"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { WatchToggle } from "@/components/WatchToggle";
import {
  NOTIFY_COOLDOWN_MS,
  readNotified,
  readWatchlist,
  writeNotified,
  type WatchEntry,
} from "@/lib/watchlist";

export const dynamic = "force-dynamic";

interface BoardApiRow {
  slug: string;
  spreadBps: number | null;
}

type Permission = NotificationPermission | "unsupported";

export default function WatchlistPage() {
  const [entries, setEntries] = useState<WatchEntry[]>([]);
  const [spreads, setSpreads] = useState<Record<string, number | null>>({});
  const [permission, setPermission] = useState<Permission>("unsupported");

  useEffect(() => {
    // Validated on read: localStorage is not a trusted boundary.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntries(readWatchlist());
    if (typeof Notification !== "undefined") {
      setPermission(Notification.permission);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const res = await fetch("/api/v1/board", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { assets?: BoardApiRow[] };
      const map: Record<string, number | null> = {};
      for (const row of data.assets ?? []) {
        map[row.slug] = row.spreadBps;
      }
      if (!cancelled) setSpreads(map);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [entries.length]);

  /**
   * Notify once per asset per cooldown, only above that asset's own threshold.
   * Client-side only: no account, no server, no extra CMC calls.
   */
  const notify = useCallback(() => {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;

    const now = Date.now();
    const sent = readNotified();
    let changed = false;

    for (const entry of entries) {
      const spread = spreads[entry.slug];
      if (spread === null || spread === undefined) continue;
      if (spread < entry.thresholdBps) continue;
      if (now - (sent[entry.slug] ?? 0) < NOTIFY_COOLDOWN_MS) continue;

      new Notification(`${entry.symbol}: ${Math.round(spread)} bps`, {
        body: `At or above your ${entry.thresholdBps} bps threshold.`,
        tag: `wrapper-check:${entry.slug}`,
      });
      sent[entry.slug] = now;
      changed = true;
    }

    if (changed) writeNotified(sent);
  }, [entries, spreads]);

  useEffect(() => {
    notify();
  }, [notify]);

  async function enableAlerts() {
    if (typeof Notification === "undefined") return;
    setPermission(await Notification.requestPermission());
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-4xl">Watchlist</h1>
        <p className="mt-2 text-sm">
          Assets you are following, stored in this browser only. No account, no server state.
        </p>
      </div>

      {entries.length > 0 ? (
        <div className="flex flex-wrap items-center gap-3 border-[3px] border-ink bg-white p-3 shadow-[6px_6px_0_#111]">
          {permission === "granted" ? (
            <p className="text-xs font-bold">
              Alerts on: a notification fires when a watched spread crosses its threshold, at most
              once every 6 hours per asset. It only checks while this page is open.
            </p>
          ) : permission === "unsupported" ? (
            <p className="text-xs text-neutral-600">
              This browser cannot show notifications. The list still works.
            </p>
          ) : (
            <>
              <p className="text-xs text-neutral-600">
                Turn on alerts to be told when a watched spread crosses its threshold.
              </p>
              <button type="button" onClick={enableAlerts} className="nb-btn bg-acid text-xs">
                Enable alerts
              </button>
            </>
          )}
        </div>
      ) : null}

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
