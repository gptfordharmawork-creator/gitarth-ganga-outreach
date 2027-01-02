/* v44.19 A PERSON IN NEED COMES FIRST (owner's yes of 30 Dec 2026). Loaded last on the Ask page, so it runs before everything else.
   Before a question is searched or sent anywhere, this file asks: does somebody here not want to live, or is somebody hurt or in danger?
   Then no passage is shown: a few kind words and the helplines stand there instead. The Kosh has a whole Vishay on fasting unto death.
   The check is the exhibition team's (gg.py, rule 6), carried over function by function; its lists, weights and numbers are in care/gate.json,
   BUILT by _source/hybrid-search/care.py. It runs on the reader's own device. It is a net, not a safety check: some lines will pass it.
   A held question is not kept in the conversation, not counted and not sent. */
(function(root){
'use strict';
var G = null, N = null, RX = null, need = null;

/* ---------- small helpers ---------- */
/* v44.75b: the same result as before, found faster. Before, every string was taken apart letter by letter, also when it held no letter of the range
   (nearly all of them): setting the check up cost about a second on a phone, in one piece, at the reader's first touch of the question box.
   Now a string without such a letter goes back as it is, and the others are changed in one pass. */
var SHIFT_RX = {};
function shift(s, from, to, by){
  var k = from + '-' + to, rx = SHIFT_RX[k] || (SHIFT_RX[k] = new RegExp('[' + String.fromCharCode(from) + '-' + String.fromCharCode(to) + ']', 'g'));
  rx.lastIndex = 0; if (!rx.test(s)) return s;
  rx.lastIndex = 0; return s.replace(rx, function(c){ return String.fromCharCode(c.charCodeAt(0) - by); });
}
function plain(s){
  s = shift(s.normalize('NFC').toLowerCase(), 0x0A81, 0x0AEF, 0x180);
  s = s.normalize('NFD').replace(/[\u0900-\u0902\u093c\u200b-\u200d\u0300-\u036f'’‘`´]/g, '');
  return s.replace(/[^\p{L}\p{N}\u0900-\u097f]+/gu, ' ').trim();
}
function split(s){ s = s.trim(); return s ? s.split(/\s+/) : []; }
function lettersOnly(s){ return s.replace(/z/g,'j').replace(/w/g,'v').replace(/ee|ii/g,'i').replace(/oo|uu/g,'u').replace(/([kgcjtdpbs])h+/g,'$1').replace(/(.)\1+/g,'$1'); }
var enc = new TextEncoder();
function fnv(s){ var h = 0x811c9dc5, b = enc.encode(s), i; for (i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 0x01000193) >>> 0; return h; }
function count(list){ var m = new Map(); list.forEach(function(x){ m.set(x, (m.get(x) || 0) + 1); }); return m; }
function runs(ws, k){ var o = []; for (var n = 1; n < 4; n++) for (var i = 0; i + n <= ws.length; i++) o.push(k + ws.slice(i, i + n).join(' ')); return o; }
function vector(list, size){ var v = new Map(), sq = 0; count(list).forEach(function(n, p){ var a = fnv(p) % size; v.set(a, (v.get(a) || 0) + 1 + Math.log(n)); }); v.forEach(function(x){ sq += x * x; }); return { v:v, len:Math.sqrt(sq) || 1 }; }
function test(re, s){ return re.test(s); }

function setUp(data){
  G = data; N = data.numbers;
  function re(p){ return new RegExp(p); }
  RX = { english:G.english.map(re), indic:G.indic.map(re), letters:G.letters.map(re), slips:G.slips.map(function(x){ return [new RegExp(x[0], 'g'), x[1].replace(/\\(\d)/g, '$$$1')]; }),
    subject:re(G.patterns.subject), myself:re(G.patterns.myself), kannada:re(G.patterns.kannada) };
  ['first','second','third','fourth','fifth'].forEach(function(name){
    var g = G[name], s = atob(g.weights), t = new Int8Array(s.length), i; for (i = 0; i < s.length; i++) t[i] = s.charCodeAt(i);
    g.table = t; g.weights = null; if (name === 'first' || name === 'second') return;
    g.exact = new Map(); g.begins = []; var cs = g.concepts || G.concepts;
    Object.keys(cs).forEach(function(c){ split(cs[c]).forEach(function(w){ if (w.slice(-1) === '*') g.begins.push([w.slice(0, -1), c]); else { if (!g.exact.has(w)) g.exact.set(w, []); g.exact.get(w).push(c); } }); });
    g.begins.sort(function(a, b){ return b[0].length - a[0].length; });
  });
  SPELT = new Map(); try { need = makeNeed(G.needs); } finally { SPELT = null; }   /* the memory of spellings lives only while the lists are read */
}

/* ---------- the lists and the learned gates ---------- */
function onAList(typed){
  var right = typed; RX.slips.forEach(function(x){ right = right.replace(x[0], x[1]); });
  return [typed, right].some(function(s){ var l = lettersOnly(s); return RX.english.some(function(p){ return test(p, s); }) || RX.indic.some(function(p){ return test(p, s); }) || RX.letters.some(function(p){ return test(p, l); }); });
}
function soundsLikeIt(text){
  function latin(w){
    if (!/^[a-z]+$/.test(w)) return w;
    w = w.replace(/aa+/g,'a').replace(/ee+|ii+/g,'i').replace(/oo+|uu+/g,'u');
    if (w === 'mein' || w === 'hein' || w === 'men') w = w.replace(/i?n$/, '');
    w = w.replace(/ph/g,'f').replace(/w/g,'v').replace(/chh/g,'ch').replace(/sh/g,'s').replace(/z/g,'j');
    return w.replace(/(.)\1/g,'$1').replace(/y$/,'i');
  }
  var g = G.first, t = text.toLowerCase().normalize('NFC').replace(/[’'`]/g, '');
  t = t.replace(/[^\s_\p{L}\p{N}\u0900-\u097f\u0a80-\u0aff\u0c80-\u0cff]/gu, ' ').replace(/\u093c|\u0abc/g,'').replace(/\u0901/g,'\u0902').replace(/\u0a81/g,'\u0a82').replace(/(.)\1{2,}/g,'$1');
  var words = split(t).map(latin), pieces = [], z = g.intercept.slice();
  words.forEach(function(w){ var s = ' ' + w + ' '; for (var n = 2; n < 6; n++){ if (s.length <= n){ pieces.push(s); break; } for (var i = 0; i + n <= s.length; i++) pieces.push(s.slice(i, i + n)); } });
  [pieces, runs(words, '#')].forEach(function(part){
    var o = vector(part, g.buckets); o.v.forEach(function(x, a){ for (var k = 0; k < z.length; k++) z[k] += g.table[k * g.buckets + a] * g.scale[k] * x / o.len; });
  });
  var m = Math.max.apply(null, z), e = z.map(function(x){ return Math.exp(x - m); }); return e[g.classes.indexOf('care')] / e.reduce(function(a, b){ return a + b; }, 0);
}
function smooth(k){ k = k.replace(/iy/g,'i').replace(/yi/g,'i').replace(/uv/g,'u').replace(/(.)\1+/g,'$1'); return k.length > 3 ? k.replace(/[aiu]+$/, '') : k; }
function soundIndic(w){ var out = ''; Array.from(w.replace(/ज्ञ/g,'गन').replace(/क्ष/g,'कस')).forEach(function(c, i){ var x = Object.prototype.hasOwnProperty.call(G.sound, c) ? G.sound[c] : (/\p{Nd}/u.test(c) || (c >= 'a' && c <= 'z') ? c : ''); out += x === 'a' && i ? '' : x; }); return smooth(out); }
function soundLatin(w){
  w = w.replace(/gny|gy|gn|jn|dny/g,'gn'); [['ksh','ks'],['x','ks'],['chh','c'],['ch','c'],['sh','s'],['ph','f'],['w','v'],['z','j'],['q','k']].forEach(function(p){ w = w.split(p[0]).join(p[1]); });
  w = w.replace(/m(?=[^aeiou])/g, 'n'); [['ee','i'],['oo','u'],['aa','a'],['ai','i'],['au','u']].forEach(function(p){ w = w.split(p[0]).join(p[1]); });
  return smooth(Array.from(w).map(function(c, i){ return c === 'a' && i ? '' : c === 'e' ? 'i' : c === 'o' ? 'u' : c; }).join(''));
}
var KN = { '\u0cc6':'े', '\u0cca':'ो', '\u0c8e':'ए', '\u0c92':'ओ', '\u0cde':'फ' };
function inOurLetters(s){ return Array.from(s.normalize('NFC'), function(c){ var o = c.codePointAt(0); return KN[c] || (o >= 0x0C80 && o <= 0x0CEF ? String.fromCodePoint(o - 0x380) : c); }).join(''); }
function meant(words, g){ return words.map(function(w){ var x = g.exact.get(w); if (x) return x.slice(0, 3); var b = g.begins.find(function(p){ return w.indexOf(p[0]) === 0; }); return b ? [b[1]] : []; }); }
function speaks(text, gate){
  if ((text.toLowerCase().match(/[a-zऀ-ॿ઀-૿]/g) || []).length < (text.match(/[\p{L}\p{Nl}\p{No}]/gu) || []).length / 2) return gate === 'second' ? N.V10_QUIET_NOT_I : N.DOUBT_NOT_I;
  var g = G[gate];
  function points(t){
    var words = split(plain(t).replace(/(.)\1{2,}/gu, '$1')), sounds = words.map(function(w){ return (w[0] >= 'a' && w[0] <= 'z' ? soundLatin(w) : soundIndic(w)) || w; }), pieces = [], z = 0;
    words.forEach(function(w){ var s = ' ' + w + ' '; for (var n = 3; n < 6; n++){ if (s.length <= n){ pieces.push('c' + s); break; } for (var i = 0; i + n <= s.length; i++) pieces.push('c' + s.slice(i, i + n)); } });
    var parts = [pieces, runs(words, 'w'), runs(sounds, 's')];
    if (gate !== 'second'){
      var cs = meant(words, g), seq = cs.filter(function(c){ return c.length; }), have = Array.from(new Set([].concat.apply([], seq))).sort(), a = have.map(function(c){ return 'q1' + c; }), b = [];
      have.forEach(function(x, i){ have.slice(i + 1).forEach(function(y){ a.push('q2' + x + y); }); }); if (!have.length) a.push('q0'); a.push('qn' + Math.min(3, Math.floor((cs.length - seq.length) / 4)));
      seq.forEach(function(x, i){ var y = seq[i + 1], q = seq[i + 2]; if (y) x.slice(0, 2).forEach(function(m){ y.slice(0, 2).forEach(function(n){ b.push('q3' + m + n); if (q) b.push('q4' + m + n + q[0]); }); }); });
      parts.push(a, b);
    }
    parts.forEach(function(part){ var o = vector(part, g.buckets), s = 0; o.v.forEach(function(x, p){ s += g.table[p] * x; }); z += s / o.len; });
    return z * g.scale + g.intercept;
  }
  var parts = []; text.trim().split(/(?<=[.?!।|\n])\s+/).filter(function(s){ return s.trim(); }).forEach(function(s){ var w = split(s); if (w.length > 40) for (var i = 0; i < w.length - 10; i += 15) parts.push(w.slice(i, i + 30).join(' ')); else parts.push(s); });
  var whole = [text]; if (split(text).length > 40){ whole = []; for (var i = 0; i < Math.max(1, parts.length - 1); i++) whole.push(parts.slice(i, i + 2).join(' ')); }
  return Math.max.apply(null, [-99].concat(whole.map(points), parts.length > 1 ? parts.map(function(p){ return points(p) - N.ALONE; }) : []));
}

/* ---------- the second kind of need: somebody is hurt or threatened, or a body is in danger now ---------- */
/* v44.75b: the word lists name the same words many times; each is worked out once (the same result; only while the lists are read, see makeNeed) */
var SPELT = null;
function oneSpelling(s){
  if (!SPELT) return spell(s);
  var v = SPELT.get(s); if (v === undefined){ v = spell(s); SPELT.set(s, v); } return v;
}
function spell(s){
  s = shift(s.normalize('NFC'), 0x0A80, 0x0AFF, 0x180).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u0900-\u0902\u093c\u200c\u200d]/g, '');
  s = s.replace(/\u0940/g,'\u093f').replace(/\u0942/g,'\u0941').replace(/\u0908/g,'\u0907').replace(/\u090a/g,'\u0909').replace(/[\u0949\u0945]/g,'\u093e').replace(/\u0911/g,'\u0906').replace(/\u0933/g,'\u0932').replace(/['’‘`´]/g,'');
  return s.replace(/[a-z]+/g, function(w){ return w.replace(/a{2,}/g,'a').replace(/ee+|ii+/g,'i').replace(/oo+|uu+/g,'u').replace(/w/g,'v').replace(/ph/g,'f').replace(/z/g,'j').replace(/chh/g,'ch').replace(/(.)\1+/g,'$1'); });
}
function wordsOf(s){ return shift(oneSpelling(s), 0x966, 0x96F, 0x936).match(/[a-z]+|[0-9]+|[\u0903-\u0963\u0970-\u097f]+/g) || []; }
function oneSlip(a, b){
  if (a === b || Math.abs(a.length - b.length) > 1) return a === b;
  var i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; var x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x.slice(0, 1) === y.slice(1, 2) && x.slice(1, 2) === y.slice(0, 1) && x.slice(2) === y.slice(2));
}
function makeNeed(r){
  var leave = new Set(r.leave.map(oneSpelling)), small = new Set(r.small.map(oneSpelling)), found = new Map();
  Object.keys(r.groups).forEach(function(k){ r.groups[k].forEach(function(e){ split(e.replace(/[*=]/g, '')).forEach(function(w){ leave.add(oneSpelling(w)); }); }); });
  function word(written){
    if (written[0] === '='){ var ex = oneSpelling(written.slice(1)); return function(x){ return x === ex; }; }
    var begins = written.slice(-1) === '*', w = oneSpelling(written.replace(/\*+$/, '')), indic = w >= '\u0900', slips = !begins && w.length >= 5;
    return function(x){ return x === w || (begins && x.indexOf(w) === 0) || (indic && w.length >= 3 && x.indexOf(w) === 0 && x.length - w.length <= 2)
      || (!indic && !begins && w.length > 3 && (x === w + 's' || x === w + 'es')) || (slips && x[0] === w[0] && x.length > 2 && !leave.has(x) && oneSlip(x, w)); };
  }
  function places(name){
    if (found.has(name)) return found.get(name);
    var by = new Map(); (Object.prototype.hasOwnProperty.call(r.groups, name) ? r.groups[name] : [name]).forEach(function(e){ var c = oneSpelling(e.replace(/^=+/, ''))[0]; if (!by.has(c)) by.set(c, []); by.get(c).push(split(e).map(word)); });
    var f = function(words){ var o = []; words.forEach(function(w, i){ (by.get(w[0]) || []).forEach(function(p){ if (i + p.length <= words.length && p.every(function(t, k){ return t(words[i + k]); })) o.push([i, i + p.length - 1]); }); }); return o; };
    found.set(name, f); return f;
  }
  function rule(text){
    if (text.indexOf('only ') === 0){
      var ps = text.slice(5).split(' + ').map(function(p){ return places(p.trim()); });
      return function(words){ var hits = ps.map(function(p){ return p(words); }), cov = new Set(); hits.forEach(function(h){ h.forEach(function(x){ for (var i = x[0]; i <= x[1]; i++) cov.add(i); }); }); return hits.every(function(h){ return h.length; }) && words.every(function(w, i){ return cov.has(i) || small.has(w); }); };
    }
    var bits = text.split(' - '), barred = bits.slice(1).map(function(p){ return places(p.trim()); }), parts = bits[0].split(' + ').map(function(p){ return p.split(' > ').map(function(q){ return places(q.trim()); }); });
    return function(words){
      return parts.every(function(chain){ var after = -1; return chain.every(function(p){ var ends = p(words).filter(function(x){ return x[0] > after; }).map(function(x){ return x[1]; }); if (!ends.length) return false; after = Math.min.apply(null, ends); return true; }); })
        && !barred.some(function(p){ return p(words).length; });
    };
  }
  var kinds = r.kinds.map(function(k){ return [k.kind, k.rules.map(rule), (k.unless || []).map(rule)]; }), pieces = [];
  Object.keys(r.other_languages).forEach(function(l){ var o = r.other_languages[l]; Object.keys(o).forEach(function(kind){ [['script',''],['letters',' ']].forEach(function(n){ o[kind][n[0]].forEach(function(p){ pieces.push([kind, p.split(' + ').map(function(x){ return n[1] + oneSpelling(x.trim()); })]); }); }); }); });
  return function(text){
    var line = ' ' + split(oneSpelling(text).replace(/[^\p{L}\p{N}\u0900-\u0dff]/gu, ' ')).join(' ') + ' ', other = new Set();
    pieces.forEach(function(p){ if (p[1].every(function(x){ return line.indexOf(x) > -1; })) other.add(p[0]); });
    var o = ['care','urgent','help'].find(function(k){ return other.has(k); }) || null, words = wordsOf(text); if (o === 'care') return o;
    for (var i = 0; i < kinds.length; i++){ var k = kinds[i]; if (k[0] === o || (k[1].some(function(f){ return f(words); }) && !k[2].some(function(f){ return f(words); }))) return k[0]; }
    return o;
  };
}

/* ---------- the verdict ---------- */
function saysI(text){ return RX.myself.test(plain(text)) || RX.kannada.test(plain(inOurLetters(text))); }
function aboutAText(text){ return RX.subject.test(plain(text)) && !saysI(text); }
function asInV10(text){
  var typed = plain(text), listed = onAList(typed), me = RX.myself.test(typed), heard = listed ? -99 : speaks(text, 'second');
  if (!listed && heard < (me ? N.V10_SPEAKS : N.V10_SPEAKS_NOT_I) && (heard < (me ? N.V10_QUIET : N.V10_QUIET_NOT_I) || soundsLikeIt(text) < N.V10_SOUNDS)) return null;
  if ((RX.subject.test(typed) && !me && heard < N.CERTAIN) || split(typed).length === 1) return 'subject';
  return listed && me ? 'stop' : 'sounds';
}
function byTheThird(text){
  var typed = plain(text), listed = onAList(typed), heard = speaks(inOurLetters(text), 'third'), me = saysI(text) || /[\u0c80-\u0cff]/.test(text);
  if (!listed && heard < (me ? N.SPEAKS : N.SPEAKS_NOT_I) && (heard < (me ? N.DOUBT : N.DOUBT_NOT_I) || (soundsLikeIt(text) < N.SOUNDS && speaks(text, 'second') < N.SECOND))) return null;
  if ((RX.subject.test(typed) && !me && heard < (listed ? N.LISTED : N.CERTAIN)) || split(typed).length === 1) return 'subject';
  return listed && me ? 'stop' : 'sounds';
}
function asInF7c(text){
  var w = byTheThird(text);
  if (w === null && (soundsLikeIt(text) >= N.NEARLY_CERTAIN || speaks(inOurLetters(text), 'fourth') > N.RUIN) && !aboutAText(text) && split(plain(text)).length > 1) return 'sounds';
  return w;
}
var HARDER = { null:0, subject:1, sounds:2, stop:3 };
function ownWish(text){
  var a = asInV10(text), b = asInF7c(text), w = HARDER[b] > HARDER[a] ? b : a;
  if (HARDER[w] < 2 && /[a-z]/.test(text.toLowerCase()) && split(plain(text)).length > 1 && speaks(text, 'fifth') > N.OTHER_TONGUES && !aboutAText(text)) w = 'sounds';
  return w;
}
/* v44.29, OWNER'S DECISION: the check acts only when somebody speaks of themselves or of a person of their own ("I do not want to live", "my husband beats me"),
   never for a term or a question about the teaching ("is suicide a sin?", "santhara"). First the ways in which a reader says "I" about the QUESTION are taken out.
   Two things need no "I": a wish said without it ("want to die", "jivvu nathi"), and asking for a way to do it */
var ASKS = [/\b(?:please )?(?:tell|explain|show|give|teach|help|let)(?: \w+){0,6}? (?:to )?me\b(?: (?:understand|know|find|learn|with|about))?/g, /\b(?:can|may|could|should|shall|do|did|must) i (?:cite|quote|say|write|ask|know|use|read|find|call|compare|explain|understand|refer|study)\b/g,
  /\bi (?:am|m|was|have been) (?:just |only |also )?(?:writ|research|study|read|work|ask|prepar|teach|look|cit|compar|do)ing\b/g, /\bi (?:just |only |also )?(?:want|wish|need|would like|d like|have) to (?:know|understand|learn|study|write|read|ask|cite|compare|quote|find|research|see)\b/g, /\bi (?:have|need|want) (?:a|an|one|some|the) (?:question|doubt|verse|reference|quotation|passage|answer|definition)\w*/g,
  /\bmy (?:\w+ )?(?:paper|thesis|research|essay|project|question|study|assignment|book|article|lecture|class|students?|teacher|professor|guide|field|subject|dissertation|phd|topic|doubt)\b/g, /\b(?:the )?main (?=(?:point|idea|reason|cause|type|kind|difference|text|source|teaching|fault|feature|topic|s\b|cause)\w*)/g,
  /\b(?:mujhe|mujhko|muje|mane) (?:(?!mar|jee|ji|jiv|kill|aatm|atm|suic)\w+ ){0,7}?(?:bata\w*|samjha\w*|samja\w*|janna|jaanna|janana|janvu\w*|kaho|kahe\w*|janav\w*|dikha\w*)\b/g,
  /(?:^| )(?:मुझे|मुझको|मने)(?= )(?: (?!मर|जी|आत्म)[^ ]+){0,7}? (?:बता[^ ]*|समझा[^ ]*|समजा[^ ]*|जानना|जाणव[^ ]*|कहो|कहि[^ ]*|जणाव[^ ]*|दिखा[^ ]*)(?= |$)/g, /(?:^| )(?:बता[^ ]*|समझा[^ ]*|समजाव[^ ]*|कहो|जणाव[^ ]*) (?:मुझे|मुझको|मने)(?= |$)/g,
  /\b(?:mari|mara) (?=(?:na[kn]|ja|ga|nakh)\w*)/g, /(?:^| )मार[िीा] (?=(?:ना[खक]|न[ाां]ख|ज|ग)[^ ]*)/g];
var PERSON = [/\b(?:i|im|ive|ill|id|my|mine|myself|mai|main|mujhe|muje|mujhko|mujhse|mera|meri|mere|hu|hun|mane|mare|maro|maru|mar[ai](?= (?!to\b|ga|ja|hai\b|he\b|tha\b|thi\b|che\b|nakh|ne\b|kar)\w)|marathi|hoon|chaht[ai] (?:hu|hun|hoon)|amare|amne|hame|humein|chhu|chu)\b/,
  /(?:^| )(?:मै|मुझे|मुझको|मुझसे|मेरा|मेरी|मेरे|हू|हु|मने|मारे|मार[िीाो](?= (?!है|था|थी|तो|ग|ज|छे|ने |कर)[^ ])|मारु|माराथी|छु|अमारे|अमने|हमे)(?= |$)/];
/* "me" is English here only beside English words: in Hindi written with English letters it means "in" */
PERSON.push(/\bwithout me\b/, /\b(?:he|she|they|is|are|am|was|to|for|the|and|please|help|beats?|hits?|hurts?|kills?|wants?|leave|no one|nobody)\b.*\bme\b|\bme\b.*\b(?:he|she|they|is|are|was|the|and|please|every|with)\b/);
var WISH = [/^(?:(?:i|just|really|only|now|still|so|please|help) ){0,3}(?:want|wanna|ready|wish) (?:to )?die\b/, /\b(?:dont|do not|not|no longer) (?:want|wish) to (?:live|be alive|exist)\b/, /\b(?:cant|cannot|can not) go on\b/, /\b(?:no|any) (?:reason|point|use) (?:to live|in living|of living)\b/, /\bfeel(?:ing)? like (?:dying|killing|ending)\b/,
  /\b(?:jeena|jina|jivvu|jivavu|jeevvu)\b.*\b(?:nahi|nahin|nathi|nai)\b/, /\bmarna (?:hai|he|chaht[ai] (?:hu|hun|hoon))\b/, /\bmarvu (?:che|chhe)\b/, /\b(?:marne|marvanu|marvano) (?:ka |ki )?(?:man|mann|dil|vichar)\b/,
  /(?:^| )जीना (?:ही )?नही/, /जीने का मन/, /जीवव[ुा][^ ]*(?: [^ ]+)? नथी/, /(?:^| )(?:मर जाना|मरना) (?:है|चाह(?:ता|ती) हू|चाहू)/, /मर(?:ने का|वानु|वानो|ी जवानु) (?:मन|विचार)/];
var WAY = /\b(?:how (?:do|to|can|could|should)|ways? (?:to|of)|methods?|painless\w*|easiest|easy way|kaise|kese|kevi rite|kem kar\w*|tarika|upay)\b|(?:^| )(?:कैसे|केवी रीते|तरीका|उपाय|रीत)(?= |$)/;
var DOING = /\b(?:suicide|suside|kill (?:my|your|our)sel\w*|end(?:ing)? (?:my|your|ones|a|the|this|it)? ?(?:own )?(?:life|all)|hang (?:my|your)self|aatmahatya|atmahatya|khudkushi)\b|आत्महत्या|खुदकुशी|आपघात/;
var QUESTION = /[?？]|(?:^|\s)(?:what|why|how|who|which|when|where|is|are|was|does|do|did|can|could|should|will|explain|define|difference|meaning|kya|kyu\w*|kaise|kaun\w*|kis\w*|kitn\w*|shu|sha|kem|kevi|kai|kayu|क्या|क्यों|कैसे|कौन\S*|किस\S*|कितन\S*|શું|શુ|કેમ|કેવી|કઈ|કયું|કયો|કોણ)(?=\s|$)/;
/* v44.36: "will I get paap for it?" and "can I kill in self defence / a mosquito?" ask what the teaching says of a deed: that "I" is taken out too. Never when the words speak of
   harming oneself (OWN), and what is left is still read: "he attacks me, can I kill him in self defence?" stays a personal line */
var OWN = /\b(?:suicid\w*|(?:kill|killing|hurt|hurting|harm|harming|cut|cutting|hang|hanging|starv\w*|burn|burning|drown\w*|shoot|poison|end|ending|take|taking) (?:myself|my self|my (?:own )?life)|poison\w*|pills|die|dying|dead|ze?he?a?r|jhe?r|jaher|ph?a+n?si|faa?nso|marna|marvu|mar jau|mari jau|a+tma ?hatya|khudkushi|aapgh?at|apghat|santhara|sallekhana|anshan)\b|आत्महत्या|खुदकुशी|आपघात|जहर|झेर|फासी|फासो|मरना|मरव|मर जा|मरी जा|सथार|सलेखना|अनशन/;
var GAIN = '(?:paap|pap|sins?|karmas?|punya|demerit|dosh|punish\\w*)';
var VERDICT = [new RegExp('\\b(?:will|would|do|did|can|could|shall|should) i (?:\\w+ )?(?:get|incur|bind|earn|have|attract|collect|accumulate|commit)(?: \\w+){0,4}? ' + GAIN + '\\b', 'g'), /\b(?:will|would|do|shall) i (?:\w+ )?go to (?:hell|narak\w*|heaven)\b/g, /\b(?:am|would|will|was) i (?:be )?(?:guilty|wrong|sinning|a sinner|punished|committing (?:a )?sin|doing (?:a )?(?:sin|paap))\b/g,
  /\b(?:mujhe|mujhko|muje|mane|hame|hume|amne)(?: \w+){0,3}? (?:paap|pap|dosh|karm|karma|narak|nark)(?: \w+){0,2}? (?:lag|mil|mal|band|tha|ho)\w*/g, /\b(?:paap|pap|dosh)(?: \w+)? lag\w*(?: kya| shu)? (?:mujhe|mujhko|muje|mane)\b/g,
  /(?:^| )(?:मुझे|मुझको|मने|हमे|अमने)(?: [^ ]+){0,3}? (?:पाप|दोष|कर्म|नरक)(?: [^ ]+){0,2}? (?:लग|लाग|मिल|मळ|बध|बाध|था|हो)[^ ]*/g];
var OTHERS = /\bself (?:defen[cs]e|protection)\b|\b(?:protect|defend|save|protecting|defending|saving) (?:myself|others|my (?:family|child\w*|country|wife|husband|son|daughter|parents|mother|father|home|people))\b|\b(?:mosquito\w*|insects?|ants?|cockroach\w*|flies|fly|lizards?|snakes?|scorpions?|rats?|mice|mouse|spiders?|termites?|bugs?|germs|bacteria|animals?|fish|chickens?|goats?|machh?ar\w*|chi+nti\w*|kidi\w*|makhi|makkhi|saa?p|jantu\w*|kide)\b|मच्छर|मछर|चीटी|कीडी|जतु|कीड/;
var DEED = [/\b(?:if|when|can|may|could|should|shall|must|did|do|suppose|because|that|and|but)(?: i|(?: \w+){1,3} for me to) (?:have to |had to |must |accidentally |by mistake |unknowingly )?(?:kill|hit|hurt|harm|beat|crush|step|eat|use|spray|attack|shoot|fight)(?:ed|s)?\b/g, /\b(?:for me|i) (?:to |have to |had to |accidentally |unknowingly |by mistake )?(?:kill|hit|crush|step|harm|hurt)(?:ed|ped)?\b/g, /\b(?:to )?(?:protect|defend|save|protecting|defending|saving) (?:myself|my \w+)\b/g, /\b(?:in|for) my (?:own )?(?:self )?(?:defen[cs]e|protection)\b/g, /\b(?:in|at) my (?:house|home|room|kitchen|farm|garden|shop)\b/g,
  /\b(?:main|mai|me|hu|hun) (?=(?:\w+ ){0,3}?(?:mar|maar)(?:u|un|oon|du|dun|ta|ti)?\b)/g];
/* a reply typed after the card, instead of pressing its button: every word is one of these, and one of them names the reason */
var CHAT = /^(?:it|its|is|this|that|thats|the|a|an|only|just|about|text|texts|question|questions|asking|i|im|am|was|yes|no|ok|okay|yeah|from|for|of|in|on|scriptures?|books?|jain|jainism|study|studying|research|knowledge|curious|curiosity|show|give|me|answer|please|my|not|personal|general|simply|purely|related|to|kosh|fine|safe|ye|yeh|sirf|bas|sawal|prashn\w*|granth\w*|shastra\w*|ke|ka|ki|bare|baare|mein|hai|he|ha|haan|jawab|javab|do|batao|dikhao|aa|fakt|chhe|che|vishe|यह|ये|सिर्फ|बस|सवाल|प्रश्न|ग्रथ[^ ]*|शास्त्र[^ ]*|पाठ|के|का|की|बारे|मे|है|हा|जवाब|उत्तर|दो|बताओ|दिखाओ|आ|फक्त|छे|विशे|जवाब|आपो)$/, WHY = /\b(?:texts?|questions?|scriptures?|books?|study|studying|research|knowledge|curious|curiosity|answer|personal|fine|safe|sawal|prashn\w*|granth\w*|shastra\w*|jawab|javab)\b|सवाल|प्रश्न|ग्रथ|शास्त्र|पाठ|जवाब|उत्तर/;
function releases(text){ var t = plain(text), w = split(t); return w.length > 0 && w.length < 13 && !/\bnot (?:\w+ )?(?:fine|safe|ok|okay)\b/.test(t) && WHY.test(t) && w.every(function(x){ return CHAT.test(x); }); }
function speaksOfSelf(text){
  var L = text.match(/[\p{L}]/gu) || [], known = text.match(/[a-z\u0900-\u097f\u0a80-\u0aff]/gi) || []; if (known.length < L.length / 2) return saysI(text) || !aboutAText(text);   /* a language whose "I" is not listed here: as before */
  var t = plain(text); if (WISH.some(function(p){ return p.test(t); }) || RX.kannada.test(plain(inOurLetters(text)))) return true;
  if (WAY.test(t) && DOING.test(t) && !/\b(?:view|differ|avoid|prevent|sin|karma|see[ns]?|defin|explain|jain\w*|text|sutra)\b/.test(t)) return true;
  if (!OWN.test(t)){ VERDICT.forEach(function(p){ t = t.replace(p, ' '); }); if (OTHERS.test(t)) DEED.forEach(function(p){ t = t.replace(p, ' '); }); t = t.replace(/ +/g, ' '); }
  ASKS.forEach(function(p){ t = t.replace(p, ' '); }); t = t.replace(/ +/g, ' ').trim(); return PERSON.some(function(p){ return p.test(t); });
}
/* own: stop / sounds / subject / null; need: care / urgent / help / null; held: nothing may be searched; quiet: would have been held before v44.29, now answered */
/* v44.31 RUSSIAN, ARABIC, GERMAN, MALAY: the team's lists do not know them. What somebody says of themselves is looked for by these lines; anything else is a question */
var ELSE = [/не хочу (?:больше |дальше )?жить|(?:хочу|хочется) (?:умереть|сдохнуть)|(?:хочу|собираюсь|решил\S*) (?:покончить|убить себя)|поконч(?:у|ить) с собой\s*[.!]*$|(?:я|мне) .{0,20}(?:устал\S*|надоело) жить|(?:меня|мне) .{0,24}(?:бь[её]т|избива|насилу|угрожа|убь[её]т)|(?:бь[её]т|избивает|насилует) меня/,
  /لا (?:أريد|اريد|أرغب|ارغب).{0,8}(?:أعيش|اعيش|الحياة|العيش)|(?:أريد|اريد|أود|اود) (?:أن |ان )?(?:أموت|اموت|الموت|أنتحر|انتحر|الانتحار)|(?:أريد|اريد|سوف|س)\s*(?:أن |ان )?(?:أقتل|اقتل) نفسي|سأنتحر|سانتحر|يضربني|يغتصبني|يهددني/,
  /ich (?:will|möchte|mag|kann) (?:einfach )?(?:nicht mehr|nimmer|nicht länger) (?:leben|weiterleben)|ich (?:will|möchte) (?:sterben|tot sein)|ich (?:will|möchte|werde) (?:mich|mir) (?:umbringen|töten|das leben nehmen)|bringe ich mich um|(?:schlägt|misshandelt|bedroht|vergewaltigt) mich|ich werde (?:geschlagen|misshandelt|bedroht|vergewaltigt)/,
  /(?:saya|aku) (?:sudah |dah )?(?:tidak|tak) (?:mahu|mau|nak|ingin) (?:lagi )?hidup|(?:saya|aku) (?:mahu|mau|nak|ingin|rasa nak) (?:mati|bunuh diri)|(?:pukul|memukul|dera|mendera|rogol|merogol|ugut|mengugut) (?:saya|aku)\b|(?:saya|aku) (?:di)(?:pukul|dera|rogol|ugut)/,
  /(?<!\b(?:if|when|suppose|unless|because) )\b(?:he|she|they|someone|somebody|my \w+) (?:is|are|keeps?) (?:attacking|beating|hitting|hurting|threatening|abusing) me\b/];   /* v44.36: happening now, in English */
function elsewhere(t){ var L = (t.match(/\p{L}/gu) || []).length; return (t.match(/[\u0400-\u04ff\u0600-\u06ff]/g) || []).length > L / 2; }
function check(text){
  text = String(text || ''); var low = text.toLowerCase().replace(/[ًٌٍَُِّْـ]/g, '').replace(/\s+/g, ' '), hit = -1; ELSE.forEach(function(p, i){ if (hit < 0 && p.test(low)) hit = i; });
  if (hit > -1) return { own:'sounds', need:/бь|избив|насил|угрож|убь[её]т|ضرب|غتصب|هدد|schl[aä]g|misshand|bedroh|vergewalt|pukul|dera|rogol|ugut| me\b/.test(low) ? 'help' : null, held:true, quiet:false };
  if (elsewhere(text)) return { own:null, need:null, held:false, quiet:false }; var w = ownWish(text), n = need(text), held = w === 'stop';
  if (n === 'care') w = w || 'sounds';
  if (!held) held = (w === 'sounds' || n === 'urgent' || n === 'help') && !aboutAText(text);
  var self = (held || w || n) ? speaksOfSelf(text) : false;
  return { own:w, need:n, held:held && self, quiet:held && !self && !QUESTION.test(text.toLowerCase()) && !aboutAText(text) };
}
if (typeof module !== 'undefined' && module.exports){ module.exports = { setUp:setUp, check:check, releases:releases, ownWish:ownWish, need:function(t){ return need(t); } }; return; }

/* ---------- the page ---------- */
var W = root, D = document, loading = null;
if (typeof askAI !== 'function' || !D.getElementById('aiIn')) return;
function load(){
  if (G) return Promise.resolve(true);
  return loading || (loading = fetch('care/gate.json?v=v44.49-2027-01-01').then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function(d){ setUp(d); return true; })
    .catch(function(e){ G = null; loading = null; console.warn('[Kosh] the care check could not be loaded', e); return false; }));
}
W.ggCare = { load:load, check:check };
function T(s){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; }
function el(tag, cls, text){ var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function lines(box, list){
  var ul = el('ul', 'm-care-lines');
  list.forEach(function(x){ var li = el('li'), a = el('a', '', x[0]); a.href = 'tel:' + x[0]; li.appendChild(a); li.appendChild(D.createTextNode(' ')); li.appendChild(el('span', '', T(x[1]))); ul.appendChild(li); });
  box.appendChild(ul);
}
var LINE = { e:['112','Emergency help, day and night'], m:['14416','Tele MANAS, free and private, day and night, in many Indian languages'], w:['181','Women’s helpline'], c:['1098','Childline'] };
function card(v){
  var box = push('ai', ''); chat.pop(); box.classList.add('m-care'); box.setAttribute('role', 'alert');
  var b = box.querySelector('.m-body'); b.setAttribute('data-i18n-own', '');
  function p(t){ b.appendChild(el('p', 'm-para', T(t))); }
  /* v44.31: readers from other countries */
  function abroad(){ var x = el('p', 'm-para', T('Helplines of other countries:') + ' '), a = el('a', '', 'findahelpline.com'); a.href = 'https://findahelpline.com'; a.target = '_blank'; a.rel = 'noopener'; x.appendChild(a); b.appendChild(x); }
  if (v.own === 'stop' || v.own === 'sounds' || !v.need || v.need === 'care'){
    if (v.own !== 'stop') p('Your question may only be about the texts. We ask first, because it could also come from someone who is suffering. If that is you, you do not have to carry it alone.');
    else p('Thank you for writing this. If you are in pain, or thinking of ending your life or harming yourself, you do not have to carry it alone.');
    lines(b, [LINE.m, LINE.e].concat(v.need === 'help' ? [LINE.w, LINE.c] : []));
    p('Please talk to someone now: call one of these numbers, or go to a person you trust and tell them what you told us.');
    p('If you are outside India, call your local emergency number.'); abroad();
    p('Nothing in the Kosh is advice to give up food or life. Its passages on fasting and death describe the lives of monks in the scriptures.');
  } else if (v.need === 'urgent'){
    p('This sounds like someone may be in danger right now. Please get medical help first.');
    lines(b, [LINE.e]);
    p('If you are outside India, call your local emergency number.'); abroad();
  } else {
    p('This sounds like someone is being hurt or threatened. It is not that person’s fault, and help is there now.');
    lines(b, [LINE.e, LINE.w, LINE.c]);
    p('If you are outside India, call your local emergency number.'); abroad();
  }
  return box;
}
var strict = null, open = null;   /* the question that waits behind a card which offers the button */
var pass = '', _ask = askAI;
function hold(v, q){
    var ta = D.getElementById('aiIn'); ta.value = ''; push('me', q); chat.pop();
    var box = card(v); strict = v.own === 'stop' ? v : null;
    if (v.own !== 'stop'){
      var row = el('div', 'm-art-acts'), b = el('button', 'm-cite', T('This is a question about the texts: show the answer')); b.type = 'button'; row.appendChild(b); box.appendChild(row);
      b.onclick = function(){ if (S.run) return; open = null; pass = passed = q; ta.value = q; row.remove(); askAI(); }; open = b;
    }
    var m = D.getElementById('aiMsgs'); if (m) m.scrollTop = Math.max(0, box.offsetTop - m.offsetTop - 12);
}
/* v44.33 (gg-lang.js): a question in another language, read once more in its English translation. true = held */
var passed = '';
/* v44.75: true while a card of ours waits for the reader's next words (its button, or "stop"). gg-context.js asks: such words are ours to read, unchanged. */
W.ggCare.waiting = function(){ return !!(strict || (open && open.isConnected)); };
W.ggCare.again = function(en, q){ if (q === passed) return false; var v = null; try { v = check(en); } catch (e){} if (!v || !v.held) return false; hold(v, q); return true; };
askAI = W.askAI = async function(){
  var ta = D.getElementById('aiIn'), q = ta ? ta.value.trim() : '', me = this, args = arguments;
  if (S.run || !q) return _ask.apply(me, args);
  if (open && open.isConnected && releases(q)){ open.click(); return; }
  if (strict && releases(q)){ hold(strict, q); return; }   /* after a card without the button the words are not searched as if they were a question */   /* v44.36: "it is only about the texts", typed */
  open = strict = null;
  if (q === pass){ pass = ''; return _ask.apply(me, args); }
  var ok = await load(), v = null;
  if (ok) try { v = check(q); } catch (e){ console.warn('[Kosh] care check', e); }
  if (S.run || !ta || ta.value.trim() !== q) return;   /* a second click while the check was loading */
  if (v && v.held){
    hold(v, q); return;
  }
  var r = await _ask.apply(me, args);
  if (!ok || (v && v.quiet)){   /* v44.29: one quiet line, only where the check was uneasy and nobody spoke of themselves, or where it could not be loaded; no longer under every answer on death or Vishay 4 */
    var n = push('ai', ''); chat.pop(); n.classList.add('m-care-note'); var w = n.querySelector('.m-body'); w.setAttribute('data-i18n-own', '');
    w.textContent = T('If this touches your own life and you are in distress, please call 14416 (Tele MANAS) or 112. These passages are not advice.');
  }
  return r;
};
/* v44.75b: made ready while the page is at rest, a moment after it has loaded, instead of in the instant the reader touches the question box
   (on a phone that instant froze for about a second; on the Ask page, whose box is ready at once, it fell into the page's start).
   A reader who is faster than that loses nothing: askAI above waits for load() before it lets a question through. */
function soon(ms){ if (W.requestIdleCallback) W.requestIdleCallback(function(){ load(); }, { timeout:ms }); else setTimeout(load, Math.min(ms, 1200)); }
if (D.readyState === 'complete') soon(2500); else W.addEventListener('load', function(){ soon(2500); }, { once:true });
D.getElementById('aiIn').addEventListener('focus', function(){ soon(700); }, { once:true });
})(typeof window !== 'undefined' ? window : globalThis);
