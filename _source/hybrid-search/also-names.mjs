// Other names of each sub-subject, as the Kosh itself records them under विकल्पवाची and पर्यायवाची: node also-names.mjs [--check]  ->  kosh-also.js   (used by gg-desk.js)
// Only short names are taken (one or two words), and none that is itself the name of another sub-subject or stands under several. Rebuild after a change to kosh-data.js or books/.
import fs from 'fs'; import vm from 'vm'; import { fileURLToPath } from 'url';
const R = fileURLToPath(new URL('../../', import.meta.url)), KEY = 'gitarth-ganga-arya-yug-vishay-kosh-2026', OUT = R + 'kosh-also.js';
const un = b => { const x = Buffer.from(b, 'base64'); for (let i = 0; i < x.length; i++) x[i] ^= KEY.charCodeAt(i % KEY.length); return JSON.parse(x.toString('utf8')); };
const w = {}; w.window = w; vm.createContext(w); vm.runInContext(fs.readFileSync(R + 'books/names.js', 'utf8'), w);
const books = {}, c = { ggBookPassages: (p, no, k, n, b) => { (books[no] = books[no] || {})[k] = un(b); } }; vm.createContext(c);
for (const d of fs.readdirSync(R + 'books').filter(x => /^part\d+$/.test(x)).sort()) for (const f of fs.readdirSync(R + 'books/' + d).sort()) vm.runInContext(fs.readFileSync(`${R}books/${d}/${f}`, 'utf8'), c);
const site = {}; un(fs.readFileSync(R + 'kosh-data.js', 'utf8').match(/KOSH_BLOB\s*=\s*"([^"]+)"/)[1]).k.forEach(t => site[t.no] = t);
const plain = s => s.replace(/\([^)]*\)|\{[^}]*\}/g, '').replace(/\s+/g, ' ').trim(), own = new Set(w.KOSH_NAMES.k.map(e => plain(e.d))), by = new Map();
for (const e of w.KOSH_NAMES.k) {
  const g = books[e.no], sc = e.v === 1 ? ((site[e.no] || {}).sc || []) : g ? Object.keys(g).sort((a, b) => a - b).flatMap(k => g[k].sc || []) : [];
  for (const s of sc) if (s.t === 'विकल्पवाची' || s.t === 'पर्यायवाची') {
    const x = plain(String(s.s || '').replace(/⟦[^⟧]*⟧/g, '').replace(/\[[\s\S]*$/, '')).replace(/^[‘’“”'"\s]+|[‘’“”'"।\s]+$/g, '').replace(/(?:म्|ं|ः)$/, '');
    if (!/^[\u0900-\u0963]{2,}(?: [\u0900-\u0963]{2,})?$/.test(x) || x.length < 4 || x.length > 32 || own.has(x)) continue;
    /* a Prakrit or Sanskrit case ending: अरिहंते is asked for as अरिहंत */
    for (const y of [x, /^[\u0900-\u0963]{4,}े$/.test(x) ? x.slice(0, -1) : ''].filter(Boolean)) if (!own.has(y)) { if (!by.has(y)) by.set(y, new Set()); by.get(y).add(e.no); }
  }
}
const o = {}; let n = 0; for (const [x, S] of by) if (S.size === 1) { const no = [...S][0]; (o[no] ??= []).push(x); n++; }
const text = '/* BUILT by _source/hybrid-search/also-names.mjs from the passages under विकल्पवाची and पर्यायवाची: do not edit by hand */\nwindow.KOSH_ALSO = ' + JSON.stringify(o) + ';\n';
if (process.argv[2] === '--check') { const same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === text; console.log(same ? 'up to date' : 'OUT OF DATE: run node also-names.mjs'); process.exit(same ? 0 : 1); }
fs.writeFileSync(OUT, text); console.log(n + ' other names of ' + Object.keys(o).length + ' sub-subjects, ' + text.length + ' letters');
