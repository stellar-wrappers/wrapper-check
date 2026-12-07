/**
 * Post-deploy canary.
 *
 * Status codes alone are not enough: a stale deployment, an empty board and a
 * snapshot fallback all answer 200. This checks the things that actually broke
 * once (production was four commits behind main), so a deploy that did not run
 * or did not land is caught instead of discovered by a judge.
 *
 * Usage: CANARY_BASE_URL=... GITHUB_SHA=... npx tsx scripts/canary.ts
 */

const BASE = process.env.CANARY_BASE_URL ?? "https://wrapper-check.vercel.app";
const EXPECTED_COMMIT = process.env.GITHUB_SHA ?? null;

const ROUTES = [
  "/",
  "/board",
  "/issuers",
  "/methodology",
  "/evidence",
  "/watchlist",
  "/assets/gold",
  "/api/v1/board",
  "/api/v1/assets/gold",
  "/api/v1/openapi",
  "/api/v1/thresholds",
  "/api/v1/version",
];

const REMOVED = ["/api/v1/metrics"];

const failures: string[] = [];

function fail(message: string): void {
  failures.push(message);
  console.error(`FAIL ${message}`);
}

async function get(path: string): Promise<Response> {
  return fetch(`${BASE}${path}`, { redirect: "error", headers: { accept: "*/*" } });
}

async function checkRoutes(): Promise<void> {
  for (const route of ROUTES) {
    try {
      const response = await get(route);
      console.log(`${response.status} ${route}`);
      if (!response.ok) fail(`${route} returned ${response.status}`);
    } catch (error) {
      fail(`${route} threw: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

async function checkRemoved(): Promise<void> {
  for (const route of REMOVED) {
    try {
      const response = await get(route);
      console.log(`${response.status} ${route} (expected 404)`);
      if (response.status !== 404) fail(`${route} should be gone, got ${response.status}`);
    } catch (error) {
      fail(`${route} threw: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

async function checkBoard(): Promise<void> {
  try {
    const response = await get("/api/v1/board");
    if (!response.ok) return;
    const body = (await response.json()) as {
      freshness?: { source?: string };
      assets?: { asOf?: string }[];
    };
    const assets = body.assets ?? [];
    if (assets.length === 0) fail("board returned no assets");
    if (!["live", "cache", "snapshot"].includes(body.freshness?.source ?? "")) {
      fail(`board freshness.source is ${String(body.freshness?.source)}`);
    }
    if (!assets.every((asset) => typeof asset.asOf === "string")) {
      fail("board rows are missing per-asset asOf");
    }
    console.log(`board: ${assets.length} assets, source=${body.freshness?.source}`);
  } catch (error) {
    fail(`board check threw: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function checkVersion(): Promise<void> {
  try {
    const response = await get("/api/v1/version");
    if (!response.ok) return;
    const body = (await response.json()) as { short?: string; commit?: string };
    const deployed = body.commit ?? "unknown";
    console.log(`deployed commit: ${body.short ?? deployed}`);
    if (EXPECTED_COMMIT && deployed !== "unknown") {
      if (!EXPECTED_COMMIT.startsWith(body.short ?? "") && !deployed.startsWith(EXPECTED_COMMIT.slice(0, 7))) {
        fail(`deployed ${body.short} does not match main ${EXPECTED_COMMIT.slice(0, 7)}`);
      }
    } else if (deployed === "unknown") {
      console.warn("WARN deployed commit is unknown (CLI deploy without git metadata?)");
    }
  } catch (error) {
    fail(`version check threw: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function checkHeaders(): Promise<void> {
  try {
    const response = await get("/");
    const csp = response.headers.get("content-security-policy") ?? "";
    if (!csp.includes("default-src")) fail("CSP header missing on /");
    if (response.headers.get("x-powered-by")) fail("x-powered-by should be disabled");
    console.log(`CSP: ${csp ? "present" : "missing"}`);
  } catch (error) {
    fail(`header check threw: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function main(): Promise<void> {
  console.log(`canary: ${BASE}${EXPECTED_COMMIT ? ` (expecting ${EXPECTED_COMMIT.slice(0, 7)})` : ""}`);
  await checkVersion();
  await checkRoutes();
  await checkRemoved();
  await checkBoard();
  await checkHeaders();

  if (failures.length > 0) {
    console.error(`\n${failures.length} check(s) failed`);
    process.exitCode = 1;
    return;
  }
  console.log("\ncanary ok");
}

main();
