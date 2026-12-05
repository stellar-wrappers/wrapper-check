import { defineConfig, devices } from "@playwright/test";

// One smoke suite only (R-7.4): the board must render from the snapshot with CMC
// unreachable, and nothing may overflow a 390px phone viewport.
//
// The server for this suite is started with CMC pointed at a closed port, so the
// fallback path is exercised for real. Stop any other `next dev` first: two dev
// servers share `.next`.
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npx --yes pnpm@9.15.0 exec next dev -H 127.0.0.1 -p 3100",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      // Non-empty dummy key + closed port: getEnv passes, the fetch fails, and
      // the app must fall back to the committed snapshot.
      CMC_PRO_API_KEY: "test-key-not-a-real-secret",
      CMC_API_BASE_URL: "https://127.0.0.1:9",
      CACHE_TTL_MULTIPLIER: "1",
    },
  },
});
