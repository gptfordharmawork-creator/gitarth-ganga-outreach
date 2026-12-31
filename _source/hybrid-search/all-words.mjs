// Every word of every source and the places it stands in: node all-words.mjs [--check]  ->  api/_all-words.json   (used by api/_all.js; explained there)
// Rebuild after any change to kosh-data.js, books/, kalanidhan/kal-pieces.json or api/_books.json. --check only says whether the file is up to date.
import fs from 'fs'; import vm from 'vm'; import { fileURLToPath } from 'url'; import { wordKey } from '../../api/_all.js';
const R = fileURLToPath(new URL('../../', import.meta.url)), KEY = 'gitarth-ganga-arya-yug-vishay-kosh-2026', OUT = R + 'api/_all-words.json';
const un = b => { const x = Buffer.from(b, 'base64'); for (let i = 0; i < x.length; i++) x[i] ^= KEY.charCodeAt(i % KEY.length); return JSON.parse(x.toString('utf8')); };
const clean = s => String(s || '').replace(/⟦[^⟧]*⟧/g, '').replace(/\s*\n\s*Read less\s*$/, '');
const w = {}; w.window = w; vm.createContext(w); vm.runInContext(fs.readFileSync(R + 'books/names.js', 'utf8'), w);
const books = {}, c = { ggBookPassages: (p, no, k, n, b) => { (books[no] = books[no] || {})[k] = un(b); } }; vm.createContext(c);
for (const d of fs.readdirSync(R + 'books').filter(x => /^part\d+$/.test(x)).sort()) for (const f of fs.readdirSync(R + 'books/' + d).sort()) vm.runInContext(fs.readFileSync(`${R}books/${d}/${f}`, 'utf8'), c);
const site = {}; un(fs.readFileSync(R + 'kosh-data.js', 'utf8').match(/KOSH_BLOB\s*=\s*"([^"]+)"/)[1]).k.forEach(t => site[t.no] = t);
const places = [], at = new Map(), W = new Map();
function add(place, text) {
  const k = place.join('|'); let i = at.get(k); if (i == null) { i = places.length; at.set(k, i); places.push(place); }
  for (const x of clean(text).split(/[^\u0900-\u0963\u0a80-\u0ae3\u200c\u200d]+/)) { const y = wordKey(x); if (y.length < 2) continue; let s = W.get(y); if (!s) W.set(y, s = new Set()); s.add(i); }
}
for (const e of w.KOSH_NAMES.k) {
  const g = books[e.no], sc = e.v === 1 ? ((site[e.no] || {}).sc || []) : g ? Object.keys(g).sort((a, b) => a - b).flatMap(k => g[k].sc || []) : [];
  sc.forEach((s, i) => { if (s.t !== 'परिचय') add(['kosh', e.no, i], s.s); });
}
for (const p of JSON.parse(fs.readFileSync(R + 'kalanidhan/kal-pieces.json', 'utf8')).pieces) add(['kal', p[0], p[1]], p[2] + '\n' + p[4]);
for (const p of JSON.parse(fs.readFileSync(R + 'api/_books.json', 'utf8')).pieces) add([p[0], p[1] || '', p[1] ? '' : p[2]], p[2] + '\n' + p[3]);
/* the names of the Kosh, and the English words kept for the eighteen seats of sin (books/english.js): how a word typed in Latin letters is understood without an engine */
const bare = s => s.replace(/\([^)]*\)|\{[^}]*\}/g, ' ').replace(/(\S)पापस्थानक/g, '$1 ').trim(), names = [...new Set(w.KOSH_NAMES.k.flatMap(e => [e.d, ...(e.a || []).map(a => a.n)]).flatMap(s => bare(s).split(/\s+/)).map(wordKey))].filter(k => k.length > 1).sort(), EN = {};
vm.runInContext(fs.readFileSync(R + 'books/english.js', 'utf8'), w);
for (const e of w.KOSH_NAMES.k) if (/.पापस्थानक$/.test(e.d)) for (const k of (w.KOSH_EN.k[e.no] || {}).kw || []) (EN[k.toLowerCase()] ??= []).push(wordKey(bare(e.d)));
/* a word that means the whole group (its keywords in the entry पापस्थानक itself, or one that several of the eighteen carry) never stands for a single one of them */
for (const k of [...((w.KOSH_EN.k['2.21'] || {}).kw || []), 'papasthan', 'papasthana', 'papasthanaka']) if (k !== 'sin') EN[k.toLowerCase()] = ['पापस्थानक', 'पापस्थान'];
const line = s => { let last = 0; return [...s].sort((a, b) => a - b).map(n => { const d = n - last; last = n; return d.toString(36); }).join(' '); };
const text = JSON.stringify({ note: 'BUILT by _source/hybrid-search/all-words.mjs', names, eng: EN, places, W: [...W.keys()].sort().map(k => k + ' ' + line(W.get(k))).join('\n') });
if (process.argv[2] === '--check') { const same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === text; console.log(same ? 'up to date' : 'OUT OF DATE: run node all-words.mjs'); process.exit(same ? 0 : 1); }
fs.writeFileSync(OUT, text); console.log(places.length + ' places, ' + W.size + ' words, ' + Math.round(text.length / 1024) + ' K letters', Object.entries(places.reduce((a, p) => (a[p[0]] = (a[p[0]] || 0) + 1, a), {})).join(' '));
