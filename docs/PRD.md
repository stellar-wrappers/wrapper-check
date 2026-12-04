# PRD: Wrapper Check

> **Living-doc rule:** Any contribution (code, config, docs, dependencies) MUST update `ROADMAP.md` in the same change: tick or untick items, add newly discovered work, and bump the "Last updated" line. A change that does not touch `ROADMAP.md` is incomplete.

Status: Draft v1 | Last updated: 2026-12-03 | Hackathon: Build with CMC API Hackathon, Round 2 | Track: **Real World Assets**

---

## 1. What we are building

**Wrapper Check** is a web app that compares the different tokenized "wrappers" of the same real-world asset, using CoinMarketCap Pro API data.

Example: NVDA exists on-chain as several tokens from different issuers (the API docs show NVDAX from Backed and NVDAon from Ondo). Gold exists as PAXG (Paxos) and XAUt (Tether). Someone who wants tokenized exposure must pick one. Wrapper Check shows how those wrappers differ in price, liquidity and issuer concentration, and how that divergence has behaved over time.

One-line pitch: *"Same asset, different wrapper. Which one, and how far apart are they?"*

## 2. Who it is for

| Persona | Need | Question they bring |
|---|---|---|
| **P1: Crypto-native retail holder** | Pick a tokenized stock or commodity | "Which NVDA token is most liquid, and are the prices in line?" |
| **P2: DeFi / treasury operator** | Choose a gold or equity wrapper for treasury or collateral | "Is one issuer dominating? Do the wrappers track each other?" |
| **P3: RWA analyst / researcher** | Understand market structure | "Who issues what, and how concentrated is the market?" |
| **P4: Hackathon judge (functional persona)** | Verify it works in under two minutes | "Is the data live, are the endpoints named, is the API call real?" |

P4 is a real constraint on design: every claim must be checkable from the UI without cloning the repo.

## 3. The problem

- Tokenized assets are new, and the same underlying asset is wrapped by multiple issuers with different structures.
- Existing views list tokens individually. Nobody puts the wrappers of one asset side by side with a consistent metric.
- Users currently compare by opening several tabs and reading prices manually.

## 4. Product principles

1. **Honest metrics over impressive claims.** We report *dispersion between wrappers*, never "arbitrage" and never "premium to the real asset". The API does not give us the underlying price. (Assumption A4, see ARCHITECTURE.md.)
2. **Every number is traceable.** Each metric links to its formula on the Methodology page and to the endpoint that supplied the inputs.
3. **Degrade, never blank.** Stale data with a visible "as of" label beats an error page.
4. **Small and finished beats large and broken.** Cut scope before cutting quality.
5. **No financial advice.** The app informs; it does not recommend a token.

## 5. Scope

### Must have (v1, P0)
- **FR-1 Board:** table of RWAs that have two or more tokens. Columns: asset, type, wrapper count, total tokenized market cap, spread (bps), flags. Sort and filter by asset type.
- **FR-2 Asset detail:** per-wrapper table (issuer, token symbol, price, deviation from reference in bps, 24h volume, market cap, turnover, flags) and a divergence-history chart.
- **FR-3 Methodology page:** formulas, flags, limitations, disclaimer.
- **FR-4 Freshness + degraded mode:** every view shows data age; falls back to a snapshot when CMC is unavailable or over budget.
- **FR-5 Evidence page:** endpoints used, a redacted real request/response, timestamp of last live call.

### Should have (P1)
- **FR-6 Issuer scorecard:** list and detail (token count, share of tokenized market cap, assets covered).
- **FR-7 Aggregate chart:** tokenized price and market cap history for the asset (from the RWA historical endpoint).
- **FR-8 Own read-only JSON API** (`/api/v1/board`, `/api/v1/assets/[slug]`) with documented schema.
- **FR-9 Shareable deep links** for asset pages.
- **FR-11 Underlying venues panel:** show where the underlying trades (exchange and ticker from `tradfi_markets` in `quotes/latest`), as links only. No extra API calls. This is context, not a price comparison.

### Could have (P2, cut first)
- **FR-10 Alerts:** Telegram notification when spread persists above a threshold on a liquid asset.

### Will not do (v1)
User accounts or watchlists, database, MCP server, WebSocket streaming, multi-currency conversion, composite "trust score" for issuers, price predictions, trading or swap execution, mobile app, a portfolio tracker mixing crypto and tokenised TradFi (named in the track, out of scope), and any price comparison against the underlying asset (no data source; see decision D10 in ARCHITECTURE.md).

## 6. Non-functional requirements

- **NFR-1:** The browser never calls CMC. The API key exists only server-side.
- **NFR-2:** A page view must not trigger a CMC call when a cached or snapshot value exists.
- **NFR-3:** Total credit use stays within a documented daily budget (see ARCHITECTURE.md section 8).
- **NFR-4:** Domain logic (dispersion, flags, issuer maths) is pure and has unit tests with recorded fixtures.
- **NFR-5:** Usable on mobile widths; keyboard-navigable tables; sufficient colour contrast.
- **NFR-6:** The app must remain functional **after 9 Dec 2026**, when event access reverts to the Basic tier. (Rule from the hackathon page.)

## 7. User-facing metric definitions (summary)

- **Reference price:** volume-weighted mean price across liquid, non-suspect wrappers of one asset.
- **Deviation (bps):** `(wrapper price / reference - 1) * 10,000`.
- **Spread (bps):** `(max price - min price) / min price * 10,000` across liquid, non-suspect wrappers.
- **Turnover:** 24h volume divided by market cap, per wrapper.
- **Flags:** `OUTSIDE_SESSION`, `LOW_LIQUIDITY`, `SUSPECT_PRICE`, `STRUCTURAL`, `SINGLE_WRAPPER`, `STALE`, `UNKNOWN_SESSION`.

Full definitions live in `docs/METHODOLOGY.md` and ARCHITECTURE.md section 6.

## 8. Hackathon fit (judging criteria)

| Criterion (weight) | How we address it | Evidence we will show |
|---|---|---|
| Does it work (30) | Deployed link, degraded mode, tests, no client-side API calls | Live URL, CI badge, screen recording |
| Usefulness to someone tracking tokenised assets (25) | Answers a concrete decision: which wrapper | Persona-driven demo script |
| Interesting use of the API (20) | Chains RWA quotes, issuers, and per-token crypto history via `crypto_id`; zero-credit map caching | Evidence page, endpoint list |
| Code quality and docs (15) | Pure domain layer, tests, key hygiene, these docs | Repo, README, CI |
| Presentation (10) | 90-second video, clear methodology | Video, X post |

Track criteria were checked against the Tracks tab text on 2026-12-03 (pasted by the user): the RWA track uses the same five weights as the global rubric, with criterion 2 worded as "Usefulness to someone tracking tokenised assets". The track text also names two things we do **not** do: comparing a tokenised asset against its underlying, and portfolio trackers mixing crypto and tokenised TradFi. See section 11.1 item 6.

## 9. Submission checklist (mirrors the hackathon rules)

- [ ] Public GitHub repo (no keys in history)
- [ ] Working demo link and/or screen recording
- [ ] X/Twitter post with DoraHacks link, demo video, `#BuildwithCMC`, positive about CMC API; post URL pasted into the form
- [ ] CMC endpoints used, named explicitly
- [ ] Visible evidence of a real API call (code and response)
- [ ] Short note: what the API made possible, where it got in the way (`docs/API_FEEDBACK.md`)
- [ ] One track selected: Real World Assets
- [ ] Registered on DoraHacks with the email on the CMC account

## 10. Success criteria

- Kill test passes: at least ~15 assets have two or more liquid wrappers (Assumption A8, a guess; revisit the idea if it fails).
- A first-time visitor can answer "which NVDA token is more liquid and how far apart are they?" in under 30 seconds.
- Judge can verify a real API call from the UI in under 2 minutes.

## 11. Hard questions

### 11.1 What would break?
1. **Event access reverts to Basic on 9 Dec**, and judging runs 10 to 25 Dec. The live demo will run on Basic limits. Mitigation: long cache TTLs, snapshot fallback, minimal call volume (NFR-6).
2. **Judge traffic hits uncached routes** and burns credits or rate limits. Mitigation: cache at the server, single-flight upstream requests, snapshot fallback.
3. **Token data is irregular** (null market cap, missing issuer, zero volume). One bad token must not crash the board. Mitigation: per-token lenient parsing, quarantine bad tokens.
4. **Structural price differences read as bugs.** Some wrapper types may accrue value or use multipliers, so prices differ by design. Mitigation: `STRUCTURAL` and `SUSPECT_PRICE` flags, alert persistence rule.
5. **The idea has thin data.** If few assets have two or more liquid wrappers, the board is empty. Mitigation: kill test on day one.
6. **We skip two use cases the track names.** The track text lists comparison against the underlying and recommends RWA market pairs. If other entries do the underlying comparison, ours may score lower on "interesting use of the API" (20). We chose not to source an external underlying price: it breaks "runs on CMC data", adds a key, licensing and rate limits, and is a trap for stale quotes outside market hours. Mitigation: be explicit about the limit, add FR-11, and put the missing underlying price in API feedback.
7. **Market pairs may work on the hackathon key but not after 9 Dec.** Anything built on it would vanish on the Basic tier. Mitigation: probe first (R-1.7); if used, serve it from the snapshot only.

### 11.2 What edge cases are we missing?
- Assets with `has_tokens: true` but a single token (excluded from dispersion, included in issuer scorecard).
- The same wrapper on several chains, possibly separate `crypto_id`s. Is a cross-chain gap a "wrapper difference"? Undecided (open question Q1).
- Stocks outside regular session; exchange holidays; non-US primary exchanges.
- Government securities and real estate tokens that accrue yield, so cross-token price differences are expected.
- Currency-type assets (tokenized fiat) behave like FX, not equities.
- Two-wrapper assets: deviation vs consensus mirrors spread, so showing both is redundant.
- Missing per-token `last_updated` (Assumption A4).
- Stock splits or share-multiplier tokens producing step changes in history.
- User misreads dispersion as an investment signal.
- Market-pairs endpoint: plan gating, pagination, and pair-level prices that differ across venues (only relevant if R-1.7 shows it is callable).

### 11.3 What is overengineered?
- A database. History comes from CMC on demand; snapshots are static files.
- An MCP server or chat layer. Crowded, and not what the product is about.
- Alerts with external state (Redis, Telegram). Kept as P2 and first to cut.
- A composite issuer "trust score". Opaque and indefensible with the data we have.
- Live streaming. Polling with caching is sufficient.
- Multi-currency conversion. USD only (also saves credits).

## 12. Open questions

| ID | Question | Resolve by |
|---|---|---|
| Q1 | Do same-issuer tokens on different chains appear as separate `crypto_id`s, and do we group them? | Open; inspect `tokens[]` per asset for duplicate symbols (R-3.9) |
| Q2 | What are the real Startup and Basic credit and rate limits? | **Answered 2026-12-04**: 450,000 credits/month, 600 requests/minute (Startup) |
| Q3 | Does `tokens[]` ever expose a per-token update time? | **Answered**: no. Only the asset has `last_updated` |
| Q4 | Which exchanges appear as `primary_exchange` for tokenized stocks? | **Answered**: e.g. `NASDAQ`; consumed by session logic |
| Q5 | Are there duplicate or deprecated tokens (delisted wrappers) in `tokens[]`? | Open; needs a duplicate-symbol sweep over captured fixtures |
| Q6 | Is `market-pairs/list` callable with the hackathon key, and what does it cost? | **Answered 2026-12-04**: no, HTTP 403, `error_code "1006"` (R-1.7). R-1.8 cut |
| Q7 | Does the Q&A tab say anything about underlying prices or plan limits for RWA endpoints? | Read the Q&A tab manually (405 to automated fetch) |
| Q8 | Does the Tracks tab publish weights that differ from the global rubric? | Read the Tracks tab manually (405 to automated fetch) |

## 13. Disclaimer text (used in app)

Wrapper Check is an informational tool built on CoinMarketCap API data. It does not provide financial advice, does not show the price of the underlying asset, and a price gap between wrappers is not necessarily an opportunity. Verify details with the issuer before transacting.
