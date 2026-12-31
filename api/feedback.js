// What readers send to the institute: feedback, ratings, contributions and (v44.25) reports on single answers. It is written to the
// function's log (Vercel, Logs). A log is kept only for a short time: reports on answers are kept for good in Firestore,
// "answer_reports" (gg-firebase.js, report()), once the rule in _source/firestore-answer-reports.rules.txt is published.
import { sameSite } from "./_util.js";
const text = (x, n) => String(x == null ? "" : x).slice(0, n);
const list = (x, n, len) => (Array.isArray(x) ? x : []).slice(0, n).map(v => text(v, len));
export default async function handler(req, res){
  if (req.method !== 'POST'){ res.status(405).json({ ok:false }); return; }
  if (!sameSite(req)){ res.status(403).json({ ok:false }); return; }
  try {
    const b = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) || {};
    if (b.k === 'answer') console.log('[answer-report]', JSON.stringify({ verdict: text(b.verdict, 8), product: text(b.product, 60), q: text(b.q, 1200), why: list(b.why, 6, 60),
      wrong: list(b.wrong, 8, 300), right: text(b.right, 300), note: text(b.note, 1500), direct: text(b.direct, 500), shown: list(b.shown, 12, 200), at: new Date().toISOString() }));
    else console.log('[kosh-feedback]', JSON.stringify({ kind: text(b.k, 40), text: text(b.text, 2000), user: text(b.user, 200), lastQuestion: text(b.q, 1200), at: new Date().toISOString() }));
    res.status(200).json({ ok:true });
  } catch (e){ res.status(400).json({ ok:false }); }
}
