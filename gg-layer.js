/* ===========================================================
   gg-layer.js - v44.49: WHOSE WORD IS IT? The text layer of a passage of the Kosh: the root text (mula), or which commentary on it, and by whom.
   It is read from two things that are stored with every passage, and from nothing else:
     1. the address: "स्थानांगसूत्र अभयदेवसूरि टीका, स्थान - 03, सूत्र 222" = the commentary (tika) of Abhayadeva Suri on the Sthananga;
     2. the marks inside a passage that holds both: मू॰- root text, टी॰- commentary, छा॰- Sanskrit rendering, निर्यु॰- भा॰- चू॰-.
   What they do not say is not said here either (empty = not stated). Nothing is stored or changed in the data.
   The table CANON is the traditional division of the 45 Agamas of the Svetambara Murtipujaka tradition, by name; TO BE CONFIRMED BY THE INSTITUTE.
   Used by the pages (window.ggLayer) and by the server (api/_mind.js imports this file), so both read an address in the same way.
   =========================================================== */
(function(G){
'use strict';
var CANON = [
  ['anga', 'आचारांग सूत्रकृतांग स्थानांग समवायांग भगवती व्याख्याप्रज्ञप्ति ज्ञाताधर्मकथा उपासकदशांग अंतकृद्दशांग अंतकृत्दशांग अनुत्तरौपपातिक प्रश्नव्याकरण विपाक'],
  ['upanga', 'औपपातिक राजप्रश्नीय जीवाजीवाभिगम जीवाभिगम प्रज्ञापना सूर्यप्रज्ञप्ति चंद्रप्रज्ञप्ति जंबूद्वीपप्रज्ञप्ति पन्नवणासुत्त निरयावलिका कल्पावतंसिका पुष्पिका पुष्पचूलिका वृष्णिदशा'],
  ['cheda', 'निशीथ बृहत्कल्प व्यवहार दशाश्रुतस्कंध जीतकल्प महानिशीथ पंचकल्प कल्पसूत्र'],
  ['mulasutra', 'आवश्यक दशवैकालिक उत्तराध्ययन ओघनिर्युक्ति पिंडनिर्युक्ति'],
  ['prakirnaka', 'चतुःशरण आतुरप्रत्याख्यान महाप्रत्याख्यान भक्तपरिज्ञा तंदुलवैचारिक संस्तारक गच्छाचार गणिविद्या देवेन्द्रस्तव मरणसमाधि चंद्रवेध्यक वीरस्तव'],
  ['culika', 'नंदीसूत्र नंदीसुत्त अनुयोगद्वार'] ];
/* works whose name only begins like one of these: the Bhagavati Aradhana is a book of its own, not the Bhagavati Sutra */
var NOT = /^भगवती आराधना/;
/* other names of the same scripture: its second Sanskrit name, and the Prakrit name by which it is often called in Gujarati */
var SAME = { 'व्याख्याप्रज्ञप्ति':'भगवती', 'विवाहपण्णत्ति':'भगवती', 'जीवाभिगम':'जीवाजीवाभिगम', 'पन्नवणा':'प्रज्ञापना', 'पन्नवणासुत्त':'प्रज्ञापना', 'नंदीसुत्त':'नंदी', 'आयारांग':'आचारांग', 'सूयगडांग':'सूत्रकृतांग', 'ठाणांग':'स्थानांग',
  'नायाधम्मकहा':'ज्ञाताधर्मकथा', 'ज्ञाता':'ज्ञाताधर्मकथा', 'उवासगदसाओ':'उपासकदशांग', 'पण्हावागरण':'प्रश्नव्याकरण', 'उववाइय':'औपपातिक', 'रायपसेणिय':'राजप्रश्नीय', 'रायपसेणी':'राजप्रश्नीय', 'उत्तरज्झयण':'उत्तराध्ययन', 'दसवेयालिय':'दशवैकालिक', 'दशवेकालिक':'दशवैकालिक',
  'ओघनिज्जुत्ति':'ओघनिर्युक्ति', 'पिंडनिज्जुत्ति':'पिंडनिर्युक्ति', 'अणुओगद्दार':'अनुयोगद्वार', 'बृहत्कप्प':'बृहत्कल्प', 'चउसरण':'चतुःशरण', 'आउरपच्चक्खाण':'आतुरप्रत्याख्यान' };
var GROUP = { anga:'Anga', upanga:'Upanga', cheda:'Chedasutra', mulasutra:'Mulasutra', prakirnaka:'Prakirnaka', culika:'Chulikasutra' };
/* the layer, the words that name it in an address, the mark inside a passage */
var LAYER = [
  ['chaya', /छाया/, /छा/], ['avacuri', /अवचूर्णि|अवचूर्णी|अवचूरि|अवचूर/, /अवचू/], ['curni', /चूर्णि|चूर्णी/, /चू/], ['balavabodha', /बालावबोध|टबो|टबा|टबार्थ/, /बाल|ट|टबा|टबो/],
  ['tika', /टीका|वृत्ति|विवरण|विवृति|पंजिका|अवचूर्णिका/, /टी|व्या|वृ/], ['niryukti', /निर्युक्ति/, /निर्यु|नि/], ['bhasya', /भाष्य/, /भा/], ['mula', /मूल/, /मू|सू/] ];
var NAME = { mula:'Root text', niryukti:'Niryukti', bhasya:'Bhashya', curni:'Churni', tika:'Commentary', avacuri:'Avachuri', balavabodha:'Balavabodha', chaya:'Sanskrit rendering', intro:'Commentary' };
var DICT = /कोश|शब्दरत्नमहोदधि|नाममाला|शब्दानुशासन/, OWN = /समासविग्रह/;
function norm(s){ return String(s || '').normalize('NFC').replace(/[\u200b-\u200f]/g, '').replace(/[ङञणनम]्(?=[क-ह])(?![ङञणनमयरलवह])/g, 'ं').replace(/ँ/g, 'ं').replace(/\s+/g, ' ').trim(); }
var HAS = CANON.map(function(x){ return [x[0], x[1].split(' ').map(norm)]; }), memo = {};
/* the person before the name of the layer: "अभयदेवसूरि टीका", "हेमचंद्रसूरि - मलधारी टीका", "उ. शांतिचंद्रजी टीका", "(विजयलक्ष्मीसूरि कृत)" */
var TITLED = '(?:सूरीश्वरजी|सूरिजी|सूरि|सूरी|सरि|गणिमहत्तर|गणिजी|गणि|ाचार्य|विजयजी|सागरजी|चंद्रजी|चन्द्रजी|जी)', WORK = '(?:टीका|वृत्ति|चूर्णि|चूर्णी|अवचूर्णि|अवचूर्णी|अवचूरि|बालावबोध|विवरण|विवृति|पंजिका|व्याख्या|भाष्य|टिप्पण|टीप्पण)';
var WHO = new RegExp('((?:उपा?\\.\\s*|पं\\.\\s*|आ\\.\\s*|मलधारी\\s+)?(?:[\\u0900-\\u0963]{2,}' + TITLED + '|[\\u0900-\\u0963]{3,}\\s+(?:गणि|सूरि))(?![\\u0900-\\u0963])(?:\\s*[-–]\\s*(?:मलधारी|मलधारि|बृहद्गच्छीय))?)\\s+(?:कृत\\s+)?(?:(?!मूल|तथा|एवं|उपरि)[\\u0900-\\u0963-]{3,}\\s+)?' + WORK), MADE = /\(((?:[^()\s]+\s+){0,3}?[^()\s]+)\s*(?:कृत|विरचित)\)/;
function of(address){
  var a = String(address || ''); if (memo[a]) return memo[a];
  var n = norm(a.split(/[,>]/)[0]), o = { work:n, layers:[], by:'', own:false, group:'', tier:'', base:'' };
  if (!n) return (memo[a] = o);
  if (OWN.test(n)){ o.tier = 'institute'; return (memo[a] = o); } if (DICT.test(n)){ o.tier = 'dictionary'; return (memo[a] = o); }
  var first = n.split(' ')[0], rest = n.slice(first.length); if (!NOT.test(n)) HAS.some(function(g){ return g[1].some(function(w){ if (first.indexOf(w) !== 0 && n.indexOf(w) !== 0) return false; o.group = g[0]; return true; }); });
  LAYER.forEach(function(L){ if (L[1].test(L[0] === 'curni' ? rest.replace(/अवचूर्ण\S*/g, '') : L[0] === 'tika' ? rest.replace(/अवचूर्णिका/g, '') : rest)) o.layers.push(L[0]); });
  /* a work that is itself a niryukti or a bhashya: ओघनिर्युक्ति, विशेषावश्यकभाष्य */
  o.base = /निर्युक्ति/.test(first) ? 'niryukti' : /भाष्य/.test(first) ? 'bhasya' : 'mula';
  /* "his own" belongs to the layer it stands before: "मूल तथा स्वोपज्ञ भाष्य तथा सिद्धसेनगणि टीका" = the author's own Bhashya, the commentary of Siddhasena */
  o.mine = []; rest.replace(/स्वोपज्ञ\s+([\u0900-\u0963]+)/g, function(x, w){ var f = LAYER.filter(function(L){ return L[1].test(w); })[0]; o.mine.push(f ? f[0] : 'tika'); }); o.own = o.mine.length > 0; var m = WHO.exec(rest) || MADE.exec(n); if (m && !/^(?:प्राचीन|पूर्वाचार्य|अज्ञात|स्वोपज्ञ)/.test(m[1])) o.by = m[1].replace(/\s*[-–]\s*मलधारि?ी?$/, ' मलधारी').trim(); else if (m) o.old = true;   /* "an old teacher": the address names nobody */
  var com = o.layers.filter(function(x){ return x !== 'mula'; }), root = o.layers.indexOf('mula') > -1 || !o.layers.length;
  /* "मूल-निर्युक्ति-भाष्य ... टीका": the commentary on these three; "मूल तथा ... टीका": both stand in the passage */
  o.only = com.length && !root ? top(o.layers) : !com.length && o.layers.length ? o.base : ''; o.tier = o.only && o.only !== 'mula' ? 'commentary' : com.length ? 'both' : o.group ? 'canon' : 'work'; if (!com.length && o.base !== 'mula') o.tier = 'commentary';
  if (!o.layers.length) o.layers = []; return (memo[a] = o);
}
/* the latest of the layers named: a tika on a niryukti is a tika */
var ORDER = ['tika', 'avacuri', 'curni', 'balavabodha', 'bhasya', 'niryukti', 'chaya', 'mula'];
function top(L){ return ORDER.filter(function(x){ return L.indexOf(x) > -1; })[0] || ''; }
var MARK = /(?:^|\n)\s*(?:[^\n॰-]{0,14}-\s*)?([\u0900-\u097f]{1,6})\s*॰\s*[-–—]/g;
function mark(s){ if (/^अव?$/.test(s)) return 'intro'; for (var i = 0; i < LAYER.length; i++) if (new RegExp('^(?:' + LAYER[i][2].source + ')$').test(s)) return LAYER[i][0]; return ''; }
/* the layer at one place of a passage. text = the whole passage as stored, at = a place in it (or the words looked for) */
function at(address, text, where){
  var o = of(address), t = String(text || ''), p = typeof where === 'number' ? where : where ? t.indexOf(where) : 0, m, last = ''; MARK.lastIndex = 0; if (p < 0) p = 0;
  while ((m = MARK.exec(t))){ if (m.index > p + 2) break; last = mark(m[1]) || last; }
  if (last) return last === 'mula' && o.base !== 'mula' ? o.base : last;
  if (o.tier === 'dictionary' || o.tier === 'institute') return ''; if (o.only) return o.only; return !o.layers.length ? (o.group ? 'mula' : '') : '';
}
/* in words, for the page and for the engine: { layer, label: "Commentary", by, group: "Anga", tier } */
function tell(address, text, where){
  var o = of(address), l = at(address, text, where), both = !l && o.tier === 'both', his = o.mine && o.mine.indexOf(l === 'intro' ? 'tika' : l || top(o.layers)) > -1, c = l && l !== 'mula' && l !== 'chaya' && l !== o.base;
  return { layer:l === 'intro' ? 'tika' : l, label:o.tier === 'dictionary' ? 'Dictionary' : o.tier === 'institute' ? 'Word analysis of the institute' : l ? NAME[l] : o.tier === 'both' ? 'Root text with commentary' : '', by:(c || both) && !his ? o.by : '', own:!!((c || both) && his), group:GROUP[o.group] || '', work:o.work, tier:o.tier === 'dictionary' || o.tier === 'institute' ? o.tier : both ? 'commentary' : l && l !== 'mula' && l !== 'chaya' ? 'commentary' : o.group ? 'canon' : 'work' };
}
/* the line for the engine: "commentary (tika) by अभयदेवसूरि on the Sthananga, an Anga of the canon" in short */
function line(address){
  var A = each(address); if (A.length > 1) return A.map(line).filter(function(x, i, L){ return x && L.indexOf(x) === i; }).join(' / '); var o = of(A[0] || address); if (!o.work) return ''; if (o.tier === 'dictionary') return 'a dictionary'; if (o.tier === 'institute') return 'the institute\'s own analysis of the word';
  var g = o.group ? 'canon: ' + GROUP[o.group] : 'not one of the 45 Agamas', c = top(o.layers.filter(function(x){ return x !== 'mula' && x !== 'chaya'; }));
  return g + '; ' + (o.only ? (o.only === 'mula' ? 'root text' : NAME[o.only].toLowerCase() + (o.mine.indexOf(o.only) > -1 ? ' by the author of the root text himself' : o.by ? ' by ' + o.by : '')) : c ? 'root text and ' + NAME[c].toLowerCase() + (o.mine.indexOf(c) > -1 ? ' by the same author' : o.by ? ' by ' + o.by : '') + ', see the marks' : o.by ? 'by ' + o.by : 'root text');
}
/* the name of the work alone: "स्थानांगसूत्र अभयदेवसूरि टीका" -> "स्थानांग" */
function title(address){ var n = of(address).work, W = n.split(' '); return NOT.test(n) ? W[0] + W[1].replace(/\d+$/, '') : W[0].replace(/(?:प्रकीर्णक)?(?:सूत्र|प्रकरण|चरित्र|चरित)?(?:म्|ं)?$/, '') || W[0]; }
/* the address in the label of a proof ("3.13 लेश्या · भगवतीसूत्र ...") */
function addr(label){ return String(label || '').replace(/^.*?(?:^|· )\d{1,2}\.\d{1,3} [^·]*· /, '').trim(); }
/* a passage that stands in several works has several addresses, divided by ";". Some are only a broken rest of a name. What is said of it must hold for all that can be read */
function each(a){ return String(a || '').split(/;(?![^(]*\))/).map(function(x){ return x.trim(); }).filter(function(x){ return x.length > 7; }); }
/* of a piece that was sent to the engine (u) and a quotation from it: whose word it is. null = nothing to say */
function unit(u, quote){
  if (!u || u.kind === 'parichay' || u.kind === 'record') return null; if (u.kind === 'kal' || u.kind === 'book') return { label:'Book of the institute', tier:'modern', layer:'', by:'', own:false, group:'', work:'' }; if (u.kind !== 'verse' || !u.label) return null;
  var whole = u.whole || u.text, p = u.at0 != null ? u.at0 + Math.max(0, u.text.indexOf(quote)) : Math.max(0, whole.indexOf(quote)), L = each(addr(u.label)).map(function(a){ return tell(a, whole, p); }), t = L.length ? Object.assign({}, L[0]) : tell(u.addr || '', whole, p);
  L.slice(1).forEach(function(y){ ['label', 'by', 'group', 'own'].forEach(function(k){ if (y[k] !== t[k]) t[k] = k === 'own' ? false : ''; }); if (y.tier !== t.tier) t.tier = 'work'; }); return t.label || t.group ? t : null;
}
/* the small line under a quotation: "Commentary · अभयदेवसूरि · Anga" */
function tag(t){
  if (!t || !(t.label || t.group) || typeof document === 'undefined') return null; var T = function(s){ return G.ggI18n && ggI18n.t ? ggI18n.t(s) : s; }, e = document.createElement('span'); e.className = 'm-lay m-lay-' + t.tier;
  function add(x, own){ if (!x) return; if (e.firstChild) e.appendChild(document.createTextNode(' · ')); var s = document.createElement('span'); s.textContent = own ? T(x) : x; s.setAttribute(own ? 'data-i18n-own' : 'data-no-i18n', ''); if (!own) s.className = 'dev'; e.appendChild(s); }
  add(t.label, true); add(t.own ? 'by the author of the root text' : '', true); add(t.by, false); add(t.group, true); return e;
}
/* for the filters of Browse: the layers that an address names (an Agama without one = its root text), and its commentator. Nothing named = nothing said */
function parts(a){ var o = of(a); return { layers:o.tier === 'dictionary' ? ['dictionary'] : o.tier === 'institute' ? ['institute'] : o.layers.length ? o.layers : o.base !== 'mula' ? [o.base] : o.group ? ['mula'] : [], by:o.by.replace(/ मलधारी$/, '').replace(/^(?:उपा?\.|पं\.|आ\.|मलधारी)\s*/, '').replace(/सूरि(?:जी|श्वरजी)$|सूरीश्वरजी$/, 'सूरि') }; }
NAME.dictionary = 'Dictionary'; NAME.institute = 'Word analysis of the institute';
G.ggLayer = { parts:parts, title:title, addr:addr, each:each, unit:unit, tag:tag,  of:of, at:at, tell:tell, line:line, top:top, names:NAME, groups:GROUP, canon:HAS, same:SAME, norm:norm };
})(typeof window !== 'undefined' ? window : globalThis);
