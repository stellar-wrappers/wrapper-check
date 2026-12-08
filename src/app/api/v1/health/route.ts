import { NextResponse } from "next/server";

import { getMetrics } from "@/lib/cache/metrics";
import { hasKey } from "@/lib/env";

/**
 * Alive is not the same as healthy: the board answers 200 from the snapshot
 * fallback, so an uptime probe needs to know whether a key is configured and
 * which source the last board read used.
 */
export async function GET() {
  return NextResponse.json(
    { status: "ok", key: hasKey(), board: getMetrics() },
    { headers: { "cache-control": "no-store" } },
  );
}
