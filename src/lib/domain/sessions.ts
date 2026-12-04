/**
 * US equity session logic (R-3.6).
 *
 * `OUTSIDE_SESSION` / `UNKNOWN_SESSION` for `stock` and `etf` with a known US
 * primary exchange. Commodities and currencies get no session flag in v1.
 *
 * Regular session: 09:30 to 16:00 America/New_York, Monday to Friday, excluding
 * a bundled static NYSE holiday list. Holiday early closes are not modelled;
 * they only extend OUTSIDE_SESSION by a few hours on four days a year, and the
 * flag is informational. Time is injected, never read from the clock.
 */

import { US_EXCHANGES } from "@/lib/config";
import type { Flag } from "@/lib/domain/types";

export interface SessionInput {
  assetType: string;
  primaryExchange: string | null;
  /** ISO instant, injected by the caller. */
  now: string;
}

/** NYSE full-day closures. Extend before the next calendar year. */
const NYSE_HOLIDAYS = new Set<string>([
  // 2026
  "2026-01-01", // New Year's Day
  "2026-01-19", // Martin Luther King Jr. Day
  "2026-02-16", // Washington's Birthday
  "2026-04-03", // Good Friday
  "2026-05-25", // Memorial Day
  "2026-06-19", // Juneteenth
  "2026-07-03", // Independence Day (observed)
  "2026-09-07", // Labor Day
  "2026-11-26", // Thanksgiving
  "2026-12-25", // Christmas
  // 2027
  "2027-01-01",
  "2027-01-18",
  "2027-02-15",
  "2027-03-26",
  "2027-05-31",
  "2027-06-18", // Juneteenth (observed)
  "2027-07-05", // Independence Day (observed)
  "2027-09-06",
  "2027-11-25",
  "2027-12-24", // Christmas (observed)
]);

const OPEN_MINUTES = 9 * 60 + 30;
const CLOSE_MINUTES = 16 * 60;

interface NyParts {
  date: string; // YYYY-MM-DD in New York
  weekday: string;
  minutes: number;
}

const nyFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Wall-clock parts for one instant in New York. */
export function nyParts(iso: string): NyParts {
  const parts = nyFormatter.formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  // Intl can emit "24" for midnight; normalise to 0.
  const hour = Number(get("hour")) % 24;
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    weekday: get("weekday"),
    minutes: hour * 60 + Number(get("minute")),
  };
}

/** True when `now` falls inside the regular US session on a trading day. */
export function isUsMarketOpen(now: string): boolean {
  const { date, weekday, minutes } = nyParts(now);
  if (weekday === "Sat" || weekday === "Sun") return false;
  if (NYSE_HOLIDAYS.has(date)) return false;
  return minutes >= OPEN_MINUTES && minutes < CLOSE_MINUTES;
}

/** True when we can reason about the exchange's hours at all. */
export function isUsExchange(exchange: string | null): boolean {
  if (!exchange) return false;
  return US_EXCHANGES.includes(exchange.trim().toUpperCase());
}

/** Flags for the asset's trading session at `now`. */
export function sessionFlags(input: SessionInput): Flag[] {
  const { assetType, primaryExchange, now } = input;
  if (assetType !== "stock" && assetType !== "etf") return [];
  if (!isUsExchange(primaryExchange)) return ["UNKNOWN_SESSION"];
  return isUsMarketOpen(now) ? [] : ["OUTSIDE_SESSION"];
}
