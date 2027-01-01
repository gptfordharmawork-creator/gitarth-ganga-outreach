// Lightweight distributed rate-limit seam (zero npm dependencies).
// Uses the function rate_limit_hit in Supabase (supabase/schema.sql; SUPABASE_URL +
// SUPABASE_SERVICE_ROLE_KEY) for cross-instance hourly rate limiting. Falls back seamlessly
// to an in-memory per-instance bucket when env vars are absent or Supabase is unreachable.

import { createHash } from "node:crypto";

const DEFAULT_WINDOW_MS = 60 * 60 * 1000;
const MEM_MAX_KEYS = 5000;
const memBuckets = new Map();

function supabaseConfig() {
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  return url && key ? { url, key } : null;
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

async function checkSupabase(cfg, key, limit, windowMs) {
  const r = await fetch(`${cfg.url}/rest/v1/rpc/rate_limit_hit`, {
    method: "POST",
    headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, "Content-Type": "application/json" },
    // The key may hold an internet address: only its fingerprint is stored.
    body: JSON.stringify({
      p_key: createHash("sha256").update(key).digest("hex"),
      p_window_seconds: Math.max(1, Math.ceil(windowMs / 1000))
    }),
    signal: AbortSignal.timeout(2000)
  });
  if (!r.ok) throw new Error(`supabase-${r.status}`);
  const row = (await r.json())?.[0];
  const count = Number(row?.hits);
  if (!(count >= 1)) throw new Error("supabase-empty");
  const ok = count <= limit;
  return {
    ok,
    remaining: Math.max(0, limit - count),
    retryAfter: ok ? 0 : Math.max(1, Number(row.retry_after) || 1),
    backend: "supabase"
  };
}

export async function checkRateLimit(key, limitPerHour, windowMs = DEFAULT_WINDOW_MS) {
  const limit = Number(limitPerHour);
  if (!Number.isFinite(limit) || limit <= 0) {
    return { ok: true, remaining: null, retryAfter: 0, backend: "off" };
  }
  const cleanKey = String(key || "anon").slice(0, 128);
  const winMs = Number.isFinite(Number(windowMs)) && Number(windowMs) > 0 ? Number(windowMs) : DEFAULT_WINDOW_MS;

  const cfg = supabaseConfig();
  if (cfg) {
    try {
      return await checkSupabase(cfg, cleanKey, Math.floor(limit), winMs);
    } catch {
      // Seamless fallback to in-memory limiter if Supabase is temporarily unavailable.
    }
  }
  return checkMemory(cleanKey, Math.floor(limit), winMs);
}
