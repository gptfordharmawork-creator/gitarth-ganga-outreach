// THE WORDS OF THE TEXTS THEMSELVES (v44.49):  node text-index.mjs [--check]   ->  api/_text.json, api/_text.bin, api/_kosh-text.bin   (used by api/_text.js and api/_rank.js)
// Every word of every passage of the Kosh, of Aagam Kalanidhan and of the other books, in the one spelling of api/_skt.js, with the words inside its compounds.
// Also built here, from the texts and from nothing else:
//   pairs  a Sanskrit word and its Prakrit form. The sound laws propose (prakrit() in api/_skt.js); a pair is kept only when the two stand together, in a root verse and the
//          commentary that explains it, far more often than chance would have it (G2, a log-likelihood ratio). No pair is typed in by hand.
//   _kosh-text.bin  every passage of the Kosh after its address, as stored, for the second look at the passages found (api/_rank.js). It is read from there, never sent to a page.
//   works, workOf  the work and layer named in the address of each passage.   kin  passages that give ANOTHER layer of the same place (the root verse beside its commentary),
//          found by the work, the names of its parts and the numbers in the address.
//   typed  how a word of the texts is written most often, for a question typed in Latin letters.
// Rebuild after a change to kosh-data.js, books/, kalanidhan/kal-pieces.json, api/_books.json, gg-layer.js or api/_skt.js. --check only says whether the files are up to date.
import fs from 'fs'; import vm from 'vm'; import { createHash } from 'crypto'; import { fileURLToPath } from 'url';
import { stem, split, tokens, isIndic, deva, prakrit, hiatus } from '../../api/_skt.js'; import '../../gg-layer.js';
const R = fileURLToPath(new URL('../../', import.meta.url)), KEY = 'gitarth-ganga-arya-yug-vishay-kosh-2026', A = R + 'api/';
const un = b => { const x = Buffer.from(b, 'base64'); for (let i = 0; i < x.length; i++) x[i] ^= KEY.charCodeAt(i % KEY.length); return JSON.parse(x.toString('utf8')); };
const box = f => { const w = {}; w.window = w; vm.createContext(w); for (const x of [].concat(f)) vm.runInContext(fs.readFileSync(R + x, 'utf8'), w); return w; };
/* ---------- the texts ---------- */
const books = {}, c = { ggBookPassages: (p, no, k, n, b) => { (books[no] = books[no] || {})[k] = un(b); } }; vm.createContext(c);
for (const d of fs.readdirSync(R + 'books').filter(x => /^part\d+$/.test(x)).sort()) for (const f of fs.readdirSync(R + 'books/' + d).sort()) vm.runInContext(fs.readFileSync(`${R}books/${d}/${f}`, 'utf8'), c);
const site = {}; un(fs.readFileSync(R + 'kosh-data.js', 'utf8').match(/KOSH_BLOB\s*=\s*"([^"]+)"/)[1]).k.forEach(t => site[t.no] = t);
const N = box('books/names.js').KOSH_NAMES.k, kosh = [], par = [];
for (const e of N) { const g = books[e.no], sc = e.v === 1 ? site[e.no].sc || [] : g ? Object.keys(g).sort((a, b) => a - b).flatMap(k => g[k].sc || []) : []; sc.forEach((s, i) => s.t === 'परिचय' ? par.push(s.s) : kosh.push([e.no + '#' + i, String(s.s || '').replace(/⟦[^⟧]*⟧/g, '').replace(/\[[^\[\]]*\]\s*$/, ''), e.d, (s.g || [])[0] || ''])); if (g && g[1] && g[1].parichay) par.push(g[1].parichay.parichay_hi || '', g[1].parichay.parichay_gu || ''); }
const kal = JSON.parse(fs.readFileSync(R + 'kalanidhan/kal-pieces.json', 'utf8')).pieces.map((p, i) => [i, p[2] + '\n' + p[4]]), bk = JSON.parse(fs.readFileSync(A + '_books.json', 'utf8')).pieces.map((p, i) => [i, p[2] + '\n' + p[3]]);
const SETS = { kosh, kal, books: bk };
const stamp = createHash('sha256').update(JSON.stringify(SETS)).update(fs.readFileSync(A + '_skt.js')).update(fs.readFileSync(R + 'gg-layer.js')).update(fs.readFileSync(fileURLToPath(import.meta.url))).digest('hex').slice(0, 16);
if (process.argv.includes('--check')) { let old = ''; try { old = JSON.parse(fs.readFileSync(A + '_text.json', 'utf8')).stamp; } catch {} console.log(old === stamp ? 'text index up to date' : 'text index is OLD: node text-index.mjs'); process.exit(old === stamp ? 0 : 1); }
/* ---------- the words that stand by themselves ---------- */
const ind = t => tokens(t).filter(w => isIndic(w) && !/^[०-९૦-૯]+$/.test(w)), part = (k, n) => n >= 4 && k.length >= 3 && k.length <= 11 && (k.match(/[^aiueoEO]/g) || []).length >= 2;
const count = (S, f) => { const m = new Map(); for (const d of S) for (const w of d) { const s = f(w); m.set(s, (m.get(s) || 0) + 1); } return m; };
const T = Object.fromEntries(Object.entries(SETS).map(([k, D]) => [k, D.map(d => ind(d[1]))])), ALL = Object.values(T).flat();
let V = new Map([...count(ALL, w => stem(w))].filter(([k, n]) => part(k, n))); const V1 = V, m1 = new Map(), st1 = w => { let x = m1.get(w); if (!x) m1.set(w, x = stem(w, V1)); return x; };
V = new Map([...count(ALL, st1)].filter(([k, n]) => part(k, n))); const memo = new Map(), st = w => { let x = memo.get(w); if (!x) memo.set(w, x = stem(w, V)); return x; };
const total = ALL.reduce((a, d) => a + d.length, 0), cut = new Map(), parts = s => { let x = cut.get(s); if (!x) cut.set(s, x = split(s, V, total)); return x; };
/* ---------- the index: word -> passages, 4 for each time it stands there by itself, 2 for each time inside a compound ---------- */
const post = {}, keys = new Set(), len = {};
for (const k in T) { const P = post[k] = new Map(); len[k] = []; const add = (s, i, n) => { let m = P.get(s); if (!m) P.set(s, m = new Map()); m.set(i, (m.get(i) || 0) + n); keys.add(s); };
  T[k].forEach((d, i) => { len[k].push(Math.min(65535, d.length)); for (const w of d) { const s = st(w); add(s, i, 4); for (const p of parts(s)) if (p !== s) add(p, i, 2); } }); }
const K = [...keys].sort((a, b) => a < b ? -1 : a > b ? 1 : 0), bufs = []; let at = 0;
const put = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = Buffer.alloc((4 - b.length % 4) % 4), o = at; bufs.push(b, pad); at += b.length + pad.length; return o; };
const sets = {}; for (const k in post) { const S = new Uint32Array(K.length + 1), doc = [], w = []; K.forEach((s, j) => { const m = post[k].get(s); if (m) for (const [i, n] of m) { doc.push(i); w.push(Math.min(255, n)); } S[j + 1] = doc.length; }); sets[k] = { docs: SETS[k].length, p: doc.length, s: put(S), d: put(new Uint16Array(doc)), w: put(new Uint8Array(w)), l: put(new Uint16Array(len[k])) }; }
/* ---------- Sanskrit and Prakrit ---------- */
const SK = /[ःृऐऔशषॄऋ]|[ैौ]|[क-ह]्[यरवल]|र्[क-ह]|क्ष|ज्ञ|त्म|स्[क-पम]|[क-म]्स|प्त|क्त|ष्|ङ्ग|ञ्च|न्त्|म्$|त्$|द्$/, HIN = /(^|\s)(है|हैं|के|की|का|में|से|को|और)(?=\s|$)/g;
const tongue = l => { const W = ind(l); if (W.length < 4 || (l.match(HIN) || []).length >= 2 || /[\u0a80-\u0aff]/.test(l)) return ''; const s = W.filter(w => SK.test(w)).length / W.length; return s > .3 ? 'sa' : s < .1 ? 'pra' : ''; };
const S = new Map(), P = new Map(); let U = 0; const note = (M, w) => { const s = st(w); if (s.length < 2) return; let m = M.get(s); if (!m) M.set(s, m = new Set()); m.add(U); };
for (const d of kosh) { let fresh = true; for (const line of d[1].split('\n')) { if (/^\s*(मू|निर्यु|भा)[^-]{0,4}॰/.test(line) && !fresh) U++; fresh = false; for (const l of line.split(/।।[^।]{0,8}।।|॥[^॥]{0,8}॥/)) { const g = tongue(l); if (g) for (const w of ind(l)) note(g === 'sa' ? S : P, w); } } U++; }
const inS = new Set([...S.values()].flatMap(m => [...m])), inP = new Set([...P.values()].flatMap(m => [...m])), two = new Set([...inS].filter(u => inP.has(u)));
const solo = {}; for (const M of [S, P]) for (const [k, m] of M) { for (const u of m) if (!two.has(u)) m.delete(u); if (!m.size) M.delete(k); }
const H = new Map(); for (const k of P.keys()) { const h = hiatus(k); if (h.length > 1) (H.get(h) || H.set(h, []).get(h)).push(k); }
const pairs = {}; let np = 0; const n = two.size;
for (const [s, a] of S) {
  if (s.length < 3 || s.length > 13 || a.size < 2) continue; const L = [], seen = new Set([s]);
  for (const x of prakrit(s, 500)) for (const k of H.get(x) || []) { if (seen.has(k)) continue; seen.add(k); const b = P.get(k); let both = 0; for (const u of b) if (a.has(u)) both++; if (!both) continue;
    const O = [both, a.size - both, b.size - both, n - a.size - b.size + both], E = [a.size * b.size / n, a.size * (n - b.size) / n, (n - a.size) * b.size / n, (n - a.size) * (n - b.size) / n]; let g = 0; O.forEach((o, i) => { if (o > 0) g += 2 * o * Math.log(o / E[i]); });
    if (both > E[0] && g >= (k.length <= 2 ? 60 : k.length === 3 ? (both > 2 ? 12 : 16) : 8)) L.push([k, g]); }
  L.sort((x, y) => y[1] - x[1]); const good = L.filter(x => x[1] >= L[0][1] * .12).slice(0, 4).map(x => x[0]); if (good.length) { pairs[s] = good; np += good.length; }
}
/* words that no sound law gives (sthavira: thera, puruṣa: purisa). First what the texts themselves say: the two stand together far more often than chance has it, they differ from a lawful form by one
   sound only, and each is the other's best match */
{ const at = new Map(), G = (a, b, both) => { const O = [both, a - both, b - both, n - a - b + both], E = [a * b / n, a * (n - b) / n, (n - a) * b / n, (n - a) * (n - b) / n]; let g = 0; O.forEach((o, i) => { if (o > 0) g += 2 * o * Math.log(o / E[i]); }); return both > E[0] ? g : 0; };
  const far = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = r; } return p[b.length]; };
  for (const [k, b] of P) for (const u of b) (at.get(u) || at.set(u, []).get(u)).push(k); const C = [], bs = {}, bk = {}, back = new Set(Object.values(pairs).flat());
  for (const [s, a] of S) { if (s.length < 5 || s.length > 13 || a.size < 3) continue; const c = new Map(); for (const u of a) for (const k of at.get(u) || []) c.set(k, (c.get(k) || 0) + 1); let sh = null;
    for (const [k, both] of c) { if (k === s || both < 3 || Math.abs(k.length - s.length) > 4) continue; const g = G(a.size, P.get(k).size, both); if (g < 36) continue; sh ||= [...prakrit(s, 400)]; const h = hiatus(k); if (!sh.some(x => Math.abs(x.length - h.length) < 2 && far(x, h) < 2)) continue; C.push([s, k, g]); bs[s] = Math.max(bs[s] || 0, g); bk[k] = Math.max(bk[k] || 0, g); } }
  for (const [s, k, g] of C) if (k.length > 4 && s[0] === k[0] && bs[s] === g && bk[k] === g && !pairs[s] && !back.has(k)) { pairs[s] = [k]; np++; } }
/* then the irregular words of the grammar (Hemacandra, Siddha-Hema 8.1-8.2; Pischel), where both stand in the texts */
const GRAMMAR = `पुरुष पुरिस|वृक्ष रुक्ख|पृथ्वी पुढवी|पृथिवी पुढवी|द्वेष दोस|मृषा मुसा|मृषा मोस|गृह घर|गृह गिह|स्त्री इत्थी|भगिनी बहिणी|ऋषि इसि|ऋषि रिसि|ऋण अण|ऋतु उउ|अदत्त अदिण्ण|अदत्त अदिन्न|दत्त दिण्ण|दत्त दिन्न|स्थविर थेर|श्रावक सावग|श्रावक सावय|श्राविका साविया|प्रत्याख्यान पच्चक्खाण|संलेखना संलेहणा|सम्यक्त्व सम्मत्त|सम्यक् सम्म|अर्हत् अरिहंत|अर्हत् अरहंत|पद्म पउम|कृष्ण कण्ह|तीक्ष्ण तिक्ख|सूक्ष्म सुहुम|रत्न रयण|अग्नि अगणि|पूर्व पुव्व|एकादश एक्कारस|द्वादश बारस|त्रयोदश तेरस|पञ्चदश पण्णरस|अष्टादश अट्ठारस|श्मशान सुसाण|आचार्य आयरिय|उपाध्याय उवज्झाय|ब्राह्मण माहण|ब्राह्मण बंभण|ब्रह्मचर्य बंभचेर|आत्मन् अप्प|आत्मन् आया|प्रतिक्रमण पडिक्कमण|कायोत्सर्ग काउस्सग्ग|सामायिक सामाइय|अनुयोग अणुओग|पर्याय पज्जव|पर्याय परियाय|प्रज्ञप्ति पण्णत्ति|मोक्ष मोक्ख|लोभ लोह|निर्ग्रन्थ निग्गंथ|पार्श्व पास|सदृश सरिस|कीदृश केरिस|चैत्य चेइय|वीर्य वीरिय|भार्या भारिया|दुःख दुक्ख|जिह्वा जिब्भा|मनुष्य मणुस्स|मनुष्य मणूस|तिर्यञ्च तिरिक्ख|ईर्या इरिया|एषणा एसणा|भिक्षु भिक्खु|मैथुन मेहुण|पौषध पोसह|क्रिया किरिया`;
for (const x of GRAMMAR.split('|')) { const [s, k] = x.split(' ').map(st); if (s === k || !keys.has(k)) continue; const L = pairs[s] ||= []; if (!L.includes(k)) { L.push(k); np++; } }
/* ---------- how a word is written ---------- */
/* for a question typed in Latin letters: the commonest spelling of each word, in Gujarati from the Gujarati books, in Hindi from what the Kosh says in Hindi */
const EV = box(['books/everyday.js', 'books/english.js']), GU = new Map(), HI = new Map(), EN = new Set();
const say = (M, t, re) => { for (const w of tokens(t)) if (re.test(w)) M.set(w, (M.get(w) || 0) + 1); };
for (const t of [...kal.map(x => x[1]), ...bk.map(x => x[1]), ...par]) say(GU, t, /^[\u0a80-\u0aff]+$/);
for (const t of [...par.filter(t => /(है|में|के)/.test(t)), ...kosh.filter(x => (x[1].match(HIN) || []).length >= 3).map(x => x[1])]) say(HI, t, /^[\u0900-\u097f]+$/);
const walk = x => { if (typeof x === 'string') { say(GU, x, /^[\u0a80-\u0aff]+$/); if ((x.match(HIN) || []).length) say(HI, x, /^[\u0900-\u097f]+$/); if (!/[āīūṛṃḥśṣṇṭḍ]/.test(x)) for (const w of x.toLowerCase().match(/[a-z]{2,}/g) || []) EN.add(w); } else if (x && typeof x === 'object') Object.values(x).forEach(walk); }; walk(EV.KOSH_EVERYDAY); walk(EV.KOSH_EN);
const common = (M, min) => [...M].filter(([w, c]) => c >= min).sort((a, b) => b[1] - a[1]).map(([w, c]) => w + ' ' + c).join('\n');
/* ---------- the same place in another layer ---------- */
const LY = globalThis.ggLayer, works = [...new Set(kosh.map(d => LY.of(d[3]).work))], wAt = new Map(works.map((w, i) => [w, i])), PL = new Map(), num = t => t.replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966), bareText = t => t.replace(/[^\u0900-\u0963]/g, '').slice(0, 200), kin = {};
const place = a => { const i = a.search(/[,>]/), o = LY.of(a); if (i < 0 || /dictionary|institute/.test(o.tier)) return ''; const t = num(a.slice(i + 1).split(';')[0]).replace(/(?:पृष्ठ|पृ\.?|पेज|भाग)\s*[-–]?\s*\d+/g, ''), n = (t.match(/\d+/g) || []).map(Number); return n.length ? LY.title(a) + '|' + (t.match(/[\u0900-\u097f]+/g) || []).join(' ') + '|' + n.join('.') : ''; };
const lay = d => { const o = LY.of(d[3]); return o.only || (o.layers.length ? 'both' : ''); }; for (const d of kosh) { const k = place(d[3]); if (k) (PL.get(k) || PL.set(k, []).get(k)).push(d); }
for (const L of PL.values()) for (const d of L) { const me = bareText(d[1]), seen = new Set([me]), out = []; for (const x of L) { const t = bareText(x[1]); if (x === d || lay(x) === lay(d) || !lay(x) || t.length < 20 || seen.has(t) || t.includes(me.slice(0, 80)) || me.includes(t.slice(0, 80))) continue; seen.add(t); out.push(x[0]); } if (out.length) kin[d[0]] = out.slice(0, 3); }
const body = [], koshAt = [0]; for (const d of kosh) { const b = Buffer.from(d[3] + '\n' + d[1].trim()); body.push(b); koshAt.push(koshAt[koshAt.length - 1] + b.length); }
fs.writeFileSync(A + '_kosh-text.bin', Buffer.concat(body));
fs.writeFileSync(A + '_text.bin', Buffer.concat(bufs));
fs.writeFileSync(A + '_text.json', JSON.stringify({ _about: 'BUILT by _source/hybrid-search/text-index.mjs. Not to be edited by hand.', stamp, total, keys: K.join('\n'), know: [...V].map(([k, n]) => k + ' ' + n).join('\n'), koshIds: kosh.map(d => d[0]).join(' '), works: works.join('\n'), workOf: kosh.map(d => wAt.get(LY.of(d[3]).work)).join(' '), kin, koshAt: koshAt.map((x, i) => i ? x - koshAt[i - 1] : 0).slice(1).join(' '), sets, pairs, gu: common(GU, 2), hi: common(HI, 2), en: [...EN].sort().join(' ') }));
console.log(`${works.length} works with their layers; ${Object.keys(kin).length} passages have another layer of the same place`);
console.log(`${K.length} words, ${V.size} of them can stand inside a compound; ${[...cut.values()].filter(x => x.length).length} compounds read; ${np} Prakrit forms of ${Object.keys(pairs).length} Sanskrit words; Gujarati ${GU.size}, Hindi ${HI.size}, English ${EN.size}; ${Math.round(at / 1e5) / 10} MB + ${Math.round(fs.statSync(A + '_text.json').size / 1e5) / 10} MB`);
