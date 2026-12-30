// Step 1 of the meaning index: the texts to be turned into vectors.  node texts.mjs <out.json>
// Sub-subjects: name + draft meaning, everyday phrases, modern bridge, parichay (for SEARCH only, never shown from here). Passages: every one except type parichay.
import fs from 'fs'; import vm from 'vm'; import { fileURLToPath } from 'url';
const R = fileURLToPath(new URL('../../', import.meta.url)), KEY = 'gitarth-ganga-arya-yug-vishay-kosh-2026';
const un = b => { const x = Buffer.from(b, 'base64'); for (let i = 0; i < x.length; i++) x[i] ^= KEY.charCodeAt(i % KEY.length); return JSON.parse(x.toString('utf8')); };
const clean = s => String(s || '').replace(/⟦[^⟧]*⟧/g, '').replace(/\s*\n\s*Read less\s*$/, '').trim(), P = 'परिचय';
const w = {}; w.window = w; vm.createContext(w);
for (const f of ['books/names.js', 'books/english.js', 'books/everyday.js']) vm.runInContext(fs.readFileSync(R + f, 'utf8'), w);
const books = {}, c = { ggBookPassages: (p, no, k, n, b) => { (books[no] = books[no] || {})[k] = un(b); } }; vm.createContext(c);
for (const d of fs.readdirSync(R + 'books').filter(x => /^part\d+$/.test(x))) for (const f of fs.readdirSync(R + 'books/' + d)) vm.runInContext(fs.readFileSync(`${R}books/${d}/${f}`, 'utf8'), c);
const site = {}; un(fs.readFileSync(R + 'kosh-data.js', 'utf8').match(/KOSH_BLOB\s*=\s*"([^"]+)"/)[1]).k.forEach(t => site[t.no] = t);
function* parts(s, lim = 900) {
  while (s.length > lim * 1.25) { const h = s.slice(0, lim); let cut = lim; for (const m of ['॥', '।', '. ', ' ']) { const i = h.lastIndexOf(m); if (i > lim * 0.6) { cut = i + m.length; break; } } yield s.slice(0, cut); s = s.slice(cut); }
  yield s;
}
const out = [];
for (const e of w.KOSH_NAMES.k) {
  const no = e.no, x = w.KOSH_EN.k[no] || {}, y = w.KOSH_EVERYDAY.k[no] || {}, t = site[no] || {}, g = books[no];
  const sc = e.v === 1 ? (t.sc || []) : g ? Object.keys(g).sort((a, b) => a - b).flatMap(k => g[k].sc || []) : [];
  let par = sc.filter(s => s.t === P).map(s => clean(s.s));
  if (g && g[1] && g[1].parichay) par = [clean(g[1].parichay.parichay_hi), clean(g[1].parichay.parichay_gu)];
  if (!par.length) par = [clean(t.hi), clean(t.gu)];
  out.push({ no, i: -1, s: `${e.d} (${e.l}): ${x.d || ''}` });
  for (const p of (y.ph || []).concat(y.br || [])) out.push({ no, i: -1, s: p });
  for (const p of par.filter(Boolean)) for (let i = 0; i < p.length && i < 3000; i += 700) if (p.length - i > 60) out.push({ no, i: -1, s: p.slice(i, i + 800) });
  sc.forEach((s, i) => { if (s.t !== P) for (const p of parts(clean(s.s).replace(/\s+/g, ' '))) if (p.trim().length >= 8) out.push({ no, i, s: p.trim() }); });
}
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(out.length + ' texts: ' + out.filter(x => x.i < 0).length + ' for the sub-subjects, ' + out.filter(x => x.i >= 0).length + ' of passages');
