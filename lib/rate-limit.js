// Fixed-window, in-memory rate limiter for the contact API (SEC-01).
// State lives in per-instance memory: on serverless each instance has its own
// counters and they reset on cold start, so this is a speed bump, not a guarantee.

export function createRateLimiter({ limit, windowMs }) {
  const hits = new Map(); // key -> { count, resetAt }

  return function check(key, now = Date.now()) {
    for (const [k, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(k);
    }

    let entry = hits.get(key);
    if (!entry) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;
    if (entry.count > limit) {
      return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
    }
    return { allowed: true, retryAfterSec: 0 };
  };
}
