/* v44.45 EVERY PLACE OF A WORD (used by api/chat.js, kind: "all"). Not a search for what is nearest: the whole text of a source is looked through, so the same
   word gives the same number and the same places every time. No engine is called and nothing is guessed; it costs nothing at OpenRouter.
   api/_all-words.json is BUILT by _source/hybrid-search/all-words.mjs: every word of every source with the places it stands in. Never edit it by hand.
   A place = a passage of the Kosh, a page of Aagam Kalanidhan, a page (or chapter part) of another book. The परिचय of the Kosh is no passage and is not counted.
   server.py does the same for the local site: change both. */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const DIR = dirname(fileURLToPath(import.meta.url));

/* one spelling for a word: Gujarati letters read as Devanagari; nukta, visarga, avagraha, joiners and a closing virama dropped; a nasal before a consonant = anusvara */
export function wordKey(w) {
  return String(w).normalize("NFC").replace(/[\u0a81-\u0aef]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x180)).normalize("NFD")
    .replace(/[\u093c\u0903\u093d\u200b-\u200f\u0951-\u0954]/g, "").replace(/\u0901/g, "\u0902").replace(/[ङञणनम]\u094d(?=[क-ह])(?![ङञणनमयरलवह])/g, "\u0902").replace(/\u094d$/, "");
}
const LETTER = { क: "k", ख: "k", ग: "g", घ: "g", ङ: "n", च: "c", छ: "c", ज: "j", झ: "j", ञ: "n", ट: "t", ठ: "t", ड: "d", ढ: "d", ण: "n", त: "t", थ: "t", द: "d", ध: "d", न: "n", प: "p", फ: "p", ब: "b", भ: "b", म: "m", य: "y", र: "r", ल: "l", व: "v", श: "s", ष: "s", स: "s", ह: "h", ळ: "l" };
const VOWEL = { अ: "a", आ: "a", इ: "i", ई: "i", उ: "u", ऊ: "u", ऋ: "ri", ए: "e", ऐ: "ai", ऑ: "o", ओ: "o", औ: "au" }, SIGN = { "ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "ृ": "ri", "े": "e", "ै": "ai", "ॉ": "o", "ो": "o", "ौ": "au" };
const tidy = s => s.replace(/n(?=[pb])/g, "m").replace(/(.)\1+/g, "$1").replace(/(?<=.{2})a$/, "");
/* the same word in Latin letters, long = short vowels, no aspiration: माया and "maya", परिग्रह and "parigraha" */
export function latinOf(key) {
  let o = ""; const c = [...key.replace(/ज्ञ/g, "ग्य")];
  for (let i = 0; i < c.length; i++) { if (LETTER[c[i]]) { o += LETTER[c[i]]; if (SIGN[c[i + 1]]) o += SIGN[c[++i]]; else if (c[i + 1] === "\u094d") i++; else o += "a"; } else if (VOWEL[c[i]]) o += VOWEL[c[i]]; else if (c[i] === "\u0902") o += "n"; }
  return tidy(o);
}
export function latinKey(w) {
  return tidy(String(w).toLowerCase().replace(/[ṛṝ]/g, "ri").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "").replace(/jn|dny|gny/g, "gy").replace(/chh|ch/g, "c").replace(/sh/g, "s").replace(/([kgjtdpb])h/g, "$1")
    .replace(/w/g, "v").replace(/z/g, "j").replace(/ph|f/g, "p").replace(/x/g, "ks").replace(/q/g, "k").replace(/ee/g, "i").replace(/oo/g, "u").replace(/m(?=[kgcjtdsvlh])/g, "n"));
}
/* words that end like this after the word itself are the same word in another case or number; anything longer is another word that holds it (a compound) */
const TAIL = /^(?:[ािीुूेैोौंः]{1,2}|[नमसय][ािीुूेैोौं]{0,2}|न[ुू]ं|मां|थी|ओ|ओं|ओना|ओने|ओनी|ओनो|ओनुं|ओमां|स्य|भिः|भ्यः|णं|हिं|सु|स्स|णि|णां|नां|त्)$/;
let DATA = null;
export function loadAll(dir = DIR) {
  if (DATA) return DATA;
  const j = JSON.parse(readFileSync(join(dir, "_all-words.json"), "utf8")), W = new Map(), L = new Map();
  for (const line of j.W.split("\n")) { const s = line.indexOf(" "), k = line.slice(0, s), l = latinOf(k); W.set(k, line.slice(s + 1)); if (!L.has(l)) L.set(l, []); L.get(l).push(k); }
  return (DATA = { places: j.places, names: j.names, eng: j.eng, W, L, keys: [...W.keys()] });
}
const places = (D, k) => { let n = 0; return D.W.get(k).split(" ").map(x => (n += parseInt(x, 36))); };
/* which words of the text a typed word means. In Indian letters: itself. In Latin letters: a name of the Kosh written so; else an English word for one of the
   seats of sin; else it is not known here (unknown), and the page asks the engine for its spellings once and keeps them. sure = false: take any word of the text that is written so */
const single = w => w.length > 4 && w.endsWith("ies") ? w.slice(0, -3) + "y" : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;
export function readWord(D, w, sure = true) {
  if (/[\u0900-\u097f\u0a80-\u0aff]/.test(w)) return [wordKey(w)];
  const t = w.toLowerCase().trim(), l = latinKey(t); if (l.length > 2 && !/\s/.test(t)) { const l1 = latinKey(single(t)), n = D.names.filter(k => latinOf(k) === l || latinOf(k) === l1); if (n.length) return n; }
  const e = D.eng[t] || D.eng[single(t)]; if (e) return [...new Set(e)];
  return sure || /\s/.test(t) ? null : D.L.get(l) || [];
}
/* the words of a question, longest English phrase first ("false accusation"): [{ typed, keys | null }] */
export function readWords(D, words, sure = true) {
  const out = [];
  for (let i = 0; i < words.length;) {
    let n = Math.min(3, words.length - i), k = null; for (; n > 1; n--) { const p = words.slice(i, i + n).join(" ").toLowerCase(); if (D.eng[p]) { k = [...new Set(D.eng[p])]; break; } }
    out.push({ typed: words.slice(i, i + n).join(" "), keys: k || readWord(D, words[i], sure) }); i += n;
  }
  return out;
}
/* terms = [[key, key ...] ...]: a place counts when it holds at least one word of EVERY term. from = the sources of the page, open = the books that are open */
export function allPlaces(terms, from, open = [], dir = DIR) {
  const D = loadAll(dir), whole = [], part = [], words = [];
  for (const T of terms) {
    const base = [...new Set(T)].filter(k => k.length > 1), A = new Set(), B = new Set();
    for (const k of D.keys) for (const b of base) {
      const at = k.indexOf(b); if (at < 0) continue;
      if (k === b || (at === 0 && TAIL.test(k.slice(b.length)))) { places(D, k).forEach(i => A.add(i)); break; } else if (b.length > 2) places(D, k).forEach(i => B.add(i));
    }
    whole.push(A); part.push(B); words.push(base);
  }
  const vol = from.filter(x => /^K(\d{3}|FC)$/.test(x)).map(x => x.slice(1));
  const may = p => p[0] === "kosh" ? from.includes("kosh") : p[0] === "kal" ? from.includes("kal") || vol.includes(p[1]) : from.includes(p[0]) && open.includes(p[0]);
  const hit = [], held = []; D.places.forEach((p, i) => { if (!may(p) || !terms.length) return; if (whole.every(A => A.has(i))) hit.push(p); else if (whole.every((A, t) => A.has(i) || part[t].has(i))) held.push(p); });
  const looked = D.places.filter(may).length;
  return { words, looked, total: hit.length, places: hit, inside: held.length, insidePlaces: held, each: whole.map(A => D.places.filter((p, i) => A.has(i) && may(p)).length) };
}
/* the request of the page: { words: ["maya"], forms: { theft: ["चोरी"] }, from: ["kosh"], last: true when the engine was asked already } */
export function everyPlace(j, open, dir = DIR) {
  const D = loadAll(dir), typed = (Array.isArray(j.words) ? j.words : []).slice(0, 6).map(w => String(w).slice(0, 60)), from = (Array.isArray(j.from) ? j.from : []).slice(0, 40).map(String), F = j.forms && typeof j.forms === "object" ? j.forms : {};
  const R = readWords(D, typed, !j.last); for (const r of R) if (!r.keys || !r.keys.length) { const f = Object.hasOwn(F, r.typed) && Array.isArray(F[r.typed]) ? F[r.typed].slice(0, 8).map(x => wordKey(String(x).slice(0, 60).trim())).filter(k => /^[\u0900-\u097f]{2,}$/.test(k)) : []; if (f.length) r.keys = f; }
  const unknown = R.filter(r => !r.keys).map(r => r.typed); if (unknown.length) return { ok: true, unknown };
  const x = allPlaces(R.map(r => r.keys), from, open, dir); return { ok: true, typed: R.map(r => r.typed), ...x };
}
