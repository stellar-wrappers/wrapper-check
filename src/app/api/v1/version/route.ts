/**
 * GET /api/v1/version
 *
 * The deployed commit, so the canary can prove production is running `main`
 * instead of quietly serving an old build. Vercel sets these at build time for
 * Git-integration deployments; a CLI deploy without them reports "unknown".
 */

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  // Vercel sets the first for Git/CLI deploys; the second is injected by the
  // Deploy workflow so a build from CI still reports a commit.
  const commit =
    process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.NEXT_PUBLIC_COMMIT_SHA ?? "unknown";

  return NextResponse.json(
    {
      commit,
      short: commit === "unknown" ? commit : commit.slice(0, 7),
      ref: process.env.VERCEL_GIT_COMMIT_REF ?? null,
      env: process.env.VERCEL_ENV ?? null,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
