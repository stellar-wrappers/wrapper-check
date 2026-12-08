/**
 * Best-effort rate limiting for the public request surface.
 *
 * Two layers, both per instance:
 *  - per-client buckets, keyed by a platform-provided address;
 *  - a global ceiling per route class that does not depend on the address, so a
 *    rotated or spoofed client key cannot buy unlimited upstream calls.
 *
 * This is still not a distributed limiter: Vercel may run many instances, so it
 * is a cheap floor in front of CMC and Horizon, not a replacement for a WAF rule.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
const globalBuckets = new Map<string, Bucket>();
const MAX_BUCKETS = 10_000;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function consume(
  store: Map<string, Bucket>,
  key: string,
  limit: number,
  windowMs: number,
  now: number,
): RateLimitResult {
  let bucket = store.get(key);

  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    store.set(key, bucket);
  }

  bucket.count += 1;

  return {
    allowed: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
    retryAfterSeconds: Math.max(0, Math.ceil((bucket.resetAt - now) / 1000)),
  };
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): RateLimitResult {
  const result = consume(buckets, key, limit, windowMs, now);

  if (buckets.size > MAX_BUCKETS) {
    for (const [candidate, entry] of buckets) {
      if (entry.resetAt <= now) buckets.delete(candidate);
    }
    // Still over the cap means addresses are rotating faster than entries expire.
    // Dropping the window is a far cheaper failure than letting the map grow until
    // the instance runs out of memory; the global ceiling still applies.
    if (buckets.size > MAX_BUCKETS) buckets.clear();
  }

  return result;
}

/**
 * Ceiling shared by every client on this instance. The map is fixed-size (one
 * key per route class) and never evicted, so clearing per-client buckets can
 * never reset the global budget.
 */
export function checkGlobalRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): RateLimitResult {
  return consume(globalBuckets, key, limit, windowMs, now);
}

/** Test helper. */
export function resetRateLimits(): void {
  buckets.clear();
  globalBuckets.clear();
}
