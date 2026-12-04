# Hackathon brief (captured 2026-12-04)

Source: <https://dorahacks.io/hackathon/coinmarketcap-api-202611/detail>
Status: fetched in full on 2026-12-04. Tracks and Q&A tabs return HTTP 405 to automated
fetches, so their text is not captured here; the RWA track weighting below was supplied by
the user and checked against the global rubric (see PRD section 8).

## Identity

- Name: **Build with CMC: API Hackathon Round 2** (DoraHacks page title: "Build with CMC: API Hackathon (Plushie)")
- Organiser: CoinMarketCap
- Format: virtual, 21 days
- Track we submit to: **Real World Assets**
- Hashtag: `#BuildwithCMC`
- Scale at capture time: 63 builds, 255 hackers, 6 days left

## Timeline (UTC)

| Milestone | When |
|---|---|
| Pre-registration | 2026-11-11 00:00 |
| Submissions open | 2026-11-18 00:00 |
| Submissions close | 2026-12-09 23:59 (DoraHacks displays deadline as 2026-12-10 00:00) |
| Judging | 2026-12-10 to 2026-12-25 |
| Results and closing ceremony | 2026-12-30 |

## Tracks

Pick exactly one on submission.

1. **Markets and Trading Tools**: screeners, alert bots, scanners, portfolio and PnL trackers
2. **AI Agents and Automation**: agent tools, MCP integrations, workflow automations
3. **Data and Visualisation**: dashboards, research tools, comparative analysis
4. **Real World Assets**: tokenised equities, commodities, treasuries and funds, issuer
   explorers, anything built on the RWA endpoints

Tracks are chain-neutral. Ours is RWA, which is where the wrapper-comparison idea sits.

## Judging (100 points)

| Criterion | Weight |
|---|---|
| Does it work | 30 |
| Usefulness to a real person | 25 |
| Interesting use of the API | 20 |
| Code quality and documentation | 15 |
| Presentation | 10 |

The page states per-track weightings are published on the Tracks tab; that tab was not
machine-readable. Treat the weights above as the working rubric and re-check the tab by hand.

## Required in every submission

1. Public GitHub repository (judges must be able to open it).
2. Working demo, deployed link, or screen recording.
3. X/Twitter post linking the DoraHacks submission and the demo video, with `#BuildwithCMC`,
   positive about the CMC API; paste the post URL into the form.
4. The CMC API endpoints used, named explicitly.
5. Visible evidence of a real API call: code and response.
6. A short note on what the API made possible and where it got in the way.
7. One track selected.

Note: DoraHacks' own submission requirements widget only enforces a repository link and a
demo video, but the detail page asks for all seven items. Do all seven.

## Prizes

- Every participant: free Startup tier for the event window.
- Top 3: 12 months of CMC API access at Professional, Growth and Startup respectively,
  starting the day the hackathon closes (the event weeks do not count against the year).
- Top 10: CMC plushie. Top 30: CMC keyboard. Total pool stated as $10K USD.
- Notable projects may be retweeted by @CoinMarketCap (7.1M followers).

## Rules that affect the build

- 18+, solo or teams of up to 4, worldwide.
- Work must be original and built for this hackathon; pre-existing projects qualify only if
  the CMC integration is new and identified. Open-source deps and AI assistants are fine.
- Use your own key from the campaign signup. Do not share, publish or resell keys.
- **Never commit a key.** CMC says it will ask for rotation and it counts against code quality.
- Event access reverts to **Basic tier** when submissions close. Judging runs after that, so
  the deployed demo must work on Basic limits (PRD NFR-6, ROADMAP R-8.3).
- Multiple submissions allowed, one prize per person or team.

## Shipping exclusions (prizes)

Afghanistan, Belarus, Bolivia, Crimea (Ukraine), Cuba, Donetsk (Ukraine), Iran, Iraq, Libya,
Luhansk (Ukraine), Myanmar, Nepal, North Korea, Russia, Somalia, South Sudan, Sudan, Syria,
Venezuela, Yemen. If shipping is impossible the API grant still stands. Winners must give a
shipping address within 14 days of the announcement.

## API feedback is scored work

The page explicitly says feedback on missing fields, confusing docs and nonsensical rate
limits is worth more than any one submission and will be published. Keep concrete notes in
`docs/API_FEEDBACK.md` as we hit them.

## Reference links

- CMC API key: <https://coinmarketcap.com/api>
- CMC API docs: <https://coinmarketcap.com/api/documentation/v1>
- CMC pricing: <https://coinmarketcap.com/api/pricing>
- RWA API reference: <https://coinmarketcap.com/api/documentation/pro-api-reference/real-world-assets>
- RWAs on the Pro API (academy): <https://coinmarketcap.com/academy/article/real-world-assets-rwas-arrive-coinmarketcap-pro-api>
- Q&A: <https://dorahacks.io/hackathon/coinmarketcap-api-202611/qa>

## What this changes for us

- Track = Real World Assets, matching PRD section 8.
- Submission checklist (PRD section 9 / ROADMAP R-10.x) already mirrors the seven required items.
- The Basic-tier rehearsal (R-8.3) is not optional: judging happens after access reverts.
- Evidence page and redacted captures (FR-5, R-10.4) satisfy items 4 and 5 at the same time.
