# CMC API Hackathon submission packet

Last updated: 2026-12-07
Deadline: **2026-12-09 23:59 UTC** (DoraHacks may display 2026-12-10 00:00)
DoraHacks: <https://dorahacks.io/hackathon/coinmarketcap-api-202611/detail>
Track: **Real World Assets**
Status: code, narrated video and packet ready; the X post and the BUIDL submission are the remaining account actions.

| Item | State |
|---|---|
| DoraHacks registration | Done — you confirmed it on 2026-12-05 |
| Public repository | <https://github.com/wagmiiii/wrapper-check> (latest `main`) |
| Live demo | <https://wrapper-check.vercel.app> on live CMC data |
| Demo recording (silent) | `docs/submission/wrapper-check-demo.webm` — 77.2s, 1280×720, 9.2 MiB, silent, captioned |
| Demo recording (narrated) | `docs/submission/wrapper-check-demo-narrated.webm` — 77.2s, 1280×720, 10.0 MiB, VP9 + Opus. **Upload this one.** |
| Voiceover | `docs/submission/wrapper-check-voiceover.mp3` — 49.8s, ElevenLabs (voice George) |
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

Upload `docs/submission/wrapper-check-demo-narrated.webm` (10.0 MiB, 77.2s, 1280×720, VP9 + Opus).
The silent captioned cut `wrapper-check-demo.webm` is kept as the fallback if audio is not wanted.
The picture is live production until the final degraded-mode shot, which runs the same build locally
with the key removed.

**Narration timing:** the ElevenLabs read is 49.8s against 77.2s of picture, so the narration ends
around 0:50 and the method and degraded-mode sections (0:50 to 1:17) play with captions only. That
is honest but not tight. Two ways to close the gap if you want it tighter: slow the read with
`rubberband=tempo=0.644` (ffmpeg, pitch-preserving, but a 36% stretch is audible), or re-record the
walkthrough to the 50s narration. Both need a re-mux; nothing else in the repo changes.

**Requirements for the mux (no sudo, no system install):** a static ffmpeg build.

```bash
mkdir -p /tmp/ffmpeg-static-dl && cd /tmp/ffmpeg-static-dl
curl -fsSL -o ffmpeg.tar.xz https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz
tar -xf ffmpeg.tar.xz && FF=$(ls -d /tmp/ffmpeg-static-dl/ffmpeg-*-static)
cd -   # back to docs/submission
"$FF/ffmpeg" -i wrapper-check-demo.webm -i wrapper-check-voiceover.mp3 \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a libopus -b:a 96k -ac 1 -ar 48000 \
  -af "apad=whole_dur=77.24" -t 77.24 wrapper-check-demo-narrated.webm
```

Do not use `-shortest` with `apad` here: with stream copy it never terminates. The explicit
`-t 77.24` is what bounds the file.

To regenerate the narration itself, add `ELEVENLABS_API_KEY` to `.env.local` (never commit it) and
run `pnpm voiceover`; it reads `docs/submission/voiceover.txt` and rewrites the MP3.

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

The ElevenLabs narration text is in `docs/submission/voiceover.txt`:

> Wrapper Check compares the tokenized wrappers of the same real-world asset. CMC's RWA API groups
> PAXG, XAUt and the rest under gold, and NVDAX, NVDAon and the rest under Nvidia. The board reads
> every wrapper, filters thin or suspect prices, and measures the spread in basis points. Open an
> asset to see each wrapper's deviation, the venues CMC lists, and 90 days of divergence. The site
> labels every number as live, cached, or the committed snapshot, so the demo still works when CMC
> is unavailable. The browser never holds the API key.
>
> Last shot: the same build with the CMC key removed. It serves the committed snapshot and labels
> the source, instead of going blank.
>
> That is Wrapper Check.

## X post copy

Final version, after the BUIDL URL exists (274 weighted characters with both URLs real, so it fits a standard 280-character post):

```text
Wrapper Check: every tokenized wrapper of one RWA, with the spread in bps. GOLD: 7. NVDA: 9.

@CoinMarketCap #BuildwithCMC (RWA) — CMC's RWA API made a whole-universe board possible.

Live: https://wrapper-check.vercel.app
Demo: [VIDEO_URL]
BUIDL: [BUIDL_URL]
```

If you need an X URL before the BUIDL exists (278 weighted characters with a real video URL):

```text
Wrapper Check: every tokenized wrapper of one RWA, with the spread in bps. GOLD: 7. NVDA: 9.

@CoinMarketCap #BuildwithCMC (RWA) — CMC's RWA API made a whole-universe board possible.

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

Only those four are called by the app. `map` is free; a full board refresh is 2 credits (`info` plus `quotes/latest`).

### What the CMC API made possible

```text
One RWA namespace covers the universe (map), per-asset metadata (info), and the token-level
breakdown inside quotes/latest. That is enough to compare wrappers from different issuers without
scraping issuer sites. The token-level crypto_id then links each wrapper to the v3 history endpoint,
so one provider covers both the comparison and the 90-day series. map is free; `info` and
`quotes/latest` each batch 250 ids per credit, so a full board refresh costs 2 credits.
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
