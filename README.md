# wrapper-check

Wrapper Check compares the tokenized **wrappers** of the same real-world asset — NVDAX vs
NVDAon, PAXG vs XAUt — using CoinMarketCap Pro API data. It reports **dispersion between
wrappers**, not arbitrage and not a premium to the underlying asset.

Built for the **Build with CMC: API Hackathon Round 2**, track: **Real World Assets**.
Hackathon brief and rules captured in [`docs/HACKATHON.md`](docs/HACKATHON.md).

> Status: **scaffolding.** Folders, data models and stubs exist; features land per
> [`ROADMAP.md`](ROADMAP.md). Nothing is deployed yet.

## Run locally

```bash
pnpm install
cp .env.example .env.local   # then set CMC_API_KEY
pnpm dev
```

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

Other scripts: `pnpm test:e2e`, `pnpm kill-test`, `pnpm capture:fixtures`,
`pnpm build:snapshot`, `pnpm contract-check`. Scripts that call CMC cost credits; run them
deliberately, never in a loop.

## Rules the code follows

- The browser never calls CMC. The key is server-side only (`src/lib/env.ts`, `src/lib/cmc`).
- Domain logic in `src/lib/domain` is pure: no `fetch`, no env, no `Date.now()`.
- Key on `rwaId`; `issuerId` is a hex string.
- Upstream failure degrades to cache, then to the committed snapshot. The UI shows freshness.

## Endpoints used

| Endpoint | Purpose |
|---|---|
| `GET /v5/real-world-assets/map` | Universe of RWA ids (0 credits) |
| `GET /v5/real-world-assets/info` | Metadata, primary exchange |
| `GET /v5/real-world-assets/assets/list` | Ranked list with tokenized aggregates |
| `GET /v5/real-world-assets/quotes/latest` | Core call: aggregate quote plus `tokens[]` |
| `GET /v5/real-world-assets/quotes/historical` | Aggregate history chart |
| `GET /v5/real-world-assets/issuers/list` | Issuer list |
| `GET /v5/real-world-assets/issuers` | One issuer with linked tokens |
| `GET /v3/cryptocurrency/quotes/historical` | Per-token history by `crypto_id` |

## Layout

See [`docs/project_structure.md`](docs/project_structure.md). Docs index:
[`docs/PRD.md`](docs/PRD.md), [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md),
[`docs/ARCHITECTURE_ESSENTIALS.md`](docs/ARCHITECTURE_ESSENTIALS.md),
[`docs/METHODOLOGY.md`](docs/METHODOLOGY.md), [`docs/API_FEEDBACK.md`](docs/API_FEEDBACK.md).

## Disclaimer

Informational only. Not financial advice. A price gap between wrappers is not necessarily an
opportunity. Verify details with the issuer before transacting.
