# ARCHITECTURE ESSENTIALS

> **Living-doc rule:** Any contribution MUST update `ROADMAP.md` in the same change (tick items, add discovered work, bump "Last updated"). No ROADMAP update = incomplete change.
>
> Outline only. Details: `ARCHITECTURE.md`. Scope: `PRD.md`. Layout: `project_structure.md`.

Last updated: 2026-12-05

## What it is
- Web app comparing tokenized wrappers of the same RWA (e.g. NVDAX vs NVDAon, PAXG vs XAUt) using CMC Pro API. Track: Real World Assets.
- Track judging: works 30, usefulness to someone tracking tokenised assets 25, interesting API use 20, code and docs 15, presentation 10.
- Track names two things we do not do: price vs underlying, and mixed crypto plus TradFi portfolio. We say so openly (D10).

## Stack
- TypeScript strict, Next.js App Router, Vercel, Tailwind, Recharts, Zod, Vitest, Playwright (1 smoke), pnpm, GitHub Actions.

## Layers (dependencies point down only)
1. UI `src/app`, `src/components`: render only
2. Services `src/lib/services`: orchestrate, return `{ data, freshness }`
3. Domain `src/lib/domain`: pure, no I/O, injected time and config
4. CMC client `src/lib/cmc`: only place that calls CMC; Zod-validated
5. Cache and fallback `src/lib/cache`, `fixtures/snapshot`

## Non-negotiable invariants
- Browser never calls CMC. Key is server-only and never logged or committed.
- Key assets by `rwa_id`, never symbol. `issuer_id` is a hex string.
- Domain code never sees wire types; map at the client boundary.
- Upstream failure never blanks the UI: live, then cache, then snapshot.
- Say "dispersion". Never "arbitrage" or "premium to underlying" (no underlying price in API).
- Do not depend on `market-pairs` (docs gate it to Growth+; probe once with R-1.7). Anything built on it is snapshot-served after 9 Dec.
- USD only. No database. No accounts.
- Must keep working after 9 Dec 2026 (Basic tier).

## Endpoints used by the app
- `/v5/real-world-assets/`: `map` (0 credits), `info`, `quotes/latest` (core)
- `/v3/cryptocurrency/quotes/historical` by `crypto_id` (per-token history)
- Typed wrappers for `assets/list`, aggregate `quotes/historical`, issuer list/detail and key info exist for scripts and contract checks, but no page calls them

## Core metrics
- Liquid token: price > 0 and 24h volume >= `MIN_VOLUME_USD`
- Suspect: more than `SUSPECT_THRESHOLD` from median; excluded
- Reference: volume-weighted mean of liquid, non-suspect tokens (needs >= 2)
- Spread bps: (max - min) / min * 10,000; deviation bps vs reference; turnover = volume / mcap
- Flags: `OUTSIDE_SESSION`, `LOW_LIQUIDITY`, `SUSPECT_PRICE`, `STRUCTURAL`, `SINGLE_WRAPPER`, `STALE`, `UNKNOWN_SESSION`
- `STRUCTURAL`: government_security, real_estate (price gaps expected)

## Caching
- Revalidate: map/info/issuers 1 h; quotes 5 min; historical 6 h
- Single-flight upstream calls; retries only on 5xx/transport, max 2; a 429 degrades immediately
- Divergence history: per-token crypto history on one UTC grid; never mix with RWA grid

## Key decisions (see ARCHITECTURE.md section 12)
- D1 no DB, D2 key on rwa_id, D3 pure domain, D4 dispersion not arbitrage, D5 one-grid history, D6 committed snapshot, D7 alerts via GH Actions, D8 USD only, D9 no composite score, D10 no external underlying-price source

## Open unknowns (verify on day 1; update ARCHITECTURE.md section 11)
- Q1 same wrapper on multiple chains? Q2 real credit limits? Q3 per-token timestamps? Q4 primary_exchange values? Q5 delisted tokens in `tokens[]`? Q6 market-pairs callable on the hackathon key?
- Kill test: fewer than ~15 assets with 2+ liquid wrappers means rethink the idea.

## Hard questions (short form)
- **Break:** Basic-tier reversion; irregular token data failing strict schemas; docs examples differing from production; serverless fan-out timeouts; per-instance cache misses.
- **Missing edge cases:** per-chain duplicates; null volume or mcap; all tokens suspect; two-token assets; session and holiday handling; gaps in history; split or multiplier discontinuities; 403 beyond plan lookback.
- **Overengineered:** weighted reference vs plain median; in-memory last-good cache; alert pipeline (P2, cut first); holiday library; own JSON API.

## Cut order if behind
1. Alerts 2. Own JSON API 3. Aggregate chart 4. Issuer detail pages 5. Divergence history (keep board plus asset table). Never cut: degraded mode, methodology page, evidence page, tests for domain.
