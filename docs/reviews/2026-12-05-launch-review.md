# Wrapper Check — pre-launch review

**Date:** 2026-12-05  
**Review type:** read-only senior-engineer review. No code fixes applied in this change.  
**Scope:** Next.js app, public read-only site, CMC Pro API, Vercel deployment.

**Remediation status (2026-12-05):** Findings 1–15 and 17 are fixed in `d32ffa9`, deployed to
production and checked live. Finding 16 is partly closed: DoraHacks registration is confirmed, the
video and submission packet are ready, and the Basic-tier rehearsal was already done in R-8.3. The
only remaining items are the user-account actions: post on X and submit the DoraHacks BUIDL. See
`docs/SUBMISSION.md`.

## What was checked

- Ran `npx --yes pnpm@9.15.0 run build` with `CMC_API_KEY=''` to exercise the no-key path.
- Ran `npx --yes pnpm@9.15.0 audit --prod` — **no known vulnerabilities** at review time.
- Confirmed only `.env.example` is tracked among env files; no secret-like assignments in tracked files.
- Read the route handlers, services, CMC client, snapshot loader, UI link rendering, CI workflows, and the pre-commit hook.
- Did **not** call live CMC, click through the deployed site, or test Vercel/CMC account limits.

## Auth, payments, and user data

There is **no auth, payments, account, database, cookie, `localStorage`, or PII surface** in this app. That means the usual “account takeover / payment fraud / user-data leak” categories are empty.

The only sensitive asset is `CMC_PRO_API_KEY`, and the only comparable abuse surface is the **unauthenticated public API and asset pages that cause paid CMC calls**. Those are ranked first.

What is already good:

- The key is server-only (`src/lib/env.ts:7`, `src/lib/cmc/client.ts:9`), never sent to the browser.
- No `dangerouslySetInnerHTML`, `eval`, `new Function`, or client-side CMC calls were found.
- React escapes CMC-provided text; `javascript:` hrefs are blocked by React (verified), though other URL schemes are not.
- The secret scan is clean and the production dependency audit is clean.
- No cookies, sessions, or browser storage are used.

---

## Ranked findings

### 1. Public API and asset pages have no rate limiting or abuse control — P1

**Files:** `src/app/api/v1/board/route.ts:8`, `src/app/api/v1/assets/[slug]/route.ts:8`, `src/lib/services/asset.ts:93`

**Why it matters:** Every cold or cache-expired request can trigger CMC map/info/quotes calls; an asset page can trigger up to four history calls. The 5-minute/6-hour caches reduce ordinary cost, but nothing bounds a scraper, a loop, or a traffic spike. The CMC monthly budget and site availability are the blast radius. There is no user data here, so this is cost/availability, not account compromise.

**One-line fix:** Add a Vercel WAF rate limit for `/api/*` and `/assets/*` (or a small `middleware.ts` token bucket) and return `429` with `Retry-After`.

---

### 2. CMC key can be forwarded on redirects or sent over plaintext — P1

**Files:** `src/lib/cmc/client.ts:55` (fetch), `src/lib/cmc/client.ts:58` (custom header), `src/lib/env.ts:14` (base URL)

**Why it matters:** `fetch` follows redirects by default. If CMC or the configured host ever redirects cross-origin, the custom `X-CMC_PRO_API_KEY` header may be preserved and sent to the redirect target; it is not one of the headers the fetch spec strips. Separately, `CMC_API_BASE_URL` accepts `http://`, which would send the key in clear text.

**One-line fix:** Add `redirect: "error"` to the fetch options and validate `CMC_API_BASE_URL` as an `https://` URL in the env schema.

---

### 3. Landing page is statically generated but says “What is live right now” — P1

**File:** `src/app/(landing)/page.tsx:65`

**Why it matters:** The build output shows `○ /` for the landing page. It calls `getBoard()` during the build, then has no `revalidate` or `dynamic` export, so the proof numbers are frozen at deploy time. If the build had no key, it permanently shows snapshot numbers under a “live” heading. That is a trust problem in front of judges and users, independent of the board itself.

**One-line fix:** Add `export const revalidate = 300;` to `src/app/(landing)/page.tsx` (or `export const dynamic = "force-dynamic";` if always-fresh is preferred).

---

### 4. An empty `CMC_API_KEY` disables a valid `CMC_PRO_API_KEY` — P1

**File:** `src/lib/env.ts:12-14`

**Why it matters:** `z.string().min(1).optional()` rejects `""` rather than treating it as unset. If `CMC_API_KEY` is present but empty while `CMC_PRO_API_KEY` is valid, `getEnv()` throws and every page falls back to the snapshot. This was reproduced in the build run (`[board] CMC unavailable: Error` with `CMC_API_KEY=''`), and CI sets exactly that value, so CI never exercises live mode.

**One-line fix:** Preprocess empty strings to `undefined` before validation, e.g. `z.preprocess((v) => (v === "" ? undefined : v), z.string().min(1).optional())` for both key variables.

---

### 5. A 429 retry sleeps 60 seconds, longer than serverless limits — P1

**Files:** `src/lib/config.ts:49`, `src/lib/cmc/client.ts:51`, `src/lib/config.ts:53`

**Why it matters:** A 429 causes a 60-second wait followed by a retry, plus the 10-second request timeout. A serverless function can be killed before the retry finishes, turning a rate limit into a 500/timeout. Concurrent requests also pile up behind the same single-flight promise.

**One-line fix:** Do not retry 429 inside the request path; degrade immediately (or cap the wait at 1–2 seconds and let the fallback handle it).

---

### 6. A valid-but-empty CMC response poisons the last-good cache and can blank the board — P1/P2

**Files:** `src/lib/services/board.ts:32` (`setLastGood`), `src/lib/services/board.ts:65` (`return []`), `tests/integration/upstream-matrix.test.ts:40`

**Why it matters:** `loadBoardFromCmc()` returns `[]` when the map is empty, and `getBoard()` stores that as last-good. The next failure then serves the empty cache instead of the committed snapshot. The integration test currently asserts that an empty live response is acceptable, so the behavior is intentional but wrong for production: an empty board is a blank product.

**One-line fix:** Treat `rows.length === 0` as a failed load (throw a `CmcError("bad_payload", ...)`) and only call `setLastGood` for non-empty results.

---

### 7. Untrusted CMC `market_url` is used directly as an href — P2

**Files:** `src/lib/cmc/schemas.ts:125`, `src/lib/cmc/mappers.ts:84`, `src/components/UnderlyingVenues.tsx:31`

**Why it matters:** CMC controls the URL. React blocks `javascript:` (verified), but `data:`, plain `http:`, and phishing URLs still open in a new tab. This is not same-origin XSS, but it is an upstream-controlled link that can mislead users or become dangerous if the upstream is compromised.

**One-line fix:** In `toUnderlyingVenues`, only keep URLs that start with `https://` (optionally `http://`), otherwise set `url: null`; do the same for any future issuer `website` rendering.

---

### 8. Dynamic snapshot path makes Turbopack trace the whole project into server output — P2

**File:** `src/lib/cache/snapshot.ts:35`

**Why it matters:** The build emitted: “Dynamic filesystem access causes tracing of the whole project.” That can bloat the server bundle, slow deploys, hit size limits, and potentially pull in files that should not ship. The current warning explicitly says the whole project, including the public folder, can be included.

**One-line fix:** Use literal path segments — `path.join(process.cwd(), "fixtures", "snapshot", "board.json")` — so tracing is scoped to that folder, or add an explicit `outputFileTracingIncludes` entry and a `/* turbopackIgnore: true */` comment only if intentional.

---

### 9. Snapshot fallback validation is too shallow — P2

**File:** `src/lib/cache/snapshot.ts:25-29`

**Why it matters:** `isValid()` only checks that `builtAt` is a string and `board` is an array. A truncated or malformed row passes validation and crashes the first page that reads it. The snapshot is the guaranteed floor when CMC and cache both fail; it should fail closed and be validated.

**One-line fix:** Parse with a Zod `SnapshotFile` schema covering `builtAt`, `board`, and row shape before caching; on failure, return a clear 503 or a baked-in safe empty state rather than a runtime exception.

---

### 10. No security headers and `X-Powered-By` is left on — P2

**File:** `next.config.ts:3`

**Why it matters:** There is no HSTS, `X-Content-Type-Options: nosniff`, frame protection, `Referrer-Policy`, `Permissions-Policy`, or CSP. Clickjacking and MIME-sniffing are the direct risks; a CSP is defense-in-depth if an XSS ever appears. This is a small app with no user input, so impact is limited, but it is cheap to fix before launch.

**One-line fix:** Add an `async headers()` block in `next.config.ts` for HSTS, nosniff, frame-ancestors/X-Frame-Options, Referrer-Policy and Permissions-Policy, and set `poweredByHeader: false`.

---

### 11. CI uses mutable action tags and has no explicit token permissions — P2

**Files:** `.github/workflows/ci.yml:8` (no `permissions`), `.github/workflows/ci.yml:12`, `:14`, `:18`, `:35`, `:38`; `.github/workflows/scorecard.yml:25`, `:30`, `:37`, `:44`

**Why it matters:** Actions referenced by tag (`@v4`, `@v2`) can be moved; a compromised action runs with the workflow token. `ci.yml` passes `GITHUB_TOKEN` to `gitleaks`, and the workflow has no top-level least-privilege declaration. This is supply-chain hardening, not an active exploit.

**One-line fix:** Add `permissions: contents: read` at the top of `ci.yml` and pin every action to a commit SHA (or use a reviewed SHA-pinning tool such as `pinact`).

---

### 12. The pre-commit secret guard prints most of the secret it detects — P2

**File:** `.githooks/pre-commit:47`

**Why it matters:** If a key is staged, the hook prints `match[0].slice(0, 24)` — most of a 32-character key — to the terminal and any captured CI/local log. The guard blocks the commit but creates a second exposure.

**One-line fix:** Log only the file and the check name; never include any part of the matched value.

---

### 13. The e2e “CMC unreachable” setup never reaches the closed port — P2

**Files:** `playwright.config.ts:27` (`CMC_PRO_API_KEY: ""`), `playwright.config.ts:28` (`CMC_API_BASE_URL: "http://127.0.0.1:9"`)

**Why it matters:** The empty key makes `getEnv()` throw before `fetch`, so the suite tests the missing-key fallback, not the network-failure fallback. The closed port is never exercised. Integration tests cover the mocked network path, but the browser test’s comment and intent are misleading.

**One-line fix:** Set `CMC_PRO_API_KEY` to a non-empty dummy value in the Playwright env and keep the closed port; add a separate missing-key case if both paths matter.

---

### 14. API asset slug is not validated — P3

**Files:** `src/app/api/v1/assets/[slug]/route.ts:9`, `src/lib/services/asset.ts:41`

**Why it matters:** Arbitrary-length or oddly encoded slugs go through the board lookup and are echoed back in the 404 body. The cost is small because lookup is in-memory, but validation is cheap and makes the API contract explicit.

**One-line fix:** Before calling the service: `if (!/^[a-z0-9-]{1,80}$/i.test(slug)) return Response.json({ error: "not_found" }, { status: 404 });` (allow numeric `rwa_id` if that is a supported input).

---

### 15. Evidence page overclaims endpoints, and the capture script is still TODO — P2 (judging trust)

**Files:** `src/lib/services/evidence.ts:36-54`, `scripts/capture-evidence.ts:9`, `ROADMAP.md:217`

**Why it matters:** The evidence page lists `/v5/real-world-assets/quotes/historical` (aggregate chart, cut in R-5.5) and the issuer list/detail endpoints as “used”, but the app derives issuer views from the board and does not call the aggregate historical endpoint. `capture-evidence` still throws, while R-10.4 is marked done. Judges checking the evidence page against the code will see an overclaim.

**One-line fix:** List only endpoints actually called by the app (or label the rest “available, not used”), and either implement `capture-evidence` or correct the ROADMAP entry.

---

### 16. Remaining launch/submission tasks — P0 schedule

**Files:** `ROADMAP.md:58` (R-0.9), `ROADMAP.md:218-220` (R-10.5–R-10.7), `ROADMAP.md:228` (R-11.1)

**Why it matters:** These are the remaining gates: DoraHacks registration, the 90-second video, the X post, the BUIDL form, and a real post-9-Dec Basic-tier check. Code quality cannot compensate for a missing submission or an unverified downgrade during judging.

**One-line fix:** Complete the checklist and run one smoke pass after 9 Dec on `/`, `/board`, `/assets/gold`, `/evidence`, `/api/v1/board`, and a 404.

---

### 17. No automated dependency updates — P3

**File:** `package.json:28`

**Why it matters:** Production dependencies are pinned exactly and `pnpm audit --prod` is clean today, but there is no Dependabot/Renovate config. Over time, security patches will not arrive automatically.

**One-line fix:** Add `.github/dependabot.yml` with weekly npm and GitHub Actions updates (grouped, reviewed before merge).

---

## Suggested order of work

1. Fix the confirmed trust and fallback bugs: landing revalidation (#3), empty-key env handling (#4), 429 timeout (#5), empty-board poisoning (#6).
2. Fix secret/link safety: redirect + HTTPS validation (#2), `market_url` allowlist (#7).
3. Add abuse control: rate limit (#1).
4. Fix deploy robustness: snapshot path tracing (#8), snapshot schema validation (#9).
5. Harden: security headers (#10), CI token/permissions and SHA pinning (#11), pre-commit output (#12).
6. Fix test fidelity (#13) and API input validation (#14).
7. Correct evidence/ROADMAP claims (#15), finish submission/Basic-tier checks (#16), add Dependabot (#17).

## Findings that are already fine

- No auth/payments/user data exists to protect.
- No client-side CMC calls; `server-only` is enforced.
- No unsafe HTML rendering or `eval`-style execution.
- Secrets are not tracked; `pnpm audit --prod` is clean.
- The board and asset routes degrade to snapshot rather than throwing, except for the snapshot/file edge cases above.
- `javascript:` URLs are blocked by React, although other external URL schemes still need validation.
