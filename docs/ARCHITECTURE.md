# ARCHITECTURE: Wrapper Check

> **Living-doc rule:** Any contribution (code, config, docs, dependencies) MUST update `ROADMAP.md` in the same change: tick or untick items, add newly discovered work, and bump the "Last updated" line. A change that does not touch `ROADMAP.md` is incomplete.
>
> Agents: read `ARCHITECTURE_ESSENTIALS.md` first. Open this file only for the section you need.

Status: Draft v1 | Last updated: 2026-12-04

---

## 1. Goals and constraints

**Goal:** compare tokenized wrappers of the same real-world asset using CMC Pro API data, reliably, on a small credit budget.

**Hard constraints**
- API key stays server-side. Never in the repo, logs, client bundle, or fixtures.
- Event access (Startup tier) ends at submission close, **9 Dec 2026 23:59 UTC**, and reverts to Basic. Judging runs 10 to 25 Dec. The deployed app must work on Basic.
- `/v5/real-world-assets/market-pairs/list` is gated to Growth and above in the docs plan table. The Tracks tab nevertheless lists it as a useful RWA endpoint, so probe it with the hackathon key (R-1.7) before treating it as unavailable. We do not depend on it, and anything built on it must be snapshot-served after 9 Dec.
- No database. No user accounts.

## 2. Tech stack

| Concern | Choice | Why | Rejected |
|---|---|---|---|
| Language | TypeScript (strict) | Types for API payloads, one language end to end | Python (two deployments for UI) |
| Framework | Next.js (App Router), latest stable at bootstrap | Server routes keep the key private; built-in caching; one deploy | FastAPI + SPA, Streamlit |
| Hosting | Vercel (Hobby) | Public URL with minimal setup | Self-hosting |
| Styling | Tailwind CSS | Fast, no component library to learn | shadcn, MUI |
| Charts | Recharts | Simple line charts, React-native | D3 (too much code), Chart.js |
| Validation | Zod | Runtime validation of CMC responses | Hand-rolled guards |
| Tests | Vitest (unit, integration), Playwright (one smoke e2e) | Fast, TS-native | Jest |
| Package manager | pnpm | Fast, strict | npm, yarn |
| CI | GitHub Actions | Free for public repos | Others |
| Alerts (P2) | GitHub Actions cron + Telegram Bot API + Upstash Redis REST | Avoids Vercel cron limits (A9) | Vercel cron, own server |

Pin exact versions via the lockfile at bootstrap. Do not upgrade major versions mid-project.

## 3. System overview

```
Browser ──► Next.js pages (RSC) ──► services ──► CMC client ──► CMC Pro API
                    │                    │            │
                    │                    ▼            ▼
                    │               domain (pure)   cache (Next fetch cache + in-memory last-good)
                    ▼                                  │
              /api/v1/* (thin)                         ▼
                                                 fixtures/snapshot (fallback)

GitHub Actions (cron, P2) ──► scripts/alert-check.ts ──► Telegram
```

Layers (dependencies point downward only):

1. **UI** (`src/app`, `src/components`): rendering only. No business logic. No direct CMC access.
2. **Services** (`src/lib/services`): orchestrate client calls, caching, and domain functions. Return view-model DTOs.
3. **Domain** (`src/lib/domain`): pure functions on plain types. No I/O, no `fetch`, no env access, no `Date.now()` (time is injected).
4. **CMC client** (`src/lib/cmc`): the only code that talks to CMC. Validates with Zod, tracks credits, retries, normalises errors.
5. **Cache / fallback** (`src/lib/cache`, `fixtures/`): last-good values and static snapshot.

## 4. CMC endpoints used

| Endpoint | Purpose | Credit cost (per docs) | Min plan |
|---|---|---|---|
| `GET /v5/real-world-assets/map` | Universe of RWA ids, `has_tokens`, type, rank | 0 | Basic |
| `GET /v5/real-world-assets/info` | Metadata incl. `primary_exchange` (for session logic) | 1 per 250 assets | Basic |
| `GET /v5/real-world-assets/assets/list` | Ranked list with tokenized aggregates | 1 per 250 assets | Basic |
| `GET /v5/real-world-assets/quotes/latest` | **Core call.** Aggregate quote plus `tokens[]` (price, mcap, volume, issuer) and `tradfi_markets` | 1 per 250 assets | Basic |
| `GET /v5/real-world-assets/quotes/historical` | Aggregate history (asset-level chart) | 1 per 100 data points | Basic (limited lookback) |
| `GET /v5/real-world-assets/issuers/list` | Issuer list with token counts | 1 per request | Basic |
| `GET /v5/real-world-assets/issuers` | One issuer with linked tokens | 1 per request | Basic |
| `GET /v3/cryptocurrency/quotes/historical` | Per-token history by `crypto_id` for divergence chart | Verify (A5) | Verify |
| Key info utility | Read plan limits and credits used | Verify | Basic |
| `GET /v5/real-world-assets/market-pairs/list` | Not used by default. Probe once (R-1.7); optional "where each wrapper trades" panel (R-1.8) | Verify | Growth+ per docs (A13) |

Do not use `convert` beyond the default (USD) because each extra currency costs a credit.

## 5. Data models

TypeScript types live in `src/lib/domain/types.ts`. CMC wire types live in `src/lib/cmc/schemas.ts` (Zod) and are mapped to domain types at the client boundary. Domain code never sees wire types.

```ts
type AssetType = "stock" | "commodity" | "currency" | "government_security" | "etf" | "real_estate";

interface RwaAsset {
  rwaId: number;            // stable key. Never key on symbol.
  slug: string;
  symbol: string;
  name: string;
  assetType: AssetType;
  rank: number | null;
  primaryExchange: string | null;   // from /info
}

interface WrapperToken {
  cryptoId: number;
  symbol: string;
  name: string;
  issuerId: string | null;          // 24-char hex string, NOT a number
  issuerName: string | null;
  priceUsd: number | null;
  marketCapUsd: number | null;
  volume24hUsd: number | null;
}

type Flag =
  | "OUTSIDE_SESSION" | "LOW_LIQUIDITY" | "SUSPECT_PRICE"
  | "STRUCTURAL" | "SINGLE_WRAPPER" | "STALE" | "UNKNOWN_SESSION";

interface WrapperMetrics {
  token: WrapperToken;
  deviationBps: number | null;      // vs reference; null if excluded
  turnover: number | null;          // volume / mcap
  included: boolean;                // counted in reference and spread
  flags: Flag[];
}

interface DispersionSnapshot {
  rwaId: number;
  asOf: string;                     // ISO, from CMC asset-level last_updated
  fetchedAt: string;                // ISO, when we got it
  referencePriceUsd: number | null;
  spreadBps: number | null;
  wrappers: WrapperMetrics[];
  assetFlags: Flag[];
}

interface IssuerScore {
  issuerId: string;
  name: string;
  tokenCount: number;
  totalTokenizedMarketCapUsd: number;
  shareOfTotalMarketCap: number;    // 0..1
  assetsCovered: number;
}

interface DivergencePoint {
  t: string;                        // ISO, on the crypto-historical daily grid
  spreadBps: number | null;
  perToken: Record<number, number>; // cryptoId -> priceUsd
}

interface Freshness {
  source: "live" | "cache" | "snapshot";
  asOf: string;
  ageSeconds: number;
}
```

Every service response is wrapped: `{ data, freshness }`. The UI must render `freshness`.

## 6. Metric definitions (authoritative)

Inputs: one `RwaAsset` and its `WrapperToken[]` from `quotes/latest`. Config in `src/lib/config.ts`.

1. **Eligibility.** A token is *usable* if `priceUsd > 0`. A usable token is *liquid* if `volume24hUsd >= MIN_VOLUME_USD` (default 10,000 USD, a guess, tune from real data).
2. **Suspect price.** Among usable tokens, compute the median price. A token with `|price / median - 1| > SUSPECT_THRESHOLD` (default 10%, a guess) is `SUSPECT_PRICE` and excluded from reference and spread. (Catches decimals errors, splits, multiplier tokens.)
3. **Reference price.** Volume-weighted mean over *liquid, non-suspect* tokens. If fewer than 2 such tokens: no reference, no spread, asset flagged `LOW_LIQUIDITY`.
4. **Deviation (bps).** `(price / reference - 1) * 10_000` for included tokens. For two-wrapper assets the UI shows spread only (deviations mirror each other).
5. **Spread (bps).** `(max - min) / min * 10_000` over included tokens.
6. **Turnover.** `volume24hUsd / marketCapUsd`; null if market cap is null or <= 0.
7. **STRUCTURAL.** Asset type is `government_security` or `real_estate` (value-accruing instruments): cross-token price gaps are expected. Shown, never alerted on.
8. **SESSION flags.** For `stock` and `etf` with a known US `primaryExchange`: `OUTSIDE_SESSION` when outside 09:30 to 16:00 America/New_York on a trading day (NYSE holiday calendar, bundled static list). Unknown exchange: `UNKNOWN_SESSION`. Commodities and currencies: no session flag in v1.
9. **STALE.** Asset-level `asOf` older than `STALE_AFTER_SECONDS` (default 900).
10. **SINGLE_WRAPPER.** Only one token. Excluded from the board.
11. **Alert rule (P2).** Spread >= `ALERT_SPREAD_BPS` for `ALERT_CONSECUTIVE` polls (default 3), asset not `STRUCTURAL`, not `OUTSIDE_SESSION`, at least 2 included wrappers. Dedupe with a cooldown.

All thresholds are config, with defaults documented in METHODOLOGY.md. Domain functions take config as a parameter so tests can vary it.

### Divergence history (design decision)

Per-token history comes from `/v3/cryptocurrency/quotes/historical` using each token's `crypto_id`, all on **one** UTC daily grid. We do **not** mix in the RWA aggregate history for divergence, because RWA daily periods start at midnight New York time for stocks and 00:00 UTC for commodities, so the grids differ. The RWA aggregate history is used only for the separate asset-level chart (FR-7).

## 7. Caching and resilience

| Data | Upstream TTL (docs) | Our revalidate | Fallback |
|---|---|---|---|
| `map`, `info`, `issuers*` | 30 s | 1 h | snapshot |
| `quotes/latest`, `assets/list` | 60 s | 5 min (adjustable) | last-good, then snapshot |
| `quotes/historical` (RWA and crypto) | 5 min | 6 h | snapshot |

Rules:
- Server-only fetching. Single-flight: concurrent requests for the same key share one upstream call.
- On upstream error, 403 plan-limit, or 429: serve last-good from memory; if none, serve the committed snapshot in `fixtures/snapshot/`. Set `freshness.source` accordingly. Never throw to the UI for upstream failure.
- Retries: at most 2, exponential backoff with jitter, only on 5xx and transport failures. A 429 degrades immediately so a request cannot sleep past the serverless limit. No retry on 4xx.
- After 9 Dec (Basic tier): raise TTLs via env (`CACHE_TTL_MULTIPLIER`), and refresh the committed snapshot before submission.
- Memory caching on serverless is per instance and not durable. Treat it as a best-effort optimisation, never as correctness.

## 8. Credit budget (measured 2026-12-04)

Plan on the hackathon key, read from `/v1/key/info`: **450,000 credits/month**, **600
requests/minute**, monthly reset on the 1st. Q2 is answered.

| Operation | Calls | Credits per refresh |
|---|---|---|
| Universe (`map`, 91 tokenized assets) | 1 | 0 |
| `info` for all asset ids, 250 per call | ceil(91/250) = 1 | 1 |
| `quotes/latest` for all ids, 250 per call | 1 | 1 |
| Issuers list plus detail per issuer | 1 + 24 | 25 |
| Divergence history, per token, daily | K * tokens | ~1 per call (A5) |
| Asset aggregate history, 90 daily points | 1 per asset | 1 per 100 points |

Board refresh cost is 2 credits (map is free). At the 5-minute TTL that is 288 refreshes/day,
about 576 credits/day, comfortably inside 450k/month. Issuer pages add 25 credits per cold
refresh and are cached for an hour. The snapshot build costs one full refresh (2 credits plus
history when enabled).

After 9 Dec the key reverts to Basic: raise `CACHE_TTL_MULTIPLIER` (R-8.4) instead of adding
calls, and keep serving the committed snapshot if limits bite. Alerting (P2) must fit inside
whatever remains; its 30-minute cron at 2 credits/poll would cost ~2,900/day, which is the main
reason it stays cut.

## 9. Security and key handling

- `CMC_API_KEY` only in Vercel env and local `.env.local`. `.env.example` has placeholders.
- `src/lib/env.ts` validates env with Zod at startup and imports `server-only`.
- CMC client redacts the key from logs and error messages (never log full request headers or URLs with credentials).
- Fixture capture script strips headers and any key-like strings; CI runs a secret scan (gitleaks or equivalent).
- If a key was ever committed, rotate it and treat the history as compromised. (Hackathon rules say this counts against code quality.)

## 10. Testing strategy

- **Domain (unit):** table-driven tests with recorded fixtures plus hand-built edge cases (null volume, single token, outlier, two-token asset, holiday, structural types). Target 90%+ line coverage on `src/lib/domain`.
- **CMC client (integration, mocked):** schema parse of every fixture; error mapping; retry behaviour; credit accounting.
- **Services:** fallback order (live, cache, snapshot) with injected failures.
- **E2E (one smoke test):** board loads from snapshot with CMC mocked as down.
- **Contract guard:** a script that fetches live responses and diffs shape against schemas (run manually, not in CI, to save credits).

## 11. Assumptions and verification status

All rows verified on 2026-12-04 unless noted. Evidence: `docs/evidence/2026-12-04-rwa-quotes-latest.md`.

| ID | Assumption | Status | Evidence |
|---|---|---|---|
| A1 | All RWA endpoints except `market-pairs` work on Startup | Confirmed | map, info, assets/list, quotes/latest, quotes/historical, issuers/list, issuers all 200 |
| A2 | Event access reverts to Basic at close | Confirmed by rules | Hackathon rules text |
| A3 | Basic can call map, info, list, quotes latest, issuers; historical has shorter lookback | Failure modes confirmed | Startup calls work. On a preview deployment with a bad key and `CACHE_TTL_MULTIPLIER=12`, all 8 routes rendered with the snapshot (R-8.3). Basic's actual lookback stays unobservable until 9 Dec |
| A4 | `tokens[]` has no per-token update time and the API gives no underlying price | Confirmed | Token keys are symbol, name, price, crypto_id, issuer_id, issuer_name, market_cap, volume_24h |
| A5 | `/v3/cryptocurrency/quotes/historical` accepts `crypto_id`, daily grid at 00:00 UTC | Confirmed | 200 with `id=36992`; `data` keyed by id string; points at 00:00Z |
| A6 | Same wrapper on multiple chains = separate `crypto_id`s | Closed | One `crypto_id` per token in the capture (190/190 unique); wrappers deduplicated by id regardless (R-3.9) |
| A7 | Startup/Basic credit and rate limits | Confirmed (Startup) | 450,000 credits/month, 600 req/min via `/v1/key/info` |
| A8 | At least ~15 assets have two or more liquid wrappers | Confirmed | Kill test: 46 assets at the $10k floor, 80 with 2+ wrappers |
| A9 | Vercel Hobby cron is limited to daily runs | Closed | Alerts cut with Phase 9; no cron is used |
| A10 | CMC JS/TS SDK is usable; else plain `fetch` | Decided | Plain `fetch` with Zod: one dependency fewer, batching and redaction under our control |
| A11 | Docs example values mirror production response shapes | **Broken in part** | Real shapes differ: `data.rwa_assets[]`, `rwa_id` params, string `error_code`, object `about`. Schemas now built from captures |
| A12 | Next.js fetch cache plus single-flight is sufficient on Vercel | Confirmed | 160 requests at concurrency 15-20 on production: 100% HTTP 200 and CMC month usage unchanged (delta 0 credits). Cold-cache cost stays at ~2 credits for the board, ~4 for one asset's history |
| A13 | `market-pairs/list` is not callable on the hackathon Startup key, although the Tracks tab recommends it | Confirmed | HTTP 403, `error_code "1006"` |
| A14 | No RWA endpoint gives the underlying asset's price (only `tradfi_markets` venue and ticker links) | Confirmed | `tradfi_markets[]` = exchange object, ticker, market_url |

Update this table when an assumption is confirmed or broken, and update `ROADMAP.md` accordingly.

## 12. Architecture decision log

| ID | Decision | Reason | Revisit if |
|---|---|---|---|
| D1 | No database | Data is derivable from CMC on demand; fewer moving parts | We need persisted alert history |
| D2 | Key on `rwa_id`, never symbol | Docs recommend it as the stable identifier | n/a |
| D3 | Pure domain layer with injected time and config | Testability | n/a |
| D4 | Dispersion, not arbitrage or premium | No underlying price in API (A4) | CMC adds one |
| D5 | Divergence history from per-token crypto history on one grid | Avoids mismatched RWA grids | A5 fails |
| D6 | Snapshot fallback committed to repo | Survives Basic-tier reversion and outages | n/a |
| D7 | Alerts via GitHub Actions, not Vercel cron | A9 | A9 is false |
| D8 | USD only | Saves credits, simplifies UI | n/a |
| D9 | No composite issuer score | Not defensible with available data | n/a |
| D10 | No external source for the underlying's price in v1 | Breaks "runs on CMC data"; adds key, licensing, rate limits; stale outside market hours | A14 is false, or P0 and P1 are done with time to spare |

## 13. Hard questions

### 13.1 What would break?
1. **Basic-tier reversion on 9 Dec.** Lower limits plus judge traffic. Mitigations: long TTLs, snapshot, no client calls, single-flight.
2. **Strict schemas vs irregular data.** One null field rejecting an entire response blanks the board. Mitigation: parse per token with `safeParse`, quarantine failures, log counts, render the rest.
3. **Docs examples do not match production** (the examples carry inconsistent timestamps, so treat shapes with caution). Mitigation: A11 contract guard; record real fixtures on day 1 and trust those over docs.
4. **Serverless cold starts and fan-out.** Fetching many assets or per-token histories sequentially can exceed function time limits. Mitigation: batch ids (250 per call), limit history to top K assets, fetch history lazily on the asset page only.
5. **In-memory cache is per instance.** Cache hit rates may be lower than expected, burning credits. Mitigation: rely on Next fetch cache; measure upstream calls in a load test (A12); snapshot as the floor.
6. **Time handling.** DST changes, NYSE holidays, injected-clock mistakes make session flags wrong. Mitigation: IANA timezone via `Intl`, bundled holiday list for the submission window, tests with fixed instants.
7. **Features that depend on market-pairs.** If the probe succeeds on the Startup key, the panel stops working after 9 Dec. Mitigation: snapshot-only data for that panel, labelled with its date.

### 13.2 What edge cases are we missing?
- Per-chain duplicates of one wrapper (Q1): **decided 2026-12-04.** Wrappers are keyed on `crypto_id` and deduplicated within an asset (`toWrapperTokens`). The capture had 190 tokens with 190 unique ids, so CMC currently returns one id per token regardless of chain; a repeated id is the same wrapper echoed, never a second chain, and counting it twice would inflate the wrapper count and the tokenized cap.
- Tokens with price but `null` volume or market cap: excluded from reference, still shown with flag.
- All tokens suspect (median itself wrong): asset shown with `SUSPECT_PRICE`, no spread.
- Two tokens only: single spread number, deviation hidden.
- Delisted or inactive issuer tokens still returned: need `active` handling for issuers (list endpoint has an `active` filter).
- Historical gaps: RWA endpoint skips empty periods, so series may be shorter than requested. Chart must handle gaps without interpolating silently.
- Stock splits or multiplier-token mechanics producing history discontinuities: label chart caveat; do not "fix" silently.
- Requests beyond plan lookback return 403 (error code 1014 per docs): treat as degraded, not fatal.
- Asset slug or rank changes between snapshot and live: key on `rwa_id`.
- Timestamp grids differ between RWA and crypto histories (see section 6).
- Very large or tiny numbers in formatting; negative or zero prices; NaN propagation.
- Concurrent revalidations returning different `asOf` values on one page.
- `tradfi_markets` may be empty or list several venues for one asset; FR-11 must render zero, one, or many.
- Market pairs (if used): pagination, duplicate pairs across chains, and venue prices that differ from token-level prices.

### 13.3 What is overengineered?
- **Reference price machinery.** A volume-weighted mean with outlier quarantine could be replaced by the median alone. Keep the weighted mean only if tests on real data show the median misbehaves. Decide after the kill test.
- **Memory last-good cache.** On serverless it is flaky. The committed snapshot plus Next fetch cache may be enough. Keep only if measured to help (A12).
- **Alert pipeline** (Actions, Telegram, Redis). P2 and first to cut.
- **Contract guard script.** Useful, but only if time allows after core fixtures exist.
- **Holiday calendar library.** A short static list covering the demo window is enough for v1.
- **Own JSON API (FR-8).** Cheap only if it reuses services as is; drop if it needs separate logic.
- **External underlying-price source.** Tempting because the track names it, rejected in D10. Revisit only with P0 and P1 complete.
