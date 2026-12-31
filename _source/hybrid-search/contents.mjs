// The contents of the Kosh and of the books, as the librarian step reads them: node contents.mjs [--check]  ->  api/_contents.json   (used by api/_mind.js)
// Numbers, names and short meanings only, no passage. Rebuild after a change to books/names.js, books/english.js, products.js, kosh-data.js, books/, kalanidhan/kal-pieces.json or api/_books.json.
import fs from 'fs'; import vm from 'vm'; import { fileURLToPath } from 'url';
const R = fileURLToPath(new URL('../../', import.meta.url)), KEY = 'gitarth-ganga-arya-yug-vishay-kosh-2026', OUT = R + 'api/_contents.json';
const un = b => { const x = Buffer.from(b, 'base64'); for (let i = 0; i < x.length; i++) x[i] ^= KEY.charCodeAt(i % KEY.length); return JSON.parse(x.toString('utf8')); };
const w = {}; w.window = w; vm.createContext(w); for (const f of ['books/names.js', 'books/english.js']) vm.runInContext(fs.readFileSync(R + f, 'utf8'), w); vm.runInContext(fs.readFileSync(R + 'products.js', 'utf8') + ';window.P=PRODUCTS', w);
/* the heads under which the passages stand, from the data, commonest first (the परिचय is not one) */
const types = {}, count = sc => (sc || []).forEach(s => { if (s.t && s.t !== 'परिचय') types[s.t] = (types[s.t] || 0) + 1; }), c = { ggBookPassages: (p, no, k, n, b) => count(un(b).sc) }; vm.createContext(c);
un(fs.readFileSync(R + 'kosh-data.js', 'utf8').match(/KOSH_BLOB\s*=\s*"([^"]+)"/)[1]).k.forEach(t => { if (/^1\./.test(t.no)) count(t.sc); });
for (const d of fs.readdirSync(R + 'books').filter(x => /^part\d+$/.test(x)).sort()) for (const f of fs.readdirSync(R + 'books/' + d).sort()) vm.runInContext(fs.readFileSync(`${R}books/${d}/${f}`, 'utf8'), c);
const B = JSON.parse(fs.readFileSync(R + 'api/_books.json', 'utf8')), K = JSON.parse(fs.readFileSync(R + 'kalanidhan/kal-pieces.json', 'utf8')), top = h => String(h || '').split(' · ')[0].trim(), books = {};
for (const p of w.P) for (const id of (p.ask && p.ask.from) || []) {
  if (id === 'kosh') continue; const L = B.books[id] ? B.pieces.filter(x => x[0] === id) : /^K(\d{3}|FC)$/.test(id) ? K.pieces.filter(x => 'K' + x[0] === id) : [];
  const H = [...new Set(L.map(x => top(x[2])).filter(h => h.length > 3))].slice(0, 45).map(h => h.slice(0, 110));
  books[id] = { t: p.latin, a: String(p.blurb || '').slice(0, 300), h: H };
}
const out = { _about: 'BUILT by _source/hybrid-search/contents.mjs: do not edit by hand', vishay: Object.fromEntries(Object.entries(w.KOSH_EN.vishay).map(([v, x]) => [v, x.d])),
  subs: w.KOSH_NAMES.k.map(e => [e.no, e.d, e.l, ((w.KOSH_EN.k[e.no] || {}).d || '')]), heads: Object.entries(types).sort((a, b) => b[1] - a[1]).map(x => x[0]), books };
const text = JSON.stringify(out) + '\n';
if (process.argv[2] === '--check') { const same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === text; console.log(same ? 'up to date' : 'OUT OF DATE: run node contents.mjs'); process.exit(same ? 0 : 1); }
fs.writeFileSync(OUT, text); console.log(out.subs.length + ' sub-subjects, heads ' + out.heads.join(', ') + ', ' + Object.keys(books).length + ' books, ' + text.length + ' letters');
