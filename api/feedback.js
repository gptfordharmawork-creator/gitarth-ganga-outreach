// What readers send to the institute: feedback, ratings, contributions and (v44.25) reports on single answers.
// v44.50: kept for at most one year in the store (api/_store.js), and written to the function's log as before (Vercel, Logs: a short time only).
// The reply says with "kept" whether the store has it; the page thanks the reader only then.
import { sameSite, rateLimit } from "./_util.js";
import { keep } from "./_store.js";
const text = (x, n) => String(x == null ? "" : x).slice(0, n);
const list = (x, n, len) => (Array.isArray(x) ? x : []).slice(0, n).map(v => text(v, len));
export default async function handler(req, res){
  if (req.method !== 'POST'){ res.status(405).json({ ok:false }); return; }
  if (!sameSite(req)){ res.status(403).json({ ok:false }); return; }
  if (!rateLimit(req, { report: true }).ok){ res.status(429).json({ ok:false }); return; }   /* this address only; questions have no limit (v44.32) */
  let b, rec;
  try { b = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) || {}; } catch (e){ res.status(400).json({ ok:false }); return; }
  const answer = b.k === 'answer', at = new Date().toISOString();
  if (answer) rec = { verdict: text(b.verdict, 8), product: text(b.product, 60), q: text(b.q, 1200), why: list(b.why, 6, 60),
    wrong: list(b.wrong, 8, 300), right: text(b.right, 300), note: text(b.note, 1500), direct: text(b.direct, 500), shown: list(b.shown, 12, 200), at };
  else {
    rec = { kind: text(b.k, 40), text: text(b.text || b.msg, 2000), user: text(b.user, 200), lastQuestion: text(b.q, 1200), at };
    /* a rating has stars, feedback a subject, a contribution its own lines: these were dropped before v44.50 */
    for (const [k, n] of [['n', 2], ['about', 60], ['type', 60], ['title', 300], ['authors', 300], ['year', 20], ['lang', 60], ['abstract', 4000], ['link', 500]]) if (b[k]) rec[k] = text(b[k], n);
  }
  console.log(answer ? '[answer-report]' : '[kosh-feedback]', JSON.stringify(rec));
  res.status(200).json({ ok:true, kept: await keep(answer ? 'gg:answer-reports' : 'gg:feedback', rec) });
}
