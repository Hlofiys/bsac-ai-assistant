import "server-only";

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number | null;
};

type Entry = {
  count: number;
  resetAt: number;
};

const MIN_WINDOW_MS = 10;

function getWindowMs(): number {
  const raw = process.env.RATE_LIMIT_WINDOW_MS;
  const parsed = raw ? Number.parseInt(raw, 10) : NaN;
  return Number.isFinite(parsed) && parsed > 0
    ? Math.max(parsed, MIN_WINDOW_MS)
    : 60_000;
}

function getMaxRequests(): number {
  const raw = process.env.RATE_LIMIT_MAX_REQUESTS;
  const parsed = raw ? Number.parseInt(raw, 10) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 30;
}

const store = new Map<string, Entry>();

function getClientKey(request: Request): string {
  const user = request.headers.get("x-forwarded-user");
  if (user && user.trim()) return `user:${user.trim()}`;

  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor && forwardedFor.trim()) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return `ip:${first}`;
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp && realIp.trim()) return `ip:${realIp.trim()}`;

  return "ip:anonymous";
}

export function checkRateLimit(request: Request): RateLimitResult {
  const now = Date.now();
  const windowMs = getWindowMs();
  const maxRequests = getMaxRequests();

  for (const [key, entry] of store) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }

  const key = getClientKey(request);
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1, retryAfterMs: null };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterMs: entry.resetAt - now,
    };
  }

  entry.count += 1;
  return {
    allowed: true,
    remaining: maxRequests - entry.count,
    retryAfterMs: null,
  };
}

export function rateLimitConfig() {
  return { windowMs: getWindowMs(), maxRequests: getMaxRequests() };
}

export function _resetRateLimiterForTests() {
  store.clear();
}
