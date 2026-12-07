# wrapper-check

> Stellar copy — maintained under the `stellar-wrappers` organization. Compares tokenized wrappers of the same real-world asset using CoinMarketCap Pro API data, enriched with Stellar asset identity and venue context.

[![CI](https://github.com/wagmiiii/wrapper-check/actions/workflows/ci.yml/badge.svg)](https://github.com/wagmiiii/wrapper-check/actions/workflows/ci.yml)
[![Scorecard](https://github.com/wagmiiii/wrapper-check/actions/workflows/scorecard.yml/badge.svg)](https://github.com/wagmiiii/wrapper-check/actions/workflows/scorecard.yml)

Wrapper Check compares the tokenized **wrappers** of the same real-world asset — NVDAX vs
NVDAon, PAXG vs XAUt — using CoinMarketCap Pro API data. It reports **dispersion between
wrappers**, not arbitrage and not a premium to the underlying asset.

Built for the **Build with CMC: API Hackathon Round 2**, track: **Real World Assets**.
Hackathon brief and rules captured in [`docs/HACKATHON.md`](docs/HACKATHON.md).

> Status: Stellar-focused fork of Wrapper Check. Primary data source remains the CoinMarketCap Pro API; Stellar enrichment (asset identity, venue context) is additive and degrade-graceful.
> A landing page at `/` introduces the idea and hands over to the board at `/board`. Board, asset
> detail (with a 90-day per-token divergence chart), issuer pages, methodology, evidence and the
> read-only JSON API render from `/v5/real-world-assets/*` plus
> `/v3/cryptocurrency/quotes/historical`. A committed snapshot (80 assets) is the fallback when CMC
> is down or the key is missing, and `pnpm seed:sample` refuses to overwrite real data. Remaining
> work: [`ROADMAP.md`](ROADMAP.md).
>
> Demo video: [`docs/submission/wrapper-check-demo.mp4`](docs/submission/wrapper-check-demo.mp4)
> (77.2s, 1280×720, narrated, captioned). YouTube (Unlisted):
> <https://www.youtube.com/watch?v=c4iQbC8Q-Hk>. X post:
> <https://x.com/wag_mii/status/2130005383288910232>. Submission packet:
> [`docs/SUBMISSION.md`](docs/SUBMISSION.md).

## Run locally

```bash
pnpm install
cp .env.example .env.local   # then set CMC_PRO_API_KEY (same key as CMC_API_KEY, if you prefer)
pnpm dev
```

`.env.local` is git-ignored. The key is read server-side only and sent as the
`X-CMC_PRO_API_KEY` header.

Useful data scripts (they cost credits; each is deliberate, never polled):

```bash
pnpm kill-test          # viability gate: assets with 2+ liquid wrappers
pnpm capture:fixtures   # redacted real responses into fixtures/cmc
pnpm build:snapshot     # refresh the committed fallback from live data
pnpm seed:sample        # no-key sample snapshot; refuses if a real one is committed
```

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

Other scripts: `pnpm test:e2e`, `pnpm contract-check`, `pnpm capture:evidence`, and
`pnpm voiceover` (ElevenLabs narration; set `ELEVENLABS_API_KEY` in `.env.local`).

## Deploy

The site runs on Vercel as a normal Next.js app (GitHub Pages is not an option: the board is
server-rendered and calls CMC with a server-only key).

```bash
npx vercel link --project wrapper-check
npx vercel env add CMC_PRO_API_KEY production   # paste the key when prompted
npx vercel deploy --prod
```

The key is stored as a Vercel secret and never reaches the browser bundle. Without it the app
still builds and serves the committed snapshot, labelled `Snapshot fallback`.

**Deployment.** `main` is production. The Vercel project is connected to this repository, so a
push to `main` is the deploy; there is no manual step. If the connection is ever removed,
`.github/workflows/deploy.yml` can take over once a classic token from
<https://vercel.com/account/tokens> is stored as the repository secret `VERCEL_TOKEN`
(`VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` are already set as repository variables). Until that
secret exists the workflow logs a notice and skips cleanly, so `main` never goes red for it.

`/api/v1/version` reports the deployed commit. `.github/workflows/canary.yml` probes production
every six hours and fails when production is behind `main`, the board is empty, a public route
404s, or the CSP is missing.

Production environment variables:

| Name | Value | Why |
|---|---|---|
| `CMC_PRO_API_KEY` | CMC Pro key | Server-only; never in the client bundle |
| `CACHE_TTL_MULTIPLIER` | `12` after 2026-12-09 | Stretches every upstream TTL once the key reverts to Basic, so judge traffic cannot exhaust credits |

```bash
npx vercel env add CACHE_TTL_MULTIPLIER production   # 12
npx vercel deploy --prod
```

After 9 Dec 2026 the hackathon key reverts to Basic. Without `CACHE_TTL_MULTIPLIER` the board
re-requests quotes every five minutes; with it, roughly every hour. The fallback chain is unchanged,
and the Basic plan's real limits stay unverified (ARCHITECTURE section 11, A7), so the safe setting
is the one that spends least.

API budget on the hackathon Startup key: 450,000 credits/month, 600 requests/minute. A full
board refresh is 2 credits (map is free); see ARCHITECTURE section 8.

## Routes

The landing page and the capability are deliberately separate: `/` explains the idea and hands
over to `/board`, which is the data view.

| Route | What it is |
|---|---|
| `/` | Landing page: the pitch, live proof numbers and the way in (no data tables) |
| `/board` | Dispersion board (FR-1): sortable, filterable, mobile card list |
| `/assets/[slug]` | One asset: wrapper comparison, venues, 90-day divergence chart |
| `/issuers`, `/issuers/[id]` | Issuer rollups (FR-6) |
| `/watchlist` | Browser-only watchlist with threshold alerts (no account, no server state) |
| `/methodology`, `/evidence` | Formulas and thresholds; endpoints, credits and freshness |
| `/api/v1/board`, `/api/v1/assets/[slug]` | Read-only JSON API (FR-8) |
| `/api/v1/thresholds`, `/api/v1/version` | Machine-readable thresholds; the deployed commit |

## Rules the code follows

- The browser never calls CMC. The key is server-side only (`src/lib/env.ts`, `src/lib/cmc`).
- Domain logic in `src/lib/domain` is pure: no `fetch`, no env, no `Date.now()`.
- Key on `rwaId`; `issuerId` is a hex string.
- Upstream failure degrades to cache, then to the committed snapshot. The UI shows freshness.
- Public API and asset routes have a per-instance rate floor in `src/proxy.ts`; add a Vercel WAF
  rule for a system-wide limit.

## Endpoints used

| Endpoint | Purpose |
|---|---|
| `GET /v5/real-world-assets/map` | Universe of RWA ids (0 credits) |
| `GET /v5/real-world-assets/info` | Metadata, primary exchange |
| `GET /v5/real-world-assets/quotes/latest` | Core call: aggregate quote plus `tokens[]` (params: `rwa_id`) |
| `GET /v3/cryptocurrency/quotes/historical` | Per-token history by `crypto_id` |

The app calls only those four endpoints. Additional typed wrappers (`assets/list`, aggregate
`quotes/historical`, issuer list/detail, key info) exist for fixtures and contract checks, but no
page calls them.

## Layout

See [`docs/project_structure.md`](docs/project_structure.md). Docs index:
[`docs/PRD.md`](docs/PRD.md), [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md),
[`docs/ARCHITECTURE_ESSENTIALS.md`](docs/ARCHITECTURE_ESSENTIALS.md),
[`docs/METHODOLOGY.md`](docs/METHODOLOGY.md), [`docs/API_FEEDBACK.md`](docs/API_FEEDBACK.md),
[`docs/SUBMISSION.md`](docs/SUBMISSION.md).

## Disclaimer

Informational only. Not financial advice. A price gap between wrappers is not necessarily an
opportunity. Verify details with the issuer before transacting.
