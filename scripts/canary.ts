const BASE = process.env.CANARY_BASE_URL ?? "https://wrapper-check.vercel.app";
const ROUTES = ["/", "/board", "/assets", "/issuers", "/methodology", "/evidence", "/api/v1/board", "/api/v1/metrics"];

async function main() {
  let failed = 0;
  for (const route of ROUTES) {
    try {
      const res = await fetch(`${BASE}${route}`, { redirect: "error" });
      console.log(`${res.status} ${route}`);
      if (!res.ok) failed += 1;
    } catch (error) {
      console.log(`ERR ${route}: ${error instanceof Error ? error.message : error}`);
      failed += 1;
    }
  }
  if (failed > 0) {
    console.error(`${failed} route(s) failed`);
    process.exitCode = 1;
  } else {
    console.log("canary ok");
  }
}

main();
