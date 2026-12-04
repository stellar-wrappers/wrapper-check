/**
 * US equity session logic (R-3.6).
 *
 * `OUTSIDE_SESSION` / `UNKNOWN_SESSION` for `stock` and `etf` with a known
 * primary exchange. Commodities and currencies get no session flag in v1.
 *
 * Rules: 09:30 to 16:00 America/New_York on a trading day, using a bundled
 * static NYSE holiday list covering the submission window. Time is injected.
 */

import type { Flag } from "@/lib/domain/types";

export interface SessionInput {
  assetType: string;
  primaryExchange: string | null;
  /** ISO instant, injected by the caller. */
  now: string;
}

/** Flags for the asset's trading session at `now`. */
export function sessionFlags(_input: SessionInput): Flag[] {
  throw new Error("TODO(R-3.6): sessionFlags is not implemented yet");
}

/** True when `now` falls inside the regular US session on a trading day. */
export function isUsMarketOpen(_now: string): boolean {
  throw new Error("TODO(R-3.6): isUsMarketOpen is not implemented yet");
}
