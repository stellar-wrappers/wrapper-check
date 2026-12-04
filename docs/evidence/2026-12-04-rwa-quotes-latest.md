# Evidence: RWA quotes, 2026-12-04

Captured from production with the hackathon key. The key is sent only as the
`X-CMC_PRO_API_KEY` request header and is not reproduced anywhere in this file.

## Request

```http
GET /v5/real-world-assets/quotes/latest?rwa_id=1,2 HTTP/1.1
Host: pro-api.coinmarketcap.com
Accept: application/json
X-CMC_PRO_API_KEY: <redacted>
```

## Response (trimmed; real values, not docs examples)

```json
{
  "data": {
    "rwa_assets": [
      {
        "name": "Gold",
        "symbol": "GOLD",
        "slug": "gold",
        "rwa_id": 1,
        "asset_type": "commodity",
        "rwa_rank": 1,
        "has_tokens": true,
        "average_tokenized_price": 3618.6397643973505,
        "tokenized_market_cap": 4431102240.32224,
        "tokenized_volume_24h": 654300249.6733892,
        "last_updated": "2026-12-04T07:23:11.410Z",
        "tokens": [
          {
            "symbol": "PAXG",
            "name": "PAX Gold",
            "price": 3618.659954282079,
            "crypto_id": 4705,
            "issuer_id": "68904c24abae9b5b9fb35815",
            "issuer_name": "Paxos",
            "market_cap": 1618671539.255226,
            "volume_24h": 255569202.08016962
          }
        ],
        "tradfi_markets": []
      },
      {
        "name": "Nvidia Corp",
        "symbol": "NVDA",
        "rwa_id": 2,
        "asset_type": "stock",
        "tokens": "9 tokens",
        "tradfi_markets": [
          {
            "exchange": { "slug": "binance", "name": "Binance", "exchange_id": 270 },
            "ticker": "NVDA",
            "market_url": "https://www.binance.com/en/stocks/EQ_NVDA"
          }
        ]
      }
    ]
  },
  "status": {
    "timestamp": "2026-12-04T07:23:15.910Z",
    "error_code": "0",
    "error_message": "",
    "elapsed": 12,
    "credit_count": 1
  }
}
```

## What this establishes

- `data.rwa_assets[]` is the result container; ids are `rwa_id` (not `id`).
- `status.error_code` is a **string** on this API (`"0"` for success).
- `tokens[]` carries `crypto_id`, `issuer_id` (24-char hex), price, market cap and 24h volume.
- `tradfi_markets[].exchange` is an object with `slug`, `name`, `exchange_id`.
- Gold has 7 wrappers and Nvidia 9 at capture time; the wrapper premise is real, not hypothetical.
- One request covering two assets cost 1 credit (`credit_count: 1`).

## Also verified the same day

| Probe | Result |
|---|---|
| `GET /v1/key/info` | 450,000 credits/month, 600 requests/minute, `error_code: 0` (number here) |
| `GET /v5/real-world-assets/map` | 91 assets with tokens; 0 credits |
| `GET /v5/real-world-assets/market-pairs/list?id=2` | HTTP 403, `error_code: "1006"`, plan does not support it |
| `GET /v3/cryptocurrency/quotes/historical?id=36992` | 200; `data` is keyed by crypto id **string**; daily points at 00:00Z |
