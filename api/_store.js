/* v44.50 WHERE THE REPORTS OF READERS ARE KEPT (owner's decision of 1 Jan 2027: a small Redis store, Upstash, through Vercel; 12 months).
   Each report is one entry with its own end: after 365 days the store deletes it by itself. Names: gg:report:<kind>:<time>:<random>.
   The address and the key come from Vercel (Storage > Upstash, connected to this project) and are never written, logged or sent to a page.
   Without them keepReport answers false, and api/feedback.js writes the report to the log as before. Reading: _source/reports/read-reports.mjs. */
import { randomBytes } from "node:crypto";
const YEAR = 365 * 86400, DAY_MAX = 2000;   /* a stop for somebody who wants to fill the store */
const env = (...names) => { for (const n of names) { const v = (process.env[n] || "").trim(); if (v) return v; } return ""; };
const where = () => ({ url: env("KV_REST_API_URL", "UPSTASH_REDIS_REST_URL").replace(/\/+$/, ""), token: env("KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN") });
export const storeReady = () => { const w = where(); return !!(w.url && w.token); };
async function run(w, commands) {
  const r = await fetch(w.url + "/pipeline", { method: "POST", headers: { Authorization: "Bearer " + w.token, "Content-Type": "application/json" }, body: JSON.stringify(commands), signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error("store " + r.status);
  const out = await r.json(); if (!Array.isArray(out) || out.some(x => x.error)) throw new Error("store refused the command");
  return out.map(x => x.result);
}
export async function keepReport(kind, rec) {
  const w = where(); if (!w.url || !w.token) return false;
  const at = rec.at || new Date().toISOString(), day = "gg:reports-of:" + at.slice(0, 10);
  const [n] = await run(w, [["INCR", day], ["EXPIRE", day, 2 * 86400]]);
  if (n > DAY_MAX) throw new Error("more than " + DAY_MAX + " reports today");
  const [ok] = await run(w, [["SET", "gg:report:" + kind + ":" + at + ":" + randomBytes(4).toString("hex"), JSON.stringify(rec), "EX", YEAR]]);
  return ok === "OK";
}
