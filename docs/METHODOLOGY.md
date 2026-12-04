# Methodology

Draft. Mirrors the `/methodology` page (FR-3, R-5.6). Fill in as the domain functions land.

## What we compare

Tokenized wrappers of one real-world asset: several tokens, often from different issuers,
that each claim exposure to the same underlying. We compare **wrappers against each other**.
We do not compare a wrapper against the underlying asset, and we do not show the underlying's
price: CMC's RWA responses give venues where the underlying trades, not a price quote we can
use for comparison (decision D10).

## Terms

| Term | Definition | Task |
|---|---|---|
| Usable token | `price > 0` | R-3.2 |
| Liquid token | usable and 24h volume at or above `MIN_VOLUME_USD` (default 10,000) | R-3.2 |
| Suspect price | further than `SUSPECT_THRESHOLD` (default 10%) from the median price | R-3.2 |
| Reference price | volume-weighted mean over liquid, non-suspect wrappers; needs 2 or more | R-3.3 |
| Deviation | `(price / reference - 1) * 10,000` bps | R-3.4 |
| Spread | `(max - min) / min * 10,000` bps over included wrappers | R-3.4 |
| Turnover | 24h volume / market cap; null when market cap is missing or not positive | R-3.4 |

## Divergence history

Asset pages chart the daily spread over the last 90 days, computed from each wrapper's own
token history (`/v3/cryptocurrency/quotes/historical` by `crypto_id`) on one UTC daily grid.
Days where fewer than two wrappers report a price are left as gaps; the line breaks instead
of interpolating. The RWA aggregate series is never mixed into this chart, because its daily
periods start on a different clock per asset type.

## Duplicate wrappers

A wrapper is one `crypto_id`. If CMC lists the same id twice for an asset, it is dropped before
anything is counted, so a repeated record can never inflate the wrapper count or the market cap.
The 2026-12-04 capture contained no duplicates. Wrapper Check does not attempt to merge different
tokens that track the same asset: each issuer's token is its own wrapper.

## Where the underlying trades

Asset pages list the venues CMC reports for the underlying in `tradfi_markets`, deduplicated by
exchange and ticker. These are links for context. Wrapper Check does not compare a token against an
underlying price, because the API does not supply one; the comparison on this site is always
wrapper against wrapper.

## Flags

Filled in by R-3.5 and R-3.6. `STRUCTURAL` marks asset types where cross-wrapper gaps are
expected by design (government securities, real estate). `OUTSIDE_SESSION` and
`UNKNOWN_SESSION` apply to stocks and ETFs only.

## Staleness and closed markets

The asset-level `last_updated` stops moving when the underlying market closes, so an old
timestamp during a closed session is expected, not stale. A wrapper is flagged `STALE` only
when it is older than the freshness window while its market is otherwise open (or when the
asset has no session concept, such as a commodity).

## Limitations

- USD only; no conversion.
- Session logic uses US market hours and a bundled NYSE holiday list, not every venue.
- History comes from per-token crypto history on one UTC daily grid; gaps are shown, not filled.
- Prices are CMC aggregates, not executable quotes.
- Dispersion between wrappers is not an opportunity. Fees, spreads, redemption terms and
  settlement differ by issuer.

## Disclaimer

Wrapper Check is an informational tool built on CoinMarketCap API data. It does not provide
financial advice and does not show the price of the underlying asset.
