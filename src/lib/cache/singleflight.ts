/**
 * Single-flight upstream calls (R-4.1).
 *
 * Concurrent requests for the same key share one in-flight promise. On
 * serverless this is per instance; treat it as an optimisation, never as
 * correctness (a cache miss must still be handled).
 *
 * TODO(R-4.1): implement with a module-level Map and cleanup in `finally`.
 */

export function singleflight<T>(_key: string, _run: () => Promise<T>): Promise<T> {
  throw new Error("TODO(R-4.1): singleflight is not implemented yet");
}
