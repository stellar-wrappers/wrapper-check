/**
 * The browser-only watchlist (no account, no server state).
 *
 * `localStorage` is not a trusted boundary: another user's profile on a shared
 * machine, a browser extension, or any future injection can put arbitrary values
 * there. Parse every entry instead of casting, and drop what does not fit
 * rather than discarding the whole list.
 */

import { z } from "zod";

export const WATCHLIST_KEY = "wrapper-check:watchlist";
export const MAX_WATCHLIST_ENTRIES = 100;
export const NOTIFIED_KEY = "wrapper-check:notified";
/** One notification per asset per six hours, so a hovering spread cannot spam. */
export const NOTIFY_COOLDOWN_MS = 6 * 60 * 60 * 1000;

const watchEntrySchema = z.object({
  slug: z.string().regex(/^[a-z0-9_-]{1,80}$/i),
  symbol: z.string().min(1).max(40),
  thresholdBps: z.number().finite().min(0).max(100_000),
});

export type WatchEntry = z.infer<typeof watchEntrySchema>;

/** Keep every valid entry, drop invalid ones, cap the length. */
export function parseWatchlist(value: unknown): WatchEntry[] {
  if (!Array.isArray(value)) return [];

  const entries: WatchEntry[] = [];
  for (const item of value) {
    const parsed = watchEntrySchema.safeParse(item);
    if (parsed.success) entries.push(parsed.data);
    if (entries.length === MAX_WATCHLIST_ENTRIES) break;
  }
  return entries;
}

/** Read and validate. Returns an empty list when storage is unavailable. */
export function readWatchlist(): WatchEntry[] {
  try {
    return parseWatchlist(JSON.parse(localStorage.getItem(WATCHLIST_KEY) ?? "[]"));
  } catch {
    return [];
  }
}

/** Last-notified timestamps, keyed by slug. Unvalidated entries are dropped. */
export function readNotified(): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(NOTIFIED_KEY) ?? "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};

    const out: Record<string, number> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "number" && Number.isFinite(value)) out[key] = value;
    }
    return out;
  } catch {
    return {};
  }
}

/** Persist the notification timestamps; storage failures are not fatal. */
export function writeNotified(map: Record<string, number>): void {
  try {
    localStorage.setItem(NOTIFIED_KEY, JSON.stringify(map));
  } catch {
    // Storage disabled or full: alerts are a convenience, not app state.
  }
}

/** Write, dropping anything that would not survive a read. */
export function writeWatchlist(entries: WatchEntry[]): void {
  try {
    localStorage.setItem(
      WATCHLIST_KEY,
      JSON.stringify(parseWatchlist(entries)),
    );
  } catch {
    // Storage disabled or full: the watchlist is a convenience, not app state.
  }
}
