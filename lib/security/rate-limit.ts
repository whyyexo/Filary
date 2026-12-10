type Bucket = { count: number; resetAt: number };

const globalState = globalThis as typeof globalThis & { __heliosRateLimits?: Map<string, Bucket> };
const buckets = globalState.__heliosRateLimits ??= new Map<string, Bucket>();
const MAX_BUCKETS = 10_000;

export function hitRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterMs: number } {
  const now = Date.now();
  let bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    if (!bucket && buckets.size >= MAX_BUCKETS) {
      pruneRateLimits();
      // Fail closed at capacity; evicting active buckets would reset limits.
      if (buckets.size >= MAX_BUCKETS) return { allowed: false, remaining: 0, retryAfterMs: windowMs };
    }
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;
  const remaining = Math.max(0, limit - bucket.count);
  const allowed = bucket.count <= limit;

  return {
    allowed,
    remaining,
    retryAfterMs: allowed ? 0 : Math.max(0, bucket.resetAt - now),
  };
}

export function getHits(key: string): number {
  const bucket = buckets.get(key);
  if (!bucket || Date.now() >= bucket.resetAt) return 0;
  return bucket.count;
}

/** Periodic cleanup — call from server tick */
export function pruneRateLimits() {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (now >= bucket.resetAt) buckets.delete(key);
  }
}
