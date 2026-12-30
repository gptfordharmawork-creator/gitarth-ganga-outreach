/* v44.18: the words of a question, read the same way in every script. Used by api/_search.js and by the build (_source/hybrid-search/words.mjs),
   so a question and the index can never be read differently. server.py holds the same rule (tests: words of both are compared).
   Two tokens for a word: its letters (Gujarati letters read as Devanagari, marks dropped), and its SOUND (consonants only, the rule of
   ggFind.key in gg-find.js), so ચોરી, चोरी and chori meet. No list of small words is kept: BM25 gives a word that stands everywhere no weight. */
const CONS = { 'क':'k','ख':'k','ग':'g','घ':'g','ङ':'n','च':'c','छ':'c','ज':'j','झ':'j','ञ':'n','ट':'t','ठ':'t','ड':'d','ढ':'d','ण':'n','त':'t','थ':'t','द':'d','ध':'d','न':'n','प':'p','फ':'p','ब':'b','भ':'b','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'s','ष':'s','स':'s','ह':'h','ळ':'l' };
const INIT = { 'अ':'A','आ':'A','ऑ':'A','इ':'I','ई':'I','ए':'I','ऐ':'I','ऍ':'I','उ':'U','ऊ':'U','ओ':'U','औ':'U' };
const squeeze = s => s.replace(/(.)\1+/g, "$1");
function dev(w) {
  let o = "";
  w = w.replace(/ज्ञ/g, "ग्य");
  for (const c of w) {
    if (CONS[c]) o += CONS[c]; else if (INIT[c]) { if (!o) o = INIT[c]; } else if (c === "ऋ" || c === "ृ") o += "r"; else if (c === "ं" || c === "ँ") o += "n";
  }
  return squeeze(o);
}
function lat(w) {
  w = w.replace(/jn|dny/g, "gy").replace(/chh/g, "c").replace(/([kgcjtdpbs])h/g, "$1").replace(/x/g, "ks").replace(/f/g, "p").replace(/w/g, "v").replace(/z/g, "j").replace(/q/g, "k");
  const v = w.match(/^[aeiou]+/); let o = "";
  if (v) { const a = v[0]; o = a.startsWith("ai") ? "I" : a.startsWith("au") ? "U" : a[0] === "a" ? "A" : "ie".includes(a[0]) ? "I" : "U"; w = w.slice(a.length); }
  return squeeze(o + w.replace(/[aeiou]/g, ""));
}
export function words(text) {
  const s = String(text ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u093c\u0abc\u200b-\u200f\ufeff]/g, "")
    .replace(/[\u0a80-\u0aff]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x180));
  const out = [];
  for (const w of s.split(/[^a-z0-9\u0900-\u0963\u0966-\u096f]+/)) {
    if (!w) continue;
    const d = /[\u0900-\u097f]/.test(w), k = d ? dev(w) : lat(w);
    out.push(w); if (k.length >= 2) out.push("~" + k);
  }
  return out;
}
/* a word becomes a number (FNV-1a, 32 bit): the index holds numbers only */
export function hash(t) { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
