/**
 * Request guard for the paid/public surface (Next 16 proxy convention).
 *
 * The in-memory window is per instance, so it is a floor rather than a hard
 * quota. Keep a Vercel WAF rate-limit rule in front for a system-wide limit.
 */

import { NextResponse, type NextRequest } from "next/server";

import { checkRateLimit } from "@/lib/security/rate-limit";

const WINDOW_MS = 60_000;
const API_LIMIT = 120;
const PAGE_LIMIT = 240;

/**
 * Resolve the client address, or null when it cannot be established.
 *
 * A client-supplied `X-Forwarded-For` is appended to by the platform, so the
 * leftmost hop is attacker-chosen; keying on it made the limit free to bypass.
 * Prefer platform values, otherwise the last (proxy-written) hop.
 */
function clientKey(request: NextRequest): string | null {
  const forwardedFor = (header: string) =>
    request.headers
      .get(header)
      ?.split(",")
      .pop()
      ?.trim() || null;

  return (
    forwardedFor("x-vercel-forwarded-for") ??
    forwardedFor("x-real-ip") ??
    forwardedFor("x-forwarded-for")
  );
}

export function proxy(request: NextRequest) {
  const isApi = request.nextUrl.pathname.startsWith("/api/");
  const bucket = isApi ? "api" : "page";
  const limit = isApi ? API_LIMIT : PAGE_LIMIT;

  const key = clientKey(request);
  // No resolvable address means no honest per-client key. Bucketing these under
  // one shared value would let a single crawler throttle every visitor.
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

  return new NextResponse(
    isApi ? JSON.stringify({ error: "rate_limited" }) : "Too many requests",
    {
      status: 429,
      headers: {
        "content-type": isApi ? "application/json" : "text/plain; charset=utf-8",
        "retry-after": String(result.retryAfterSeconds),
      },
    },
  );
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
