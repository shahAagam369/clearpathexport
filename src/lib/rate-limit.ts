import "server-only";

/**
 * In-memory limiter. Fine for a single Node process (MilesWeb Node app).
 * For several instances, move these maps to Redis.
 */
type Bucket = { count: number; reset: number };
type Lock = { fails: number; until: number };

const g = globalThis as unknown as { __rl?: Map<string, Bucket>; __lock?: Map<string, Lock> };
const buckets = (g.__rl ??= new Map());
const locks = (g.__lock ??= new Map());

/** Sliding window: max `limit` hits per `windowMs` for a key. */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  b.count++;
  if (b.count > limit) return { ok: false, retryAfter: Math.ceil((b.reset - now) / 1000) };
  return { ok: true, retryAfter: 0 };
}

/** Login lockout: after 3 wrong passwords the key waits 30–50 seconds (longer for repeat offenders). */
export function lockStatus(key: string) {
  const l = locks.get(key);
  const now = Date.now();
  if (l && l.until > now) return { locked: true, retryAfter: Math.ceil((l.until - now) / 1000) };
  return { locked: false, retryAfter: 0 };
}

export function registerFailure(key: string) {
  const now = Date.now();
  const l = locks.get(key) ?? { fails: 0, until: 0 };
  l.fails++;
  let retryAfter = 0;
  if (l.fails % 3 === 0) {
    const rounds = l.fails / 3; // 1st lock 30s, then 40s, then 50s max
    retryAfter = Math.min(50, 20 + rounds * 10);
    l.until = now + retryAfter * 1000;
  }
  locks.set(key, l);
  return { locked: retryAfter > 0, retryAfter, remaining: 3 - (l.fails % 3) };
}

export function clearFailures(key: string) {
  locks.delete(key);
}

// housekeeping
setInterval(() => {
  const now = Date.now();
  for (const [k, b] of buckets) if (b.reset < now) buckets.delete(k);
  for (const [k, l] of locks) if (l.until < now - 15 * 60_000) locks.delete(k);
}, 60_000).unref?.();
