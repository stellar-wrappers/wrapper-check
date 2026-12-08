/**
 * Request guard for the paid/public surface (Next 16 proxy convention).
 *
 * Two layers: a per-client window and an instance-wide ceiling that does not
 * depend on the client address. The in-memory window is per instance, so it is
 * a floor rather than a hard quota. Keep a Vercel WAF rate-limit rule in front
 * for a system-wide limit.
 */

import { NextResponse, type NextRequest } from "next/server";

import { checkGlobalRateLimit, checkRateLimit } from "@/lib/security/rate-limit";

const WINDOW_MS = 60_000;
const API_LIMIT = 120;
const PAGE_LIMIT = 240;
const GLOBAL_API_LIMIT = 600;
const GLOBAL_PAGE_LIMIT = 1200;

/**
 * Resolve the client address, or null when it cannot be established.
 *
 * Only platform-written values are trusted: the leftmost `X-Forwarded-For` hop
 * is attacker-chosen, and `X-Vercel-Forwarded-For` is not a header Vercel
 * guarantees to overwrite, so keying on it made the limit free to bypass.
 */
function clientKey(request: NextRequest): string | null {
  const lastHop = (header: string) =>
    request.headers
      .get(header)
      ?.split(",")
      .pop()
      ?.trim() || null;

  return lastHop("x-real-ip") ?? lastHop("x-forwarded-for");
}

function tooMany(isApi: boolean, retryAfterSeconds: number): NextResponse {
  return new NextResponse(
    isApi ? JSON.stringify({ error: "rate_limited" }) : "Too many requests",
    {
      status: 429,
      headers: {
        "content-type": isApi ? "application/json" : "text/plain; charset=utf-8",
        "retry-after": String(retryAfterSeconds),
      },
    },
  );
}

export function proxy(request: NextRequest) {
  const isApi = request.nextUrl.pathname.startsWith("/api/");
  const bucket = isApi ? "api" : "page";
  const limit = isApi ? API_LIMIT : PAGE_LIMIT;

  // Checked first: rotating the client address buys a fresh per-client bucket
  // but not a fresh global one, so the upstream spend stays bounded.
  const global = checkGlobalRateLimit(
    `${bucket}:global`,
    isApi ? GLOBAL_API_LIMIT : GLOBAL_PAGE_LIMIT,
    WINDOW_MS,
  );
  if (!global.allowed) return tooMany(isApi, global.retryAfterSeconds);

  const key = clientKey(request);
  // No resolvable address means no honest per-client key. The request still
  // counts against the global ceiling above; bucketing all of them together
  // would let one crawler throttle every visitor.
  if (!key) return NextResponse.next();

  const result = checkRateLimit(`${bucket}:${key}`, limit, WINDOW_MS);
  if (result.allowed) {
    const response = NextResponse.next();
    // Tell clients where they stand instead of letting them discover it at 429.
    response.headers.set("ratelimit-limit", String(limit));
    response.headers.set("ratelimit-remaining", String(result.remaining));
    response.headers.set("ratelimit-reset", String(result.retryAfterSeconds));
    return response;
  }

  return tooMany(isApi, result.retryAfterSeconds);
}

export const config = {
  // Every route that can trigger a metered CMC call is throttled, not just the
  // API: `/`, `/board`, `/issuers` and `/evidence` all call `getBoard()`.
  matcher: [
    "/",
    "/board",
    "/assets/:path*",
    "/issuers/:path*",
    "/evidence",
    "/watchlist",
    "/api/:path*",
  ],
};
