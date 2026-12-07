# CMC API Hackathon submission packet

Last updated: 2026-12-07
Deadline: **2026-12-09 23:59 UTC** (DoraHacks may display 2026-12-10 00:00)
DoraHacks: <https://dorahacks.io/hackathon/coinmarketcap-api-202611/detail>
Track: **Real World Assets**
Status: submitted. Demo on YouTube (https://www.youtube.com/watch?v=c4iQbC8Q-Hk), X post (https://x.com/wag_mii/status/2130005383288910232), BUIDL (https://dorahacks.io/build/53624). Footer links on the live site point to all three.

| Item | State |
|---|---|
| DoraHacks registration | Done — you confirmed it on 2026-12-05 |
| Public repository | <https://github.com/wagmiiii/wrapper-check> (latest `main`) |
| Live demo | <https://wrapper-check.vercel.app> on live CMC data |
| Demo recording (silent) | `docs/submission/wrapper-check-demo.webm` — 77.2s, 1280×720, 9.2 MiB, silent, captioned |
| Demo video (**upload this**) | `docs/submission/wrapper-check-demo.mp4` — 77.2s, 1280×720, 2.6 MiB, H.264 High@4.0 + AAC stereo, faststart |
| Demo recording (WebM archive) | `docs/submission/wrapper-check-demo-narrated.webm` — same cut as VP9 + Opus, 10.2 MiB |
| Voiceover | Eight per-shot clips in `docs/submission/voiceover/`, assembled as `wrapper-check-voiceover-timed.mp3` (77.2s). ElevenLabs, voice George |
| X post | Copy ready below; **needs your X account** |
| BUIDL form | Fields ready below; **needs your DoraHacks session** |

## What I need from you

1. **Upload the demo video.** The file is `docs/submission/wrapper-check-demo.mp4` — MP4 so it works
   anywhere (DoraHacks does not take WebM). Upload it to YouTube as **Unlisted** (or Public) and keep
   the link; if the BUIDL form takes a direct upload, use the same MP4.
2. **Post on X.** Use the copy below, attach the video or put the video link in the post, and keep
   the post URL. Do not post the version with `https://dorahacks.io/build/53624` until that URL exists.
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

Upload `docs/submission/wrapper-check-demo.mp4` (2.6 MiB, 77.2s, 1280×720, H.264 High@4.0 + AAC stereo, faststart). DoraHacks does not take WebM; use this MP4 for both YouTube and any direct upload.
The narrated WebM cut `wrapper-check-demo-narrated.webm` (10.2 MiB) is kept as the archive, and the silent captioned cut `wrapper-check-demo.webm` (9.2 MiB) is the fallback if audio is not wanted.
The picture is live production until the final degraded-mode shot, which runs the same build locally
with the key removed.

**Narration is generated per shot, not as one read.** `docs/submission/voiceover-sections.json`
maps each paragraph to its shot window; `pnpm voiceover:sections` generates one clip per section into
`docs/submission/voiceover/`, and the mux places each clip at its start time. Measured lengths and
placements:

| Clip | Length | Placed at | Shot window |
|---|---|---|---|
| landing | 4.7s | 0:00 | 0:00–0:06 |
| proof | 5.4s | 0:06 | 0:06–0:12 |
| board | 7.5s | 0:12 | 0:12–0:22 |
| gold | 9.4s | 0:22 | 0:22–0:32 |
| history | 8.7s | 0:32 | 0:32–0:42 |
| evidence | 6.9s | 0:42 | 0:42–0:50 |
| method | 14.1s | 0:50 | 0:50–1:07 |
| degraded | 7.8s | 1:07 | 1:07–1:17 |

Every clip finishes inside its own window, so narration covers the whole 77s with a beat of silence
between sections. Changing a section means editing its `text` in the JSON, re-running the generator,
re-applying the level match below, and re-running the mux; keep each section under its window length.

**Levels and joins:** each clip is normalised with two-pass `loudnorm` to −16 LUFS with a −1.5 dBTP
ceiling, then given a 40 ms fade-out so a join cannot pop. Before mastering the clips spanned
−22.5 to −23.8 dB mean; afterwards −16.5 to −17.1 (0.6 dB apart). Use `linear=true` so the duration
is unchanged.

```bash
for f in voiceover/*.mp3; do
  dur=$("$FF/ffprobe" -v error -show_entries format=duration -of default=nw=1:nk=1 "$f")
  echo "$FF/ffmpeg -i \"$f\" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null -"
  # feed measured_I / measured_TP / measured_LRA / measured_thresh / offset back in:
  st=$(awk "BEGIN{printf \"%.3f\", $dur-0.04}")
  "$FF/ffmpeg" -y -i "$f" -af \
    "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=…:measured_TP=…:measured_LRA=…:measured_thresh=…:offset=…:linear=true,afade=t=out:st=$st:d=0.04" \
    -ar 44100 -ac 1 -c:a libmp3lame -b:a 128k "$f.norm.mp3" && mv "$f.norm.mp3" "$f"
done
```

**Requirements for the mux (no sudo, no system install):** a static ffmpeg build.

```bash
mkdir -p /tmp/ffmpeg-static-dl && cd /tmp/ffmpeg-static-dl
curl -fsSL -o ffmpeg.tar.xz https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz
tar -xf ffmpeg.tar.xz && FF=$(ls -d /tmp/ffmpeg-static-dl/ffmpeg-*-static)
cd -   # back to docs/submission

INPUTS="-i voiceover/01-landing.mp3 -i voiceover/02-proof.mp3 -i voiceover/03-board.mp3 \
 -i voiceover/04-gold.mp3 -i voiceover/05-history.mp3 -i voiceover/06-evidence.mp3 \
 -i voiceover/07-method.mp3 -i voiceover/08-degraded.mp3"

# Video is input 0, so the clips are 1..8 and each is delayed to its shot start (ms).
FILTER='[1:a]adelay=1:all=1[a1];[2:a]adelay=6000:all=1[a2];[3:a]adelay=12000:all=1[a3];\
[4:a]adelay=22000:all=1[a4];[5:a]adelay=32000:all=1[a5];[6:a]adelay=42000:all=1[a6];\
[7:a]adelay=50000:all=1[a7];[8:a]adelay=67000:all=1[a8];\
[a1][a2][a3][a4][a5][a6][a7][a8]amix=inputs=8:normalize=0:dropout_transition=0:duration=longest,\
apad=whole_dur=77.24,atrim=0:77.24[a]'

"$FF/ffmpeg" -y -i wrapper-check-demo.webm $INPUTS -filter_complex "$FILTER" \
  -map 0:v:0 -map "[a]" -c:v copy -c:a libopus -b:a 96k -ar 48000 -ac 1 -t 77.24 \
  wrapper-check-demo-narrated.webm
```

For the audio-only file (input 0 is the first clip, so the indices shift down by one): same filter
with `[0:a]`…`[7:a]` and `-map "[a]" -c:a libmp3lame -b:a 128k -ar 44100 -ac 1` into
`wrapper-check-voiceover-timed.mp3`.

Do not use `-shortest` with `apad` here: with stream copy it never terminates. The explicit
`-t 77.24` is what bounds the file.

`pnpm voiceover` still renders a single continuous read of `voiceover.txt` if you ever want one; the
demo uses the sectioned path above. The MP4 is the same cut encoded for upload:

```bash
"$FF/ffmpeg" -y -i wrapper-check-demo.webm $INPUTS -filter_complex "$FILTER" \
  -map 0:v:0 -map "[a]" -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p \
  -profile:v high -level 4.0 -r 25 -c:a aac -b:a 128k -ar 48000 -ac 2 \
  -movflags +faststart -t 77.24 wrapper-check-demo.mp4
```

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
Demo: https://www.youtube.com/watch?v=c4iQbC8Q-Hk
BUIDL: https://dorahacks.io/build/53624
```

If you need an X URL before the BUIDL exists (278 weighted characters with a real video URL):

```text
Wrapper Check: every tokenized wrapper of one RWA, with the spread in bps. GOLD: 7. NVDA: 9.

@CoinMarketCap #BuildwithCMC (RWA) — CMC's RWA API made a whole-universe board possible.

Live: https://wrapper-check.vercel.app
Demo: https://www.youtube.com/watch?v=c4iQbC8Q-Hk
Hackathon: https://dorahacks.io/hackathon/coinmarketcap-api-202611/detail
```

Then reply to that post with:

```text
BUIDL: https://dorahacks.io/build/53624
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
| Demo video | `https://www.youtube.com/watch?v=c4iQbC8Q-Hk` |
| X post | `https://x.com/wag_mii/status/2130005383288910232` |
| Team size | Solo (adjust if you are submitting as a team) |
| Built with | `Next.js 16, TypeScript, Tailwind CSS, Vercel, CoinMarketCap Pro API` |
| CoinMarketCap Message | Paste the combined text from the two sections below ("What the CMC API made possible" and "Where the API got in the way"). Ready-to-paste copy is in the subsection immediately after this table. |

### CoinMarketCap Message (ready to paste)

```text
What the CMC API made possible:
One namespace covers the whole RWA universe (map), per-asset metadata (info), and the token-level
breakdown inside quotes/latest, so wrappers from different issuers can be compared without scraping
issuer sites or hand-joining symbols. The token-level crypto_id links each wrapper to the v3 crypto
endpoints, which is how we get per-token history without a second provider. map is free; info and
quotes/latest each batch 250 ids per credit, so a full board refresh costs 2 credits.

Where the API got in the way:
- /v5/real-world-assets/market-pairs/list is recommended for the RWA track but returns HTTP 403
  (error_code "1006", "plan doesn't support this endpoint") on the Startup key.
- status.error_code is a string ("0") on v5 RWA responses but a number on /v1/key/info.
- Query parameters are rwa_id / rwa_slug / symbol; sending id returns 4002.
- RWA results are wrapped in data.rwa_assets[], while v3 keys data by crypto-id string.
- info.about is an object, not the string the schema suggests.
- No underlying-asset price is exposed, although the track frames a comparison to the underlying;
  tradfi_markets gives venue links only.
- Token records carry no per-token last_updated, so a stale single wrapper cannot be detected directly.
- RWA aggregate history and v3 token history start their daily periods on different clocks.
- Historical requests beyond the plan lookback return 403.

What we would ask for:
1. A plan table that matches the Tracks page: either allow market-pairs on Startup during the
   event, or stop recommending it there.
2. Consistent error_code typing (string vs number) across versions.
3. A per-token last_updated so a stale wrapper can be flagged without asset-level inference.
4. One result container convention for RWA and v3 endpoints.
```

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
