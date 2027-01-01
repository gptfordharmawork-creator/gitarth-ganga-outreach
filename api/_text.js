/* v44.49 THE WORDS OF THE TEXTS: which passages hold a word, in whatever letters, language or case it is asked, also inside a compound. Used by api/_mind.js.
   The meaning search (bge-m3) finds what a passage speaks of; this finds the very word: a technical term, a name, a rare form. api/_text.* is BUILT by
   _source/hybrid-search/text-index.mjs. A file whose name begins with _ is not a route, and this one gives out places and numbers, never text. */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { stem, split, tokens, fold, bare, isIndic } from "./_skt.js";
import "../gg-layer.js";   /* the same file the pages use: it sets globalThis.ggLayer */
const DIR = dirname(fileURLToPath(import.meta.url));
let D = null;
export function loadText(dir = DIR) {
  if (D) return D;
  const j = JSON.parse(readFileSync(join(dir, "_text.json"), "utf8")), b = readFileSync(join(dir, "_text.bin")), buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), at = new Map(), ear = new Map(), know = new Map(), sets = {};
  const L = j.keys.split("\n"); L.forEach((k, i) => at.set(k, i)); for (const x of j.know.split("\n")) { const s = x.lastIndexOf(" "); know.set(x.slice(0, s), +x.slice(s + 1)); }
  for (const k in j.sets) { const x = j.sets[k], l = new Uint16Array(buf, x.l, x.docs); let s = 0; for (const n of l) s += n; sets[k] = { n: x.docs, start: new Uint32Array(buf, x.s, L.length + 1), doc: new Uint16Array(buf, x.d, x.p), w: new Uint8Array(buf, x.w, x.p), len: l, avg: s / x.docs || 1 }; }
  const back = {}; for (const s in j.pairs) for (const p of j.pairs[s]) (back[p] ||= []).push(s);
  const table = t => { const m = new Map(); for (const x of t.split("\n")) { const i = x.indexOf(" "), w = x.slice(0, i), n = +x.slice(i + 1), f = fold(w), k = f.replace(/a/g, ""); (m.get(k) || m.set(k, []).get(k)).push([w, n, f]); } return m; };
  return (D = { L, at, ear, know, total: j.total, sets, ids: j.koshIds.split(" "), pairs: j.pairs, back, en: new Set(j.en.split(" ")), raw: j, table, tables: {} });
}
/* the words of the texts by their consonants alone, for a word typed by ear: made when it is first needed */
function byEar(T) { if (!T.ear.size) for (const k of T.L) { const b = bare(k); if (b.length > 1) { const a = T.ear.get(b); if (a) a.push(k); else T.ear.set(b, [k]); } } return T.ear; }
function far(a, b) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = r; } return p[b.length]; }
const SCHOLAR = /[āīūṛṝḷṃṁḥśṣṇṭḍñṅ]/i;
/* one word of a question -> the words of the texts it stands for: [[word, weight, how]]. how: itself, prakrit, sanskrit, part, ear */
export function forms(w, scholar = false, T = loadText()) {
  const s = stem(w, T.know, scholar), out = [[s, 1, "itself"]];
  if (!T.at.has(s) && !isIndic(w) && !T.en.has(w.toLowerCase()) && bare(s).length >= 3) {
    const L = (byEar(T).get(bare(s)) || []).map(k => [k, far(k, s), T.know.get(k) || 1]).filter(x => x[1] <= Math.max(1, s.length / 3)).sort((a, b) => a[1] - b[1] || b[2] - a[2]); if (L.length) { out.pop(); L.filter(x => x[1] <= L[0][1] + 1).slice(0, 3).forEach(x => out.push([x[0], .8, "ear"])); }
  }
  for (const [k, n] of out.slice()) { for (const p of T.pairs[k] || []) out.push([p, n * .8, "prakrit"]); for (const p of T.back[k] || []) out.push([p, n * .8, "sanskrit"]); }
  if (s.length >= 7) for (const p of split(s, T.know, T.total)) out.push([p, .4, "part"]);
  const seen = new Set(); return out.filter(x => T.at.has(x[0]) && !seen.has(x[0]) && seen.add(x[0]));
}
/* BM25 over one set ("kosh", "kal", "books"); all forms of one word count as one word. ok(i) = may this passage be given out. -> [[place, score]] */
export function wordsIn(set, text, { ok = null, n = 160, k1 = 1.2, b = .6, T = loadText() } = {}) {
  const X = T.sets[set], out = new Map(), scholar = SCHOLAR.test(text), done = new Set(); if (!X) return [];
  for (const w of tokens(text)) {
    if (/^[\d०-९૦-૯]+$/.test(w) || done.has(w)) continue; done.add(w); const F = forms(w, scholar, T), tf = new Map(); if (!F.length) continue;
    for (const [s, wt] of F) { const a = T.at.get(s); for (let i = X.start[a]; i < X.start[a + 1]; i++) { const d = X.doc[i]; tf.set(d, Math.max(tf.get(d) || 0, 0) + wt * X.w[i] / 4); } }
    const idf = Math.log(1 + (X.n - tf.size + .5) / (tf.size + .5));
    for (const [d, c] of tf) { if (ok && !ok(d)) continue; out.set(d, (out.get(d) || 0) + idf * c * (k1 + 1) / (c + k1 * (1 - b + b * X.len[d] / X.avg))); }
  }
  return [...out].sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, n);
}
/* ---------- Hindi and Gujarati typed in Latin letters ---------- */
/* -> the same question in its own letters, or "" when it is English or already in Indian letters. No engine: the commonest word of the texts that sounds so */
export function inOwnLetters(text, T = loadText()) {
  if (isIndic(text)) return ""; const W = String(text).match(/[\p{L}\p{M}']+|[^\p{L}\p{M}']+/gu) || [], words = W.filter(w => /\p{L}/u.test(w)); if (!words.length) return "";
  const eng = words.filter(w => T.en.has(w.toLowerCase())).length / words.length; if (eng > .6) return "";
  const scholar = SCHOLAR.test(text); let best = null;
  for (const lang of ["gu", "hi"]) {
    const M = T.tables[lang] ||= T.table(T.raw[lang]); let sc = 0, met = 0;
    const out = W.map(w => { if (!/\p{L}/u.test(w)) return w; const f = fold(w, scholar), k = f.replace(/a/g, ""); let L = M.get(k) || [], cost = 0;
      if (!L.length) { const e = M.ear ||= (() => { const m = new Map(); for (const a of M.values()) for (const x of a) { const q = bare(x[2]); (m.get(q) || m.set(q, []).get(q)).push(x); } return m; })(); L = (e.get(bare(f)) || []).filter(x => far(x[2], f) <= Math.max(1, f.length / 2.5)); cost = 2; }
      if (!L.length) return w; let b = null, bs = -99; for (const x of L) { const s = Math.log(x[1] + 1) - 1.3 * far(x[2].replace(/a$/, ""), f.replace(/a$/, "")); if (s > bs) { bs = s; b = x; } }
      met++; sc += Math.min(8, Math.log(b[1] + 1)) - cost; return b[0]; }).join("");
    if (!best || sc > best.sc) best = { sc, out, met, lang };
  }
  return best && best.met >= words.length * .6 ? best.out : "";
}
/* ---------- a scripture, a commentator or a layer that the question names ---------- */
/* -> null, or { works: numbers in the list of works, label }. It is only a preference for the search (api/_mind.js): passages of the work that is named come forward, nothing is shut out.
   The names are those in the addresses of the passages; a name that is also an everyday word of the texts (vyavahara, avashyaka) counts only beside "sutra" */
let NM = null;
const TITLES = /(?:suris?varji|suriji|suri|ganimahatar|ganiji|gani|acary|vijayji|vijay|sagarji|candraji|ji|svami|maharaj)$/, LAYERS = [["tika", /^(?:tik$|tika|vriti|vrti|vivaran|comentar)/], ["curni", /^curni/], ["niryukti", /^niryukti/], ["bhasya", /^[bB]asy/], ["avacuri", /^avacur/], ["mula", /^(?:mul|mulpat)$/]];
const sound = f => f.replace(/a/g, "").replace(/[KGCJTDPB]/g, c => c.toLowerCase()), SUTRA = /(?:sutra?m?|sut|agama?|granTa?|granta?|prakarana?|caritra?)$/;
export function named(text, T = loadText()) {
  const Y = globalThis.ggLayer; if (!Y || !T.raw.works) return null;
  if (!NM) { const W = T.raw.works.split("\n"), base = new Map(), by = new Map(), put = (M, k, i, f) => { if (k.length < 3) return; const x = M.get(k) || M.set(k, { at: new Set(), n: 0 }).get(k); x.at.add(i); if (M === base && Y.of(W[i]).group && k.length >= 6) x.canon = true; x.n = Math.max(x.n, T.know.get(f) || T.know.get(f.replace(/a$/, "")) || 0); };
    W.forEach((w, i) => { if (!w) return; const o = Y.of(w); if (/dictionary|institute/.test(o.tier)) return; const f = fold(Y.title(w)); put(base, sound(f), i, f); if (o.by) { const g = fold(o.by.replace(/मलधारी|उपा\.|पं\.|उ\.|आ\./g, "").replace(/\s+/g, "")).replace(/a$/, "").replace(TITLES, ""); put(by, sound(g), i, g); } });
    for (const k in Y.same) { const b = base.get(sound(fold(Y.same[k]))), a = sound(fold(k)); if (b && !base.has(a)) base.set(a, { at: b.at, n: 0, canon: a.length >= 5 }); }
    NM = { base, by, W }; }
  const L = tokens(text).map(w => fold(w, SCHOLAR.test(text))), out = new Set(), who = new Set(), label = [], maybe = [];
  L.forEach((w, i) => { const next = L[i + 1] || "", own = /^sutr/.test(next) || SUTRA.test(next) && next.length < 9 || /^sutra?$/.test(L[i - 1] || "");
    for (const x of [w, next && !SUTRA.test(next) ? w + next : ""]) { if (!x) continue; const cut = x.replace(SUTRA, ""), c = sound(cut), sure = own || cut !== x, hit = NM.base.get(c) || (cut !== x ? NM.base.get(sound(x)) : null);
      if (hit && (sure || hit.canon || c.length >= 5 && hit.n < 25)) { hit.at.forEach(k => out.add(k)); label.push(cut); } else if (hit && c.length >= 4) maybe.push([hit, cut]);
      const t = x.replace(/a$/, "").replace(TITLES, ""), a = t.length >= 6 && NM.by.get(sound(t)); if (a && (t !== x.replace(/a$/, "") || a.n < 25)) { a.at.forEach(k => who.add(k)); label.push(t); } } });
  if (who.size && !out.size) for (const [h, c] of maybe) if ([...h.at].some(k => who.has(k))) { h.at.forEach(k => out.add(k)); label.push(c); }   /* beside its commentator also a name that is an everyday word */
  const lay = LAYERS.filter(([, r]) => L.some(w => r.test(w))).map(x => x[0]), both = [...out].filter(k => who.has(k)), works = both.length ? both : [...(out.size ? out : who)];
  if (!works.length) return null; const inLayer = lay.length ? works.filter(k => Y.of(NM.W[k]).layers.some(l => lay.includes(l))) : []; return { works: new Set(inLayer.length ? inLayer : works), label: [...new Set(label)] };
}
/* the passages of OTHER works in which the name of a scripture that was named stands: they quote it or send the reader to it */
export function cites(N, T = loadText()) {
  const W = T.raw.works.split("\n"), of = workOf(T), names = new Set([...N.works].map(i => globalThis.ggLayer.title(W[i])).filter(x => x.length > 3)), out = new Set(); if (names.size > 4) return { ids: out, cited: () => false };
  for (const [n, c] of Object.entries(globalThis.ggLayer.same)) if (names.has(c)) names.add(n);
  for (const n of names) for (const [d] of wordsIn("kosh", n, { n: 3000, T })) { const id = T.ids[d]; if (!N.works.has(of.get(id))) out.add(id); }
  /* "bhagavati" is also an everyday word: it is the scripture only in the forms in which a book is cited: in the locative, with "sutra", or shortened with a ring or a full stop */
  const stem = [...names].map(n => globalThis.ggLayer.norm(n).replace(/[\u093e-\u094c]$/, "")).join("|"), R = new RegExp("(?:" + stem + ")(?:्यां|्याम्|[ाी]?(?:सूत्र|वृत्त|टीका|०|॰|\\.\\s?\\(?[\\d०-९])|े(?![\\u0900-\\u0963])|ेषु|ादौ|ादिषु)");
  return { ids: out, cited: text => R.test(globalThis.ggLayer.norm(text)) };
}
/* which work each passage of the Kosh belongs to, and the passages that give another layer of the same place */
export const workOf = (T = loadText()) => T.wo ||= new Map(T.raw.workOf.split(" ").map((w, i) => [T.ids[i], +w]));
export const kin = (id, T = loadText()) => T.raw.kin[id] || [];
