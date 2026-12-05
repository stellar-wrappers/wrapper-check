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

function clientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

export function proxy(request: NextRequest) {
  const isApi = request.nextUrl.pathname.startsWith("/api/");
  const bucket = isApi ? "api" : "page";
  const limit = isApi ? API_LIMIT : PAGE_LIMIT;

  const result = checkRateLimit(`${bucket}:${clientKey(request)}`, limit, WINDOW_MS);
  if (result.allowed) return NextResponse.next();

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
  matcher: ["/api/:path*", "/assets/:path*"],
};
