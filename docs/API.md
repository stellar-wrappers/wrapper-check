# API

Read-only JSON API. All routes are server-rendered; the browser never calls CMC.

| Route | Purpose |
|---|---|
| `GET /api/v1/board` | Dispersion board (sortable, filterable) |
| `GET /api/v1/assets/[slug]` | One asset: wrapper comparison, venues, 90-day divergence |
| `GET /api/v1/thresholds` | Machine-readable thresholds |
| `GET /api/v1/version` | Deployed commit |
| `GET /api/v1/health` | Liveness check |
