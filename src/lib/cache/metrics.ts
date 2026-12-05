/**
 * Lightweight in-memory metrics for cache and data-source observability.
 *
 * Per-instance only (serverless): treat as a diagnostic signal, never as a
 * source of truth. Reset on cold start.
 */

export interface CacheMetrics {
  boardLive: number;
  boardCache: number;
  boardSnapshot: number;
  upstreamCalls: number;
  lastSnapshotServeAt: string | null;
}

const metrics: CacheMetrics = {
  boardLive: 0,
  boardCache: 0,
  boardSnapshot: 0,
  upstreamCalls: 0,
  lastSnapshotServeAt: null,
};

export function recordBoardSource(source: "live" | "cache" | "snapshot"): void {
  if (source === "live") metrics.boardLive += 1;
  else if (source === "cache") metrics.boardCache += 1;
  else {
    metrics.boardSnapshot += 1;
    metrics.lastSnapshotServeAt = new Date().toISOString();
  }
}

export function recordUpstreamCall(count = 1): void {
  metrics.upstreamCalls += count;
}

export function getMetrics(): CacheMetrics {
  return { ...metrics };
}

export function resetMetrics(): void {
  metrics.boardLive = 0;
  metrics.boardCache = 0;
  metrics.boardSnapshot = 0;
  metrics.upstreamCalls = 0;
  metrics.lastSnapshotServeAt = null;
}
