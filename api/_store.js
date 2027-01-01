// v44.50: WHERE READERS' REPORTS ARE KEPT (a name with "_" is never a route). One Redis database, reached over its REST address; no package is needed.
// Vercel sets the two settings when a Redis database (Upstash) is connected to the project. Without them nothing is kept, and keep() says so.
// One list for each month, newest first. A list is deleted one year after its month began, so nothing is kept for longer than one year:
// the privacy text in gg-tools.js says the same. Change both together.
const ENV = process.env, MONTH_MAX = 10000, YEAR_S = 365 * 24 * 60 * 60;
const url = () => (ENV.KV_REST_API_URL || ENV.UPSTASH_REDIS_REST_URL || "").trim().replace(/\/+$/, "");
const token = () => (ENV.KV_REST_API_TOKEN || ENV.UPSTASH_REDIS_REST_TOKEN || "").trim();
export function storeReady() { return Boolean(url() && token()); }
/* true only when the database has confirmed every step; never throws */
export async function keep(name, rec, now = new Date()) {
  if (!storeReady()) return false;
  const key = name + ":" + now.toISOString().slice(0, 7), ends = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) / 1000 + YEAR_S;
  try {
    const r = await fetch(url() + "/multi-exec", { method: "POST", headers: { Authorization: "Bearer " + token(), "Content-Type": "application/json" },
      body: JSON.stringify([["LPUSH", key, JSON.stringify(rec)], ["LTRIM", key, "0", String(MONTH_MAX - 1)], ["EXPIREAT", key, String(ends)]]), signal: AbortSignal.timeout(4000) });
    const out = await r.json().catch(() => null), ok = r.ok && Array.isArray(out) && out.length === 3 && out.every(x => x && !x.error);
    if (!ok) console.warn("[Kosh] the report was not kept: the store answered " + r.status);
    return ok;
  } catch (e) { console.warn("[Kosh] the report was not kept: " + (e && e.name)); return false; }
}
