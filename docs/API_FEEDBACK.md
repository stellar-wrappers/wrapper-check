# CMC API feedback

Hackathon requirement: a short note on what the API made possible and where it got in the way.
Keep entries concrete, with the endpoint, the observed behaviour, and the date. **Mark nothing
as observed until it is reproduced against a real response.**

## Made possible

- One API gives the whole RWA universe (`map`), per-asset metadata (`info`), and the
  token-level breakdown inside `quotes/latest`, so wrappers can be compared without scraping
  or joining issuer websites.
- Issuer endpoints expose who issues what, which is otherwise scattered across issuer docs.

## Got in the way (candidates, unverified)

| Candidate | Endpoint | Status |
|---|---|---|
| No underlying-asset price, although the RWA track suggests comparison against the underlying | `quotes/latest`, `info` | Unverified (A14) |
| Per-token price history needs a second endpoint family (`/v3/cryptocurrency/...` by `crypto_id`) | RWA + v3 | Unverified (A5) |
| `market-pairs/list` is recommended on the Tracks tab but gated to Growth+ in the docs | `market-pairs/list` | Unverified (A13, R-1.7) |
| Documentation examples carry inconsistent timestamps | docs | Unverified (A11) |
| RWA daily grids start at different times per asset type, so aggregate and token history cannot be mixed | `quotes/historical` | Unverified (D5) |
| Historical requests beyond the plan lookback return 403 | `quotes/historical` | Unverified (A3) |

Replace "Unverified" with the date, request, and response excerpt once reproduced.
