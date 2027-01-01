// WHERE READERS' REPORTS ARE KEPT (a name with "_" is never a route): the table "reviews" in Supabase, over its REST address; no package is needed.
// Two settings in Vercel: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (secret, for the server only). Without them nothing is kept, and keep() says so.
// The table is made by supabase/reports.sql, which also deletes every report within one year: the privacy text in gg-tools.js says the same.
import { randomUUID } from "node:crypto";
const ENV = process.env, TYPES = { rating: "rating", contribution: "contribution", "plan-cancel": "plan_event" };
const url = () => (ENV.SUPABASE_URL || "").trim().replace(/\/+$/, "");
const secret = () => (ENV.SUPABASE_SERVICE_ROLE_KEY || "").trim();
export function storeReady() { return Boolean(url() && secret()); }
/* a report as a row of "reviews"; the columns are those of the admin page on the branch "auth" */
export function row(answer, rec) {
  const base = { id: randomUUID(), client_id: "public", created_at: rec.at, updated_at: rec.at };
  if (answer) return { ...base, type: "answer_report", verdict: rec.verdict === "up" || rec.verdict === "down" ? rec.verdict : null, product: rec.product,
    question: rec.q, why: rec.why, wrong_refs: rec.wrong, suggested_ref: rec.right, note: rec.note, answer_snippet: rec.direct, cited_sources: rec.shown };
  const n = Math.round(Number(rec.n)), type = TYPES[rec.kind] || "feedback", meta = {};
  for (const [k, as] of [["about", "about"], ["type", "contribType"], ["title", "title"], ["authors", "authors"], ["year", "year"], ["lang", "lang"], ["abstract", "abstract"], ["link", "link"]]) if (rec[k]) meta[as] = rec[k];
  if (type === "feedback" && rec.kind && rec.kind !== "feedback") meta.kind = rec.kind;
  return { ...base, type, rating: n >= 1 && n <= 5 ? n : null, note: rec.text, question: rec.lastQuestion, user_email: rec.user || null, lang: rec.lang || null, meta };
}
/* Postgres takes neither a zero character nor half of an emoji, which a cut at a fixed length can leave */
const clean = (k, v) => typeof v === "string" ? v.replace(/\u0000/g, "").replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, "") : v;
/* true only when the database has confirmed it; never throws */
export async function keep(answer, rec) {
  if (!storeReady()) return false;
  try {
    const r = await fetch(url() + "/rest/v1/reviews", { method: "POST", headers: { apikey: secret(), Authorization: "Bearer " + secret(), "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row(answer, rec), clean), signal: AbortSignal.timeout(4000) });
    if (r.status !== 201) console.warn("[Kosh] the report was not kept: the store answered " + r.status);
    return r.status === 201;
  } catch (e) { console.warn("[Kosh] the report was not kept: " + (e && e.name)); return false; }
}
