// Lightweight distributed rate-limit seam (zero npm dependencies).
// Uses Upstash Redis REST API (KV_REST_API_URL + KV_REST_API_TOKEN) when configured
// for cross-instance hourly rate limiting. Falls back seamlessly to an in-memory
// per-instance bucket when env vars are absent or Upstash is unreachable.

const DEFAULT_WINDOW_MS = 60 * 60 * 1000;
const MEM_MAX_KEYS = 5000;
const memBuckets = new Map();

function upstashConfig() {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").trim().replace(/\/+$/, "");
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();
  return url && token ? { url, token } : null;
}

function checkMemory(key, limit, windowMs) {
  const now = Date.now();
  let b = memBuckets.get(key);
  if (!b || b.reset <= now) {
    b = { n: 0, reset: now + windowMs };
    memBuckets.set(key, b);
  }
  b.n += 1;
  if (memBuckets.size > MEM_MAX_KEYS) {
    for (const [k, v] of memBuckets) {
      if (v.reset <= now) memBuckets.delete(k);
    }
  }
  const ok = b.n <= limit;
  return {
    ok,
    remaining: Math.max(0, limit - b.n),
    retryAfter: ok ? 0 : Math.max(1, Math.ceil((b.reset - now) / 1000)),
    backend: "memory"
  };
}

async function checkUpstash(cfg, key, limit, windowMs) {
  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
  const redisKey = `gg:rl:${key}`;
  const body = JSON.stringify([
    ["INCR", redisKey],
    ["TTL", redisKey]
  ]);
  const r = await fetch(`${cfg.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json"
    },
    body
  });
  if (!r.ok) {
    throw new Error(`upstash-${r.status}`);
  }
  const data = await r.json();
  const count = Number(data?.[0]?.result ?? 0);
  let ttl = Number(data?.[1]?.result ?? -1);

  if (count === 1 || ttl < 0) {
    await fetch(`${cfg.url}/expire/${encodeURIComponent(redisKey)}/${windowSec}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.token}` }
    }).catch(() => {});
    ttl = windowSec;
  }

  const ok = count <= limit;
  return {
    ok,
    remaining: Math.max(0, limit - count),
    retryAfter: ok ? 0 : Math.max(1, ttl > 0 ? ttl : windowSec),
    backend: "upstash"
  };
}

/* true when a shared store is set up (Vercel > Storage > Upstash): only then does a count hold across function instances */
export function sharedLimits() { return Boolean(upstashConfig()); }

export async function checkRateLimit(key, limitPerHour, windowMs = DEFAULT_WINDOW_MS) {
  const limit = Number(limitPerHour);
  if (!Number.isFinite(limit) || limit <= 0) {
    return { ok: true, remaining: null, retryAfter: 0, backend: "off" };
  }
  const cleanKey = String(key || "anon").slice(0, 128);
  const winMs = Number.isFinite(Number(windowMs)) && Number(windowMs) > 0 ? Number(windowMs) : DEFAULT_WINDOW_MS;

  const cfg = upstashConfig();
  if (cfg) {
    try {
      return await checkUpstash(cfg, cleanKey, Math.floor(limit), winMs);
    } catch {
      // Seamless fallback to in-memory limiter if Upstash is temporarily unavailable.
    }
  }
  return checkMemory(cleanKey, Math.floor(limit), winMs);
}
