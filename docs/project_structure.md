# Project Structure

> **Living-doc rule:** Any contribution MUST update `ROADMAP.md` in the same change (tick items, add discovered work, bump "Last updated"). If you add, move, or delete a file or folder listed here, update this file too.

Last updated: 2026-12-05

## Tree

```
wrapper-check/
├── AGENTS.md                      # Instructions for any coding agent (source of truth)
├── CLAUDE.md                      # Claude Code entry point; imports AGENTS.md
├── README.md                      # Human-facing: what, demo link, run locally, endpoints, evidence
├── ROADMAP.md                     # All remaining work to 100% readiness. MUST be updated on every change
├── .env.example                   # Placeholder env vars. Never real values
├── .githooks/pre-commit           # Staged-content secret guard; enable with git config core.hooksPath .githooks
├── .gitignore
├── package.json / pnpm-lock.yaml
├── tsconfig.json                  # strict: true
├── eslint.config.mjs
├── next.config.ts
├── postcss.config.mjs             # Tailwind v4 plugin
├── vitest.config.ts
├── playwright.config.ts
│
├── docs/
│   ├── PRD.md                     # What, who, requirements
│   ├── ARCHITECTURE.md            # Full design, data models, metrics, assumptions
│   ├── ARCHITECTURE_ESSENTIALS.md # Outline of critical decisions (agents read this first)
│   ├── project_structure.md       # This file
│   ├── HACKATHON.md               # Captured hackathon brief: tracks, rubric, dates, rules, required submissions
│   ├── METHODOLOGY.md             # Public explanation of metrics and limits (mirrors /methodology)
│   ├── API_FEEDBACK.md            # Where the CMC API helped or got in the way (hackathon requirement)
│   ├── SUBMISSION.md              # Hackathon packet: video script, X copy, BUIDL fields
│   ├── submission/                # Demo recording, narration script and ElevenLabs MP3
│   ├── reviews/                   # Launch reviews and remediation notes
│   └── evidence/                  # Redacted real request/response captures with timestamps
│
├── fixtures/
│   ├── cmc/                       # Recorded real responses for tests (keys stripped)
│   └── snapshot/                  # Committed fallback data served when CMC is unavailable
│
├── scripts/
│   ├── capture-fixtures.ts        # Fetch real responses, redact, write to fixtures/cmc
│   ├── capture-evidence.ts        # Write docs/evidence entries
│   ├── generate-voiceover.ts      # ElevenLabs narration for the demo (needs ELEVENLABS_API_KEY)
│   ├── build-snapshot.ts           # Build fixtures/snapshot from live data
│   ├── sample-snapshot.ts         # No-key sample snapshot, labelled in the UI
│   ├── kill-test.ts               # Count assets with 2+ liquid wrappers (day-1 viability check)
│   ├── contract-check.ts          # Diff live shapes vs Zod schemas (manual, costs credits)
│   └── alert-check.ts             # P2: poll and notify (run by GitHub Actions)
│
├── src/
│   ├── proxy.ts                   # Rate-limit floor for /api/* and /assets/* (Next 16 proxy)
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── error.tsx              # Route error boundary (R-5.9)
│   │   ├── not-found.tsx          # 404 page (R-5.9)
│   │   ├── (landing)/             # Route group: `/` only, no URL segment
│   │   │   ├── page.tsx          # Landing (R-5.14): the first page, no data tables
│   │   │   └── loading.tsx        # Landing skeleton (scoped so 404 statuses stay 404)
│   │   ├── board/page.tsx         # Board (FR-1); separate route from the landing page
│   │   ├── board/loading.tsx
│   │   ├── assets/[slug]/page.tsx # Asset detail (FR-2); no skeleton, keeps 404 status
│   │   ├── issuers/(list)/page.tsx  # Issuer list (FR-6) + loading.tsx
│   │   ├── issuers/[id]/page.tsx  # Issuer detail (FR-6)
│   │   ├── methodology/page.tsx   # FR-3 + loading.tsx
│   │   ├── evidence/page.tsx      # FR-5 + loading.tsx
│   │   └── api/v1/
│   │       ├── board/route.ts     # FR-8 (thin; calls services)
│   │       └── assets/[slug]/route.ts
│   │
│   ├── components/                # Presentational only; no data fetching, no domain logic
│   │   ├── BoardTable.tsx
│   │   ├── WrapperTable.tsx
│   │   ├── DivergenceChart.tsx
│   │   ├── FlagBadge.tsx
│   │   ├── UnderlyingVenues.tsx   # FR-11: links to where the underlying trades (from tradfi_markets)
│   │   ├── FreshnessBadge.tsx
│   │   ├── StatCard.tsx
│   │   ├── PageSkeleton.tsx      # Shared loading skeleton (R-5.9)
│   │   └── DisclaimerBanner.tsx
│   │
│   └── lib/
│       ├── env.ts                 # Zod-validated env; imports "server-only"
│       ├── config.ts              # Thresholds and TTLs (defaults documented in METHODOLOGY.md)
│       ├── cmc/
│       │   ├── client.ts          # Only code that calls CMC. Retries, redaction, credit tracking
│       │   ├── endpoints.ts       # Typed wrappers per endpoint
│       │   ├── schemas.ts         # Zod wire schemas (DRAFT until fixtures exist)
│       │   ├── wire.ts            # Item type re-exports for mappers
│       │   ├── mappers.ts         # Wire types to domain types
│       │   ├── credits.ts         # Credit accounting
│       │   └── errors.ts          # Normalised error types
│       ├── domain/                # PURE. No I/O, no env, no Date.now()
│       │   ├── types.ts
│       │   ├── dispersion.ts      # reference, deviation, spread, turnover
│       │   ├── flags.ts
│       │   ├── sessions.ts        # US equity session and holiday logic
│       │   ├── issuers.ts         # shares, counts
│       │   └── history.ts         # divergence series on a common grid
│       ├── security/
│       │   └── rate-limit.ts      # Per-instance request window used by src/proxy.ts
│       ├── services/              # Orchestration; returns { data, freshness }
│       │   ├── board.ts
│       │   ├── asset.ts
│       │   ├── issuers.ts
│       │   ├── evidence.ts        # Endpoint list, credits, key status for /evidence
│       │   └── freshness.ts
│       ├── cache/
│       │   ├── singleflight.ts
│       │   ├── lastgood.ts
│       │   └── snapshot.ts        # Reads fixtures/snapshot
│       └── format/                # Number, bps, date formatting (pure)
│
├── tests/
│   ├── stubs/server-only.ts       # Test alias for the bundler-only guard
│   ├── unit/                      # domain/*, format/*; scaffold.test.ts is temporary
│   ├── integration/               # cmc client with mocked fetch; services fallback order
│   └── e2e/                       # Playwright smoke suite (CMC unreachable, 390px overflow, 404s)
│
└── .github/
    ├── dependabot.yml             # Weekly npm and GitHub Actions updates
    └── workflows/
        ├── ci.yml                 # lint, typecheck, test, build, secret scan
        ├── scorecard.yml          # OpenSSF Scorecard, weekly and on main
        └── alerts.yml             # P2 cron for alert-check (manual only)
```

## Placement rules

| If you are writing... | It goes in... | It must not... |
|---|---|---|
| A formula or classification | `src/lib/domain` | Import from `cmc`, `services`, `app`, or use `fetch`, env, or `Date.now()` |
| A CMC request or response schema | `src/lib/cmc` | Leak wire types outside `cmc/` |
| A fallback or caching rule | `src/lib/cache` or services | Be hidden inside components |
| Page layout and markup | `src/app`, `src/components` | Contain business logic or call CMC |
| A route handler | `src/app/api/v1` | Contain logic beyond validate, call service, serialise |
| A magic number or threshold | `src/lib/config.ts` | Be inlined in domain code |
| A real CMC payload for tests | `fixtures/cmc` | Contain keys, headers, or personal data |

## Import direction (enforced by lint where possible)

`app/components` to `services` to `domain` and `cmc` and `cache`. `domain` imports only `domain/*` plus the constant values in `config.ts`; it never imports `cmc`, `services`, `cache`, `env`, `next/*`, `node:*`, and never uses `fetch` or `process` (enforced by ESLint, R-7.6). `cmc` imports `domain/types` only for mapper return types.

## Docs that must change together

| You changed... | Also update... |
|---|---|
| Any code or doc | `ROADMAP.md` (always) |
| A metric, threshold, or flag | `ARCHITECTURE.md` section 6, `METHODOLOGY.md`, `ARCHITECTURE_ESSENTIALS.md` |
| An endpoint or its usage | `ARCHITECTURE.md` section 4, `README.md`, `docs/evidence/` |
| A decision or assumption | `ARCHITECTURE.md` sections 11 and 12, `ARCHITECTURE_ESSENTIALS.md` |
| Scope or a requirement | `PRD.md` |
| File or folder layout | this file |
| An API pain point | `docs/API_FEEDBACK.md` |
