/**
 * Single-flight upstream calls (R-4.1).
 *
 * Concurrent requests for the same key share one in-flight promise. On
 * serverless this is per instance; treat it as an optimisation, never as
 * correctness (a cache miss must still be handled).
 */

const inFlight = new Map<string, Promise<unknown>>();

export function singleflight<T>(key: string, run: () => Promise<T>): Promise<T> {
  const existing = inFlight.get(key);
  if (existing) return existing as Promise<T>;

  const promise = run().finally(() => {
    inFlight.delete(key);
  });

  inFlight.set(key, promise);
  return promise;
}

/** Test helper: forget all in-flight entries. */
export function resetSingleflight(): void {
  inFlight.clear();
}
