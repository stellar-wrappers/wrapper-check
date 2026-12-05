/**
 * GET /api/v1/assets/[slug] (FR-8, R-6.1).
 * Thin: call the service, serialise. No logic here.
 */

import { getAssetBySlug } from "@/lib/services/asset";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!/^[a-z0-9_-]{1,80}$/i.test(slug)) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }
  const result = await getAssetBySlug(slug);

  if (!result) {
    return Response.json({ error: "not_found", slug }, { status: 404 });
  }

  return Response.json(
    { freshness: result.freshness, ...result.data },
    { headers: { "cache-control": "public, max-age=60, s-maxage=300" } },
  );
}
