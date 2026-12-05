# CMC API feedback

Hackathon requirement: a short note on what the API made possible and where it got in the way.
Everything below marked **verified** was reproduced against production on 2026-12-04 with the
hackathon Startup key. Raw captures: `docs/evidence/2026-12-04-rwa-quotes-latest.md`.

## Made possible

- One namespace covers the whole RWA universe (`map`), per-asset metadata (`info`), and the
  token-level breakdown inside `quotes/latest`, so wrappers from different issuers can be
  compared without scraping issuer sites or hand-joining symbols.
- The token-level `crypto_id` links each wrapper to the v3 crypto endpoints, which is how we get
  per-token history without a second provider.
- `map` is free; `info` and `quotes/latest` each batch 250 ids per credit, so a full board refresh
  costs 2 credits.

## Got in the way

| Finding | Endpoint | Status |
|---|---|---|
| `market-pairs/list` is recommended for the RWA track but returns HTTP 403, `error_code "1006"`, "plan doesn't support this endpoint" on the Startup key | `/v5/real-world-assets/market-pairs/list` | **Verified 2026-12-04** |
| `status.error_code` is a **string** (`"0"`) on v5 RWA responses but a **number** on `/v1/key/info` | all | **Verified 2026-12-04** |
| Query parameters are `rwa_id` / `rwa_slug` / `symbol`; sending `id` returns `4002 Missing required parameter` | quotes/info/historical | **Verified 2026-12-04** |
| Results are wrapped in `data.rwa_assets[]`, but the v3 crypto endpoint keys `data` by crypto-id string — two different container shapes for related data | RWA vs v3 | **Verified 2026-12-04** |
| `info.about` is an object, not the string the schema suggests; flexible fields like this break strict clients | `/v5/real-world-assets/info` | **Verified 2026-12-04** |
| No underlying-asset price anywhere, although the track text suggests comparing a wrapper to its underlying; `tradfi_markets` gives venue links only | `quotes/latest`, `info` | **Verified 2026-12-04** (A14) |
| Token records carry no per-token `last_updated`; only the asset has one, so a stale single wrapper cannot be detected directly | `quotes/latest` | **Verified 2026-12-04** (A4) |
| RWA aggregate history and v3 token history start their daily periods on different clocks, so the two series cannot be mixed | both | **Verified by shape** (D5) |
| Historical requests beyond the plan lookback return 403 | `quotes/historical` | Unverified |

## What we would ask for

1. A plan table that matches the Tracks page: either allow `market-pairs` on Startup during the
   event, or stop recommending it there.
2. Consistent `error_code` typing (string vs number) across versions.
3. A per-token `last_updated` so a stale wrapper can be flagged without asset-level inference.
4. One result container convention for RWA and v3 endpoints.
