# AGENTS.md

Instructions for any coding agent working in this repo (Claude Code, Codex, Cursor, Copilot, others). This file is the source of truth. `CLAUDE.md` imports it.

> ## Rule #1: ROADMAP.md is always updated
> **Every contribution MUST update `ROADMAP.md` in the same change.** That means: tick or untick the relevant task IDs, add any newly discovered work as new tasks, record decisions or blockers, add a line to the Changelog, and bump the "Last updated" line. A change that does not touch `ROADMAP.md` is incomplete. This applies to code, config, dependency, test, and documentation changes alike.

## Project in one paragraph

**Wrapper Check** compares tokenized wrappers of the same real-world asset (e.g. NVDAX vs NVDAon, PAXG vs XAUt) using the CoinMarketCap Pro API. It is a Next.js + TypeScript app for the CMC API Hackathon Round 2, track: Real World Assets. It reports *dispersion between wrappers*, not arbitrage and not premium to the underlying asset.

## Read order (do not read everything)

1. `docs/ARCHITECTURE_ESSENTIALS.md` (always, it is short)
2. `ROADMAP.md` (find your task; check status and dependencies)
3. `docs/project_structure.md` (where code goes)
4. `docs/PRD.md` only for scope questions; `docs/ARCHITECTURE.md` only for the section you need

## Commands

```bash
pnpm install
pnpm dev                 # local dev server
pnpm lint
pnpm typecheck
pnpm test                # unit and integration (Vitest)
pnpm test:e2e            # Playwright smoke (CMC mocked as down)
pnpm build
pnpm capture:fixtures    # costs credits; redacts keys; do not run in a loop
pnpm kill-test           # day-1 viability check
```

Before declaring any task done, run `pnpm lint && pnpm typecheck && pnpm test && pnpm build`. If a script does not exist yet, creating it is a ROADMAP task, not something to skip silently.

## Non-negotiable rules

1. **Never commit secrets.** No API keys in code, fixtures, docs, logs, screenshots, or commit history. Use `.env.local` (git-ignored) and `.env.example` (placeholders only). If you suspect a leak, stop and tell the user to rotate the key.
2. **The browser never calls CMC.** All CMC access goes through `src/lib/cmc` on the server.
3. **Layering.** UI to services to domain / cmc / cache. `src/lib/domain` is pure: no `fetch`, no env, no `Date.now()`, no imports from other project layers. Inject time and config.
4. **Wire types stay in `src/lib/cmc`.** Map to domain types at the boundary.
5. **Key on `rwa_id`.** Never on symbol. `issuer_id` is a 24-char hex string, not a number.
6. **Language discipline.** Use "dispersion" and "spread". Never write "arbitrage", "premium", "discount", or "mispriced" in UI copy, docs, or code identifiers.
7. **Degrade, never blank.** Upstream failure falls back live, then cache, then snapshot, and the UI shows freshness. Do not throw upstream errors into pages.
8. **Do not depend on `market-pairs`.** The docs gate it to Growth and above. Only call it in the one-off probe script (R-1.7) or behind a snapshot-only panel (R-1.8). Never add an external source for the underlying's price (decision D10).
9. **No magic numbers in domain code.** Thresholds go in `src/lib/config.ts`.
10. **Respect the credit budget.** Do not add CMC calls, polling, or `convert` currencies without updating the budget in `ARCHITECTURE.md` section 8 and the ROADMAP.
11. **Do not add scope.** Check the PRD "Will not do" list. A database, MCP server, accounts, streaming, composite scores, and multi-currency are out of scope unless the user changes the PRD.
12. **No new dependencies without a reason** recorded in the ROADMAP changelog. Prefer the standard library and existing deps.

## Workflow for every task

1. Find the task in `ROADMAP.md`. If it does not exist, add it first.
2. Read only the docs needed. Note which assumptions (ARCHITECTURE.md section 11) your task depends on. If an assumption is unverified, verify it with a real or recorded response before building on it.
3. Write or update tests first for domain logic; use fixtures from `fixtures/cmc`, plus hand-built edge cases.
4. Implement the smallest change that meets the acceptance criteria.
5. Run the verification commands above.
6. Run the **hard-questions review** below and fix what it finds.
7. Update docs that the change affects (table in `docs/project_structure.md`, "Docs that must change together").
8. **Update `ROADMAP.md`** (Rule #1).
9. Commit with a conventional message (`feat:`, `fix:`, `docs:`, `test:`, `chore:`) and reference the task ID, e.g. `feat(domain): spread and deviation (R-2.3)`.

## Hard-questions review (required before finishing any change)

Answer these in the PR or commit description, briefly. If the answer is "nothing", say why.

1. **What would break?** (bad or null data, upstream limits, Basic-tier limits after 9 Dec, timeouts, timezone or DST, concurrency)
2. **What edge cases are we missing?** (single token, null volume, outliers, closed sessions, structural asset types, history gaps, 403 beyond plan lookback)
3. **What is overengineered?** (could this be simpler, deleted, or deferred? does it earn its complexity against the PRD?)

If a finding is not fixed in this change, add it to `ROADMAP.md` as a task.

## Definition of done

- Acceptance criteria in the ROADMAP task are met.
- Lint, typecheck, tests, and build pass.
- Domain changes have unit tests including edge cases.
- No secrets, no client-side CMC calls, layering respected.
- Docs updated. **`ROADMAP.md` updated.**
- Hard-questions review done.

## Handling uncertainty

- If a fact about the CMC API is not confirmed by a real or recorded response, mark it as an assumption (ARCHITECTURE.md section 11) with a confidence label. Do not state it as fact in code comments, UI copy, or docs.
- Prefer recorded fixtures over documentation examples. Docs examples have inconsistent timestamps and may not match production.
- If requirements conflict or are unclear, ask the user one specific question rather than guessing.
- If you discover the idea's core assumption fails (kill test), stop and report. Do not build around it.

## Style

- TypeScript `strict`. No `any` without a comment explaining why. No non-null assertions on external data.
- Parse all external data with Zod. Prefer `safeParse` per item so one bad record does not fail a whole response.
- Functions small and named for what they compute. Table-driven tests.
- UI copy: plain, specific, no hype. Always show data freshness and the disclaimer where metrics appear.
- Comments explain why, not what.

## Things agents commonly get wrong here

- Calling CMC from a client component or `useEffect`.
- Putting thresholds or time calls inside domain functions.
- Treating a price gap as an opportunity in UI copy.
- Mixing the RWA historical grid with the per-token crypto historical grid.
- Forgetting that after 9 Dec 2026 the key is on the Basic tier.
- Committing a fixture that contains headers or a key.
- Finishing a change without touching `ROADMAP.md`.
