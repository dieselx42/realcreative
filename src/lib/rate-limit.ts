/**
 * Minimal sliding-window rate limiter, keyed by an arbitrary string (we use the
 * client IP). State is in-memory and therefore per serverless instance: it
 * blunts casual abuse and runaway loops, but it is NOT a hard global limit.
 * For a hard cap, add a Vercel Firewall rate-limit rule on /api/scan/*.
 */

const hits = new Map<string, number[]>();
const MAX_TRACKED_KEYS = 5000;

export interface RateLimitResult {
  ok: boolean;
  /** Seconds until the oldest hit leaves the window (only meaningful when !ok). */
  retryAfterSec: number;
}

export function rateLimit(
  key: string,
  max: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;

  const recent = (hits.get(key) ?? []).filter((t) => t > cutoff);

  if (recent.length >= max) {
    hits.set(key, recent);
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000)),
    };
  }

  recent.push(now);
  hits.set(key, recent);

  // Keep memory bounded on long-lived instances.
  if (hits.size > MAX_TRACKED_KEYS) {
    for (const [k, times] of hits) {
      if (!times.some((t) => t > cutoff)) hits.delete(k);
    }
  }

  return { ok: true, retryAfterSec: 0 };
}

/** Best-effort client IP from proxy headers (Vercel sets x-forwarded-for). */
export function ipFromHeaders(headers: { get(name: string): string | null }): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}

export function clientIp(request: Request): string {
  return ipFromHeaders(request.headers);
}
