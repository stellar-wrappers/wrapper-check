/**
 * GET /api/v1/assets/[slug] (FR-8, R-6.1).
 * Thin: validate, call `getAssetBySlug()`, serialise. No logic here.
 */

export async function GET(_request: Request, _context: { params: Promise<{ slug: string }> }) {
  return Response.json({ error: "not_implemented", task: "R-6.1" }, { status: 501 });
}
