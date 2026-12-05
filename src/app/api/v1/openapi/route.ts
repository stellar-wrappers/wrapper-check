import { NextResponse } from "next/server";

const spec = {
  openapi: "3.1.0",
  info: {
    title: "Wrapper Check API",
    version: "1.0.0",
    description:
      "Read-only JSON API over the Wrapper Check dispersion board. Data sourced from CoinMarketCap.",
  },
  paths: {
    "/api/v1/board": {
      get: {
        summary: "Dispersion board rows",
        responses: {
          "200": { description: "Array of board rows with freshness" },
        },
      },
    },
    "/api/v1/assets/{slug}": {
      get: {
        summary: "Single asset detail with wrappers and divergence history",
        parameters: [
          { name: "slug", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": { description: "Asset detail" },
          "404": { description: "Unknown slug" },
        },
      },
    },
    "/api/v1/metrics": {
      get: {
        summary: "Per-instance cache and data-source counters",
        responses: { "200": { description: "Metrics" } },
      },
    },
  },
};

export async function GET() {
  return NextResponse.json(spec, {
    headers: { "cache-control": "no-store" },
  });
}
