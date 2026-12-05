# CMC API Hackathon submission packet

Last updated: 2026-12-05
Deadline: **2026-12-09 23:59 UTC** (DoraHacks may display 2026-12-10 00:00)
DoraHacks: <https://dorahacks.io/hackathon/coinmarketcap-api-202611/detail>
Track: **Real World Assets**
Status: code and assets ready; the X post and BUIDL form still need the user's account.

| Item | State |
|---|---|
| DoraHacks registration | Done — you confirmed it on 2026-12-05 |
| Public repository | <https://github.com/wagmiiii/wrapper-check> (pushed `d32ffa9`) |
| Live demo | <https://wrapper-check.vercel.app> on live CMC data |
| Demo recording | `docs/submission/wrapper-check-demo.webm` — 77.2s, 1280×720, silent, captioned |
| X post | Copy ready below; **needs your X account** |
| BUIDL form | Fields ready below; **needs your DoraHacks session** |

## What I need from you

1. **Upload the demo video.** The file is in the repo at
   `docs/submission/wrapper-check-demo.webm`. Upload it to YouTube as **Unlisted** (or Public) and
   keep the link. DoraHacks can use that link even if it only accepts URLs. If it accepts a direct
   upload, upload the WebM there too.
2. **Post on X.** Use the copy below, attach the video or put the video link in the post, and keep
   the post URL. Do not post the version with `[BUIDL_URL]` until that URL exists.
3. **Submit the BUIDL.** Use the field copy below, pick **Real World Assets**, paste the X post URL,
   and submit. If DoraHacks lets you save a draft, do that first so you have a BUIDL URL before the
   final X post.
4. **Send me the two URLs.** Paste the final X post URL and the DoraHacks BUIDL URL here. I will
   update the README, this packet, and the roadmap with the live submission links.

No API-key action is needed: production returned `freshness.source = "live"` with 80 assets on
2026-12-05. The key remains server-side in Vercel as `CMC_PRO_API_KEY`.

## Avoid the circular-link problem

DoraHacks asks for an X post, and the X post should link the BUIDL. Use one of these orders:

- **Preferred:** save a BUIDL draft → post the final X copy with the draft/BUIDL URL → submit the
  BUIDL with the X URL → if the BUIDL URL changes after publishing, edit the X post or reply with
  the final link.
- **If the form will not save a draft:** post the X copy **without** the BUIDL line, linking the
  hackathon page and the demo → submit the BUIDL with that X URL → reply to your own X post with
  the BUIDL link. A reply in the same thread satisfies the "X post linking the submission" check.

## Demo video

File: `docs/submission/wrapper-check-demo.webm` (9.2 MiB, 77.2s, 1280×720, no audio).
It is captioned, so it works muted. The walkthrough is live production, not a local mock.

| Time | What is on screen |
|---|---|
| 0:00–0:06 | Landing: one asset, many wrappers, one spread |
| 0:06–0:12 | Live proof numbers: 80 assets, 453 wrappers, widest spread |
| 0:12–0:22 | Board, sorted by spread; flags stay visible |
| 0:22–0:32 | GOLD: 7 wrappers, reference price, deviations, venues |
| 0:32–0:42 | 90-day divergence history |
| 0:42–0:50 | Evidence: endpoints, credits, freshness |
| 0:50–1:07 | Method: formulas, thresholds, exclusions |
| 1:07–1:17 | Degraded mode: same build with the key removed, serving the snapshot |

If you add a voiceover, use this script:

> Wrapper Check compares the tokenized wrappers of the same real-world asset. CMC's RWA API groups
> PAXG, XAUt and the rest under gold, and NVDAX, NVDAon and the rest under Nvidia. The board reads
> every wrapper, filters thin or suspect prices, and measures the spread in basis points. Open an
> asset to see each wrapper's deviation, the venues CMC lists, and 90 days of divergence. The site
> labels every number as live, cached, or the committed snapshot, so the demo still works when CMC
> is unavailable. The browser never holds the API key. That is Wrapper Check.
>
> Last shot: the same build with the CMC key removed. It serves the committed snapshot and labels
> the source, instead of going blank.

## X post copy

Final version, after the BUIDL URL exists (fits a standard post; URLs count as 23 characters each):

```text
Wrapper Check: every tokenized wrapper of one RWA, side by side, with the spread in bps. GOLD: 7. NVDA: 9.

@CoinMarketCap #BuildwithCMC (RWA) — the CMC RWA API made a whole-universe board possible.

Live: https://wrapper-check.vercel.app
Demo: [VIDEO_URL]
BUIDL: [BUIDL_URL]
```

If you need an X URL before the BUIDL exists:

```text
Wrapper Check: every tokenized wrapper of one RWA, side by side, with the spread in bps. GOLD: 7. NVDA: 9.

@CoinMarketCap #BuildwithCMC (RWA) — the CMC RWA API made a whole-universe board possible.

Live: https://wrapper-check.vercel.app
Demo: [VIDEO_URL]
Hackathon: https://dorahacks.io/hackathon/coinmarketcap-api-202611/detail
```

Then reply to that post with:

```text
BUIDL: [BUIDL_URL]
```

## BUIDL form copy

Use these values exactly unless the form has a different field name.

| Field | Value |
|---|---|
| Project / BUIDL name | `Wrapper Check` |
| Tagline | `One asset. Many wrappers. One spread.` |
| Track | `Real World Assets` |
| GitHub | `https://github.com/wagmiiii/wrapper-check` |
| Live demo | `https://wrapper-check.vercel.app` |
| Demo video | `[VIDEO_URL]` |
| X post | `[X_POST_URL]` |
| Team size | Solo (adjust if you are submitting as a team) |
| Built with | `Next.js 16, TypeScript, Tailwind CSS, Vercel, CoinMarketCap Pro API` |

### Short description

```text
Wrapper Check puts every tokenized wrapper of the same real-world asset side by side and measures
the dispersion between them in basis points. GOLD has 7 wrappers; NVDA has 9. It filters thin or
suspect prices, computes a volume-weighted reference price, and shows each wrapper's deviation,
the venues CMC lists, and 90 days of divergence. Every page labels data as live, cached, or the
committed snapshot, so the demo keeps working when CMC is unavailable.
```

### Longer description

```text
Tokenized real-world assets often have several wrappers for the same underlying: PAXG and XAUt for
gold, NVDAX and NVDAon for Nvidia. CMC's RWA endpoints group those wrappers under one asset. Wrapper
Check reads the whole universe, keeps every wrapper visible, and measures how far apart the wrappers
trade.

For each asset it computes a volume-weighted reference price from eligible wrappers, each wrapper's
deviation from that reference, and the max-min spread in basis points. Thin volume, suspect prices,
and value-accruing asset types are flagged and excluded from the reference, but remain visible with
the reason. The asset page adds the venues CMC lists and a 90-day per-token divergence chart.

The app is server-rendered and reads CMC server-side; the browser never sees the API key. If CMC is
down, rate-limited, or returns an empty board, it degrades to last-good cache and then to a
committed snapshot, and the UI says which source it is showing. The public JSON API exposes the same
board and asset data.
```

### Endpoints used

```text
GET /v5/real-world-assets/map
GET /v5/real-world-assets/info
GET /v5/real-world-assets/quotes/latest
GET /v3/cryptocurrency/quotes/historical
```

Only those four are called by the app. `map` is free; a full board refresh is 2 credits.

### What the CMC API made possible

```text
One RWA namespace covers the universe (map), per-asset metadata (info), and the token-level
breakdown inside quotes/latest. That is enough to compare wrappers from different issuers without
scraping issuer sites. The token-level crypto_id then links each wrapper to the v3 history endpoint,
so one provider covers both the comparison and the 90-day series. map is free and quotes batch 250
ids per credit, so a whole-universe board costs 1 credit per refresh.
```

### Where the API got in the way

```text
- /v5/real-world-assets/market-pairs/list is recommended for the RWA track but returns HTTP 403
  (error_code "1006", "plan doesn't support this endpoint") on the Startup key.
- status.error_code is a string ("0") on v5 RWA responses but a number on /v1/key/info.
- Query parameters are rwa_id / rwa_slug / symbol; sending id returns 4002.
- RWA results are wrapped in data.rwa_assets[], while v3 keys data by crypto-id string.
- No underlying-asset price is exposed, although the RWA track frames a comparison to the
  underlying; tradfi_markets gives venue links only.
- Token records carry no per-token last_updated, so a stale single wrapper cannot be detected
  directly.
```

Full notes: `docs/API_FEEDBACK.md`.

## Evidence links

- Live evidence page: <https://wrapper-check.vercel.app/evidence>
- Redacted real captures: `docs/evidence/2026-12-04-rwa-quotes-latest.md`
- Resilience rehearsal: `docs/evidence/2026-12-04-resilience-rehearsal.md`
- Review and remediation: `docs/reviews/2026-12-05-launch-review.md`
- API feedback: `docs/API_FEEDBACK.md`
- JSON proof: <https://wrapper-check.vercel.app/api/v1/board>

## Final checks before you submit

- [ ] Video URL opens without sign-in (YouTube Unlisted is fine).
- [ ] X post is public and contains `#BuildwithCMC` and the demo link.
- [ ] BUIDL track is **Real World Assets**, not a general track.
- [ ] GitHub link opens in a private/incognito window.
- [ ] Live demo opens in a private/incognito window.
- [ ] X post URL is pasted into the BUIDL form.
- [ ] BUIDL submitted before 2026-12-09 23:59 UTC.
- [ ] Send me the X and BUIDL URLs so the repo links the final submission.
