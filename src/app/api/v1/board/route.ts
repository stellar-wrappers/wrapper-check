/**
 * GET /api/v1/board (FR-8, R-6.1).
 * Thin: validate, call `getBoard()`, serialise. No logic here.
 */

export async function GET() {
  return Response.json({ error: "not_implemented", task: "R-6.1" }, { status: 501 });
}
