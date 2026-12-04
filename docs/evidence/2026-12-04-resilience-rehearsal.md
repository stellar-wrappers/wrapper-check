# Deployed-site resilience rehearsal — 2026-12-04

Covers R-8.2 (forced snapshot, bad key), R-8.3 (Basic-tier behaviour) and R-8.6 (load
and credit cost) against the real Vercel deployment. Keys are redacted; no request
headers are reproduced here.

## Environments

| Case | How | Result |
|---|---|---|
| Forced snapshot (key removed) | Preview deployment with no `CMC_PRO_API_KEY` in the Preview environment | Board renders, badge reads `Snapshot fallback` |
| Bad key | Preview deployment whose `CMC_PRO_API_KEY` was set to the literal string `definitely-not-a-valid-cmc-key` | Same, and no page throws |
| Basic-tier stress | Same preview with `CACHE_TTL_MULTIPLIER=12` (quotes cached 60 min instead of 5) | All routes render; upstream failures never reach the UI |

Preview deployments are protected by Vercel Authentication, so requests were made with
`vercel curl` (automation bypass), not plain HTTP. The two test variables were deleted
from the Preview environment afterwards.

## Route matrix under a bad key and 12x TTL

| Route | Rendered | Notes |
|---|---|---|
| `/` | yes | `Snapshot fallback`, 80 assets, sort chips and filters work |
| `/assets/gold` | yes | Wrapper cards render; chart panel shows "No divergence history to show" |
| `/assets/nvidia` | yes | Same graceful chart fallback; venue panel renders from the snapshot |
| `/issuers` | yes | Issuer cards render from the snapshot |
| `/methodology` | yes | Static page |
| `/evidence` | yes | Shows `Snapshot fallback` and the credit/key status |
| `/api/v1/board` | yes | `{"freshness":{"source":"snapshot"…}}` |
| `/assets/definitely-missing` | yes | 404 page ("No such asset here") |

No blank page, no unhandled error, no stack trace. This is the failure mode that matters
after 9 Dec if the key is removed, rate-limited, or downgraded.

## Load and credit cost (production, live key)

- Burst 1: 100 requests across `/`, `/assets/gold`, `/issuers`, `/api/v1/board` at
  concurrency 20 → **100/100 HTTP 200**, 7.4 s wall clock.
- Burst 2: 60 requests across `/assets/nvidia` and `/api/v1/assets/nvidia` (the most
  expensive page: 4 history calls on a cold cache) at concurrency 15 → **60/60 HTTP 200**,
  4.3 s.
- CMC `/v1/key/info` before burst 2: `current_month.credits_used = 72`, `credits_left = 449928`.
- After burst 2: unchanged `72`. **Delta 0 credits for 60 requests.**

Conclusion (A12): Next's fetch cache plus single-flight absorbs repeated judge traffic;
per-instance memory caching is not needed for correctness. A cold cache still costs about
2 credits for the board and ~4 for one asset page's history, so the 450k budget is not at
risk from page views.

## Full-history secret scan (R-10.8)

`git log -S"<live key>"` returns no commits, and no fixture contains a `CMC_*_API_KEY`
assignment. CI's gitleaks job is green on every push. The pre-commit guard
(`.githooks/pre-commit`) was tested both ways: it blocks a staged 32-character hex token
and passes a clean file.
