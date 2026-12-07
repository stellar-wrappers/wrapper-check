import { NextResponse } from "next/server";

const errorSchema = {
  type: "object",
  required: ["error"],
  properties: {
    error: { type: "string", description: "Machine-readable reason" },
    slug: { type: "string", description: "Echoed for a 404 on an asset" },
  },
};

const rateLimited = {
  description: "Per-client request limit exceeded",
  headers: {
    "retry-after": {
      description: "Seconds until the window resets",
      schema: { type: "integer" },
    },
  },
  content: {
    "application/json": { schema: { $ref: "#/components/schemas/Error" } },
  },
};

const spec = {
  openapi: "3.1.0",
  info: {
    title: "Wrapper Check API",
    version: "1.1.0",
    description:
      "Read-only JSON API over the Wrapper Check dispersion board. Data sourced from CoinMarketCap.",
  },
  components: {
    schemas: { Error: errorSchema },
  },
  paths: {
    "/api/v1/board": {
      get: {
        summary: "Dispersion board rows",
        description: "Every asset with two or more wrappers, largest tokenized market cap first.",
        responses: {
          "200": { description: "Board rows with freshness and a per-asset asOf" },
          "429": rateLimited,
        },
      },
    },
    "/api/v1/assets/{slug}": {
      get: {
        summary: "Single asset detail with wrappers and freshness",
        parameters: [
          { name: "slug", in: "path", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": { description: "Asset detail" },
          "404": {
            description: "Unknown slug",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          "429": rateLimited,
        },
      },
    },
    "/api/v1/thresholds": {
      get: {
        summary: "The thresholds behind every flag",
        responses: { "200": { description: "Eligibility, quality and history thresholds" } },
      },
    },
    "/api/v1/version": {
      get: {
        summary: "The deployed commit",
        description: "Used by the canary to detect a deployment that is behind main.",
        responses: { "200": { description: "Commit SHA, ref and environment" } },
      },
    },
  },
};

export async function GET() {
  return NextResponse.json(spec, {
    headers: { "cache-control": "public, max-age=3600" },
  });
}
