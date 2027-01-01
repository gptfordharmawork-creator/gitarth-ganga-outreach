/* v44.49 THE SAME QUESTION TWICE. What an engine replied to exactly the same request is kept for a day and given again: at once, without a call, and the same answer for everybody.
   EXACTLY the same: the key is a fingerprint (SHA-256) of the whole request - engine, instructions, passages, question. Two questions that only look alike never share an answer: "is A a sin" and
   "is A not a sin" are neighbours for every measure of likeness, and have opposite answers. That is why there is no "semantic" cache here, on purpose.
   Only requests without a conversation are kept, only complete replies, and never a reply without an answer. The checks on the page run on a kept reply as on a fresh one.
   On Vercel the Runtime Cache holds it (shared by all instances of a region); where there is none, the memory of this instance. Neither the question nor the visitor stands in the key. */
import { createHash } from "node:crypto";
const MEM = new Map(), DAY = 86400, MAX = 400; let RT;
const ctx = () => { try { return globalThis[Symbol.for("@vercel/request-context")]?.get?.() || {}; } catch (e) { return {}; } };
export const shared = () => !!(ctx().cache || (process.env.RUNTIME_CACHE_ENDPOINT && process.env.RUNTIME_CACHE_HEADERS));
async function runtime() { if (RT === undefined) { RT = null; if (shared()) try { RT = (await import("@vercel/functions")).getCache({ namespace: "kosh" }); } catch (e) { console.warn("[Kosh] no shared cache: " + (e && e.message)); } } return RT; }
export const keyOf = (...x) => createHash("sha256").update(JSON.stringify(x)).digest("hex");
export async function kept(key) {
  const m = MEM.get(key); if (m) { if (m.t > Date.now()) return m.v; MEM.delete(key); }
  try { const c = await runtime(); const v = c && await Promise.race([c.get(key), new Promise(r => setTimeout(r, 400, null))]); if (v) return v; } catch (e) { /* as if it were not there */ } return null;
}
export async function keep(key, v) {
  MEM.delete(key); MEM.set(key, { v, t: Date.now() + DAY * 1000 }); if (MEM.size > MAX) MEM.delete(MEM.keys().next().value);
  try { const c = await runtime(); if (c) await c.set(key, v, { ttl: DAY, name: "answer" }); } catch (e) { /* it is kept here at least */ }
}
