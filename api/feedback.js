// What readers send to the institute: reports on answers (ask.html and the Kosh page), feedback, ratings, contributions.
// v44.50: kept for 12 months in the store (api/_store.js). Only when that is not possible does a report go to the function's log
// (Vercel, Logs), which is kept for a short time, and the page is told ("kept": false), so that it does not say "received".
import { sameSite, reportLimit } from "./_util.js";
import { keepReport } from "./_store.js";
const text = (x, n) => String(x == null ? "" : x).slice(0, n);
const list = (x, n, len) => (Array.isArray(x) ? x : []).slice(0, n).map(v => text(v, len));
const full = o => Object.fromEntries(Object.entries(o).filter(([, v]) => Array.isArray(v) ? v.length : v !== ""));
export default async function handler(req, res){
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== 'POST'){ res.status(405).json({ ok:false }); return; }
  if (!sameSite(req)){ res.status(403).json({ ok:false }); return; }
  let b;
  try { b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch (e){ b = null; }
  if (!b || typeof b !== 'object' || Array.isArray(b)){ res.status(400).json({ ok:false }); return; }
  if (!reportLimit(req)){ res.status(429).json({ ok:false, kept:false }); return; }
  const answer = b.k === 'answer', at = new Date().toISOString();
  const rec = answer
    ? { at, verdict: b.verdict === 'up' ? 'up' : 'down', product: text(b.product, 60), q: text(b.q, 1200), why: list(b.why, 6, 60), wrong: list(b.wrong, 8, 300), right: text(b.right, 300),
        note: text(b.note, 1500), direct: text(b.direct, 500), shown: list(b.shown, 12, 200), level: text(b.level, 20) }
    : full({ at, kind: text(b.k, 40), about: text(b.about, 60), text: text(b.text || b.msg, 2000), stars: b.k === 'rating' ? text(b.n, 2) : '', user: text(b.user, 200), lastQuestion: text(b.q, 1200),
        type: text(b.type, 60), title: text(b.title, 300), authors: text(b.authors, 300), year: text(b.year, 20), lang: text(b.lang, 60), abstract: text(b.abstract, 4000), link: text(b.link, 500) });
  let kept = false;
  try { kept = await keepReport(answer ? 'answer' : 'feedback', rec); } catch (e){ console.error('[Kosh] the report is not in the store: ' + (e && e.message)); }
  if (!kept) console.log(answer ? '[answer-report]' : '[kosh-feedback]', JSON.stringify(rec));
  res.status(200).json({ ok:true, kept });
}
