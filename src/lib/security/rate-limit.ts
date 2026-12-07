/**
 * Best-effort per-instance rate limiting for the public request surface.
 *
 * This is deliberately not a distributed limiter: Vercel may run many
 * instances, so it is a cheap floor in front of CMC, not a replacement for a
 * WAF rule. Keys are bucketed by client IP and route class.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 10_000;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): RateLimitResult {
  let bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;

  if (buckets.size > MAX_BUCKETS) {
    for (const [candidate, entry] of buckets) {
      if (entry.resetAt <= now) buckets.delete(candidate);
    }
    // Still over the cap means the live keys themselves are unbounded, which a
    // client-chosen address makes cheap. Dropping the window is a far cheaper
    // failure than letting the map grow until the instance runs out of memory.
    if (buckets.size > MAX_BUCKETS) buckets.clear();
  }

  return {
    allowed: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
    retryAfterSeconds: Math.max(0, Math.ceil((bucket.resetAt - now) / 1000)),
  };
}

/** Test helper. */
export function resetRateLimits(): void {
  buckets.clear();
}
