/* ===========================================================
   gg-desk.js - v44.47 (31 Dec 2026), owner's word: "you have to understand the type of questions and what answers to give; they will not get queried from a single embedding file".
   THE DESK: before anything is searched, a question is read for WHAT IS ASKED, and the part of the site that can answer it exactly gets it.
     look     the reader wants what the Kosh RECORDS on a thing: its passages under their heads (व्याख्या, व्युत्पत्तिअर्थ, पर्यायवाची, लक्षण, स्वरूप ...), the same for each of its kinds,
              only those of one granth, or which granths speak of it. The Kosh is a table: sub-subject - head - passage - granth. The page reads that table, complete and word for
              word; no search and no engine decides what stands there. The AI then explains the passages, which are its sources.
     kinds, places   counted by gg-all.js.
     contents what a book holds (its own headings, api/_all.js); records  the rows of the directories (gg-ask.js).
     talk     a greeting, thanks, "what can you do"; on     "yes", "go on" after an answer; again    the last checked answer once more, simpler or in another language; from "source?"
     several  more than one question in one message: one after the other.
     ''       everything else (why, how, a difference, a case, an article) is searched and answered by the AI as before.
   Rules decide where the words are plain, so that the same question is read in the same way every time. Where they are not, the router (one small AI call that is made anyway) says "look",
   and of() finds the sub-subjects for it. Names come from the Kosh: its names, other names (kosh-also.js, BUILT), Latin spelling, English keywords. The word lists here are words of the
   LANGUAGES (how one says "definition" or "all"), never a subject and never a single question.
   A look-up is kept as its plan only { subs, heads, each ... }; the passages are read from the Kosh again when it is shown.
   =========================================================== */
(function(){
'use strict';
var W = window, D = document;
function T(s){ return W.ggI18n ? ggI18n.t(s) : s; }
function el(tag, cls, text){ var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function dev(s){ return String(s || '').normalize('NFC').replace(/[\u0A81-\u0AEF]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0x180); }).replace(/[\u200b-\u200f]/g, ''); }
function plain(d){ return dev(d).replace(/\([^)]*\)|\{[^}]*\}/g, '').replace(/\s+/g, ' ').trim(); }
function L(w){ return W.ggKey.lat(w); }
function K(w){ return W.ggKey.dev(w).replace(/\s+/g, ''); }
function bones(k){ return k.replace(/(.)a/g, '$1').replace(/m/g, 'n'); }   /* without the short a, which people write or leave out: papsthanak */
function list(s){ return s.split(/\s+/).filter(Boolean); }
function set(s){ var o = Object.create(null); list(s).forEach(function(w){ o[w] = 1; }); return o; }
var E = '(?=$|[^\\p{L}\\p{M}])', B = '(?:^|[^\\p{L}\\p{M}])';
function re(s){ return new RegExp(B + '(?:' + s + ')' + E, 'iu'); }

/* ---------- 1. the words of the languages ---------- */
/* how people name the heads under which the Kosh stores its passages. The key is the stored head */
var SAYS = {
  'व्याख्या':'व्याख्या व्याख्याएं व्याख्याओं व्याख्यायें परिभाषा परिभाषाएं परिभाषाओ vyakhya vyakhyas vyakhyao vyakhyaon paribhasha paribhashao definition definitions define defined',
  'व्युत्पत्तिअर्थ':'व्युत्पत्तिअर्थ व्युत्पत्ति व्युत्पत्त्यर्थ निरुक्ति निरुक्त vyutpatti vyutpattiarth nirukti nirukta etymology etymologies etymological derivation',
  'पर्यायवाची':'पर्यायवाची पर्यायवाचक पर्याय पर्यायो समानार्थी समानार्थ paryayvachi paryayavachi paryayvachak paryay paryaya paryayo samanarthi synonym synonyms',
  'विकल्पवाची':'विकल्पवाची विकल्पवाचक vikalpvachi vikalpavachi vikalpvachak variant variants',
  'लक्षण':'लक्षण लक्षणो लक्षणों lakshan lakshana lakshano lakshanas laxan characteristic characteristics',
  'सान्वर्थलक्षण':'सान्वर्थलक्षण सान्वर्थ sanvarthlakshan sanvarth',
  'लक्षण{चिह्न}':'चिह्न चिन्ह चिह्नो chihna chinh chihn sign signs marks',
  'स्वरूप':'स्वरूप स्वरुप स्वरूपो swaroop swarup svarup svarupa swarupa swaroopa nature'
};
var ALSO = { 'लक्षण':['सान्वर्थलक्षण', 'लक्षण{चिह्न}'] };   /* "its marks" means all three heads of marks */
/* words for a passage as such */
var NOUN = re('shaa?s?traa?\\s?paa?th\\w*|shaa?s?tra\\s?paat\\w*|references?|passages?|verses?|sh?lokas?|sh?lok(?:s|on|o)?|gaa?tha(?:s|on|o)?|quotations?|quotes?|citations?|sources?|evidences?|scriptural (?:texts?|proofs?)|praman\\w*|pramaan\\w*|aa?dhaa?r|sandarbh\\w*|avtaran\\w*|uddharan\\w*|ullekh\\w*|mool ?paa?th|' +
    'शास्त्र\\s?पाठ\\S*|मूळ\\s?पाठ\\S*|मूल\\s?पाठ\\S*|पाठ\\S*|संदर्भ\\S*|सन्दर्भ\\S*|श्लोक\\S*|गाथा\\S*|उद्धरण\\S*|अवतरण\\S*|प्रमाण\\S*|आधार\\S*|उल्लेख\\S*'),
  EVERY = re('all|every|each|entire|whole|complete|full|everything|list|sabhi|sab|saa?re|saa?ri|poora|poori|pura|puri|badh[aeiu]\\w*|aakh[aiou]|akh[iu]|darek|pratyek|har|vagere|vagaire|etc|sampurna?|yaa?di|suchi|' +
    'सभी|सब|सारे|सारी|सारा|पूरा|पूरी|पूरे|संपूर्ण|सम्पूर्ण|बधा|बधी|बधुं|बधां|बधु|आखी|आखुं|आखा|आखो|दरेक|प्रत्येक|हर|हरेक|वगेरे|वगैरह|वगैरे|वागेरे|विगेरे|इत्यादि|सूची|यादी|लिस्ट'),
  WHOLE = re('everything|whatever|sab kuch|badhu(?: ?j)?|complete (?:details?|information)|full (?:details?|information)|all (?:about|details?|information)|सब कुछ|पूरी जानकारी|संपूर्ण माहिती|बधुं|बधी माहिती'),
  EACH = re('each|every|darek|pratyek|har(?: ek)?|दरेक|प्रत्येक|हर(?:\\s?एक)?|बधा|सभी|all'),
  KIND = re('kinds?|types?|sorts?|categor(?:y|ies)|heads?|headings?|prakaa?r\\w*|bhed\\w*|प्रकार\\S*|भेद\\S*'), KINDS = re('kinds|types|sorts|categories|heads|headings|prakaa?r\\w*|bhed\\w*|प्रकार\\S*|भेद\\S*'),
  MANY = re('how many|(?:total |exact )?number of|count|kitn[aeiy]|ketl[aiou]|कितन[ेीा]|केटल[ाीुंो]+|गिनती|गणतरी'),
  NAMED = re('names?|naa?m(?:on|o)?|list|नाम\\S*|सूची|यादी|कौन(?:\\s?-?\\s?कौन)?(?:\\s?से)?|कया\\s?कया|kaun\\s?-?s[aei]|kon\\s?-?s[aei]|kay[ae] kay[ae]'),
  WHICHG = re('(?:which|what|kaun|kis|kin|kay[ai]|kya)\\s?(?:se |sa |si |all )?(?:jain )?(?:granth\\w*|scriptures?|books?|aa?gam\\w*|sutras?|shastr\\w*|texts?|works?)|(?:कौन|किस|किन|कया|क्या|कई)\\s?(?:से |सा |सी |-?कया )?(?:ग्रंथ\\S*|ग्रन्थ\\S*|शास्त्र\\S*|आगम\\S*|सूत्र\\S*)|(?:list|names?) of (?:the |all )?(?:granths?|scriptures?|texts)'),
  WHAT = re('what(?:\\s?i)?s|what (?:is|are|does|do)|who (?:is|are)|meaning|means?|mean|matlab|arth|kya (?:hai|hota|he)|kise kah\\w*|kisko kah\\w*|etle shu|kone keh\\w*|shu (?:che|chhe)|क्या (?:है|हैं|होता है)|मतलब|अर्थ|किसे कहते|किसको कहते|एटले शुं|कोने कहेवाय|शुं छे|tell me about|explain|describe|samjha\\w*|samja\\w*|समझा\\S*|समजा\\S*'),
  /* the question asks for a reason, a judgement or a comparison: that is for the search and the AI */
  THINK = re('why|how (?!many|much)|kyun?|kyon|shaa? ?maa?te|kem|kaise|kevi rite|whether|should|allowed|permitted|is it|are they|am i|will i|difference|differ|differs|compared?|versus|vs|fara?k|antar|tafavat|proves?|against|if|when|because|not|non|un|no|without|except|(?:that|which|jo) (?:says?|states?|shows?|allows?|mentions?|supports?|means?)|bina|nahi+n?|sivay|' +
    'क्यों|कैसे|केम|शा माटे|शामाटे|केवी रीते|फर्क|फरक|अंतर|अन्तर|तफावत|भेद क्या|अगर|यदि|जो .* तो|क्योंकि|कारण\\S*|बिना|विना|नहीं|नही|नथी|सिवाय'), YESNO = /^\s*(?:is|are|was|were|does|did|has|have|should|kya|क्या|शुं)(?=\s)(?!\s+(?:hai|है|छे)\s*[?]?$)/i;
var MAP = re('vishays?|vishayo|sub-? ?(?:subjects?|vishays?)|up-?vishays?|subjects|topics|विषय\\S*|उपविषय\\S*|पेटाविषय\\S*');
var NUMS = { one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10, twelve:12, eighteen:18, nineteen:19, thirty:30, 'एक':1, 'दो':2, 'बे':2, 'तीन':3, 'त्रण':3, 'चार':4, 'पांच':5, 'छह':6, 'छ':6, 'सात':7, 'आठ':8, 'नौ':9, 'नव':9, 'दस':10, 'अठारह':18, 'अढार':18, 'अट्ठारह':18, atharah:18, adhar:18, adhaar:18, aath:8, aarh:8, saat:7 };
/* small words that carry nothing for a look-up, beside the stop words of gg-all.js */
var EXTRA = set('give gimme want need please provide share send show along including include related record recorded records stored concerning regarding about topic subject concept term detail details information info original sanskrit prakrit proper properly well very well now next too and then only of its his her their same like such under from per each head heads heading headings shastra shastr shaastra path paath text texts say says said ' +
  'hello hi hey thanks thank ok okay sir bhai ben bro friend jai jay jinendra namaste pranam haan yes simple simply words easy short brief saral bhasha explain meaning kindly sutra sutras sutr sutrama dono donon both banne do dijiye dijie dena de dedo chahiye chahie mujhe muje saath sath sahit bare baare mein vishay vishe aapo apo aapjo apjo aapsho batavo batavjo janavo mane joie joiye joiae sathe mate upar je bija bijo biji dusre dusra doosre aur anya another other more te tena teni tenu pan ek badha badhu arth shabd naam nam kaho kahejo karo hoy hoi kai kaya kayi hova likho lakho sab kuch ' +
  'बीजा बीजो बीजी दूसरे दूसरा दूसरी अन्य और वधारे ओर सबंधी आपो आपजो आपशो आपोह आपोजी बतावो बतावजो जणावो जणावजो कहो कहेजो लखो मने अमने जोईए जोइए जोईये साथे साथ सहित माटे विशे विषे ऊपर उपर पण ज आ ते तेना तेनी तेनुं तेनां एना एनी एनुं एक आने अने करो होय तथा जे मां थी सु शुं छे ' +
  'जय जिनेन्द्र जिनेंद्र नमस्ते प्रणाम धन्यवाद सरल आसान भाषा भाषामां संक्षेप समझाओ समझाइए समजावो अर्थ सूत्र सूत्रमां सूत्रों दोनों दोनो बन्ने बंने दें देना दे चाहिए चाहिये मुझे हमें बारे साथ सहित संबंधी सम्बन्धी तथा एवं भी उसके उसकी उसका इसके इसकी इसका उनके इनके अर्थ शब्द नाम नामो लिखो लिखिए कृपया मूल मूळ शास्त्र शास्त्रों ग्रंथ ग्रन्थ ग्रंथों सब कुछ माहिती जानकारी');

/* ---------- 2. the names of the Kosh ---------- */
var N = null, HEAD = null, HEADS = [];
function ready(){ return !!(W.KOSH_NAMES && KOSH_NAMES.k && KOSH_NAMES.k.length && W.ggKey); }
function put(m, k, no, r){ if (!k || k.length < 2) return; (m[k] = m[k] || []).push([r, no]); }
function names(){
  if (N) return N; N = { w:Object.create(null), d:Object.create(null), l:Object.create(null), b:Object.create(null), e:Object.create(null), order:{}, len:{} };
  var ENK = (W.KOSH_EN || {}).k || {}, A = W.KOSH_ALSO || {}, vl = {}; KOSH_NAMES.k.forEach(function(e){ if (plain(e.d) === e.vb) vl[e.v] = L(e.l); });
  function both(s, no, r){ put(N.d, K(s), no, r); if (typeof ggTranslit === 'function'){ var l = L(ggTranslit(s).replace(/\s+/g, '')); put(N.l, l, no, r + .5); if (bones(l).length > 4) put(N.b, bones(l), no, r + .5); } }
  KOSH_NAMES.k.forEach(function(e, i){
    var p = plain(e.d), l = L(String(e.l || '').replace(/\s+/g, '')); N.order[e.no] = i; N.len[e.no] = p.length; String(e.l || '').split(/\s+/).forEach(function(w){ N.w[L(w)] = 1; });
    put(N.d, K(p), e.no, 0); put(N.l, l, e.no, 0); if (bones(l).length > 4) put(N.b, bones(l), e.no, 0);
    (String(e.d).match(/\{([^}]*)\}/) || []).slice(1).concat((e.a || []).map(function(a){ return a.n; })).forEach(function(s){ if (s) both(plain(s), e.no, 1); });
    if (p !== e.vb && p.length > e.vb.length + 1 && p.slice(-e.vb.length) === e.vb){   /* क्रोधपापस्थानक is also asked for as क्रोध */
      put(N.d, K(p.slice(0, -e.vb.length)), e.no, 2); var v = vl[e.v]; if (v && l.slice(-v.length) === v){ var s = l.slice(0, -v.length).replace(/^(..+)a$/, '$1'); put(N.l, s, e.no, 2); if (bones(s).length > 4) put(N.b, bones(s), e.no, 2); } }
    (A[e.no] || []).forEach(function(s){ both(s, e.no, 3); });
    /* English: only the first keyword, which is the main one. "greed" also stands far down the list of other sub-subjects; a guess there is worse than asking the router */
    var en = (ENK[e.no] || {}).kw || []; (e.en ? [e.en.replace(/\([^)]*\)/g, '')] : []).concat(en.slice(0, 1)).forEach(function(k){ k = String(k).toLowerCase().replace(/[^a-z]+/g, ' ').trim(); if (k.length > 3) put(N.e, k, e.no, 4); });
  });
  KOSH_NAMES.k.forEach(function(e){ var p = plain(e.d); N.len[e.no] = p !== e.vb && p.slice(-e.vb.length) === e.vb ? p.length - e.vb.length : p.length; });
  return N;
}
function best(a){ return a.slice().sort(function(x, y){ return Math.floor(x[0]) - Math.floor(y[0]) || N.len[x[1]] - N.len[y[1]] || x[0] - y[0] || N.order[x[1]] - N.order[y[1]]; })[0]; }
/* the names that end in a word: the kinds of a thing. A name that denies it (अपरिग्रह for परिग्रह) is another thing */
function family(base){
  var k = K(base), out = []; if (k.length < 2 || !ready()) return out;
  var j = /^अ/.test(k) ? 'ा' + k.slice(1) : '';   /* joined: अर्थ + अतिशय = अर्थातिशय */
  KOSH_NAMES.k.forEach(function(e){ var p = K(plain(e.d)), s = p.slice(0, -k.length); if (p !== k && ((p.slice(-k.length) === k && s.length > 1 && !/अ$/.test(s)) || (j && p.length > j.length + 1 && p.slice(-j.length) === j))) out.push(e.no); }); return out;
}
/* a word that is no name by itself, but in which several names end: अतिशय, रथ */
function group(tok){
  var f = tok.lat ? null : family(tok.d); if (f && f.length > 1) return { g:tok.d, fam:f }; if (!tok.lat || tok.k.length < 4) return null;
  var c = {}, n = 0; KOSH_NAMES.k.forEach(function(e){ var l = L(String(e.l || '').replace(/\s+/g, '')); if (l !== tok.k && l.slice(-tok.k.length) === tok.k){ c[e.no] = 1; n++; } }); if (n < 2) return null;
  var W0 = KOSH_NAMES.k.filter(function(e){ return c[e.no]; }).map(function(e){ return plain(e.d); }), g = '';
  /* the longest ending that most of them share */
  W0.forEach(function(a){ for (var z = 2; z <= a.length; z++){ var x = a.slice(-z); if (x.length > g.length && W0.filter(function(y){ return y.slice(-z) === x; }).length > W0.length * .7) g = x; } });
  var f2 = family(g = g.trim().replace(/^[\u093e-\u094d\u0902\u0903]+/, '')); return g.length > 1 && f2.length > 1 ? { g:g, fam:f2 } : null;
}
function near(a, b){ if (a === b) return 0; if (Math.abs(a.length - b.length) > 1) return 9; var i = 0, x = a.length, y = b.length; while (i < x && i < y && a[i] === b[i]) i++; while (x > i && y > i && a[x - 1] === b[y - 1]){ x--; y--; } return Math.max(x, y) - i; }
/* one phrase -> { no, r } | { g, fam } | null. loose = a slip of the pen may be read too */
function find(toks, loose){
  names(); var lat = toks.every(function(t){ return t.lat; }), c, one = toks.length === 1;
  if (!lat && toks.some(function(t){ return t.lat; })) return null;
  if (!lat){
    var head = toks.slice(0, -1).map(function(t){ return t.d; }).join(''), end = toks[toks.length - 1];
    for (var i = 0; i < end.f.length; i++){ c = N.d[K(head + end.f[i])]; if (c) return { no:best(c)[1], r:best(c)[0] }; }
    for (var j = 0; j < end.f.length; j++){ if (typeof ggTranslit !== 'function') break; var l = L(ggTranslit(head + end.f[j]).replace(/\s+/g, '')); if (l.length < 4) continue; c = N.l[l] || (loose && bones(l).length > 4 && N.b[bones(l)]); if (c) return { no:best(c)[1], r:best(c)[0] + 1 }; }
    if (!loose || typeof ggTranslit !== 'function') return null; return slip(L(ggTranslit(head + end.d).replace(/\s+/g, '')));
  }
  var raw = toks.map(function(t){ return t.raw; }).join(' ').toLowerCase(), e = N.e[raw] || N.e[raw.replace(/ies$/, 'y')] || (!/ss$/.test(raw) && N.e[raw.replace(/s$/, '')]); if (e && !one) return { no:best(e)[1], r:4 };
  if (raw.replace(/\s/g, '').length > 3){
    var h2 = toks.slice(0, -1).map(function(t){ return t.raw; }).join(''), z = toks[toks.length - 1];
    for (var k = 0; k < z.f.length; k++){ var q = L(h2 + z.f[k]); c = q.length > 2 && N.l[q]; if (c) return { no:best(c)[1], r:best(c)[0] }; }
    if (e) return { no:best(e)[1], r:4 };
    var y = L(h2 + z.raw); if (loose && bones(y).length > 4){ c = N.b[bones(y)]; if (c) return { no:best(c)[1], r:5 }; } if (loose) return slip(y);
  }
  return null;
}
function slip(k){ if (k.length < 7) return null; var c = []; Object.keys(N.l).forEach(function(x){ if (x.length > 6 && near(x, k) < 2) c = c.concat(N.l[x]); }); return c.length ? { no:best(c)[1], r:6 } : null; }

/* ---------- 3. a question, word by word ---------- */
var GU = /^(.{2,}?)(?:नां|ना|नी|नुं|नो|ने|मां|थी|ए|ओ|ओना|ओनी|ओनुं|ओनां)$/, HI = /^(.{2,}?)(?:ों|ओं|ें|एं)$/, LA = /^(.{4,}?)(?:na|ni|nu|no|ne|ma|thi|ka|ki|ke|ko|s)$/i;
function tokens(q){
  return (String(q || '').normalize('NFC').replace(/[\u200b-\u200f]/g, '').replace(/[०-९૦-૯]/g, function(c){ return String(c.charCodeAt(0) - (c < '\u0AE0' ? 0x966 : 0xAE6)); }).replace(/[’']s\b/g, '').match(/\d+\.\d+|\d+|[\p{L}\p{M}]+/gu) || []).map(function(raw){
    var t = { raw:raw, d:dev(raw), num:/^\d+$/.test(raw) ? +raw : 0, no:/^\d+\.\d+$/.test(raw) ? raw : '' }; t.lat = /^[\p{Script=Latin}\p{M}]+$/u.test(raw); t.k = t.lat ? L(raw) : '';
    t.f = [t.lat ? raw : t.d]; var m = t.lat ? LA.exec(raw) : GU.exec(t.d) || HI.exec(t.d); if (m) t.f.push(m[1]); if (t.lat && /[^aeiou]a$/i.test(raw) && raw.length > 3) t.f.push(raw.slice(0, -1)); if (!t.lat && /ओं$/.test(t.d)) t.f.push(t.d.replace(/ओं$/, 'आ')); if (!t.num) t.num = NUMS[t.d.toLowerCase()] || 0; return t; });
}
function headsOf(){   /* the stored heads, from the index of the Kosh; a head stored once in another spelling belongs to the one it stands for */
  if (HEAD) return HEAD; HEAD = { d:Object.create(null), l:Object.create(null) };
  Object.keys(SAYS).forEach(function(h){ list(SAYS[h]).forEach(function(w){ if (/^[a-z]/.test(w)) HEAD.l[L(w)] = HEAD.l[L(w)] || h; else HEAD.d[K(w)] = h; }); }); return HEAD;
}
function headAt(t){
  var H = headsOf(); if (t.lat){ var h = H.l[t.k]; if (h) return h; if (t.k.length > 6 && !(ready() && names().w[t.k])){   /* a slip of the pen; but vyakhyan, a word of the names, is no vyakhya */ for (var x in H.l) if (x.length > 6 && near(x, t.k) < 2) return H.l[x]; } return ''; }
  for (var i = 0; i < t.f.length; i++){ var y = H.d[K(t.f[i])]; if (y) return y; } return '';
}
var OUT = { 'परिचय':1 };   /* never a head to look up: the owner's rule of 16 Oct 2026 */
async function index(){ if (!W.ggIndex) return null; var I = await ggIndex(); if (I && !HEADS.length){ var A = I.data.types, big = {}; I.data.subs.forEach(function(r){ for (var i = 0; i < r[5].length; i += 2) big[r[5][i]] = (big[r[5][i]] || 0) + r[5][i + 1]; });
  A.forEach(function(t, i){ if (OUT[t] || A.some(function(o, j){ return j !== i && !OUT[o] && (big[j] || 0) > (big[i] || 0) && near(o, t) < 3 && o.length > 6; })) return; HEADS.push(t); }); } return I; }
function same(t){ if (HEADS.indexOf(t) > -1) return t; return HEADS.filter(function(h){ return h.length > 6 && near(h, t) < 3; })[0] || t; }

/* the granth names of the Kosh, by the first word of the name without सूत्र: "Sthananga Sutra", "ठाणांग" stay two spellings, as stored */
var GN = null;
function gkey(s){ s = dev(s); var k = /[\u0900-\u097f]/.test(s) && typeof ggTranslit === 'function' ? L(ggTranslit(s)) : L(s); return bones(k.replace(/(?:sutram|sutra|sutr|sut)$/, '')); }
function granths(I){ if (GN) return GN; GN = {}; I.data.granth.forEach(function(r, i){ var k = gkey(String(r[0]).split(/\s+/)[0]); if (k.length > 3) (GN[k] = GN[k] || []).push(i); }); return GN; }
function granthAt(I, t){ var G = granths(I); for (var i = 0; i < t.f.length; i++){ var k = gkey(t.f[i]); if (k.length > 3 && G[k]) return { key:k, rows:G[k] }; } return null; }

function read0(q, I){
  var t = tokens(q), used = t.map(function(){ return ''; }), P = { subs:[], heads:[], n:0, rest:[], granth:null, groups:[] }, d = dev(q);
  t.forEach(function(x, i){
    if (x.no && W.KN_BY && KN_BY[x.no]){ used[i] = 's'; if (!P.subs.some(function(y){ return y.no === x.no; })) P.subs.push({ no:x.no, r:0 }); return; }
    var h = headAt(x); if (h){ used[i] = 'h'; if (P.heads.indexOf(h) < 0) P.heads.push(h); return; }
    if (x.num && !x.no){ used[i] = 'n'; if (x.num > 1) P.n = x.num; }
  });
  function add(s, a, b){ for (var i = a; i < b; i++) used[i] = 's'; if (s.g){ if (!P.groups.some(function(g){ return g.g === s.g; })) P.groups.push(s); } else if (!P.subs.some(function(x){ return x.no === s.no; })) P.subs.push(s); }
  function free(a, b){ for (var i = a; i < b; i++) if (used[i]) return false; return true; }
  function dull(x){ return stop(x); }
  [false, true].forEach(function(loose){ if (loose && (P.subs.length || P.groups.length)) return;
    for (var w = 4; w > 0; w--) for (var i = 0; i + w <= t.length; i++){ if (!free(i, i + w)) continue; var x = t.slice(i, i + w); if (dull(x[0]) || dull(x[w - 1])) continue; var f = find(x, loose); if (!f) continue; add(f, i, i + w); if (f.r >= 3 && w === 1){ var g0 = null; x[0].f.some(function(y){ return (g0 = group({ lat:x[0].lat, d:y, k:x[0].lat ? L(y) : '' })); }); if (g0) add(g0, i, i + 1); } }   /* अरिहंत: another name of तीर्थंकर, and four names of the Kosh end in it */
    if (!loose) t.forEach(function(x, i){ if (used[i] || dull(x) || (x.lat ? x.raw.length < 4 : x.d.length < 3)) return; var g = null; x.f.some(function(y){ return (g = group({ lat:x.lat, d:y, k:x.lat ? L(y) : '' })); }); if (g) add(g, i, i + 1); });
  });
  if (I) t.forEach(function(x, i){ if (used[i] || P.granth || dull(x) || x.raw.length < 4) return; var g = granthAt(I, x); if (g){ used[i] = 'g'; P.granth = g; } });
  t.forEach(function(x, i){ if (!used[i] && !dull(x) && !NOUN.test(x.d) && ![EVERY, KIND, NAMED, MANY, WHAT, WHICHG].some(function(r){ return x.f.some(function(y){ return r.test(y); }); })) P.rest.push(x.raw); });
  P.words = t.filter(function(x){ return !dull(x); }).length; P.noun = NOUN.test(d) || (P.subs.length + P.groups.length > 0 && /(?:^|\s)paa?th(?:o|on)?(?=$|[\s,.?!])/i.test(d) && !/\bpath (?:of|to)\b|\b(?:the|right|this) path\b/i.test(d)); P.every = EVERY.test(d); P.whole = WHOLE.test(d); P.kind = KIND.test(d); P.kinds = KINDS.test(d); P.each = EACH.test(d); P.strict = t.some(function(x){ return x.f.some(function(y){ return /^(?:each|every|darek|pratyek|दरेक|प्रत्येक|हरेक)$/i.test(y); }); }) || /\bhar ek\b|हर एक/i.test(d); P.many = MANY.test(d); P.named = NAMED.test(d); P.whichg = WHICHG.test(d);
  P.think = YESNO.test(d) || THINK.test(d.replace(/^\s*(?:can|could|would|will) you\b/i, '').replace(/\bif (?:possible|you can|any)\b/i, ''));
  P.what = WHAT.test(d); P.alone = t.length > 0 && t.length < 8 && !P.rest.length && P.subs.length + P.groups.length > 0; P.badNo = ((d.match(/(?:^|\s)(\d\.\d{1,3})(?=$|[\s?,!])/) || [])[1] || ''); P.bare = t.length > 0 && t.every(function(x, i){ return used[i] === 's' || dull(x); }) && t.some(function(x){ return x.no; });
  /* "each papasthanak", "all the 18 papasthanaks": said of the thing itself */
  t.forEach(function(x, i){ if (used[i] !== 's') return; for (var j = i - 1; j >= 0 && j >= i - 4; j--){ if (EACH.test(t[j].d)){ P.eachOf = true; return; } if (!(used[j] === 'n' || used[j] === 's' || /^(?:the|of|one|ek|एक|ये|आ|these|those)$/i.test(t[j].d))) return; } });
  return P;
}
function stop(x){ var k = x.d.toLowerCase(); return x.d.length < 2 || !!EXTRA[k] || !!(W.ggAll && ggAll.STOP && ggAll.STOP[k]) || x.f.some(function(y){ return !!EXTRA[String(y).toLowerCase()] && y.length > 2; }); }

/* ---------- 4. what is asked ----------
   ctx = { subs:[the sub-subjects that the last answer rested on] }. Gives a plan { k, subs, groups, heads, each, granth, many, rest } or null (nothing plain) */
async function plan(q, ctx){
  if (!ready()) return null; var I = await index(); if (!I) return null; var P = read0(q, I), few = P.rest.length <= Math.max(1, Math.floor(P.words / 4)), fam = P.groups[0] ? P.groups[0].fam : P.subs.length === 1 ? family(plain(KN_BY[P.subs[0].no].d)) : [];
  var thing = P.subs.length || P.groups.length, last = ctx && ctx.subs && ctx.subs.length, o = { q:q, subs:P.subs.slice(0, 6).map(function(s){ return s.no; }), groups:P.groups.slice(0, 2).map(function(g){ return g.g; }), heads:P.heads.slice(), n:P.n };
  /* sure = every word of the question was understood. If one is left over, the router is asked first: what was left over might be the point */
  o.sure = !P.rest.length && !P.think;
  P.heads.forEach(function(h){ (ALSO[h] || []).forEach(function(x){ if (o.heads.indexOf(x) < 0) o.heads.push(x); }); });
  if (P.granth) o.granth = P.granth.key;
  if (!thing && P.badNo && !KN_BY[P.badNo] && (P.noun || P.what || P.heads.length || !P.rest.length)) return { k:'nono', q:q, no:P.badNo, subs:[], groups:[], heads:[], sure:true };
  if (P.think || !few) return null;
  if (!thing){
    if (W.GG_ASK_PAGE && MAP.test(dev(q)) && (P.many || P.every || P.named || P.what) && !P.rest.filter(function(x){ return !MAP.test(dev(x)) && !/^(?:sub|up)$/i.test(x); }).length) return { k:'map', q:q, subs:[], groups:[], heads:[], sure:true };
    /* "and the synonyms?", "all the passages": the thing is the one just spoken of */
    if (!P.rest.length && !P.granth && !P.many && (P.heads.length || (P.noun && (P.every || P.words < 3))) && last){ o.subs = ctx.subs.slice(0, 4); o.k = 'look'; o.on = 1; return o; }
    if (P.granth && P.noun && !P.rest.length){ o.k = 'granth'; return o; }
    return null;
  }
  if (P.whichg && !P.heads.length && !P.granth){ o.k = 'granths'; return o; }
  if (P.many && !P.heads.length && P.n !== HEADS.length) return null;   /* counted by gg-all.js */
  var eight = P.kind && P.n === HEADS.length && fam.length !== P.n;     /* "all 8 types": the number is that of the heads, not that of the kinds */
  if (!P.heads.length && !eight && !P.granth && !P.noun && fam.length > 1 && (P.kinds || P.n === fam.length || (P.groups.length && (P.named || P.every || P.n || P.alone)) || (P.subs.length && P.named && !P.whole))){ o.k = 'kinds'; o.word = P.groups[0] ? P.groups[0].g : plain(KN_BY[P.subs[0].no].d); return o; }
  if (!(P.heads.length || P.noun || P.granth || eight || P.whole || P.bare)){ if ((P.what || P.alone) && P.subs.length){ o.k = 'what'; return o; } return null; }
  o.k = 'look'; o.eight = eight; o.many = P.many && P.heads.length > 0; if (eight) o.heads = [];
  o.each = !eight && fam.length > 1 && ((P.each && P.kind) || P.n === fam.length || (!!P.groups.length && !P.subs.length) || !!P.eachOf || P.strict);
  /* "three verses on it": so many, and all of them folded below */
  if (P.n > 1 && P.noun && !eight && !o.each && !P.kind && !o.granth && P.n !== fam.length) o.max = P.n;
  return o;
}
/* v44.48: a granth named in a question that counts ("how many passages in the Uttaradhyayana ...", "which of them are in the Sthananga?"), for gg-all.js: { key, raw: the word as typed, name, n: its passages } */
async function granthOf(q){
  if (!ready()) return null; var I = await index(); if (!I) return null; W.GG_DESK_I = I; var g = read0(q, I).granth; if (!g) return null;
  var t = tokens(q).filter(function(x){ var y = !stop(x) && granthAt(I, x); return y && y.key === g.key; })[0], c = {}, n = 0; if (!t) return null;
  g.rows.forEach(function(i){ var r = I.data.granth[i], w = String(r[0]).split(/\s+/)[0]; for (var j = 1; j < r[3].length; j += 2){ n += r[3][j]; c[w] = (c[w] || 0) + r[3][j]; } }); return { key:g.key, raw:t.raw, name:Object.keys(c).sort(function(a, b){ return c[b] - c[a]; })[0], n:n };
}
/* the places ['kosh', no, i] that stand in this granth; null when the passages could not be loaded */
async function onlyOf(P, key){
  var N = P.map(function(p){ return p[1]; }).filter(function(n, i, A){ return KN_BY[n] && A.indexOf(n) === i; }), L = N.map(function(n){ return entryRec(KN_BY[n]); }); try { await ggEnsurePassages(L); } catch (e){ return null; } var by = {}, bad = false;
  N.forEach(function(n, i){ by[n] = byNo(n) || L[i]; }); var out = P.filter(function(p){ var s = by[p[1]] && (by[p[1]].sc || [])[p[2]]; if (!s){ bad = true; return false; } return inGranth(W.GG_DESK_I, key, s); }); return bad && !out.length ? null : out;
}
/* passages by their place, word for word, under the name of their sub-subject */
async function passagesAt(L, host){
  var T0 = L.map(function(p){ return entryRec(KN_BY[p[0]]); }), last = ''; try { await ggEnsurePassages(T0); } catch (e){} L.forEach(function(p, i){ var t = byNo(p[0]) || T0[i], s = (t.sc || [])[p[1]]; if (!s) return; if (last !== p[0]) host.appendChild(name(last = p[0])); host.appendChild(passage(t, s, p[1])); });
}
/* the router found the sub-subjects for everyday words that the Kosh does not have ("chori"); the heads were read by the rules */
async function withSubs(q, nos){ if (!ready()) return null; var I = await index(); if (!I || !nos.length) return null; var P = read0(q, I); if (P.think || P.groups.length || !(P.heads.length || (P.noun && P.rest.length < 3))) return null;
  var o = { k:'look', q:q, subs:nos.slice(0, 4), groups:[], heads:P.heads.slice(), n:P.n, sure:true, each:P.strict && P.kind }; P.heads.forEach(function(h){ (ALSO[h] || []).forEach(function(x){ if (o.heads.indexOf(x) < 0) o.heads.push(x); }); }); if (P.granth) o.granth = P.granth.key; return o; }
/* the plan of the router: { of:["माया"], heads:["व्याख्या"], each:true, granth:"" } */
async function of(r, q, subs){
  if (!r || typeof r !== 'object' || !ready()) return null; var I = await index(); if (!I) return null; var o = { k:'look', q:q, subs:(subs || []).slice(0, 4), groups:[], heads:[], n:0 };
  var miss = false;
  /* one thing may come with several names for it: the first that the Kosh knows counts. A thing it does not know: the question is searched as always */
  (Array.isArray(r.of) ? r.of : []).slice(0, 6).forEach(function(s){ var ok = (Array.isArray(s) ? s : [s]).slice(0, 5).some(function(w){ var t = tokens(w), f = t.length && t.length < 5 ? find(t, true) : null; if (f && f.r < 6){ if (o.subs.indexOf(f.no) < 0) o.subs.push(f.no); return true; } var g = !f && t.length === 1 ? group(t[0]) : null; if (g){ o.groups.push(g.g); return true; } return false; }); if (!ok) miss = true; });
  if (miss && !o.subs.length && !o.groups.length) return null;
  (Array.isArray(r.heads) ? r.heads : []).forEach(function(h){ var t = tokens(h)[0], x = HEADS.indexOf(h) > -1 ? h : t ? headAt(t) : ''; if (x && o.heads.indexOf(x) < 0) o.heads.push(x); });
  if (r.granth && String(r.granth).trim()){ var gt = tokens(r.granth), gr = null; gt.some(function(x){ return (gr = granthAt(I, x)); }); if (!gr) return null; o.granth = gr.key; }   /* a granth that the Kosh does not quote: searched instead */
  o.sure = true; o.each = r.each === true; return o.subs.length || o.groups.length ? o : null;
}

/* ---------- 5. the table of the Kosh ---------- */
function info(I, no){ var r = I.data.subs.filter(function(x){ return x[0] === no; })[0], c = {}; if (r) for (var i = 0; i < r[5].length; i += 2){ var t = I.data.types[r[5][i]]; if (OUT[t]) continue; t = same(t); c[t] = (c[t] || 0) + r[5][i + 1]; } return c; }
function kinds(o){ var out = []; o.groups.forEach(function(g){ family(g).forEach(function(n){ if (out.indexOf(n) < 0) out.push(n); }); }); if (!o.groups.length && o.subs.length === 1 && KN_BY[o.subs[0]]) out = family(plain(KN_BY[o.subs[0]].d)); return out; }
function rows(I, key){ return granths(I)[key] || []; }
function inGranth(I, key, s){ return (s.g || []).some(function(a){ return String(a).split(';').some(function(b){ return gkey(b.trim().split(/[\s,>]+/)[0]) === key; }); }); }
/* the passages of a sub-subject. When fewer came than the index of the Kosh counts, they were not loaded: that is said, and never "the Kosh records nothing" */
async function load(no){ var t = entryRec(KN_BY[no]); await ggEnsurePassages([t]); t = byNo(no) || t; var I = W.GG_DESK_I, c = I ? info(I, no) : {}, n = Object.keys(c).reduce(function(a, h){ return a + c[h]; }, 0); if (n && !(t.sc && t.sc.length)) throw new Error('passages ' + no + ' missing'); return t; }
function heads(t, o){   /* [[head, [[passage, place] ...]] ...] in the order of the book */
  var L0 = [], at = {}; (t.sc || []).forEach(function(s, i){ if (OUT[s.t] || typeof s.s !== 'string') return; var h = same(s.t); if (o.heads.length && o.heads.indexOf(h) < 0) return; if (o.granth && !inGranth(W.GG_DESK_I, o.granth, s)) return; if (!at[h]) L0.push(at[h] = [h, []]); at[h][1].push([s, i]); }); return L0;
}
function shown(h){ return W.ggTypeShow ? ggTypeShow(h) : h; }
function meaning(no){ var hg = W.ggI18n && /^(hi|gu)$/.test(ggI18n.lang()), e = KN_BY[no]; return hg ? '' : e.en || (((W.KOSH_EN || { k:{} }).k[no] || {}).kw || [])[0] || ''; }
function link(no){ var a = el('a', 'dev', KN_BY[no].d); a.href = (W.GG_ASK_PAGE ? 'achaurya.html' : '') + '#browse/' + no.split('.')[0] + '/' + no; return a; }
function name(no){ var h = el('p', 'm-look-h'); h.appendChild(link(no)); h.appendChild(el('span', 'm-look-no', ' ' + no + (meaning(no) ? ' · ' + meaning(no) : ''))); return h; }
function passage(t, s, i){ return W.koshResearch && koshResearch.shlokaBox ? koshResearch.shlokaBox({ t:t, s:s, i:i }) : plainLeadCard(t, s); }
function fold(title, n, open, fill){ var d = el('details', 'm-look-d'), s = el('summary', ''), done = false; s.appendChild(el('span', /[\u0900-\u097f]/.test(title) ? 'dev' : '', title)); s.appendChild(el('b', '', ' · ' + n)); d.appendChild(s);
  function go(){ if (done) return; done = true; Promise.resolve(fill(d)).catch(function(){ done = false; d.appendChild(el('p', 'm-kal-note', T('The passages could not be loaded. Please try again.'))); }); } d.addEventListener('toggle', function(){ if (d.open) go(); }); if (open){ d.open = true; go(); } return d; }
async function table(host, no, o, open){
  var wait = el('p', 'm-kal-note', T('Loading the passages…')); host.appendChild(wait); var t; try { t = await load(no); } finally { wait.remove(); }
  var H = heads(t, o), few = 0;
  H.forEach(function(h, i){ var n = h[1].length, len = h[1].reduce(function(a, x){ return a + x[0].s.length; }, 0), op = open && (o.heads.length ? n < 9 : i === 0 || (n < 5 && len < 1500 && few < 3)); if (op) few++;
    host.appendChild(fold(shown(h[0]), n, op, function(d){ h[1].forEach(function(x){ d.appendChild(passage(t, x[0], x[1])); }); })); });
  var none = (o.heads.length ? o.heads : HEADS).filter(function(h){ return !H.some(function(x){ return x[0] === h; }) && !((ALSO['लक्षण'].indexOf(h) > -1) && o.heads.length && o.heads.indexOf('लक्षण') > -1); });
  if (o.granth && !H.length) host.appendChild(el('p', 'm-kal-note', T('No passage of this granth is recorded under this sub-subject.')));
  else if (none.length && !o.granth){ var p = el('p', 'm-kal-note', T('The Kosh records nothing here under:') + ' '); p.appendChild(el('span', 'dev', none.map(shown).join(', '))); host.appendChild(p); }
  /* nothing under the head that was asked for: what there is, so that the reader can go on */
  if (!H.length && (o.heads.length || o.granth)){ var R = heads(t, { heads:[] }); if (R.length) host.appendChild(el('p', 'm-para', T('What it does record:'))); R.forEach(function(h){ host.appendChild(fold(shown(h[0]), h[1].length, false, function(d){ h[1].forEach(function(x){ d.appendChild(passage(t, x[0], x[1])); }); })); }); }
}
function total(I, no, o){
  if (o.granth){ var r = rowOf(I, no), n = 0; rows(I, o.granth).forEach(function(i){ var g = I.data.granth[i]; for (var j = 0; j < g[3].length; j += 2) if (g[3][j] === r) n += g[3][j + 1]; }); return n; }
  var c = info(I, no); return Object.keys(c).reduce(function(a, h){ return a + (!o.heads.length || o.heads.indexOf(h) > -1 ? c[h] : 0); }, 0);
}
async function card(o, box){
  card.lost = false;   /* true: the passages did not load, so nothing may say that they stand above */
  box = box || push('ai', ''); box.classList.add('m-all', 'm-look'); var b = box.querySelector('.m-body'), I = W.GG_DESK_I = await index(); b.textContent = ''; b.setAttribute('data-no-i18n', ''); if (!I) { b.textContent = T('The passages could not be loaded. Please try again.'); return box; }
  if (o.k === 'nono'){ paintNo(b, o, I); return box; } if (o.k === 'map'){ paintMap(b, I); return box; }
  if (o.k === 'granths'){ await aliases(); paintGranths(b, I, o); return box; } if (o.k === 'granth'){ paintGranth(b, I, o); return box; }
  for (var i = 0; i < o.subs.length; i++){ var no = o.subs[i]; if (!KN_BY[no]) continue; b.appendChild(name(no)); var n = total(I, no, o); if (n){ var p = el('p', 'm-para', T('Passages recorded in the Kosh:') + ' '); p.appendChild(el('b', '', String(n))); b.appendChild(p); }
    if (o.max && n > o.max) try { var few = await hits(Object.assign({}, o, { subs:[no], each:false }), o.max), t0 = byNo(no); few.slice(0, o.max).forEach(function(h){ b.appendChild(passage(t0, t0.sc[h.i], h.i)); }); b.appendChild(fold(T('All of them'), n, false, function(d){ return table(d, no, o, false); })); continue; } catch (e1){}
    var host = el('div', 'm-look-t'); b.appendChild(host); try { await table(host, no, o, i < 3); } catch (e){ card.lost = true; host.appendChild(el('p', 'm-kal-note', T('The passages could not be loaded. Please try again.'))); } }
  var F = kinds(o); if (o.granth) F = F.filter(function(n){ return total(I, n, o); });
  if (F.length > (o.granth ? 0 : 1) && !o.on){   /* the kinds, each with its own passages: read when it is opened */
    b.appendChild(fold(T('Its kinds, each with its own passages'), F.length, !!o.each || !o.subs.length || F.length < 26, function(d){ F.forEach(function(no){ var c = total(I, no, o), k = fold(KN_BY[no].d, c + '', false, function(z){ return table(z, no, o, true); }); k.querySelector('summary').appendChild(el('span', 'm-look-no', ' ' + no + (meaning(no) ? ' · ' + meaning(no) : ''))); d.appendChild(k); }); })); }
  if (o.subs.some(function(n){ return total(I, n, o); }) || F.length){ var act = el('div', 'm-look-a'); act.appendChild(copy(o, F)); if (!card.lost) b.appendChild(act); }
  /* the same word in every text of this page, counted (gg-all.js): opened only when it is wanted */
  if (o.subs.length === 1 && !o.on && W.ggAll){ var wd = plain(KN_BY[o.subs[0]].d), vb = KN_BY[o.subs[0]].vb; if (wd !== vb && wd.slice(-vb.length) === vb) wd = wd.slice(0, -vb.length);
    var all = el('details', 'm-all-l'), had = false; all.appendChild(el('summary', '', T('Where the word stands in all the texts'))); b.appendChild(all);
    all.addEventListener('toggle', async function(){ if (!all.open || had) return; had = true; var v = null; try { v = await ggAll.places(wd, W.GG_DESK_FROM || ['kosh']); } catch (e){} var h = el('div', 'm-all'); h.appendChild(el('div', 'm-body')); all.appendChild(h); if (v) ggAll.card(v, h); else { had = false; h.textContent = T('The count could not be made just now. Please try again.'); } }); }
  return box;
}
/* everything that the card holds, as text with its sources */
function copy(o, F){
  var a = el('button', 'btn btn-ghost btn-sm', T('Copy all the passages')); a.type = 'button';
  a.onclick = async function(){ a.disabled = true; var out = [], L0 = o.subs.concat(o.each || !o.subs.length ? F : []); try { for (var i = 0; i < L0.length; i++){ var t = await load(L0[i]); out.push(t.dev + ' (' + t.no + ')'); heads(t, o).forEach(function(h){ out.push('\n' + shown(h[0]) + ' (' + h[1].length + ')'); h[1].forEach(function(x, j){ out.push((j + 1) + '. ' + ggCardText(x[0]) + (x[0].g && x[0].g.length ? '\n   [' + ggCardAddr(x[0]) + ']' : '')); }); }); out.push(''); }
    await navigator.clipboard.writeText(out.join('\n')); a.textContent = T('Copied, with the sources'); } catch (e){ a.textContent = T('The passages could not be loaded. Please try again.'); } a.disabled = false; };
  return a;
}
/* what the Kosh is made of: its Vishays with their sub-subjects, from the names themselves */
function paintMap(b, I){
  var V = (W.ggVishaySort ? ggVishaySort(I.data.vishay.slice(), function(r){ return r[0]; }) : I.data.vishay), p = el('p', 'm-para m-all-n', T('Subjects (Vishay) of the Kosh:') + ' '); p.appendChild(el('b', '', String(V.length))); b.appendChild(p);
  V.forEach(function(r){ var L0 = KOSH_NAMES.k.filter(function(e){ return +e.v === +r[0]; }), nm = (KOSH_NAMES.vishay || []).filter(function(x){ return +x.v === +r[0]; })[0] || {}, d0 = L0[0] ? L0[0].vb : nm.d || ''; b.appendChild(fold(r[0] + ' · ' + (W.ggVishayShow ? ggVishayShow(d0) : d0), L0.length, false, function(d){ var x = el('div', 'm-cites'); L0.forEach(function(e){ var a = link(e.no); a.className = 'm-cite dev'; a.appendChild(D.createTextNode(' ' + e.no)); x.appendChild(a); }); d.appendChild(x); })); });
}
/* a number that no sub-subject has */
function paintNo(b, o, I){
  b.appendChild(el('p', 'm-para', T('The Kosh has no sub-subject with this number:') + ' ' + o.no)); var v = o.no.split('.')[0], L0 = KOSH_NAMES.k.filter(function(e){ return String(e.v) === v; }); if (!L0.length){ paintMap(b, I); return; }
  b.appendChild(el('p', 'm-kal-note', T('The numbers of this subject:') + ' ' + v + '.1 – ' + v + '.' + Math.max.apply(null, L0.map(function(e){ return +e.no.split('.')[1]; }))));
}
function rowOf(I, no){ for (var i = 0; i < I.data.subs.length; i++) if (I.data.subs[i][0] === no) return i; return -1; }
/* spellings of one granth that are shown as one row (granth-aliases.js, owner's decision D-11), so that the number is that of Browse */
function aliases(){ return new Promise(function(ok){ if (W.GG_GRANTH_ALIASES) return ok(); var s = D.createElement('script'); s.src = 'granth-aliases.js?v=v44.10-2026-11-21'; s.onload = s.onerror = function(){ ok(); }; D.head.appendChild(s); }); }
function oneName(n){ var G = (W.GG_GRANTH_ALIASES || {}).groups || []; for (var i = 0; i < G.length; i++) if (G[i].indexOf(n) > 0) return G[i][0]; return n; }
function granthList(I, o){ var R = o.subs.concat(o.groups.length ? kinds(o) : []).map(function(n){ return rowOf(I, n); }), out = []; I.data.granth.forEach(function(g){ var n = 0; for (var i = 0; i < g[3].length; i += 2) if (R.indexOf(g[3][i]) > -1) n += g[3][i + 1]; if (!n) return; var nm = oneName(g[0]), had = out.filter(function(x){ return x[0] === nm; })[0]; if (had) had[1] += n; else out.push([nm, n]); }); return out.sort(function(a, b){ return b[1] - a[1]; }); }
function paintGranths(b, I, o){
  o.subs.forEach(function(no){ b.appendChild(name(no)); }); var G = granthList(I, o), p = el('p', 'm-para m-all-n', T('Granths that the Kosh quotes on it:') + ' '); p.appendChild(el('b', '', String(G.length))); b.appendChild(p);
  var u = el('ul', 'm-look-g'); G.forEach(function(g){ var li = el('li', ''); li.appendChild(el('span', 'dev', g[0])); li.appendChild(D.createTextNode(' · ' + g[1])); u.appendChild(li); }); b.appendChild(u);
}
function paintGranth(b, I, o){
  var c = {}, nm = []; rows(I, o.granth).forEach(function(i){ var g = I.data.granth[i]; nm.push(g[0]); for (var j = 0; j < g[3].length; j += 2){ var no = I.data.subs[g[3][j]][0]; c[no] = (c[no] || 0) + g[3][j + 1]; } });
  var S0 = Object.keys(c).sort(function(x, y){ return c[y] - c[x]; }), p = el('p', 'm-para m-all-n', T('Sub-subjects that quote this granth:') + ' '); p.appendChild(el('b', '', String(S0.length))); b.appendChild(el('p', 'm-kal-note dev', nm.slice(0, 6).join(' · ') + (nm.length > 6 ? ' …' : ''))); b.appendChild(p);
  var r = el('div', 'm-cites'); S0.forEach(function(no){ var a = link(no); a.className = 'm-cite'; a.appendChild(D.createTextNode(' ' + no + ' · ' + c[no])); r.appendChild(a); }); b.appendChild(r);
}
/* the passages as sources for the AI: one of each head in turn, and one for each kind when the kinds were asked for. [{ no, i, dev, type, g, text, keys }] */
async function hits(o, max){
  if (o.k !== 'look' && o.k !== 'what') return []; var out = [], F = o.each || !o.subs.length ? kinds(o) : []; W.GG_DESK_I = await index(); max = max || 14; if (o.granth) F = F.concat(o.subs.length ? kinds(o) : []).filter(function(n){ return total(W.GG_DESK_I, n, o); });
  function add(t, x){ var s = x[0]; if (!out.some(function(h){ return h.no === t.no && h.i === x[1]; })) out.push({ no:t.no, i:x[1], dev:t.dev, type:s.t, g:(s.g && s.g.length) ? s.g.join('; ') : '', text:s.s, keys:[] }); }
  for (var a = 0; a < o.subs.length; a++) try { var t = await load(o.subs[a]), H = heads(t, o), lim = Math.ceil(max / o.subs.length) + out.length; for (var k = 0; k < 9 && out.length < lim; k++) H.forEach(function(h){ if (h[1][k] && out.length < lim) add(t, h[1][k]); }); } catch (e){}
  if (F.length){ var T0 = await Promise.all(F.slice(0, 20).map(function(n){ return load(n).catch(function(){ return null; }); })); T0.forEach(function(t){ if (!t) return; var H = heads(t, o), h = H.filter(function(x){ return x[0] === 'व्याख्या'; })[0] || H[0]; if (h) add(t, h[1].slice().sort(function(x, y){ return x[0].s.length - y[0].s.length; })[0]); }); }
  return out;
}
/* what was looked up, in words: for the conversation, and as a fact for the AI */
function text(o){
  var I = W.GG_DESK_I, S0 = o.subs.filter(function(n){ return KN_BY[n]; }), F = kinds(o); if (!I) return '';
  function nm(n){ return n + ' ' + KN_BY[n].d; }
  if (o.k === 'nono') return 'The Kosh has no sub-subject with the number ' + o.no + '.'; if (o.k === 'map') return 'Looked up in the Kosh: its ' + I.data.vishay.length + ' subjects (Vishay) with their ' + I.data.subs.length + ' sub-subjects.';
  if (o.k === 'granths') return 'Looked up in the Kosh: the ' + granthList(I, o).length + ' granths that it quotes on ' + S0.map(nm).concat(o.groups).join(', ') + '.';
  if (o.k === 'granth') return 'Looked up in the Kosh: the sub-subjects that quote the granth asked for.';
  return 'Looked up in the Kosh, complete and word for word' + (o.granth ? ', only from the granth asked for' : '') + ': ' + S0.map(function(n){ var c = info(I, n); return nm(n) + ' (' + (o.granth ? total(I, n, o) : (o.heads.length ? o.heads : HEADS).map(function(h){ return h + ' ' + (c[h] || 0); }).join(', ')) + ')'; }).join('; ') +
    (F.length > 1 && !o.on ? (S0.length ? '; and' : '') + ' its ' + F.length + ' kinds, each with its own passages: ' + F.slice(0, 40).map(nm).join(', ') : '') + '.';
}
/* the look-up as a complete question, for a message such as "and the synonyms?" */
function say(o){ return 'Give the passages that the Kosh records' + (o.heads.length ? ' under ' + o.heads.join(', ') : '') + ' on ' + o.subs.map(function(n){ return n + ' ' + KN_BY[n].d; }).concat(o.groups).join(', ') + ', and explain them.'; }
function facts(o){
  return '- THE PAGE HAS ALREADY LOOKED THIS UP in the table of the Kosh and shows all of it above your answer. ' + text(o) + ' A 0 means that the Kosh records nothing under that head. Never write the passages or this list out again, and never say that they are missing. Your part is to explain in your own words what these passages say' + (o.heads.length > 1 || o.eight || !o.heads.length ? ', head by head, naming each head (a definition, the derivation of the word, its synonyms, its marks, its nature)' : '') + ', from the pieces given below; they are among those shown.' +
    (o.eight ? ' The reader\'s number is that of the heads under which the Kosh stores passages (' + HEADS.join(', ') + '), not a number of kinds.' : '');
}

/* ---------- 6. a message that is no question about the texts ---------- */
var HELLO = /^(?:(?:hi+|hello+|hey+|hii+|yo|namaste|namaskar|pranam|pranaam|jai jinendra|jay jinendra|jai jinendr|kem cho|good (?:morning|afternoon|evening|day)|salaam?|greetings|matthaen vandami|maththen vandami|नमस्ते|नमस्कार|प्रणाम|जय\s?जिनेन्द्र|जय\s?जिनेंद्र|केम छो|हाय|हेलो|मत्थएण वंदामि|there|sir|madam|ji|जी|all|everyone)[\s,.!?…]*)+$/iu,
  THANKS = /^(?:(?:thanks?(?: you)?|thank u|thx|ty|dhanyava+d|shukriya|aabhar|abhar|great|nice|good|ok(?:ay)?|cool|wow|super|perfect|well done|very|so much|a lot|bye|goodbye|धन्यवाद|शुक्रिया|आभार|बहुत|खूब|अच्छा|सरस|ठीक है|बढ़िया|वाह|आवजो)[\s,.!?…]*)+$/iu,
  HELP = /^\s*(?:help|what (?:can|do) you do|what can i ask(?: you)?|who (?:are|made) you|what (?:are you|is this(?: site| website| page)?)|how (?:do i|to|can i) use (?:this|it|you)(?: site| website)?|how does (?:this|it) work|what is your name|(?:tum|aap|tame) (?:kaun|kon|kya|shu)\b.*|(?:tame|aap) shu kari shako.*|तुम कौन हो|आप कौन हैं|आप क्या कर सकते हैं|तमे कोण छो|तमे शुं करी शको छो|मदद)[\s?.!।]*$/iu,
  ON = /^(?:(?:yes|yeah|yep|yup|sure|of course|please|do|go on|go ahead|continue|next|more|tell me(?: more)?|read more|and then|haa?n?|ji haa?n?|haa?ji|aage|aagal|aur|batao|bataiye|batavo|vadhu|bolo|kaho|हाँ|हां|हा|जी हाँ|जी|आगे|आगळ|और|वधु|बताओ|बताइए|बतावो|जणावो|बोलो)[\s,.!?…]*)+$/iu,
  FROM0 = /^\s*(?:(?:what(?:'s| is| are)|give(?: me)?|show(?: me)?|tell me|and|but|the|its?|your|this|that|of|for|is|where|written|say|says?|does|it|exact|please|from|in|which|kahan?|kya|hai|likha|kyan?|lakhyu|che|iska|uska|aanu|enu|ka|ki|ke|do|batao|aapo)\s+)*(?:sources?|references?|citations?|proofs?|praman|pramaan|reference (?:de|do|dijiye|aapo)|sandarbh|written|likha hai|lakhyu che|kahan likha hai|संदर्भ|प्रमाण|आधार|कहाँ लिखा है|कहां लिखा है|क्यां लख्युं छे)[\s?.!।]*(?:please|do|dijiye|aapo|batao|दो|दीजिए|आपो|बताओ|क्या है|शुं छे|kya hai|shu che)?[\s?.!।]*$/iu;
function talk(q){ var d = dev(q).trim(); return HELLO.test(d) ? 'hello' : HELP.test(d) ? 'help' : THANKS.test(d) && !ON.test(d) ? 'thanks' : ''; }
function on(q){ return ON.test(dev(q).trim()); }
var WHERE = /^\s*(?:from )?(?:which|what|kis|kaun ?s[aei]|kaya?) (?:book|granth|scripture|sutra|text|agam|shastra|kitab)\w*(?: (?:is|was|did|does|do|you|this|that|it|the|answer|quote|verse|passage|from|come|comes|taken|get|got|se|hai|ka|ki|ke|yeh|ye|aa|che|mathi|ma|me|mein|likha))*\s*[?.!]*\s*$/i;
function source(q){ var d = dev(q).trim(); return FROM0.test(d) || WHERE.test(d); }
function talkCard(kind, box, ask){
  var b = box.querySelector('.m-body'); b.textContent = ''; b.setAttribute('data-no-i18n', ''); box.classList.add('m-talk');
  b.appendChild(el('p', 'm-para', T(kind === 'thanks' ? 'You are welcome. Ask whatever you would like to know next.' : kind === 'unclear' ? 'I am not sure what you mean. Please say it in one full sentence, for example:' : kind === 'help' ? 'I look things up in the books of Gitarth Ganga and explain them. Every answer shows the exact words with their source. You can ask in your own language, for example:' : 'Jai Jinendra. Ask about any subject of the scriptures, in your own words and language, for example:')));
  if (kind === 'thanks') return box; var r = el('div', 'm-cites'); (kind.eg || W.GG_DESK_EG || EG).forEach(function(s){ var x = el('button', 'm-cite', T(s)); x.type = 'button'; x.onclick = function(){ ask(x.textContent); }; r.appendChild(x); }); b.appendChild(r); return box;
}
var EG = ['Give the definition of krodh with its passages', 'What are the kinds of theft?', 'What is the difference between raag and dvesh?', 'How many passages speak of maya?'];
/* the same answer again: { role, lang } or null. Only when nothing else is asked */
var LANGS = { hindi:'Hindi', 'हिंदी':'Hindi', 'हिन्दी':'Hindi', gujarati:'Gujarati', 'गुजराती':'Gujarati', english:'English', angrezi:'English', 'अंग्रेजी':'English', 'अंग्रेज़ी':'English', 'इंग्लिश':'English', german:'German', russian:'Russian', arabic:'Arabic', malay:'Malay' };
function again(q){
  var d = dev(q).toLowerCase(), t = (d.match(/[\p{L}\p{M}]+/gu) || []), o = { lang:'', role:'' }; if (!t.length || t.length > 14) return null;
  var rest = t.filter(function(w){ var k = Object.keys(LANGS).filter(function(x){ return w === x || (w.indexOf(x) === 0 && w.length - x.length < 4 && /[\u0900-\u097f]/.test(w)); })[0]; if (k){ o.lang = LANGS[k]; return false; }
    if (/^(?:understand|understood|difficult|hard|samajh|samajhme|samjayu|samajayu|samjatu|समझ|समजायुं|समजातुं|कठिन|अघरुं|simple|simpler|simply|easy|easier|easily|plain|short|shorter|briefly|brief|child|kid|kids|beginner|layman|student|saral|saralta|aasan|asan|sahelu|sahelai|tunk|tunkma|samjhao|samjao|samjavo|samjha|summary|summarise|summarize|सरल|आसान|सहेला\S*|सहेलु\S*|सहज|टूंक\S*|संक्षेप\S*|संक्षिप्त|बच्चे|बच्चों|बाळक\S*|सारांश|समझाओ|समझाइए|समझाएं|समजावो|समजाव)$/.test(w)){ o.role = 'student'; return false; }
    return !/^(?:make|keep|put|little|bit|much|too|long|still|didn|did|don|t|not|cannot|nahi|nahin|nathi|na|aaya|aayi|aa|raha|hai|che|was|is|नहीं|नथी|ना|आया|है|रहा|छे|in|to|into|please|can|could|you|explain|translate|translation|tell|say|give|write|me|this|that|it|again|same|the|a|an|answer|word|words|language|more|very|for|like|i|am|as|if|now|mein|me|ma|do|dijiye|batao|bataiye|aapo|kaho|isko|ise|is|usko|aa|aane|ko|karo|kar|kijiye|bhasha|phir|fir|se|shabdon|shabdo|में|मे|मां|इसे|इसको|इस|यह|को|का|की|कर|करो|करें|कीजिए|दो|दीजिए|बताओ|बताइए|अनुवाद|भाषा\S*|शब्दों|शब्दो\S*|फिर|से|आने|आ|आनो|आपो|कहो|जणावो|वडे|जवाब\S*|उत्तर|और|अने|बहु|ज|थोड़ा|जरा)$/.test(w); });
  return !rest.length && (o.lang || o.role) ? o : null;
}
/* more than one question in one message: lines or numbers set apart by the reader, or sentences that each name another subject */
function several(q){
  var s = String(q || '').trim(), num = /(?:^|\s)\(?1[.)]\s+\S/.test(s) && /\s\(?2[.)]\s+\S/.test(s), P = s.split(num ? /(?:^|\s)\(?\d{1,2}[.)]\s+(?=\S)/ : /\s*(?:\r?\n)+\s*(?:[•*–-]\s+)?/).map(function(x){ return x.trim(); }).filter(function(x){ return x.length > 1; }); if (s.length > 1500) return [s];
  function real(x){ return tokens(x).length > 2 && !/:\s*$/.test(x); }
  function known(x){ if (!ready()) return false; var r = read0(x, null); return !r.rest.length && r.subs.length + r.groups.length > 0 && (r.heads.length > 0 || r.noun || r.what); }
  /* numbered by the reader: each is a question. Set on lines only: a verse stands on lines too, so every line must be a question by itself */
  if (P.length > 1 && P.length < 7 && P.every(real) && num) return P;
  if (P.length > 1 && P.length < 7 && P.every(real) && P.filter(function(x){ return known(x) || /[?？]\s*$/.test(x) || /^(?:what|who|why|how|which|give|list|show|is|are|does|do|can|explain|define|tell|क्या|कौन|क्यों|कैसे|शुं|कोण|केम|केवी)(?=\s)/i.test(dev(x)); }).length === P.length) return P;
  if (!ready()) return [s]; P = s.split(/[?？।]+\s*/).map(function(x){ return x.trim(); }).filter(Boolean); if (P.length < 2 || P.length > 4) return [s];
  var had = {}, ok = P.every(function(x){ if (!real(x)) return false; var r = read0(x, null), k = r.subs.concat(r.groups).map(function(y){ return y.no || y.g; }).sort().join(); if (!k || had[k] || r.think) return false; had[k] = 1; return true; });
  return ok ? P.map(function(x){ return x + '?'; }) : [s];
}
/* what a book holds, asked for as such */
var TOC = /\b(?:table of contents|contents|chapters?|topics?|index)\b.{0,40}\b(?:book|this|it|have|has|are there|covered)\b|\b(?:book|this|it)\b.{0,30}\b(?:contents|chapters|topics|about|cover|covers|contain|contains|hold|holds)\b\s*\??$|\b(?:summar(?:y|ise|ize)|overview)\b.{0,20}\b(?:this|the|whole|entire|book)\b|is (?:kitab|pustak|granth) mein kya|aa pustak ma shu|अनुक्रमणिका|विषय\s?सूची|(?:इस|यह|आ) (?:पुस्तक|किताब|ग्रंथ)\S* (?:में |मां |शेना |किस |शुं |क्या )/i;
function contents(q){ var d = dev(q); return TOC.test(d) && tokens(q).length < 14; }
/* one part of the book: its own heading stands in the question, or "chapter 2" when only up to three headings have that number (a book may give it in two languages). L0 = [[heading, page, pieces]] -> [heading] */
var SORT = [/part|भाग/i, /chapter|adhya|prakaran|अध्याय|प्रकरण/i, /remark|रिमार्क/i, /section|विभाग/i];
var PART = /(?:chapters?|adhya+y?a?|prakaran|parts?|sections?|remarks?|bhaa?g|अध्याय|प्रकरण|भाग|रिमार्क|विभाग)\s*(?:no\.?|number|#)?\s*(\d{1,3})|(\d{1,3})(?:st|nd|rd|th)?\s*(?:chapter|adhyay|part|section|remark|भाग|अध्याय|प्रकरण)/i;
function digits(s){ return dev(s).replace(/[०-९]/g, function(c){ return String(c.charCodeAt(0) - 0x966); }); }
function part(q, L0){
  var h = K(q), by = L0.filter(function(x){ return K(x[0]).length > 7 && h.indexOf(K(x[0])) > -1; }).sort(function(a, b){ return b[0].length - a[0].length; })[0]; if (by) return [by[0]];
  var m = PART.exec(digits(q)), n = m && +(m[1] || m[2]); if (!n) return []; var hit = L0.filter(function(x){ var y = /^\D{0,24}?(\d+)/.exec(digits(x[0])); return y && +y[1] === n; }), so = SORT.filter(function(r){ return r.test(m[0]); })[0], own = so ? hit.filter(function(x){ return so.test(dev(x[0])); }) : [];
  if (own.length) hit = own; return hit.length < 4 ? hit.map(function(x){ return x[0]; }) : [];
}
function contentsCard(box, B, go){
  var b = box.querySelector('.m-body'); b.textContent = ''; b.setAttribute('data-no-i18n', ''); box.classList.add('m-all', 'm-look');
  B.forEach(function(x){ var p = el('p', 'm-para m-all-n', T('What this book holds:') + ' '); p.appendChild(el('b', '', String(x.list.length))); b.appendChild(p);
    var u = el('div', 'm-cites'); x.list.forEach(function(y){ var a = el(y[3] ? 'a' : 'button', 'm-cite', y[0] + (y[1] ? ' · ' + y[1] : '')); if (y[3]) a.href = y[3]; else { a.type = 'button'; a.onclick = function(){ go(y[0]); }; } u.appendChild(a); });
    if (x.list.length > 30){ var d = el('details', 'm-all-l'); d.appendChild(el('summary', '', T('Show the list'))); d.appendChild(u); b.appendChild(d); } else b.appendChild(u); }); return box;
}

/* ---------- 7. at the door: loaded after gg-lang.js and before gg-care.js, so that a message is read as it was typed ----------
   the page (gg-ask.js, kosh.js) gives what only it knows: ggDeskPage = { sources(): the proofs of the last answer [{ t, href }], again(o, q): the last answer once more } */
var Q = [];
function mineNow(q){ push('me', q); chat.pop(); }
function say1(t){ var b = push('ai', t); chat.pop(); if (W.ggDeskPage && ggDeskPage.who) b.querySelector('.m-who').textContent = T(ggDeskPage.who); return typeof ggOwnWords === 'function' ? ggOwnWords(b) : b; }
function askThis(q){ var t = D.getElementById('aiIn'); if (S.run || !t) return; t.value = q; W.askAI(); }
/* the question at the end of the last answer, when the reader says only "yes" */
function goOn(){ var L0 = [].slice.call(D.querySelectorAll('#aiMsgs .m')).slice(-4).reverse(), a = null; L0.some(function(l){ return (a = l.querySelector('.m-sum-q') || l.querySelector('.m-next .m-cite')); }); if (!a) return false; a.click(); return true; }
if (typeof askAI === 'function' && D.getElementById && D.getElementById('aiIn') && W.addEventListener){
  var _ask = askAI;
  askAI = W.askAI = async function(){
    var ta = D.getElementById('aiIn'), q = ta.value.trim(), pg = W.ggDeskPage || {}, x = null; if (S.run || !q || !S.user) return _ask.apply(this, arguments);
    var t = talk(q); if (t){ ta.value = ''; mineNow(q); talkCard(t, say1(''), askThis); return; }
    if (on(q)){ ta.value = ''; if (goOn()) return; mineNow(q); talkCard('unclear', say1(''), askThis); return; }   /* a "yes" with nothing before it that asked */
    if (source(q) && pg.sources && (x = pg.sources()) && x.length){ ta.value = ''; mineNow(q); var b = say1(T('The last answer rests on these places:')); b.classList.add('m-talk'); var r = el('div', 'm-cites'); r.setAttribute('data-no-i18n', ''); x.forEach(function(y){ var a = el(y.href ? 'a' : 'span', 'm-cite', y.t); if (y.href) a.href = y.href; r.appendChild(a); }); b.appendChild(r); return; }
    var g = again(q); if (g && pg.again && await pg.again(g, q)) return;
    S.inQueue = !!S.queued; S.queued = false; var L0 = S.inQueue ? [q] : several(q); if (L0.length > 1){ Q = L0.slice(1); say1(T('Your questions are answered one after the other.')); ta.value = q = L0[0]; }
    S.halted = false; await _ask.apply(this, arguments);
    if (!Q.length) return; if (S.run || S.halted || ta.value.trim()){ Q = []; return; }   /* stopped, or the question went back into the box */
    var n = Q.shift(); setTimeout(function(){ S.queued = true; askThis(n); }, 60);
  };
}
W.ggDesk = { granthOf:granthOf, onlyOf:onlyOf, passagesAt:passagesAt, withSubs:withSubs, part:part, contentsCard:contentsCard, say:say, queue:function(L0){ Q = L0.slice(); }, plan:plan, of:of, card:card, hits:hits, facts:facts, text:text, kinds:kinds, talk:talk, talkCard:talkCard, on:on, source:source, again:again, several:several, contents:contents, index:index, read0:read0, family:family, find:function(s){ return find(tokens(s), true); }, heads:function(){ return HEADS.slice(); } };
})();
