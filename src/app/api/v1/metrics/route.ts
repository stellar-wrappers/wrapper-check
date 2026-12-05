import { NextResponse } from "next/server";

import { getMetrics } from "@/lib/cache/metrics";

export async function GET() {
  return NextResponse.json(getMetrics(), {
    headers: { "cache-control": "no-store" },
  });
}
