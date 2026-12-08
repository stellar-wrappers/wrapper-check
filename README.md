# wrapper-check

> Stellar copy — maintained under the `stellar-wrappers` organization. Compares tokenized wrappers of the same real-world asset using CoinMarketCap Pro API data, enriched with Stellar asset identity and venue context.

[![CI](https://github.com/stellar-wrappers/wrapper-check/actions/workflows/ci.yml/badge.svg)](https://github.com/stellar-wrappers/wrapper-check/actions/workflows/ci.yml)

Wrapper Check compares the tokenized **wrappers** of the same real-world asset — NVDAX vs
NVDAon, PAXG vs XAUt — using CoinMarketCap Pro API data. It reports **dispersion between
wrappers**, not arbitrage and not a premium to the underlying asset.

Maintained under the `stellar-wrappers` organization. Primary data source is the CoinMarketCap Pro API; Stellar enrichment (asset identity, venue context) is additive and degrade-graceful.

> A landing page at `/` introduces the idea and hands over to the board at `/board`. Board, asset
> detail (with a 90-day per-token divergence chart), issuer pages, methodology, evidence and the
> read-only JSON API render from `/v5/real-world-assets/*` plus
> `/v3/cryptocurrency/quotes/historical`. A committed snapshot (80 assets) is the fallback when CMC
> is down or the key is missing, and `pnpm seed:sample` refuses to overwrite real data. Remaining
> work: [`ROADMAP.md`](ROADMAP.md).

## Usage

Visit `/` for the landing page and `/board` for the dispersion board. Asset detail, issuers, methodology and evidence are linked from the nav.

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

**Deployment.** `main` is production, but a push here does **not** deploy yet. The Vercel
project is still connected to the personal mirror (`abercrombie04/wrapper-check`);
`vercel git connect` for this repository returns 400 because the Vercel GitHub App has no
access to the `stellar-wrappers` organization. Until that access is granted, use one of:

- grant the Vercel GitHub App access to the org, then run
  `vercel git connect https://github.com/stellar-wrappers/wrapper-check.git`; or
- add a classic token from <https://vercel.com/account/tokens> as the repository secret
  `VERCEL_TOKEN`, with `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` as repository variables, so
  `.github/workflows/deploy.yml` can deploy.

Without either, `deploy.yml` logs a warning annotation and skips, and production changes only
when deployed from the CLI:

```bash
npx vercel deploy --prod -b NEXT_PUBLIC_COMMIT_SHA=$(git rev-parse HEAD)
```

`/api/v1/version` reports the deployed commit, and `deploy.yml` fails unless production reports
the SHA it deployed. `.github/workflows/canary.yml` is scheduled every six hours and fails when
production is behind `main`, the board is empty, a public route 404s, or the CSP is missing;
confirm it is running with `gh run list --workflow canary.yml`.

Production environment variables:

| Name | Value | Why |
|---|---|---|
| `CMC_PRO_API_KEY` | CMC Pro key | Server-only; never in the client bundle |
| `CACHE_TTL_MULTIPLIER` | `12` after 2026-12-09 | Stretches every upstream TTL once the key reverts to Basic, so judge traffic cannot exhaust credits |

```bash
npx vercel env add CACHE_TTL_MULTIPLIER production   # 12
npx vercel deploy --prod
```

A full board refresh is 2 credits (map is free); see ARCHITECTURE section 8.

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
[`docs/METHODOLOGY.md`](docs/METHODOLOGY.md), [`docs/API_FEEDBACK.md`](docs/API_FEEDBACK.md).

Organization docs site: <https://stellar-wrappers.github.io/>.

## Disclaimer

Informational only. Not financial advice. A price gap between wrappers is not necessarily an
opportunity. Verify details with the issuer before transacting.
