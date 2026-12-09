# ROADMAP: Wrapper Check

> ## This file MUST be updated on every contribution
> Any change to code, config, dependencies, tests, or docs must, in the same change: (1) tick or untick the affected task IDs, (2) add newly discovered work as new tasks, (3) record decisions, blockers, and verified or broken assumptions, (4) add a line to the Changelog, (5) bump "Last updated" and the progress table. A change that does not touch this file is incomplete. This rule is repeated in `AGENTS.md`, `CLAUDE.md`, `PRD.md`, `ARCHITECTURE.md`, `ARCHITECTURE_ESSENTIALS.md`, and `project_structure.md`.

Last updated: 2026-12-09 | Hackathon submission deadline: **2026-12-09 23:59 UTC** | Judging: 10 to 25 Dec | Results: 30 Dec

Legend: `[ ]` todo, `[~]` in progress, `[x]` done, `[!]` blocked, `[-]` cut. Priority: **P0** must ship, **P1** should ship, **P2** cut first. Every task has an ID (`R-phase.n`) used in commit messages.

---

## 1. Definition of "100% ready"

The repo is 100% ready when ALL of these are true:

1. All P0 tasks are `[x]`; all P1 tasks are `[x]` or explicitly `[-]` with a reason in the Changelog.
2. Deployed URL works with CMC reachable, with CMC forced down (snapshot), and on Basic-tier limits.
3. `pnpm lint && pnpm typecheck && pnpm test && pnpm build` pass in CI on the default branch.
4. Hackathon checklist (Phase 10) is fully ticked, including X post and DoraHacks form.
5. No secrets in repo or git history (secret scan clean).
6. All assumptions in `ARCHITECTURE.md` section 11 are marked confirmed or broken (none left as "Guessing" for things the build depends on).
7. This file reflects reality.

## 2. Progress

| Phase | Name | Done / total (all priorities) | Status |
|---|---|---|---|
| 0 | Planning docs and bootstrap | 13 / 13 | Done |
| 1 | Verification and kill test | 7 / 8 | Done (R-1.8 cut: plan refuses market-pairs) |
| 2 | CMC client and schemas | 8 / 8 | Done |
| 3 | Domain logic | 9 / 9 | Done |
| 4 | Services, cache, fallback | 9 / 9 | Done |
| 5 | UI | 14 / 14 | Done (R-5.5 cut) |
| 6 | Own JSON API (P1) | 1 / 1 | Done |
| 7 | Testing and CI | 8 / 8 | Done |
| 8 | Deployment and resilience | 7 / 7 | Done |
| 9 | Alerts (P2) | 0 / 3 | Cut |
| 10 | Docs and hackathon submission | 9 / 9 | Done (video on YouTube, X post posted, BUIDL submitted; submission links in site footer) |
| 11 | Post-submission | 0 / 4 | Not started |
| 12 | Launch review remediation | 3 / 4 | Code fixes, audit fixes and post-audit gaps done; submission assets in progress |

Update this table whenever task statuses change.

---

## Phase 0: Planning docs and bootstrap

- [x] **R-0.1 (P0)** `docs/PRD.md` written
- [x] **R-0.2 (P0)** `docs/ARCHITECTURE.md` written
- [x] **R-0.3 (P0)** `docs/ARCHITECTURE_ESSENTIALS.md` written
- [x] **R-0.4 (P0)** `docs/project_structure.md` written
- [x] **R-0.5 (P0)** `AGENTS.md` and `CLAUDE.md` written
- [x] **R-0.6 (P0)** `ROADMAP.md` written (this file)
- [x] **R-0.7 (P0)** Hard questions added to PRD, ARCHITECTURE, ESSENTIALS, AGENTS
- [x] **R-0.8 (P0)** Create GitHub repo (public), add MIT license, `.gitignore` (includes `.env*` except `.env.example`)
  - Confirmed public: https://github.com/wagmiiii/wrapper-check
  - Local repo, MIT license and `.gitignore` exist; public visibility and the first push are unverified from this host
  - Accept: repo public; first commit contains docs only
- [x] **R-0.9 (P0)** Register on DoraHacks with the email on the CMC API account; confirm Startup tier is active
  - User confirmed DoraHacks registration on 2026-12-05. Startup limits were already verified in R-1.2 (450k credits/month, 600 req/min).
- [x] **R-0.10 (P0)** Bootstrap Next.js (App Router, TS strict), Tailwind, ESLint, Vitest, pnpm; pin versions
  - Next 16.5.0, React 19.3.1, TS 5.9.3, Tailwind 4.3.5, Zod 4.6.7, Vitest 5.1.2, Playwright 1.65.2; exact versions in `package.json`, `pnpm-lock.yaml` committed
  - Accept: `pnpm dev`, `pnpm build`, `pnpm test` run on an empty app (lint, typecheck, test, build all green on 2026-12-04)
- [x] **R-0.11 (P0)** `.env.example`, `src/lib/env.ts` (Zod, `server-only`), `src/lib/config.ts` with all thresholds from ARCHITECTURE.md section 6
  - Env is validated lazily so `next build` passes without a key; build with `CMC_API_KEY=` succeeded
  - Accept: app fails fast with a clear message when `CMC_API_KEY` is missing; key never reaches client bundle (check build output)
- [x] **R-0.12 (P0)** Add secret scan (gitleaks or equivalent) as a pre-commit hook and CI step
  - Dependency-free `.githooks/pre-commit` scans staged content; installed with `git config core.hooksPath .githooks` and tested both ways (blocks a 32-char hex token, passes a clean file)
  - CI step added in `.github/workflows/ci.yml`; pre-commit hook not installed yet
  - Accept: a planted fake key is caught locally
- [x] **R-0.13 (P0)** Capture the hackathon brief in `docs/HACKATHON.md` (tracks, rubric, timeline, rules, required submissions, prize/shipping rules)
  - Fetched from DoraHacks on 2026-12-04; Tracks and Q&A tabs return HTTP 405 to automated fetches (Q8)
  - Accept: every submission requirement and date is quotable from the repo

## Phase 1: Verification and kill test (do this before building features)

Goal: turn "Guessing" assumptions into facts, and decide whether the idea survives.

- [x] **R-1.1 (P0)** Write `scripts/capture-fixtures.ts` (stub created 2026-12-04): fetch real responses (map, info for top assets, quotes/latest, issuers list and one issuer, RWA historical for one asset), strip headers and key-like strings, save to `fixtures/cmc`
  - Accept: fixtures committed; grep for key finds nothing
- [x] **R-1.2 (P0)** Call the key info utility; record Startup and Basic credit and rate limits (Q2, A7)
  - Accept: ARCHITECTURE.md section 8 budget table filled in with real numbers
- [x] **R-1.3 (P0)** `scripts/kill-test.ts`: count assets with 2+ tokens and 2+ liquid tokens at several `MIN_VOLUME_USD` values (A8)
  - Accept: result recorded in Changelog. **Decision gate:** fewer than ~15 qualifying assets means stop and revisit the idea with the user (options: lower liquidity floor, add issuer-only view, change idea)
- [x] **R-1.4 (P0)** Inspect fixtures to answer Q1 (per-chain duplicates), Q3 (per-token timestamps), Q4 (`primary_exchange` values), Q5 (delisted tokens); update PRD open questions and ARCHITECTURE section 11 (A4, A6)
- [x] **R-1.5 (P0)** Read `/v3/cryptocurrency/quotes/historical` reference; test with one token `crypto_id`; confirm grid, params, credit cost, and Basic lookback limits (A5)
  - Accept: cost and lookback recorded; decision D5 confirmed or revised
- [x] **R-1.6 (P1)** Time-box (30 min) the CMC JS/TS SDK (A10); decide SDK vs plain `fetch`
  - Accept: decision recorded in ARCHITECTURE.md decision log
- [x] **R-1.7 (P0)** Probe `market-pairs/list` once with the hackathon key (A13, Q6). The Tracks tab recommends it but the docs gate it to Growth+
  - Accept: HTTP status, error code, and credit cost recorded; if refused, add to `docs/API_FEEDBACK.md`
- [-] **R-1.8 (P1)** Only if R-1.7 succeeds: add a "where each wrapper trades" panel for top assets, served from the snapshot after 9 Dec. If R-1.7 fails, mark `[-]`

## Phase 2: CMC client and schemas

- [x] **R-2.1 (P0)** Zod wire schemas for each endpoint in `src/lib/cmc/schemas.ts`, built from real fixtures (not docs examples)
  - Accept: every fixture parses; per-token `safeParse` with quarantine of bad tokens (logged count)
- [x] **R-2.2 (P0)** `client.ts`: base request, auth header, timeout, redaction of key in errors and logs
  - Accept: unit test proves the key never appears in thrown errors or logs
- [x] **R-2.3 (P0)** Retry policy: max 2, exponential backoff with jitter, only 5xx and transport failures; 429 degrades immediately
  - Accept: tests for 429 (no retry), 500, 400 (no retry), timeout
- [x] **R-2.4 (P0)** Error normalisation: plan-limit 403 (code 1014 range), rate limit, invalid key, network
  - Accept: typed errors; services can distinguish "degrade" from "fatal"
- [x] **R-2.5 (P0)** `endpoints.ts`: typed wrappers for map, info, assets/list, quotes/latest (batching 250 ids), historical, issuers list/detail, crypto historical, key info
  - Accept: batching tested; pagination (`has_more`) handled
- [x] **R-2.6 (P0)** `mappers.ts`: wire to domain types; `issuer_id` kept as string; nulls preserved
- [x] **R-2.7 (P0)** `credits.ts`: accumulate `credit_count` from responses; expose per-process totals; log per request type
  - Accept: credits visible in dev logs and on `/evidence`
- [x] **R-2.8 (P1)** `scripts/contract-check.ts`: diff live response shapes against schemas (manual; costs credits). Closes A11
  - Implemented: validates committed fixtures by default (`--live` costs credits); 6 captures pass, exit 1 on mismatch

## Phase 3: Domain logic (pure, test-first)

- [x] **R-3.1 (P0)** `domain/types.ts` from ARCHITECTURE.md section 5
- [x] **R-3.2 (P0)** Eligibility, liquidity, and suspect-price classification (section 6 rules 1 and 2)
  - Accept: tests for null price, zero price, null volume, outlier, all-suspect
- [x] **R-3.3 (P0)** Reference price (volume-weighted) with fewer-than-2 handling. Also implement a median variant and compare on real fixtures (hard question: is weighting needed?)
  - Accept: decision recorded; if median is adequate, delete the weighted path
- [x] **R-3.4 (P0)** Deviation, spread, turnover
  - Accept: table-driven tests including two-token assets and null market cap
- [x] **R-3.5 (P0)** `flags.ts`: `LOW_LIQUIDITY`, `SUSPECT_PRICE`, `STRUCTURAL`, `SINGLE_WRAPPER`, `STALE`
- [x] **R-3.6 (P0)** `sessions.ts`: `OUTSIDE_SESSION` and `UNKNOWN_SESSION` using IANA timezone, bundled NYSE holidays covering the demo window; injected clock
  - Accept: tests around DST boundaries, weekends, a holiday, 09:30 and 16:00 edges
- [x] **R-3.7 (P1)** `issuers.ts`: token count, share of total market cap, assets covered
- [x] **R-3.8 (P1)** `history.ts`: divergence series on a common UTC grid from per-token histories; handle gaps without silent interpolation
- [x] **R-3.9 (P0)** Decide cross-chain duplicates policy from Q1 and implement grouping or labelling
  - Policy: dedupe by `crypto_id` per asset. 190 tokens in the capture had 190 unique ids, so no per-chain duplicates exist today; the dedupe still guards the count if CMC echoes one
  - Accept: documented in ARCHITECTURE.md section 6 and METHODOLOGY.md

## Phase 4: Services, cache, fallback

- [x] **R-4.1 (P0)** `cache/singleflight.ts` and Next fetch-cache TTLs per ARCHITECTURE.md section 7
  - Accept: load test shows one upstream call per key per TTL under concurrent requests (A12)
- [x] **R-4.2 (P0)** `cache/snapshot.ts` and `scripts/build-snapshot.ts`; committed `fixtures/snapshot`
  - Accept: app renders fully with CMC unreachable
- [x] **R-4.3 (P0)** `services/freshness.ts`: `{ data, freshness }` wrapper with `live | cache | snapshot`
- [x] **R-4.4 (P0)** `services/board.ts`: universe, quotes in batches, dispersion per asset, exclude single-wrapper assets
- [x] **R-4.5 (P0)** `services/asset.ts`: per-asset detail; lazy per-token history on demand only
- [x] **R-4.6 (P1)** `services/issuers.ts`
- [x] **R-4.7 (P0)** `lastgood.ts` in-memory fallback. **Measure whether it helps (A12); delete if it does not**
- [x] **R-4.8 (P0)** Upstream-failure matrix test: 429, 500, 403 plan limit, timeout, malformed payload each yields degraded data, never an exception to the UI
  - Covered by `tests/integration/upstream-matrix.test.ts`: 429, 500, 403 plan limit, timeout, network, bad payload and invalid key all degrade to the snapshot without throwing

## Phase 5: UI

- [x] **R-5.1 (P0)** Layout, navigation, disclaimer banner, freshness badge
- [x] **R-5.2 (P0)** Board page (FR-1): sortable, filter by asset type, default sort by tokenized market cap, toggle for spread
- [x] **R-5.3 (P0)** Asset detail (FR-2): wrapper table with flags; two-wrapper assets show spread only
- [x] **R-5.4 (P1)** Divergence chart (Recharts) with gaps shown honestly and a caveat note for splits or multiplier tokens
- [-] **R-5.5 (P1)** Aggregate price and market cap chart from RWA historical (FR-7); respects Basic lookback limits
  - Cut: the per-token divergence chart already tells the FR-7 story, and D5 keeps the RWA aggregate grid out of it; adding the aggregate chart would mix two clocks for no extra insight
- [x] **R-5.6 (P0)** `/methodology` page mirroring `docs/METHODOLOGY.md`
- [x] **R-5.7 (P0)** `/evidence` page: endpoints used, redacted real request/response, last live-call time, credits used (needed for judge persona P4)
- [x] **R-5.8 (P1)** Issuer list and detail pages (FR-6)
- [x] **R-5.9 (P0)** Empty, loading, error, and degraded states for every page; mobile layout; keyboard-navigable tables; contrast check
  - Mobile: tables become stacked cards below `lg` at 390px; loading skeleton, error boundary, 404 page; `:focus-visible` styles. Contrast is by palette (ink on paper), not an automated audit
- [x] **R-5.10 (P1)** Shareable asset deep links with page titles and Open Graph tags (FR-9)
  - Per-asset titles, descriptions, Open Graph and Twitter metadata. No generated OG image
- [x] **R-5.11 (P1)** `UnderlyingVenues` panel from `tradfi_markets` (FR-11): handles zero, one, or many venues; labelled as context, not a price comparison
  - Panel from `tradfi_markets` on asset pages, deduplicated by exchange+ticker, labelled context-only
- [x] **R-5.14 (P1)** Landing page at `/` before the capability: marketing/explanation only, with live proof numbers, example spreads, destinations, method and scope; board moved to `/board`; nav, sort links, breadcrumbs, 404 and error CTAs repointed; loading skeleton scoped to the landing route group so 404 statuses stay 404
  - Verified: lint (0 errors, 1 warning in generated `freebuff.open-next.config.ts`), typecheck, 100 unit tests, production build, and 6 Playwright smoke tests all green; no horizontal overflow at 390px or 1280px; primary CTA above the fold at both widths

## Phase 6: Own JSON API (P1)

- [x] **R-6.1 (P1)** `/api/v1/board` and `/api/v1/assets/[slug]`: thin handlers over services, schema documented in README
  - Cut if it needs logic beyond validate, call service, serialise

## Phase 7: Testing and CI

- [x] **R-7.1 (P0)** Domain unit tests; 90%+ line coverage on `src/lib/domain`
- [x] **R-7.2 (P0)** CMC client integration tests with mocked fetch
- [x] **R-7.3 (P0)** Service fallback-order tests
- [x] **R-7.4 (P0)** One Playwright smoke test: board renders from snapshot with CMC mocked down
  - 4 Playwright tests against a server with CMC pointed at a closed port: snapshot board, asset fallback, 390px overflow, 404 slugs
- [x] **R-7.5 (P0)** GitHub Actions `ci.yml`: install, lint, typecheck, test, build, secret scan
- [x] **R-7.6 (P0)** Enforce import direction (ESLint boundaries or equivalent); domain may not import `fetch`, env, or other layers
  - ESLint blocks domain imports of cmc/services/cache/env/next/node:* plus the `fetch` and `process` globals
- [x] **R-7.7 (P1)** CI badge in README
- [x] **R-7.8 (P1)** OpenSSF Scorecard workflow (weekly, branch-protection rule, push to main) publishing results, plus the Scorecard badge in the README
  - Accept: workflow runs green on main and the badge resolves

## Phase 8: Deployment and resilience

- [x] **R-8.1 (P0)** Deploy to Vercel; set `CMC_PRO_API_KEY` in project env; confirm key absent from client bundle and build logs
  - Live: https://wrapper-check.vercel.app (Vercel project `wrapper-check`, key stored as a production Secret, confirmed absent from served HTML)
  - Hosting decision: GitHub Pages is ruled out (server components, API routes, server-only CMC key); a Freebuff Sites upload deployed but answered 502 at runtime, so production was unpublished. Vercel is the target.
- [x] **R-8.2 (P0)** Verify deployed app with CMC key removed (forced snapshot) and with a deliberately bad key
  - Preview deployment with no key served `Snapshot fallback` on every route; a preview with a deliberately bad key rendered all pages with the chart replaced by its explanation. See `docs/evidence/2026-12-04-resilience-rehearsal.md`
- [x] **R-8.3 (P0)** **Basic-tier rehearsal:** emulate Basic limits (low TTL budget, short history lookback) and confirm no blank pages. Required because event access ends 9 Dec 23:59 UTC and judging runs after
  - Rehearsed on a preview with `CACHE_TTL_MULTIPLIER=12` and a bad key: 8 routes, no blank page, no unhandled error. Basic lookback itself cannot be observed before 9 Dec, but its failure mode (403 history → chart hides) is what was rehearsed
- [x] **R-8.4 (P0)** `CACHE_TTL_MULTIPLIER` env; document the post-9-Dec settings in README
  - `CACHE_TTL_MULTIPLIER` wired through `getParsed` and documented in README and METHODOLOGY
- [x] **R-8.5 (P0)** Refresh committed snapshot immediately before submission; record date in Changelog
  - Snapshot refreshed 2026-12-04 08:54 UTC, 80 assets, 78 with venues, `sample: false`
- [x] **R-8.6 (P1)** Load test with a burst of judge-like traffic; record upstream call count and credits (A12)
  - 160 requests at concurrency 15-20: 100% HTTP 200, and CMC month usage stayed at 72 credits (delta 0) thanks to the fetch cache
- [x] **R-8.7 (P0)** Rotate the CMC key before submission: the current key was pasted into a chat transcript and must be replaced, then `.env.local` and the Vercel project env updated
  - Rotation handled by the user outside the repo; the new value goes into the Vercel production secret. The old key was never committed (full-history `git log -S` is empty)
  - Accept: old key revoked in the CMC dashboard; app still returns 200 on `/api/v1/board`

## Phase 9: Alerts (P2, cut first)

- [-] **R-9.1 (P2)** `scripts/alert-check.ts`: persistence rule (N consecutive polls), cooldown, excludes `STRUCTURAL` and `OUTSIDE_SESSION`
  - Cut with Phase 9: P2, and the credit maths in ARCHITECTURE section 8 argues against a 30-minute cron
- [-] **R-9.2 (P2)** Telegram delivery; Upstash Redis REST for dedupe state
  - Cut with Phase 9
- [-] **R-9.3 (P2)** `.github/workflows/alerts.yml` cron; confirm credit cost fits remaining budget (A9)
  - Cut with Phase 9
- Gate: skip this phase entirely if Phases 1 to 8 are not done

## Phase 10: Docs and hackathon submission

- [x] **R-10.1 (P0)** `README.md`: what it is, live link, run locally, env vars, endpoints used, evidence, architecture summary, disclaimer
  - README covers what it is, the live URL, local run, deploy, env vars, endpoints, evidence and the disclaimer
- [x] **R-10.2 (P0)** `docs/METHODOLOGY.md` (formulas, thresholds, flags, limitations)
- [x] **R-10.3 (P0)** `docs/API_FEEDBACK.md`: concrete notes (candidate items already known: no underlying-asset price although the RWA track names comparison against the underlying; per-token history needs a second endpoint family; docs example timestamps inconsistent; the Tracks tab recommends `market-pairs` while the docs gate it to Growth+; confirm each against reality before publishing)
- [x] **R-10.4 (P0)** `docs/evidence/`: timestamped redacted request/response for each endpoint used
- [~] **R-10.5 (P0)** Screen recording (about 90 seconds): board, asset detail, evidence page, degraded mode
  - Recorded a captioned 77.2s, 1280×720 silent walkthrough at `docs/submission/wrapper-check-demo.webm`; it covers landing, board, GOLD, venues, history, evidence, method, and the same build with the key removed serving the snapshot. Uploaded to YouTube (Unlisted): <https://www.youtube.com/watch?v=c4iQbC8Q-Hk>.
  - Narration is generated per shot, not as one read: `docs/submission/voiceover-sections.json` maps eight paragraphs to the shot windows, `pnpm voiceover:sections` writes one clip each to `docs/submission/voiceover/`, and the mux delays each clip to its start time with `adelay` + `amix`. Clip lengths 4.7 / 5.4 / 7.5 / 9.4 / 8.7 / 6.9 / 14.1 / 7.8s sit at 0 / 6 / 12 / 22 / 32 / 42 / 50 / 67s, so every clip ends inside its window and narration covers the full 77s.
  - Clips are level-matched with two-pass `loudnorm` (−16 LUFS, −1.5 dBTP, `linear=true` so timing is unchanged) and each ends with a 40 ms fade-out. Measured spread across clips is 0.6 dB; the tails were already near-silent, so the fade is a safety net at the joins rather than an audible change.
  - Outputs from a static ffmpeg 7.0.2 build (no system install): `wrapper-check-demo.mp4` (H.264 High@4.0, 1280×720, AAC stereo, faststart, 2.6 MiB) is the upload file; `wrapper-check-demo-narrated.webm` (VP9 + Opus, 10.2 MiB) is the archive cut; `wrapper-check-voiceover-timed.mp3` (77.27s) is the audio-only assembly. Verified: 77.240s, 1931 frames, speech at 1 / 7 / 26 / 43 / 52 / 70s, silence in the gaps and tail.
  - Upload to DoraHacks/YouTube remains a user action.
- [x] **R-10.6 (P0)** X post: DoraHacks link, demo video, `#BuildwithCMC`, positive about CMC API; save post URL
  - Posted: <https://x.com/wag_mii/status/2130005383288910232>. Final and pre-BUIDL copy is in `docs/SUBMISSION.md`.
- [x] **R-10.7 (P0)** DoraHacks BUIDL submission: repo URL, demo URL, video, endpoints list, API note, track = Real World Assets, X post URL
  - Submitted: <https://dorahacks.io/build/53624>. X post URL <https://x.com/wag_mii/status/2130005383288910232> and demo video <https://www.youtube.com/watch?v=c4iQbC8Q-Hk> pasted into the form.
- [x] **R-10.8 (P0)** Final secret scan of full git history; confirm repo is public
  - Full-history scan for the live key returns nothing; no fixture holds a key assignment; CI gitleaks green
- [x] **R-10.9 (P0)** Final pass on this ROADMAP and ARCHITECTURE.md section 11: every assumption confirmed or broken
  - ARCHITECTURE section 11 refreshed: A3, A6, A9, A12 closed with evidence

## Phase 11: Post-submission

- [ ] **R-11.1** Keep deployed app healthy on Basic tier through judging (10 to 25 Dec); monitor for blank pages
- [ ] **R-11.2** If a top-3 winner: plan use of the 12-month grant (starts the day the hackathon closes)
- [ ] **R-11.3** Revisit cut items (alerts, own API, issuer pages) and the "Will not do" list
- [ ] **R-11.4** Publish lessons learned and API feedback follow-ups

## Phase 12: Launch review remediation

- [x] **R-12.1 (P0)** Fixed the ranked code/security findings in `docs/reviews/2026-12-05-launch-review.md`: landing 5-minute revalidation, empty-env handling, HTTPS-only CMC base URL, `redirect: "error"`, 429 no-retry, empty-board fallback, API/asset rate floor, external URL allowlist, snapshot Zod validation and scoped tracing, security headers/CSP, CI SHA pinning and least privilege, pre-commit output, e2e network-failure fidelity, accurate evidence endpoints, and Dependabot
- [~] **R-12.2 (P0)** Complete the submission packet: demo video/recording and script, X post copy, BUIDL field-by-field copy, and the exact user actions for posting and submitting
  - Packet and captioned video are done; the X post and BUIDL submission remain user actions because they require the user's accounts.

## Phase 12 (continued): pre-launch audit

- [x] **R-12.3 (P0)** Worked through all 18 findings in `docs/reviews/2026-12-07-pre-launch-audit.md` in rank order. F-1 the snapshot flag enum now accepts `LOW_TURNOVER` and `CONCENTRATED_VENUE` (guarded by `satisfies readonly Flag[]` plus a regression test that parses the committed snapshot), F-2 the limiter keys on platform-set addresses and the last proxy hop, F-3 the matcher covers every route that can call `getBoard()`, F-4 the assembled divergence view is cached per slug, F-5 the bucket map drops its window instead of growing, F-6 `/api/v1/metrics` was deleted, F-7 the CSP was hardened (`object-src`, `frame-src`, `worker-src`, `manifest-src`, `upgrade-insecure-requests`) with the nonce deferred because it needs dynamic rendering, F-8 `prepare` installs the hook, F-9 last-good expires after 6h, F-10 unresolvable addresses are not bucketed together, F-11 the canary pins `tsx` on Node 22, F-12 the cut alerts workflow was deleted, F-13 the watchlist is Zod-parsed on read, F-14 one `hasKey()` source of truth, F-15 `/issuers` is ISR at 60s, F-16 the OpenAPI doc documents 404/429, F-17 the snapshot is traced into route bundles, F-18 the trailing `.env*` ignore rule was removed.
  - Decision: F-7 is a partial fix. A per-request nonce requires dynamic rendering, which would undo the CDN caching that keeps CMC credits down (F-3, F-4, F-15). With no HTML-injection sink in the app, hardening the policy and keeping `'unsafe-inline'` is the lower-risk trade. Revisit if a nonce-compatible Next release allows it on ISR routes.
  - Decision: F-6 resolved by deletion rather than gating. The counters remain on `/evidence`; a public, uncacheable endpoint that advertises degradation was not worth a token scheme.

- [x] **R-12.4 (P0)** Closed the post-audit gaps found on 2026-12-07: `/api/v1/version` plus a canary that fails on a deployment behind `main`, an empty board, a missing route or a missing CSP; `/api/v1/thresholds`; per-asset `asOf` in the board API; spread persistence on asset pages; issuer flagged-wrapper counts; real account credit usage on `/evidence` from a cached `/v1/key/info`; browser notifications for the watchlist; `RateLimit-*` headers; a stale-fallback warning past 48h; an OG card at `public/og.png`; a Scorecard workflow that no longer depends on the external results receiver; README documentation of `CACHE_TTL_MULTIPLIER` and Git-integration deploys.
  - Snapshot refreshed from live data: 80 assets, 78 with venues, `builtAt` 2026-12-07, and it now carries `LOW_TURNOVER` — the flag the pre-F-1 schema would have rejected, which confirms the fallback fix was load-bearing.
  - Decision: persistence is computed on the asset page from history already fetched, not baked into the snapshot. Baking it would have meant one v3 call per token for 453 wrappers before judging; the lazy path costs nothing.
  - Decision: Scorecard now uploads SARIF but does not publish to the external results receiver, which failed on every run with "error connecting". The README badge is the workflow status instead, so it always reflects reality.
  - Deploy state: production was four commits behind because Vercel never received a Git integration. Relinked by hand at `b63ecbc` (80 live assets, all routes 200, `/api/v1/version` reporting `main`/production) and `CACHE_TTL_MULTIPLIER=12` is set for Production. The Git integration was then connected in the Vercel dashboard, so a push to `main` now deploys; `.github/workflows/deploy.yml` stays as a fallback and remains skipped while `VERCEL_TOKEN` is unset.

## Follow-up candidates (status updated 2026-12-05)

None of these is part of the current submission. Value is judged against the product's core job:
make wrapper dispersion trustworthy and useful.

1. **Post-9 Dec Basic-tier canary** (critical, low effort): prepared via `scripts/canary.ts` and
   `.github/workflows/canary.yml`; execution waits on the 9 Dec reversion.
2. **Cross-wrapper spread history** (high, medium): partial — the asset chart plots the
   divergence series directly; the redundant `spreadSeries()` helper was removed as dead code
   (it had no production caller).
3. **Watchlist and threshold alerts** (high, high): partial — client-side watchlist at `/watchlist`
   with localStorage and per-asset toggle; no accounts or push delivery.
4. **Underlying reference benchmark** (high, blocked): blocked — no underlying price in CMC and
   D10 forbids a second source; documented limitation, no code.
5. **Liquidity and staleness quality layer** (medium-high, medium): done — `LOW_TURNOVER` and
   `CONCENTRATED_VENUE` flags wired into dispersion and board rows.
6. **Shareable research output** (medium, low-medium): partial — CSV/JSON export on the board;
   OG image generation still open.
7. **Public API contract** (medium, medium): done — `/api/v1/openapi` plus minimal spec.
8. **Cache and credit observability** (medium, low): done — per-instance counters in
   `src/lib/cache/metrics.ts`, exposed on `/evidence` only (the public `/api/v1/metrics` endpoint was later removed as an information leak).
9. **Issuer/wrapper detail** (medium, medium): partial — CMC exposes no chain/contract fields;
   issuer pages already list tokens and coverage.
10. **Accessibility and mobile polish** (low-medium, low): partial — reduced-motion and skip link;
    deeper keyboard review open.

---

## 3. Cut order (if behind)

1. Phase 9 alerts 2. Phase 6 JSON API 3. R-5.5 aggregate chart 4. R-5.8 issuer pages 5. R-5.4 and R-3.8 divergence history.
**Never cut:** degraded mode (R-4.2, R-4.3, R-4.8), `/methodology`, `/evidence`, domain tests, secret hygiene, Basic-tier rehearsal (R-8.3), the submission checklist.

## 4. Hard questions and the work they created

### What would break?
| Risk | Task(s) |
|---|---|
| Basic-tier reversion on 9 Dec during judging | R-8.3, R-8.4, R-8.5, R-11.1 |
| Strict schemas reject irregular token data | R-2.1, R-4.8 |
| Docs examples differ from production | R-1.1, R-2.8 |
| Serverless fan-out and timeouts | R-2.5 (batching), R-4.5 (lazy history) |
| Per-instance cache misses burn credits | R-4.1, R-4.7, R-8.6 |
| Track recommends market-pairs; may be refused on hackathon key or after 9 Dec | R-1.7, R-1.8 |
| Track names underlying comparison; we cannot do it, and may score lower on "interesting use" | R-5.11, R-10.3, D10 |
| Timezone, DST, holiday errors | R-3.6 |

### Edge cases (missing until handled)
| Edge case | Task |
|---|---|
| Per-chain duplicate wrappers | R-1.4, R-3.9 |
| Null volume or market cap; all tokens suspect | R-3.2, R-3.4 |
| Two-token assets (deviation mirrors spread) | R-3.4, R-5.3 |
| Structural asset types (treasuries, real estate) | R-3.5 |
| History gaps; split or multiplier discontinuities | R-3.8, R-5.4 |
| 403 beyond plan lookback | R-2.4, R-5.5 |
| Delisted tokens or inactive issuers | R-1.4 |

### Overengineered (to verify or delete)
| Suspect | Task |
|---|---|
| Volume-weighted reference vs plain median | R-3.3 |
| In-memory last-good cache | R-4.7 |
| Alert pipeline | Phase 9 (P2) |
| Contract-check script | R-2.8 (P1) |
| Holiday library vs static list | R-3.6 (static list) |
| Own JSON API | R-6.1 (P1) |
| External underlying-price source (rejected) | D10 |

## 5. Blockers and decisions log

| Date | Item | Status | Notes |
|---|---|---|---|
| 2026-12-04 | Wrappers are keyed on `crypto_id`; duplicates within an asset are dropped before counting (R-3.9) | Closed | 190/190 unique ids in the capture; dedupe is a guard, not a behaviour change |
| 2026-12-04 | Root `loading.tsx` made `notFound()` return HTTP 200, because the shell streams first | Closed | Skeletons moved into `(board)`, `issuers/(list)`, `methodology` and `evidence`; detail routes have none so 404 keeps its status |
| 2026-12-03 | Kill test (R-1.3) not yet run | Open | Decision gate for the whole idea |
| 2026-12-03 | Real credit limits unknown (Q2) | Open | R-1.2 |
| 2026-12-03 | DoraHacks page could not be fetched during research | Partly closed | Tracks tab text supplied by the user and checked: RWA weights match the global rubric (PRD section 8 updated). Q&A tab still unread (Q7) |
| 2026-12-03 | RWA track names underlying comparison and market pairs; plan cannot do the first and may not reach the second | Open | R-1.7, R-5.11, D10 |
| 2026-12-04 | Tracks and Q&A tabs return HTTP 405 to automated fetches, so per-track weights and Q&A answers are unread | Open | Q7, Q8 |
| 2026-12-04 | `pnpm` on this Linux host fails via the corepack shim (`ERR_VM_DYNAMIC_IMPORT_CALLBACK_MISSING`); works as `npx pnpm@9.15.0` | Workaround only | Environment issue, not a repo change; CI uses `pnpm/action-setup` |
| 2026-12-04 | **CMC API key was pasted into chat, so it is exposed** | **Open, P0** | Rotate in the CMC dashboard and update Vercel + `.env.local` (R-8.7). Never commit it; `.env.local` is git-ignored and chmod 600 |
| 2026-12-04 | A11 broken in part: docs shapes differ from production (`data.rwa_assets[]`, `rwa_id`, string `error_code`, object `about`) | Closed | Schemas rebuilt from captures; evidence in `docs/evidence/` |
| 2026-12-04 | Tracks and Q&A tabs still unreadable to automation (405) | Open | Q7, Q8; read by hand |

## 6. Changelog (newest first)

| Date | Change | Tasks | Credits used |
|---|---|---|---|
| 2026-12-08 | Added `tests/unit/health.test.ts` covering `GET /api/v1/health` (#13): asserts status 200, the exact top-level keys `status`/`key`/`board`, `key` as a boolean across no-key/`CMC_PRO_API_KEY`/legacy `CMC_API_KEY` states, and the four `board` metric fields fed by `recordBoardSource`/`resetMetrics`. Guards the contract monitors depend on so a rename fails here. Test-only change; `pnpm lint`, `typecheck`, `test` (141 pass) and `build` green. | R-12.4 | 0 |
| 2026-12-08 | Wave readiness housekeeping: aligned `package.json` with the Apache-2.0 `LICENSE`, added repository topics to all three org repos, stripped hardcoded point values from the 30 Wave issue bodies (the Drips dashboard sets points), and added one `good first issue` (Trivial) per repo: asset-identity#9, venue-context#10, wrapper-check#13. | R-12.4 | 0 |
| 2026-12-08 | Fresh-eyes simplification of the Stellar path: removed the test-only mapping-table injection seam, the unused `fetchHorizonAccount` helper and the unused `HorizonAccount` type. Tests now mock the mapping module, with a separate test pinning the production table empty. | M1 | 0 |
| 2026-12-08 | Hardened the deployed surface: Vercel WAF rate limit live at 300 req/min per IP across `/api`, `/board`, `/assets`, `/issuers` and `/evidence` (Hobby allows one rate-limit rule, so the routes share it); secret scanning and push protection enabled; branch protection re-applied with required `verify`, no force pushes, no deletions; canary dispatched and green; issues #1 and #4 closed as delivered. | R-12.3, R-12.4 | 0 |
| 2026-12-08 | Closed the remaining pre-Wave review findings: gitleaks OSS scan in CI, health endpoint reports key presence and board source, CSV formula neutralisation, Horizon identity reads cached for an hour and bounded to 2 s behind a Suspense boundary, `authImmutable` rendered, SECURITY.md points at private advisories, deploy workflow warns instead of skipping silently, ROADMAP changelog table repaired, dead Sites config and `.project-prep.json` suppressions removed, and the sample mapping moved into tests so production ships no unverified rows. | R-12.3, M1 | 0 |
| 2026-12-08 | Dropped the redundant `.env*` ignore rule that `vercel link` appended; it re-ignored `.env.example` and would hide future edits to the placeholder file. | R-12.4 | 0 |
| 2026-12-08 | Deploy drift closed: production was on `fb1db8f` while `main` was `2857861`, because the org repo had no `VERCEL_TOKEN` and `vercel git connect` returns 400 (the Vercel GitHub App is not installed on the `stellar-wrappers` org). Deployed `2857861` with the CLI and verified `/api/v1/version`; added a post-deploy step to `deploy.yml` that fails unless production reports the deployed SHA. **Blocker for auto-deploy:** grant the Vercel GitHub App access to the org, then `vercel git connect`. | R-12.4 | ~0 |
| 2026-12-08 | Fixed the Horizon clawback flag (`auth_clawback_enabled`, not `clawback_enabled`), added a captured USDC account fixture and mapper tests, hid the Stellar panel when no wrapper is mapped, and relabelled the subentry count. Hardened the request guard: only platform-written addresses key the limiter, plus an instance-wide ceiling that client-key churn cannot reset. | M1, R-12.3 | 0 |
| 2026-12-08 | Added a verified sample Stellar mapping (USDC / Circle issuer, checked against Horizon) and `tests/unit/stellar-identity.test.ts` covering mapping lookup, the mapped and unmapped service paths, and the mapped/unmapped render output. Review only otherwise: 24 ranked pre-Wave findings written up, no fixes applied. | M1, H1 | 0 |
| 2026-12-07 | Wired Stellar identity into the asset page (M1): per-wrapper home domain, trustlines (subentries), auth/clawback flags and explorer deep links via `src/lib/services/stellar.ts` + `src/components/StellarIdentity.tsx`; degrades to "unmapped" when no curated mapping or Horizon lookup fails. | M1, H1 | 0 |
| 2026-12-07 | Stellar Drips Wave prep: added `src/lib/stellar/client.ts` (read-only Horizon client, server-only, redacted errors, retry) and `src/lib/stellar/links.ts` (explorer deep links) plus unit tests; landed Stellar asset-identity library (Soroban SEP-41/57, retry, batch, links) and venue-context library. | H1, T2 | 0 |
| 2026-12-07 | Submitted the DoraHacks BUIDL (<https://dorahacks.io/build/53624>) with the demo video and X post URLs; added Demo video / X post / BUIDL links to the site footer so the live site links to all three. | R-10.7 | 0 |
| 2026-12-07 | Replaced the `[VIDEO_URL]` and `[X_POST_URL]` placeholders in `docs/SUBMISSION.md` with the live YouTube demo (<https://www.youtube.com/watch?v=c4iQbC8Q-Hk>) and X post (<https://x.com/wag_mii/status/2130005383288910232>); kept `[BUIDL_URL]` until the BUIDL is submitted. Mirrored both links in README and ROADMAP (R-10.5, R-10.6). | R-10.5, R-10.6 | 0 |
| 2026-12-07 | Fixed `docs/SUBMISSION.md` inconsistencies: upload instruction now names the MP4 (was the narrated WebM), corrected the narrated archive size to 10.2 MiB, and added the required "CoinMarketCap Message" field with ready-to-paste copy. Verified every DoraHacks required field is covered. | R-10.6, R-10.7 | 0 |
| 2026-12-07 | Replaced the plain black rectangle in the top-left navbar with the horizontal lockup: the 36×36 icon mark beside `WRAPPER/CHECK` inside one bordered box, rendered inline and saved as `public/lockup.svg`. Applied to the live site via the Git integration. | R-10.5 | 0 |
| 2026-12-07 | Connected the Vercel Git integration in the dashboard after `vercel git connect` was refused for lack of a GitHub app grant. Verified end to end by pushing a commit and confirming Vercel built that commit and `/api/v1/version` reported it. `Deploy` workflow kept as a fallback. | R-12.4 | ~0 |
| 2026-12-07 | Deployment repaired: production had no Git integration and was four commits behind, so it was deployed at `b63ecbc` and `CACHE_TTL_MULTIPLIER=12` was added to Production. Added `Deploy` workflow (enabled by a `VERCEL_TOKEN` secret, skipped without it), `/api/v1/version`, a semantic canary, `/api/v1/thresholds`, per-asset `asOf`, spread persistence, issuer flagged counts, account credit usage, watchlist notifications, rate-limit headers, stale-fallback warning, OG card and a green Scorecard. | R-12.4 | ~3 |
| 2026-12-07 | Closed the post-audit gaps: deploy-drift detection (`/api/v1/version` + semantic canary), `/api/v1/thresholds`, per-asset `asOf`, spread persistence, issuer flagged counts, account credit usage, watchlist notifications, rate-limit headers, stale-fallback warning, OG card, green Scorecard, README operations docs, and a refreshed snapshot. On the deploy side, Vercel was never connected to Git — production was four commits behind — so the project was linked and `CACHE_TTL_MULTIPLIER=12` set for production. | R-12.4 | ~3 |
| 2026-12-07 | Level-matched the eight voiceover clips with two-pass `loudnorm` to −16 LUFS / −1.5 dBTP (spread went from 1.3 dB by mean to 0.6 dB, durations unchanged via `linear=true`) and added a 40 ms fade-out per clip so the joins cannot pop. Re-muxed the WebM and encoded `wrapper-check-demo.mp4` (H.264 High@4.0, 1280×720, 25 fps, AAC 48 kHz stereo, `+faststart`, 2.6 MiB, 77.24s, `moov` before `mdat`). Removed the stale single-read MP3. | R-10.5 | 0 |
| 2026-12-07 | Re-timed the voiceover to run the full 77s: rewrote the narration as eight per-shot sections sized to their windows, added `scripts/generate-voiceover-sections.ts` and `pnpm voiceover:sections`, generated the clips, and placed each at its shot start with `adelay` + `amix`. The muxed `wrapper-check-demo-narrated.webm` now carries narration across the whole runtime (77.248s) with an audio-only assembly at `wrapper-check-voiceover-timed.mp3`. Verified per-section loudness: speech at 1/7/26/43/52/70s, silence in the gaps and tail. | R-10.5 | 0 |
| 2026-12-07 | Pushed `11cd8f1` (the 18 audit fixes) to `main`. Muxed the ElevenLabs MP3 over the silent demo with a static ffmpeg 7.0.2 build (no system install): `wrapper-check-demo-narrated.webm`, 77.248s, VP9 copied untouched, Opus mono. The single read was 49.8s against 77.2s of picture, which the per-shot regeneration above later fixed. | R-10.5 | 0 |
| 2026-12-07 | Fixed all 18 pre-launch audit findings in rank order: snapshot flag enum plus a parse regression test, spoof-proof rate-limit key, full route matcher, per-slug divergence caching, bounded bucket map, `/api/v1/metrics` removed, CSP hardened, `prepare` installs the secret hook, last-good expiry, no shared unknown bucket, pinned canary runner, cut alerts workflow deleted, validated watchlist store, single `hasKey()`, `/issuers` ISR, OpenAPI 404/429, snapshot tracing, and the `.gitignore` rule order. F-7 is partial by decision (nonce needs dynamic rendering). | R-12.3 | 0 |
| 2026-12-07 | Wrote a ranked pre-launch audit at `docs/reviews/2026-12-07-pre-launch-audit.md`: no auth, payments, or server-side user data exist, so the top risks are key custody and abuse of the metered upstream. 18 findings with file:line, impact and one-line fixes, plus the outstanding submission actions and three blocked items. No code changed. | R-12.3 | 0 |
| 2026-12-05 | Carried out the follow-ups: generated the ElevenLabs voiceover MP3 (fixed quoted env values and an invalid voice id), added liquidity/turnover and venue-concentration flags, a spread-history helper, CSV/JSON board export, a client-side watchlist, an OpenAPI endpoint, per-instance cache metrics, a Basic-tier canary script/workflow, reduced-motion and a skip link. Marked the blocked underlying-benchmark item as blocked. | R-11.3 | 0 |
| 2026-12-05 | Reviewed the follow-up commit with fresh eyes and simplified: removed dead code (`spreadSeries`, `recordUpstreamCall`, `upstreamCalls` metric), removed the pointless busy state in `ExportBoard`, typed the watchlist API response, moved the `LOW_TURNOVER` and `CONCENTRATED_VENUE` thresholds into config, fixed the canary's non-existent `/assets` route, and pinned the canary workflow actions. Lint, typecheck, 106 tests, build all green. | R-11.3 | 0 |
| 2026-12-05 | Final submission consistency pass: removed the stale commit hash, corrected the board refresh cost to 2 credits (`info` + `quotes/latest`), fixed both X variants to fit 280 weighted characters with real URLs, verified every packet link (DoraHacks returns 200 with a browser UA), confirmed the video at 77.2s / 1280×720 / 9.2 MiB, added the ElevenLabs narration script plus `pnpm voiceover` generator, and recorded ten ranked, unstarted follow-up candidates. The MP3 is pending a key | R-10.5, R-12.2 | 0 |
| 2026-12-05 | Recorded a captioned 77.2s demo at `docs/submission/wrapper-check-demo.webm` (live landing, board, GOLD detail, evidence, method, plus a key-removed snapshot run), added `docs/SUBMISSION.md` with video script, X copy and BUIDL fields, deployed `d32ffa9` to production, and verified live data, statuses, CSP/security headers and the 404. X posting and BUIDL submission are the only remaining user actions | R-10.5, R-10.6, R-10.7, R-12.2 | 0 |
| 2026-12-05 | Fixed the launch review findings: landing 5-minute revalidation, empty-env handling, HTTPS-only CMC base URL with redirect rejection, 429 no-retry, empty-board fallback, API/asset rate floor in `src/proxy.ts`, external URL allowlist, snapshot Zod validation and scoped tracing, security headers/CSP, CI SHA pinning and least privilege, pre-commit output, e2e network-failure fidelity, accurate `/evidence` endpoints, and Dependabot. Verified lint, typecheck, 106 tests, production build, and 6 Playwright tests | R-12.1 | 0 |
| 2026-12-05 | Added a read-only pre-launch review at `docs/reviews/2026-12-05-launch-review.md`. The build confirmed `/` is statically rendered despite its "live right now" copy, an empty `CMC_API_KEY` disables a valid `CMC_PRO_API_KEY`, and Turbopack warns that the snapshot path traces the whole project into server output. 17 ranked findings; no code fixes applied. Production dependency audit is clean | R-12.1 | 0 |
| 2026-12-04 | Split marketing from product: new landing page at `/` (hero, live proof numbers, example spreads, destinations, method, scope) and the board moved to `/board`, with nav, sort links, breadcrumbs, 404 and error CTAs repointed. Landing skeleton scoped to a `(landing)` route group (keeps 404 statuses honest). Lint ignores extended for `.open-next/`, `.wrangler/` and `freebuff-sites-build/`. Verified: lint 0 errors, typecheck, 100 unit tests, production build, and 6 Playwright smoke tests all green; no overflow at 390px/1280px | R-5.14 | ~1 |
| 2026-12-04 | Resilience and submission readiness: forced-snapshot and bad-key deployments both degrade cleanly (8 routes, no blank page), Basic-tier TTL rehearsal passed, 160-request load burst returned 100% 200 at 0 extra credits, pre-commit secret guard added and tested, snapshot refreshed (80 assets), full-history secret scan clean, ARCHITECTURE section 11 closed out. R-5.5 and Phase 9 cut with reasons | R-0.8, R-0.12, R-5.5, R-8.2 to R-8.7, R-9.1 to R-9.3, R-10.1, R-10.8, R-10.9 | ~6 |
| 2026-12-04 | Deployed live to Vercel at https://wrapper-check.vercel.app: linked project `wrapper-check`, stored `CMC_PRO_API_KEY` as a production Secret (piped from `.env.local`, never printed), production build ready in 1m. Verified live data on all six pages plus the JSON API, correct 404, and no key in served HTML | R-8.1 | ~4 |
| 2026-12-04 | CI on the first push was green (lint, typecheck, test, build plus gitleaks). Added the OpenSSF Scorecard workflow and both badges to the README. Tried a Freebuff Sites deployment: upload and publish succeeded but the Worker returned 502, so production was unpublished; hosting moved to Vercel. Sites preparation added `@opennextjs/cloudflare` and `wrangler` as devDependencies (deploy tooling only, no runtime dependency) | R-7.7, R-7.8, R-8.1 | 0 |
| 2026-12-04 | Mobile pass: replaced all four tables with stacked cards below `lg` (0 overflow at 390px on every route), fixed the half-width stat card and hid the desktop-only sort hint. Technical: upstream-failure matrix test, ESLint import boundaries for the domain layer, working `contract-check` (fixtures + `--live`), route loading/error/404 states with correct 404 statuses, cross-chain dedupe policy, underlying-venues panel, OG metadata, and a 4-test Playwright smoke suite. Snapshot rebuilt with venues (80 assets) | R-2.8, R-3.9, R-4.8, R-5.9 to R-5.13, R-7.4, R-7.6 | ~2 |
| 2026-12-04 | Guarded the sample seed against overwriting real data (extracted `isRealSnapshotFile`, tested), wired the 90-day per-token divergence chart from v3 history into asset pages (capped at 4 wrappers, per-token failure tolerated), and shipped a neo-brutalist redesign across every page and component | R-4.9, R-5.4, R-5.12 | ~8 |
| 2026-12-04 | Wired the real API: verified production shapes (`data.rwa_assets[]`, `rwa_id` params, string `error_code`, object `tradfi_markets.exchange`, id-keyed v3 history), rewrote schemas/endpoints/mappers, added 60s 429 wait and status-code checks. Kill test passed: 46 assets with 2+ liquid wrappers at $10k. Captured fixtures, built a live snapshot (80 assets) and captured evidence. `market-pairs` refused (403/1006) so R-1.8 is cut. Plan read: 450k credits/month, 600 req/min. Implemented domain, services, UI, JSON API and 75 tests | R-1.1 to R-1.7, R-2.1 to R-2.7, R-3.1 to R-3.8, R-4.1 to R-4.7, R-5.1 to R-5.3, R-5.6 to R-5.8, R-6.1, R-7.1 to R-7.3, R-7.5, R-10.2 to R-10.4 | ~40 |
| 2026-12-04 | Scaffolded the repo to match `project_structure.md`: moved PRD, ARCHITECTURE, ARCHITECTURE_ESSENTIALS and project_structure into `docs/` (all existing links already assumed `docs/`), added CLAUDE.md, Next 16 + Tailwind 4 + Vitest bootstrap, domain data models, CMC wire schemas (draft), config/env, layered stubs, component and page placeholders, 6 script stubs, CI workflows, tests/unit smoke test, docs/HACKATHON.md, METHODOLOGY.md and API_FEEDBACK.md drafts. Added R-0.13. | R-0.8, R-0.10 to R-0.13 | 0 |
| 2026-12-03 | Checked plan against Tracks tab: updated PRD (rubric wording, FR-11, scope, hard questions, Q6 and Q7), ARCHITECTURE (market-pairs row, A13, A14, D10, hard questions), ESSENTIALS, AGENTS rule 8, project_structure; added R-1.7, R-1.8, R-5.11 | R-1.7, R-1.8, R-5.11, R-10.3 | 0 |
| 2026-12-03 | Created PRD, ARCHITECTURE, ARCHITECTURE_ESSENTIALS, project_structure, AGENTS, CLAUDE, ROADMAP with hard-questions sections | R-0.1 to R-0.7 | 0 |

## 7. How to update this file (checklist for every contribution)

- [ ] Ticked or unticked the task IDs your change affects
- [ ] Added new tasks for anything discovered, including unresolved hard-question findings
- [ ] Updated the progress table counts
- [ ] Logged decisions, blockers, and assumption changes
- [ ] Added a Changelog row (date, summary, task IDs, credits spent)
- [ ] Bumped "Last updated"
