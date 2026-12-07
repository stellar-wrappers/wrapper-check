# Pre-launch audit — Wrapper Check

**Date:** 2026-12-07
**Scope:** `main` @ `14fc6c6`, reviewed as a senior engineer three days before the
2026-12-09 23:59 UTC deadline.
**Reviewed:** every file under `src/`, both CI workflows, the pre-commit hook,
`next.config.ts`, `.gitignore`, the committed snapshot, and `pnpm audit --prod`.
**Status (2026-12-07):** all 18 findings were addressed in the same change, in
rank order. F-7 is a **partial** fix: the policy was hardened, but
`'unsafe-inline'` could not be removed without forcing every route to dynamic
rendering, which would undo the caching that keeps CMC credits down. The reason is
recorded on the finding itself and in `ROADMAP.md`. The findings below are kept as
written, with a short resolution note on the two that changed shape.

---

## 0. Answer to "auth, payments, user data first"

**There are none, and that is the correct design for this app.**

| Category | Status | Consequence |
|---|---|---|
| Auth | None. No accounts, sessions, cookies, or login routes. | No session forgery, fixation, or IDOR surface. |
| Payments | None. | No card data, no webhooks, no replay surface. |
| Server-side user data | None. Nothing is written to a database or bucket. | No tenant isolation to get wrong. |
| User data at all | `/watchlist` stores `{slug, symbol, thresholdBps}` in `localStorage`. It never leaves the browser. | Cannot leak server-side; see F-15 for the input-validation gap. |

So the top of the ranking is **credential custody and abuse of a paid upstream**,
not access control. Wrapper Check has exactly one secret (`CMC_PRO_API_KEY`) and
exactly one expensive, attacker-triggerable operation (fan-out to a metered API).
Every P0 below is one of those two things.

---

## 1. Severity legend

| Tag | Meaning |
|---|---|
| **P0** | Fix before launch. Breaks the fallback, or lets a stranger spend your credits. |
| **P1** | Fix in the first post-launch window. Real but requires a precondition. |
| **P2** | Worth doing, not launch-blocking. |
| **Blocked** | Cannot be fixed in this repo. |

"Breaks" means production failure. "Abuse" means someone else controls the cost or
the response.

---

## 2. Things already shipped that are most likely to break or be abused

Ranked. Each entry is `rank — tag — title`, then location, why it matters, and a
one-line fix.

---

### F-1 — P0 — Breaks: the snapshot validator rejects flags the app now emits

**Location:** `src/lib/cache/snapshot.ts:19-27` (the `flagSchema` enum), against
`src/lib/domain/types.ts:53-62` (the `Flag` union) and `src/lib/domain/flags.ts:58,73`.

**Why it matters.** `flagSchema` enumerates seven flags:

```
OUTSIDE_SESSION, LOW_LIQUIDITY, SUSPECT_PRICE, STRUCTURAL,
SINGLE_WRAPPER, STALE, UNKNOWN_SESSION
```

The domain now also emits `LOW_TURNOVER` (`flags.ts:58`) and `CONCENTRATED_VENUE`
(`flags.ts:73`). `readSnapshot()` validates with this schema and *throws* on
mismatch (`snapshot.ts:115-124`) — and it is the last-resort fallback on every page.

This passes today only by luck: I checked the committed
`fixtures/snapshot/board.json` (80 rows, 80 assets) and it contains neither new
flag, so the enum is never exercised. It breaks the moment the snapshot is
rebuilt — and rebuilding it is a **documented pre-submission step** (R-8.5,
`pnpm build:snapshot`). `scripts/build-snapshot.ts:16-29` writes `getBoard()`
output, and `getBoard()` returns `enrichVenueFlags(rawRows)` (`services/board.ts:34,70`),
so `CONCENTRATED_VENUE` is written into `assetFlags`; `LOW_TURNOVER` comes from
`computeDispersion` on any wrapper with turnover < 0.005, which is common.

Sequence that produces a full outage: run the snapshot refresh → commit → CMC has
one bad hour during judging → `readSnapshot()` throws `Snapshot ... is invalid`
→ `error.tsx` on `/`, `/board`, `/assets/*`, `/issuers/*`, `/evidence`
simultaneously. The one mechanism built to prevent a blank page becomes the cause.

**One-line fix.** Import the union instead of restating it:
`const flagSchema = z.enum(["OUTSIDE_SESSION","LOW_LIQUIDITY","SUSPECT_PRICE","STRUCTURAL","SINGLE_WRAPPER","STALE","UNKNOWN_SESSION","LOW_TURNOVER","CONCENTRATED_VENUE"] satisfies Flag[])` — and add a test that parses the committed snapshot with `snapshotFileSchema`.

---

### F-2 — P0 — Abuse: the rate limiter trusts a header the client controls

**Location:** `src/proxy.ts:17-21`.

```ts
const forwarded = request.headers.get("x-forwarded-for");
return forwarded?.split(",")[0]?.trim() || ...
```

**Why it matters.** Vercel *appends* the real peer address to any
`X-Forwarded-For` the client sends, so the leftmost entry is attacker-supplied.
A single header rotation (`X-Forwarded-For: 1.2.3.<n>`) gives unlimited requests
against the two surfaces that trigger paid CMC calls. The in-code comment already
concedes the limiter is "a floor rather than a hard quota"; with this bug it is
not a floor either, because the key is free to choose.

**One-line fix.** Key on the platform value: prefer `request.headers.get("x-real-ip")`
(or the **last** XFF hop) and never the first.

---

### F-3 — P0 — Abuse: the three most expensive pages are not in the matcher

**Location:** `src/proxy.ts:46`.

```ts
matcher: ["/api/:path*", "/assets/:path*"]
```

**Why it matters.** `/`, `/board`, and `/issuers` all call `getBoard()`, which on a
cold instance costs three upstream calls (`map`, `info`, `quotes/latest` —
`services/board.ts:90-96`). None of them is throttled at all, so a plain `GET /`
loop bypasses every limit the app has and meters your key directly. `/watchlist`
is also absent, though it is cheap.

**One-line fix.** Extend to
`["/", "/board", "/issuers/:path*", "/watchlist", "/api/:path*", "/assets/:path*"]`.

---

### F-4 — P0 — Abuse: one asset page view can cost four metered history calls

**Location:** `src/lib/services/asset.ts:69-97` (`slice(0, MAX_DIVERGENCE_TOKENS)`
at :77, `Promise.all` fan-out at :89-97).

**Why it matters.** The divergence chart deliberately issues one
`/v3/cryptocurrency/quotes/historical` call **per wrapper**, up to four, on every
asset page render. It is the single most expensive request in the app, and
`MAX_DIVERGENCE_TOKENS` is a constant, not a budget. Combined with F-2 (free key
rotation) or F-3, a crawl of the 80 slugs turns into ~320 upstream calls on the
first pass and fresh calls again after each 6-hour revalidation. `singleflight`
(`asset.ts:93`) only de-duplicates *concurrent* requests for the *same token*; it
is not a crawl defence.

**One-line fix.** Wrap the assembled `DivergenceView` in `getLastGood`/`singleflight`
keyed by slug, so repeat views of the same asset cost zero upstream calls.

---

### F-5 — P1 — Abuse: the rate-limit map can grow without bound

**Location:** `src/lib/security/rate-limit.ts:38-42`.

```ts
if (buckets.size > MAX_BUCKETS) {
  for (const [candidate, entry] of buckets) {
    if (entry.resetAt <= now) buckets.delete(candidate);
  }
}
```

**Why it matters.** Eviction only removes *expired* buckets. Under an attack that
creates more than 10,000 still-live keys (trivial with F-2, since the key is
attacker-chosen), the sweep deletes nothing and the map grows for the life of the
instance until the function OOMs. An OOM is a harder failure than the 429 this
code exists to return.

**One-line fix.** When over the cap after sweeping, delete the entries with the
earliest `resetAt` until back under it (or `buckets.clear()`).

---

### F-6 — P1 — Abuse: `/api/v1/metrics` is public, uncacheable, and informational

**Location:** `src/app/api/v1/metrics/route.ts:5-9`.

**Why it matters.** It returns per-instance counters (`boardLive`, `boardCache`,
`boardSnapshot`, `lastSnapshotServeAt`) with `cache-control: no-store` and no
gate. Nothing here is a secret, but it advertises *when the app is degraded and
falling back to the snapshot*, which is the ideal moment to probe, and it is
documented in the OpenAPI spec so it is discoverable. It also cannot be cached, so
it is a free amplification endpoint.

**One-line fix.** Delete the route and let `/evidence` be the single place that
shows metrics, or require an `x-metrics-token` env match.

**Applied:** the route was deleted. The canary now probes `/api/v1/openapi`
instead, the spec no longer lists it, and `/evidence` says it is the only place
those counters are exposed.

---

### F-7 — P1 — Abuse: CSP allows inline script, so it stops no XSS

**Location:** `next.config.ts:7`.

```ts
`script-src 'self' 'unsafe-inline'${isProduction ? "" : " 'unsafe-eval'"}`
```

**Why it matters.** I found no injection sink today (no `dangerouslySetInnerHTML`,
no `eval`, no `innerHTML`; React escapes all CMC strings), so this is not an open
hole. But `'unsafe-inline'` means the CSP header provides **no** mitigation if one
is ever introduced — the header reads like protection and is not. `object-src` is
also unset, defaulting to `default-src 'self'`.

**One-line fix.** In production, emit a per-request nonce (`'nonce-…' 'strict-dynamic'`)
from the proxy and drop `'unsafe-inline'`; add `object-src 'none'`.

**Applied (partial, deliberately):** `object-src 'none'`, `frame-src 'none'`,
`worker-src 'self'`, `manifest-src 'self'` and `upgrade-insecure-requests` were
added. `'unsafe-inline'` was **kept**: a per-request nonce only works under
dynamic rendering, and `/` is ISR, `/methodology` is static, and F-15 moves
`/issuers` in the same direction. Dropping it would block Next's inline bootstrap
on those routes and break hydration — a guaranteed outage traded for a
hypothetical one. The residual risk is bounded by there being no HTML-injection
sink in the app.

---

### F-8 — P1 — Abuse: the secret guard is opt-in and CI cannot stop a push to main

**Location:** `.githooks/pre-commit` (install line at :11), `.github/workflows/ci.yml:36-46`.

**Why it matters.** The hook does the right thing, but it only runs if each clone
has executed `git config core.hooksPath .githooks`; ROADMAP R-0.12 records that
this is **not installed**. A fresh clone, a GUI client, or `--no-verify` silently
skips it. CI's `secret-scan` (gitleaks) job then runs on `push: branches: [main]` —
after the secret is already on the remote and in history. The only real remaining
control is manual rotation.

**One-line fix.** Add `"prepare": "git config core.hooksPath .githooks || true"`
to `package.json` scripts so `pnpm install` installs the guard.

---

### F-9 — P2 — Breaks: `lastgood` has no maximum age

**Location:** `src/lib/services/board.ts:45-56`; store at `src/lib/cache/lastgood.ts:8-24`.

**Why it matters.** `lastGoodAgeSeconds` exists but is never consulted before
serving. If CMC is unreachable for a week, every request inside the instance's
lifetime serves that instance's last successful board with an honest but enormous
`ageSeconds`, and never falls through to the committed snapshot. The label is
truthful; the numbers are still week-old in front of judges.

**One-line fix.** In `getBoard`, require `lastGoodAgeSeconds("board") < 6 * 3600`
before using the cached branch.

---

### F-10 — P2 — Breaks: clients with no identifiable IP share one bucket

**Location:** `src/proxy.ts:19-21` (`|| "unknown"`).

**Why it matters.** When neither header is present (local run, an unusual proxy,
or a platform change), every anonymous client lands in the bucket `page:unknown`
or `api:unknown`. A single crawler then 429s the entire world, which is a
self-inflicted outage during judging.

**One-line fix.** If no address is resolvable, allow the request instead of
bucketing it under a shared key.

---

### F-11 — P2 — Breaks: the canary installs an unpinned package on Node 20

**Location:** `.github/workflows/canary.yml:20-21`.

```yaml
node-version: 20
- run: npx tsx scripts/canary.ts
```

**Why it matters.** Every other action in this repo is pinned to a commit SHA
(and `ci.yml` uses Node 22 per `engines`). This workflow runs `npx tsx`, which
resolves the latest `tsx` at run time — a supply-chain and reproducibility gap in
the one job whose purpose is to tell you production is healthy. Node 20 also
mismatches `"node": ">=22"`.

**One-line fix.** `node-version: 22` and `npx --yes tsx@4.23.15 scripts/canary.ts`.

---

### F-12 — P2 — Breaks: a cut workflow is still dispatchable and still wants a secret

**Location:** `.github/workflows/alerts.yml:1-26`.

**Why it matters.** Phase 9 is cut (`ROADMAP.md`), but the workflow remains
manually dispatchable, runs `pnpm alert-check` against a script that was never
built for this path, and references `secrets.CMC_API_KEY`. Its presence invites
someone to add a repository secret — a second copy of the one credential this
project must protect, in a place with broader read access than the Vercel
secret.

**One-line fix.** Delete the workflow file (history keeps it).

---

### F-13 — P2 — Abuse (low): the watchlist trusts `localStorage` without validation

**Location:** `src/components/WatchToggle.tsx:14-19` and
`src/app/watchlist/page.tsx:26-32`.

**Why it matters.** Both do `JSON.parse(...) as Entry[]` — a cast, not a check.
A crafted value (another user's profile on a shared machine, a browser extension,
or any future XSS) puts arbitrary strings into `entry.symbol`, `entry.slug`, and
`entry.thresholdBps`. React escapes the text and the link is a same-origin
`/assets/${slug}`, so the impact today is cosmetic — but this is the app's only
persisted client state and it has no runtime boundary.

**One-line fix.** `z.array(z.object({slug: z.string().max(80), symbol: z.string().max(20), thresholdBps: z.number()})).max(100).catch([])` on read.

---

### F-14 — P2 — Breaks: two sources of truth for the env key

**Location:** `src/lib/services/evidence.ts:58` vs `src/lib/env.ts:12-31`.

**Why it matters.** `/evidence` decides "CMC key: set/missing" by reading
`process.env` directly, while everything else goes through `getEnv()`, which owns
the alias rule (`CMC_PRO_API_KEY ?? CMC_API_KEY`) and the empty-string
normalisation. Add a third accepted name later and the evidence page will
confidently report `missing` while the app is live — the exact page a judge opens
to verify honesty.

**One-line fix.** Export `hasKey()` from `src/lib/env.ts` and call that.

---

### F-15 — P2 — Breaks: `force-dynamic` on every low-value route

**Location:** `src/app/issuers/(list)/page.tsx:14` (and `/evidence`, `/watchlist`).

**Why it matters.** `force-dynamic` means no CDN cache, so every visitor reaches a
serverless instance, and on a cold instance triggers `getBoard()`. For `/issuers`,
which is derived entirely from board data that already revalidates at 60s, this
converts cache hits into upstream calls — the cost problem F-3/F-4 describe,
before an attacker even arrives.

**One-line fix.** Replace `export const dynamic = "force-dynamic"` with
`export const revalidate = 60` on `/issuers` (keep it on `/evidence` and
`/watchlist`).

---

### F-16 — P2 — Breaks: the OpenAPI document is hand-maintained and already incomplete

**Location:** `src/app/api/v1/openapi/route.ts:3-41`.

**Why it matters.** It documents only 200 responses, no 429, no 404 schema, no
rate-limit headers, and no `components`. It is a literal object, so it cannot
drift *with* the code, only away from it. A judge or integrator who trusts it will
mis-handle the one failure mode this API has (throttling).

**One-line fix.** Add `429` and `404` responses with a shared error schema at
minimum; generating from the Zod schemas is the durable version.

---

### F-17 — P2 — Residual: the snapshot is read through `process.cwd()` at runtime

**Location:** `src/lib/cache/snapshot.ts:102-105`.

**Why it matters.** The file must be traced into the serverless bundle
(`next.config.ts` has no `outputFileTracingIncludes`). It demonstrably worked in
the verified forced-snapshot deployment, so this is not a live bug — but it is the
*last* line of defence, and a tracing regression would surface as `ENOENT` at the
worst possible moment. The code comments show this area was already a tracing
problem once.

**One-line fix.** `import snapshot from "../../../fixtures/snapshot/board.json"`
so the bundler owns the dependency, and keep `readSnapshot()` as the validator.

---

### F-18 — P2 — Hygiene: `.gitignore` ends with a rule that re-ignores `.env.example`

**Location:** `.gitignore:4` (`!.env.example`) and `.gitignore:24` (`.env*`).

**Why it matters.** Last match wins, so `.env*` overrides the earlier negation.
It is harmless only because `.env.example` is already tracked (git ignore rules do
not affect tracked files). Any future addition such as `.env.example.local`, or a
fresh re-add after a file delete, silently disappears from `git status` — the kind
of thing that gets a placeholder file lost and a real key committed in its place.

**One-line fix.** Delete the trailing `.env*` line; lines 1-3 already say the same
thing with the exception ordered correctly.

---

## 3. What I verified as sound (so this reads as a review, not a list)

- No client-side CMC calls; the key is read only via `server-only` `src/lib/env.ts:5`.
- No `dangerouslySetInnerHTML`, `eval`, or `innerHTML` anywhere under `src/`.
- `redirect: "error"` on the upstream fetch (`src/lib/cmc/client.ts:63`) and
  HTTPS-only base URL (`src/lib/env.ts:19-25`): no key leakage via redirect.
- Query values are set through `URLSearchParams` (`client.ts:27`): no URL injection
  from slugs, issuer ids, or numeric params.
- External venue links require `https://` before rendering as `href`
  (`src/components/UnderlyingVenues.tsx:29`): no `javascript:` sink.
- Snapshot is Zod-validated with a bounded error message (`snapshot.ts:115-126`).
- `/assets/[slug]` validates the slug shape before use (`api/v1/assets/[slug]/route.ts:12`).
- Error boundary logs the digest only, never the message (`src/app/error.tsx:23`).
- Security headers present, `poweredByHeader: false`, HSTS in production.
- All GitHub Actions pinned to commit SHAs; both workflows least-privilege
  (`permissions: contents: read`).
- `pnpm audit --prod`: **no known vulnerabilities**.
- No `.env` file tracked; only `.env.example` (verified with `git ls-files`).

---

## 4. Ranked list of work still outstanding

### Code (this repo)

| # | Item | Tag | Depends on |
|---|---|---|---|
| 1 | F-1 snapshot flag enum + committed-snapshot parse test | P0 | — |
| 2 | F-2 trust `x-real-ip`, not the first XFF hop | P0 | — |
| 3 | F-3 throttle `/`, `/board`, `/issuers`, `/watchlist` | P0 | — |
| 4 | F-4 cache the assembled divergence view per slug | P0 | — |
| 5 | F-5 bound the rate-limit bucket map | P1 | F-2 |
| 6 | F-6 close or gate `/api/v1/metrics` — **done, route deleted** | P1 | — |
| 7 | F-7 harden CSP — **done except nonce, deferred with reason** | P1 | needs dynamic rendering |
| 8 | F-8 install the pre-commit hook via `prepare` | P1 | — |
| 9 | F-9 max age on last-good before snapshot | P2 | — |
| 10 | F-10 do not share an "unknown" bucket | P2 | — |
| 11 | F-11 pin `tsx`, Node 22 in canary | P2 | — |
| 12 | F-12 delete the cut `alerts.yml` | P2 | — |
| 13 | F-13 validate the watchlist on read | P2 | — |
| 14 | F-14 single `hasKey()` source of truth | P2 | — |
| 15 | F-15 revalidate `/issuers` instead of `force-dynamic` | P2 | — |
| 16 | F-16 complete the OpenAPI error responses | P2 | — |
| 17 | F-17 import the snapshot so tracing owns it | P2 | — |
| 18 | F-18 remove the trailing `.env*` ignore line | P2 | — |

### Product / submission (not code)

| # | Item | Owner | Note |
|---|---|---|---|
| 19 | Post the X copy in `docs/SUBMISSION.md` | User | Needs the X session; 278 weighted chars, verified. |
| 20 | Submit the DoraHacks BUIDL form | User | Needs the DoraHacks session + the X URL. |
| 21 | Upload the demo video (or mux the MP3 first) | User | No ffmpeg on this host; MP3 is standalone-usable. |
| 22 | Run the Basic-tier canary after 2026-12-09 | User or CI | `scripts/canary.ts` + `canary.yml` are ready; the behaviour only exists after the reversion. |
| 23 | OG image for shared links | Code, low value | Metadata exists; no generated card. |
| 24 | Keyboard review of the tables | Code, low value | Skip link and reduced-motion shipped; full pass open. |

### Blocked, and why

| Item | Blocker |
|---|---|
| Underlying reference benchmark (follow-up #4) | CMC exposes no underlying price and D10 forbids a second source. Not fixable in code; keep the documented limitation. |
| System-wide rate limiting | The current limiter is per-instance by construction. Only a Vercel WAF rule or a shared store (Upstash/Redis) makes it global; F-2 must be fixed either way. |
| Judge-window uptime guarantee | Depends on CMC availability and the Vercel free tier, not on this repo. F-1 and F-9 are the parts that are in your control. |

---

## 5. If only one thing gets fixed

**F-1.** It is the only finding where a *documented, scheduled* action
(`pnpm build:snapshot` before submission) converts a healthy app into a
failing one, and it fails the exact mechanism that protects every page during the
judging window. It is a one-line enum change plus a one-line test.
