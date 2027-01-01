/* v44.49 THE LANGUAGE LAYER: one spelling for a Sanskrit, Prakrit, Gujarati or Hindi word, in whatever letters it was typed.
   Used by the search (api/_search.js, api/_text.js) and by the build (_source/hybrid-search/text-index.mjs), so a question and the index can never be read differently.
   Nothing here names a subject, a question or a text: these are the rules of the scripts and of the languages.
     exact()  a word in Devanagari, Gujarati or scholarly Latin letters -> its sounds, one letter each (SLP1, the usual coding of Sanskritists)
     fold()   the same without what the scripts do not agree on: long and short vowels, dental and cerebral, the sibilants, the nasals, doubled letters
              लेश्या, લેશ્યા, leśyā, lezyA (Kyoto-Harvard), leshyA (ITRANS) and leshya are all "lesya"
     bare()   only its consonants, for a word typed by ear ("papsthanak")
     stem()   fold without the ending, as far as the rest is a word of the corpus
     split()  the words inside a long compound, by the corpus's own words and the rules of sandhi
     prakrit() the shapes a Sanskrit word takes in Prakrit (Hemacandra VIII, Pischel): only for the build, where the corpus must confirm each pair */
const VOW = { अ: "a", आ: "A", इ: "i", ई: "I", उ: "u", ऊ: "U", ऋ: "f", ॠ: "F", ऌ: "x", ए: "e", ऐ: "E", ऍ: "e", ऎ: "e", ओ: "o", औ: "O", ऑ: "o", ऒ: "o" };
const SIG = { "ा": "A", "ि": "i", "ी": "I", "ु": "u", "ू": "U", "ृ": "f", "ॄ": "F", "ॢ": "x", "े": "e", "ै": "E", "ॅ": "e", "ॆ": "e", "ो": "o", "ौ": "O", "ॉ": "o", "ॊ": "o" };
const CON = { क: "k", ख: "K", ग: "g", घ: "G", ङ: "N", च: "c", छ: "C", ज: "j", झ: "J", ञ: "Y", ट: "w", ठ: "W", ड: "q", ढ: "Q", ण: "R", त: "t", थ: "T", द: "d", ध: "D", न: "n", प: "p", फ: "P", ब: "b", भ: "B", म: "m", य: "y", र: "r", ल: "l", ळ: "L", व: "v", श: "S", ष: "z", स: "s", ह: "h" };
const VOWEL = /[aAiIuUfFxeEoO]/;
/* Gujarati letters stand in the same order as Devanagari, 0x180 further on */
export const deva = s => String(s ?? "").normalize("NFC").replace(/[\u0a81-\u0aef]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x180)).normalize("NFD").replace(/[\u093c\u200b-\u200f\ufeff\u0951-\u0954]/g, "").normalize("NFC");
function fromDeva(w) {
  let o = ""; const c = [...deva(w)];
  for (let i = 0; i < c.length; i++) {
    const x = c[i];
    if (CON[x]) { o += CON[x]; const n = c[i + 1]; if (SIG[n]) { o += SIG[n]; i++; } else if (n === "\u094d") i++; else o += "a"; }
    else if (VOW[x]) o += VOW[x]; else if (x === "ं" || x === "ँ") o += "M"; else if (x === "ः") o += "H"; else if (x === "ऽ" || x === "'") o += ""; else if (/[०-९]/.test(x)) o += String(x.charCodeAt(0) - 0x966); else if (/[0-9]/.test(x)) o += x;
  }
  return o;
}
const SCHOLAR = /[āīūēōṛṝḷṃṁḥśṣṇṭḍñṅ]/i;
/* scholarly Latin letters: every sound has one sign */
function fromIast(w) {
  return w.toLowerCase().normalize("NFC").replace(/ṝ/g, "F").replace(/r̥|ṛ/g, "f").replace(/ḷ/g, "L").replace(/ai/g, "E").replace(/au/g, "O").replace(/ā/g, "A").replace(/ī/g, "I").replace(/ū/g, "U").replace(/ē/g, "e").replace(/ō/g, "o")
    .replace(/kh/g, "K").replace(/gh/g, "G").replace(/ch/g, "C").replace(/jh/g, "J").replace(/ṭh/g, "W").replace(/ḍh/g, "Q").replace(/th/g, "T").replace(/dh/g, "D").replace(/ph/g, "P").replace(/bh/g, "B")
    .replace(/ṭ/g, "w").replace(/ḍ/g, "q").replace(/ṇ/g, "R").replace(/ñ/g, "Y").replace(/ṅ/g, "N").replace(/ś/g, "S").replace(/ṣ/g, "z").replace(/[ṃṁ]/g, "M").replace(/ḥ/g, "H").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
const CODED = /[a-z](?:[AIUNTDSHMJGR]|\^|~|\.[nmhN])|^[a-z]*[AIU][a-z]/;
/* Latin letters as people type them, and the codings ITRANS and Kyoto-Harvard, which use capital letters inside a word */
function fromAscii(w) {
  if (CODED.test(w) && !/^[A-Z][A-Z]/.test(w)) w = w.replace(/RRi|R\^i/g, "ri").replace(/~N|N\^/g, "n").replace(/~n/g, "n").replace(/\.[nmN]/g, "n").replace(/\.[hH]/g, "").replace(/GY|j~n|dny/g, "gy").replace(/jJ/g, "gy").replace(/G(?=[kg])/g, "n").replace(/J(?=[cj])/g, "n").replace(/(^|[^aeiouAEIOU])R(?=[^aeiouAEIOU]|$)/g, "$1ri").replace(/z/g, "s").replace(/H(?=$|[^aeiouAIU])/g, "").replace(/M/g, "n");
  return w.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/jn|dny|gny|gy/g, "q1").replace(/chchh|cchh|chh/g, "C").replace(/ch/g, "c").replace(/ksh|x/g, "ks").replace(/sh/g, "s").replace(/kh/g, "K").replace(/gh/g, "G").replace(/jh/g, "J").replace(/th/g, "T").replace(/dh/g, "D").replace(/ph|f/g, "P").replace(/bh/g, "B")
    .replace(/w/g, "v").replace(/z/g, "j").replace(/ee/g, "i").replace(/oo/g, "u").replace(/aa/g, "a").replace(/q(?!1)/g, "k").replace(/q1/g, "gy");
}
const PAIR = { K: "k", G: "g", C: "c", J: "j", T: "t", D: "d", P: "p", B: "b" };
function folded(s) {
  s = s.replace(/jY/g, "gy").replace(/[fF]/g, "ri").replace(/x/g, "li").replace(/A/g, "a").replace(/I/g, "i").replace(/U/g, "u").replace(/a[iI]/g, "E").replace(/a[uU]/g, "O")
    .replace(/w/g, "t").replace(/W/g, "T").replace(/q/g, "d").replace(/Q/g, "D").replace(/[RNY]/g, "n").replace(/[Sz]/g, "s").replace(/L/g, "l").replace(/H/g, "")
    .replace(/M$/, "").replace(/M(?=m)/g, "m").replace(/M(?=[^aiueoEO])|m(?=[^aiueoEOrm])/g, "n");
  let o = ""; for (const c of s) { const p = o[o.length - 1]; if (c === p) continue; if (PAIR[c] === p) { o = o.slice(0, -1) + c; continue; } o += c; }
  return o;
}
export const isIndic = w => /[\u0900-\u097f\u0a80-\u0aff]/.test(w);
export const exact = (w, scholar = false) => isIndic(w) ? fromDeva(w) : scholar || SCHOLAR.test(w) ? fromIast(w) : "";
export function fold(w, scholar = false) { const s = isIndic(w) ? fromDeva(w).replace(/m$/, "M") : scholar || SCHOLAR.test(w) ? fromIast(w).replace(/(?<=[aiuAIU])m$/, "M") : ""; return s ? folded(s) : folded(fromAscii(String(w))); }
/* a word typed by ear: its consonants, without the breath, and whether it begins with a vowel */
export const bare = f => { const v = /^[aiueoEO]/.exec(f); return (v ? (v[0] === "a" ? "a" : /[ieE]/.test(v[0]) ? "i" : "u") : "") + f.replace(/[aiueoEO]/g, "").replace(/[KGCJTDPB]/g, c => PAIR[c]).replace(/b/g, "v").replace(/(.)\1+/g, "$1"); };
/* the words of a text. An avagraha and a hyphen between two words part them; digits stay digits */
export const tokens = t => String(t ?? "").normalize("NFC").split(/[^\p{L}\p{M}\p{N}'~^.]+|\.(?![nmhN])|(?<=\p{L})'(?=\p{L})/u).map(w => w.replace(/^[.'^~]+|[.'^~]+$/g, "")).filter(w => /[\p{L}\p{N}]/u.test(w));

/* ---------- endings ---------- */
/* of Sanskrit, Prakrit, Gujarati and Hindi, in exact letters (SLP1). One falls away only when what is left is a word that stands in the corpus by itself */
const ENDS = ["AByAm", "AByaH", "ABiH", "AyAH", "AyAm", "AyAM", "AyE", "ayoH", "ayA", "eByaH", "iByaH", "iBiH", "uByaH", "uBiH", "AnAm", "ARAm", "AnAM", "ARAM", "InAm", "IRAm", "InAM", "IRAM", "UnAm", "UnAM", "asya", "asmin", "ena", "eRa", "Aya", "ezu", "izu", "uzu", "Asu", "Ani", "ARi", "Ini", "AH", "aH", "iH", "uH", "EH", "At", "An", "am", "aM", "Am", "AM", "im", "iM", "Im", "IM", "um", "uM",
  "assa", "issa", "ARaM", "ARa", "AnaM", "INaM", "IRaM", "iRaM", "UnaM", "URaM", "eRaM", "enaM", "ehiM", "ehi", "ehiMto", "AhiM", "Ahi", "IhiM", "Ihi", "esu", "esuM", "AsuM", "Isu", "IsuM", "ammi", "aMmi", "aMsi", "immi", "Ao", "Ae", "Io", "Ie", "Ato", "Ado", "Adi", "Iya",
  "ano", "anI", "anA", "anuM", "ane", "aTI", "amAM", "onA", "onI", "one", "ono", "onuM", "omAM", "oTI", "Ano", "AnI", "AnA", "Ane", "AnuM", "ATI", "AmAM", "ino", "inI", "inA", "inuM", "ine", "iTI", "imAM", "Ino", "InI", "InA", "InuM", "Ine", "ITI", "ImAM", "eno", "oM", "eM", "iyoM", "iyAM", "iyAz"];
const V_END = /[aiueoEO]$/, two = s => (s.match(/[^aiueoEO]/g) || []).length >= 2, base = f => f.replace(V_END, "") || f;
const BYLEN = [...new Set(ENDS)].sort((a, b) => b.length - a.length);
/* w = the word as typed; know = Map or Set of the stems that stand in the corpus by themselves (null: only the closing vowel falls).
   A word in plain Latin letters says nothing about length or breath, so only its vowel and a closing m or n of a case fall */
export function stem(w, know = null, scholar = false) {
  const f = fold(w, scholar), s = base(f); if (!two(s) && s.length < 3) return f; if (!know) return s;
  const x = exact(w, scholar);
  if (x) { for (const e of BYLEN) { if (!x.endsWith(e)) continue; const b = base(folded(x.slice(0, -e.length))); if (b.length >= 3 && two(b) && know.has(b)) return b; } return s; }
  if (!know.has(s)) { const b = base(s.replace(/[mn]$/, "")); if (b !== s && b.length >= 3 && two(b) && know.has(b)) return b; if (/es$|s$/.test(s)) { const c = base(s.replace(/s$/, "")); if (c.length >= 3 && two(c) && know.has(c)) return c; } }
  return s;
}
/* ---------- compounds ---------- */
/* V = Map(stem -> how often it stands by itself), N = all of them together. The cheapest way to read a long word as words that stand elsewhere by themselves.
   Between two words: a closing vowel of the first; or a sandhi: a+a (one a), e < a+i, o < a+u or visarga, y < i, v < u before a vowel, n of a case ending, r of a visarga */
const COST = 7.5, MINP = 3;
/* s = a stem */
export function split(s, V, N) {
  const n = s.length; if (n < 7) return [];
  const best = new Array(n + 1).fill(null); best[0] = { c: 0, p: null }; const LN = Math.log(N + 1);
  const price = w => { const k = V.get(w); return k ? LN - Math.log(k) + COST - Math.min(4, w.length * .45) : Infinity; };
  const put = (at, c, from, w) => { if (at <= n && (!best[at] || c < best[at].c)) best[at] = { c, p: from, w }; };
  for (let i = 0; i < n; i++) {
    if (!best[i]) continue;
    for (let j = i + MINP; j <= n; j++) {
      const w = s.slice(i, j), end = j === n, tries = [w];
      if (i > 0) { const c0 = w[0], pre = s[i - 1]; if (c0 === "e" && !/[aiueoEO]/.test(pre)) tries.push("i" + w.slice(1)); if (c0 === "o" && !/[aiueoEO]/.test(pre)) tries.push("u" + w.slice(1)); if (c0 === "E" && !/[aiueoEO]/.test(pre)) tries.push("e" + w.slice(1)); if (c0 === "O" && !/[aiueoEO]/.test(pre)) tries.push("o" + w.slice(1)); }
      for (const t of tries) {
        if (V_END.test(t)) continue; const u = t; let p = price(u), name = u;   /* a part ends with its last consonant */
        if (p === Infinity) { const d = u[u.length - 1], k = { d: "t", g: "k", j: "t", n: "t", l: "t" }[d]; if (k && !end) { const z = u.slice(0, -1) + k; if (V.has(z)) { p = price(z) + 2; name = z; } } }
        if (p === Infinity) continue; const c = best[i].c + p;
        if (end) { put(n, c, i, name); continue; }
        put(j, c + 1.2, i, name);                                                   /* the next word begins with its own vowel, or a closing consonant */
        if (/[aiueoEO]/.test(s[j])) { put(j + 1, c, i, name); if (s[j + 1] === "n" && /[^aiueoEO]/.test(s[j + 2] || "")) put(j + 2, c + 1.5, i, name); if (s[j + 1] === "r" && /[iu]/.test(s[j])) put(j + 2, c + 1.5, i, name); }
        if (/[yv]/.test(s[j]) && /[aiueoEO]/.test(s[j + 1] || "")) put(j + 1, c + 1, i, name);
      }
    }
  }
  if (!best[n] || best[n].p === 0) return [];
  const out = []; for (let k = n; k > 0;) { const b = best[k]; out.unshift(b.w); k = b.p; }
  return out.length > 1 && out.length <= 9 && (n >= 9 || out.every(w => w.length >= 4)) && best[n].c / n < 3.8 ? out : [];
}
/* ---------- Sanskrit -> Prakrit ---------- */
/* initial and medial conjuncts after assimilation, in folded letters with what the folding does to doubles (kkh = K); several results where the texts have several */
const CL = { ks: ["K", "C", "J"], ksn: ["nh"], ksm: ["mh", "nh", "K"], ts: ["C", "s"], tsy: ["C"], tsn: ["nh"], ps: ["C"], psy: ["C"], sc: ["C", "c"], scy: ["C", "c"], sk: ["K", "k"], st: ["T", "t"], sT: ["T"], str: ["T", "t"], stv: ["T"], sp: ["P", "p"], spr: ["P", "p"], sP: ["P"], sn: ["nh", "sin", "n", "s"], sm: ["mh", "s", "m", "sum"], sy: ["s", "siy"], sr: ["s", "ns"], sv: ["s", "suv"], sl: ["s", "sil"],
  ty: ["c", "tiy", "iy"], Ty: ["C"], dy: ["j", "y"], Dy: ["J", "D"], ny: ["n", "nj", "m"], my: ["m"], ly: ["l"], vy: ["v"], ry: ["j", "riy", "r", "l"], py: ["p"], by: ["v"], By: ["B"], ky: ["k"], Ky: ["K"], gy: ["n", "j", "jan"], cy: ["c"], jy: ["j"], hy: ["J", "y"], ty_: ["c"],
  kr: ["k"], gr: ["g"], Gr: ["G"], jr: ["j", "ir"], tr: ["t"], dr: ["d"], Dr: ["D"], pr: ["p"], br: ["b"], Br: ["B"], vr: ["v"], hr: ["h", "hir"], mr: ["nb", "m"], rk: ["k"], rK: ["K"], rg: ["g"], rG: ["G"], rc: ["c"], rC: ["C"], rj: ["j"], rJ: ["J"], rt: ["t"], rT: ["T"], rd: ["d"], rD: ["D"], rn: ["n"], rp: ["p"], rb: ["b"], rB: ["B"], rm: ["m"], rv: ["v"], rs: ["s", "ris", "ns"], rh: ["rih", "r"], rl: ["l"],
  kt: ["t"], kT: ["T"], gD: ["D"], pt: ["t"], bd: ["d"], bD: ["D"], tk: ["k"], tK: ["K"], tp: ["p"], tP: ["P"], dg: ["g"], dB: ["B"], db: ["b"], dG: ["G"], tm: ["p", "t", "ay", "y"], gn: ["g"], km: ["p"], tn: ["t", "tan", "yan"], kn: ["k"], pn: ["p", "t"], dm: ["um", "m"], nm: ["m"], Gn: ["G"], kl: ["k", "kil"], gl: ["g", "gil"], pl: ["p", "pil"], ml: ["mil", "nb", "m"], lk: ["k", "g"], lp: ["p"], lv: ["l"], lg: ["g"], lm: ["m"], tv: ["t", "c"], dv: ["d", "b", "v", "duv", "di"], Dv: ["D", "J"], kv: ["k"], jv: ["j"], nv: ["n"], hv: ["B", "j"], hn: ["nh"], hm: ["mh", "nB", "B"], hl: ["lh"], sm_: ["s"],
  rty: ["c"], rty_: [], rtm: ["t"], rdr: ["d"], rDv: ["D"], rDr: ["D"], rks: ["K"], rgy: ["g"], rny: ["n"], rtr: ["t"], rsv: ["s"], rsn: ["nh"], ktr: ["t"], ktv: ["t"], yakt: [], tpr: ["p"], dgr: ["g"], dBr: ["B"], tkr: ["k"], ttv: ["t"], jjv: ["j"], dDv: ["D"], str_: [], nk: ["nk", "", "y", "g"], ndr: ["nd"], ntr: ["nt"], nty: ["nc"], nDy: ["nJ"], nsk: ["nK", "k"], nst: ["nT"], nks: ["nK"] };
const MED = { k: ["", "g", "y", "k"], g: ["", "g", "y"], c: ["", "y"], j: ["", "y", "j"], t: ["", "y", "t", "d"], d: ["", "y", "d"], p: ["v", "p"], b: ["v", "b"], y: ["", "y", "j"], v: ["v", "", "y"], K: ["h", "K"], G: ["h", "G"], T: ["h", "D", "T"], D: ["h", "D"], B: ["h", "B"], P: ["h", "B", "P"], s: ["s", "h"], n: ["n"], m: ["m"], r: ["r", "l"], l: ["l"], h: ["h"], C: ["C"], J: ["J"] };
const SUBV = { a: ["a"], i: ["i", "e"], u: ["u", "o"], e: ["e", "i"], o: ["o", "u"], E: ["e", "i", "E"], O: ["o", "u", "O"] };
/* f = folded Sanskrit (closing vowel taken off) -> a set of folded Prakrit shapes, hiatus filled and unfilled, at most `max` */
export function prakrit(f, max = 1500) {
  const P = f.match(/[aiueoEO]|[^aiueoEO]+/g) || []; let L = [""];
  P.forEach((x, i) => {
    let R; const first = i === 0;
    if (/^[aiueoEO]$/.test(x)) { R = SUBV[x]; }
    else if (x === "r" && P[i + 1] === "i" && !first) R = ["r", "l"];
    else if (x.length === 1) R = first ? (x === "y" ? ["j"] : [x]) : i === P.length - 1 || /[aiueoEO]/.test(P[i + 1] || "a") ? MED[x] || [x] : [x];
    else { const k = x.replace(/^n(?=.)/, ""), nas = k !== x && !CL[x] ? "n" : ""; const c = CL[x] || (CL[k] || null); R = c && c.length ? c.map(y => (first ? y : nas + y)) : k.length === 1 ? [nas + k] : [x, x[x.length - 1]]; }
    const N = []; for (const a of L) for (const r of R) { N.push(a + r); if (N.length > max) break; } L = N;
  });
  const out = new Set(); for (const w of L) out.add(hiatus(w));
  if (/ri/.test(f)) for (const v of ["i", "a", "u"]) for (const w of prakrit0(f.replace(/ri/, v), max / 3)) out.add(w);   /* ṛ -> i, a, u */
  return out;
}
const prakrit0 = (f, m) => /ri/.test(f) ? new Set() : prakrit(f, m);
/* the same word with and without the glide that fills a gap (loa, loya, loga): y between vowels falls, two vowels become one */
export const hiatus = w => w.replace(/(?<=[aiueoEO])y(?=[aiueoEO]|$)/g, "").replace(/ai/g, "E").replace(/au/g, "O").replace(/(.)\1+/g, "$1").replace(/(?<=..)a$/, "");
