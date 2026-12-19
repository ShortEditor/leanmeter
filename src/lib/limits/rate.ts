/**
 * Per-IP rate limiting for the one endpoint that costs money.
 *
 * A sliding window in memory. On a serverless platform this is per instance, so
 * it is a speed bump rather than a wall; the spend cap behind it is the thing
 * that actually bounds the bill, and the docs say so rather than implying this
 * is stronger than it is.
 */
export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export class SlidingWindowLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  check(key: string, now: number = Date.now()): RateLimitDecision {
    const cutoff = now - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((time) => time > cutoff);

    if (recent.length >= this.limit) {
      const oldest = recent[0] ?? now;
      this.hits.set(key, recent);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000)),
      };
    }

    recent.push(now);
    this.hits.set(key, recent);
    return { allowed: true, remaining: this.limit - recent.length, retryAfterSeconds: 0 };
  }

  reset(): void {
    this.hits.clear();
  }
}

/** Five readings an hour per address: enough to try, not enough to farm. */
export const intakeLimiter = new SlidingWindowLimiter(5, 60 * 60 * 1000);
