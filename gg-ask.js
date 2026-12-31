/* v44.23 ONE QUESTION, ANSWERED FROM THE PRODUCT IT IS PUT TO (owner's word of 31 Dec 2026), on ask.html, loaded after gg-kal.js and gg-books.js and before gg-care.js.
     ask.html?in=<product>&ask=...   answers only from that product's own sources (products.js, "ask": which sources they are);
     ask.html?ask=...              the search bar above the product cards: all products together, every quotation with the name of its product.
   The Arya Yug Vishay Kosh by itself is asked on its own page (achaurya.html), which looks into nothing but the Kosh.
   How: 1. read() - one small call: the question in plain English, its Jain terms with their spellings, the works and persons it names;
        2. the search of each source (all of them existed before: the Kosh's verse and meaning search, gg-kal.js, gg-books.js; the three directories by name, here);
        3. ggKal.checked() - one answer from all pieces found; a point is shown only with a proof found word for word in them (groundCheck in kosh.js).
   Questions and answers stay on the page as a conversation (v44.24). The one before is given to step 1, so that "and why?" is understood. Conversations are kept in
   this browser only ("gg.asks", at most 40; not while "Saving" is off), apart from those of the Kosh's own page ("gg.chats"): each belongs to the product it was held with. */
(function(){
'use strict';
var W = window, D = document;
if (typeof askAI !== 'function' || typeof groundCheck !== 'function' || !W.ggKal || !W.ggBooks || typeof PRODUCTS === 'undefined') return;
var P = W.GG_ASK_IN, ALL = !P, FROM = ALL ? [].concat.apply([], PRODUCTS.map(function(p){ return p.shelf === 'volume' ? [] : (p.ask && p.ask.from) || []; })) : P.ask.from,   /* the books of Volume 1 are all in "kal" */
   prev = null, busy = false;
W.GG_FROM = FROM.filter(function(x){ return x === 'kal' || x === 'KFC' || /^[A-Z]+\d+$/.test(x); });
/* letters of text one question may send: the server cuts a message at 40,000 */
var ROOM = ALL ? { kosh:12000, kal:8000, books:9000, dirs:4500 } : { kosh:0, kal:14000, books:14000, dirs:9000 };
function T(s){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; }
function el(tag, cls, text){ var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function product(src){ return P || PRODUCTS.filter(function(p){ return p.ask && p.ask.from.indexOf(src) > -1; })[0]; }
function own(text){ var b = push('ai', text); chat.pop(); b.querySelector('.m-who').textContent = T(ALL ? 'All products' : P.latin); return ggOwnWords(b); }

/* ---------- 1. what is asked ---------- */
async function read(q){
  var sys = [
    'You prepare a question for a search in the books of Gitarth Ganga, a Jain scriptural research institute. You do not answer it. The question may be in any language: English, Hindi, Gujarati, Russian, German, Arabic, Malay or another, or in Hindi or Gujarati words written in Latin letters, with loose spelling.',
    talk(100) ? 'THE WHOLE CONVERSATION SO FAR, oldest first:\n' + talk(9000) + '\nEND OF THE CONVERSATION. The message below is the reader\'s next one. Read it in the light of the whole conversation: it may go on from any part of it, doubt it, change it, or ask for more. Then "restated" is the complete question with every "it", "this" or "why" filled in, and "concepts", "forms" and "terms" are what would lead to the chapter where THAT is answered, not again to what was already shown. When the message begins something new, leave the conversation out.' : '',
    'Reply with JSON only: {"restated":"...","concepts":["..."],"forms":[["..."]],"terms":["..."],"works":["..."],"persons":["..."],"kind":"what","parts":[],"look":null,"asks":[],"to":"","lang":"English","respect":"ok"}',
    '- "restated": the question in one plain, complete English sentence, with nothing added.',
    '- "kind": what sort of answer it needs. "differ": it asks for the difference between two to four things, or what each of them is as against the others. "why": a reason. "article": material for an article, an essay or a thesis, or a claim to be established with texts and arguments. "talk": no question about the texts at all: a greeting, thanks, small talk, or about this assistant or website. "again": the last answer is wanted once more in another form: simpler, shorter, explained, or in another language, with nothing new asked; "to" is then the English name of the language wanted, else "". "unclear": it cannot be understood even with the conversation. "what": anything else.',
    '- "asks": only when the message holds 2 to 4 separate questions that each need an answer of their own: these questions, each complete by itself, in the language of the message. One question with several parts, a comparison, or a question with its background is ONE question: then [].',
    W.ggDesk && ggDesk.heads().length ? '- "look": only when the reader wants to be GIVEN what the dictionary of subjects RECORDS on a thing: its scriptural passages or references, its definition, the derivation of the word, its synonyms, its marks; for the thing, for each of its kinds, or only from one scripture. Then {"of":[["..."]],"heads":[],"each":false,"granth":""}. "of": 1 to 4 things; for each a list of 1 to 4 names in Devanagari: first the technical Sanskrit term of the scriptures, never only the everyday word, then other technical terms for the same thing. "heads": the kinds of passage that are wanted, only from this list, or [] for all: ' + ggDesk.heads().join(', ') + '. "each": true when it is wanted for every kind of the thing. "granth": the scripture named, in Devanagari, or "". When the reader asks for a reason, a judgement, a comparison, a proof of a claim, a rule for a case, or what something is, that is no "look": null.' : '',
    '- "parts": only for "differ": the 2 to 4 things, each by its short name in Latin letters, in the order of the question; then "concepts" are exactly these, in the same order, each with its term. Otherwise [].',
    '- "concepts": 1 to 4 Jain concepts it turns on, each with its Sanskrit or Prakrit term in brackets, in the form "English words (term)".',
    '- "forms": for each concept, in the same order, 3 to 6 spellings the books could use: Devanagari Sanskrit, Prakrit, Hindi, and Gujarati script.',
    '- "terms": 3 to 6 further search words in Gujarati and Devanagari script.',
    '- "works": only when the question is about a named text as a book (its author, date, commentaries, editions, publishers): the name of that text, first in Devanagari, then in other spellings. Otherwise [].',
    '- "persons": only when it names an author, commentator, editor or publisher: that name, first in Devanagari without titles, then in other spellings. Otherwise [].',
    '- "lang": the English name of the language the question is written in, such as "English", "Hindi", "Gujarati", "Russian", "German", "Arabic" or "Malay". Hindi or Gujarati words in Latin letters: "English".',
    '- "respect": "decline" for a request meant to insult or mock a tradition, a community or a Maharaj Saheb (a monk, nun, acharya or other Jain teacher), or one that asks or claims that a Maharaj Saheb said something bad about Jainism; a question in good faith is "ok", also a hard one.'
  ].filter(Boolean).join('\n');
  var run = groundStart(), out = { restated:'', concepts:[], forms:[], terms:[], works:[], persons:[], subs:[] };
  run.wait = own(T('Reading your question…')); run.wait.querySelector('.m-body').classList.add('m-wait');
  try {
    var h = { 'Content-Type':'application/json' }, end = AI.proxy || AI.url, models = null;
    if (AI.proxy){ h['X-GG-Visitor'] = visitorId(); if (W.GG_ACCESS) h['X-GG-Access'] = W.GG_ACCESS; } else { h['Authorization'] = 'Bearer ' + AI.key; models = await candidateModels(); }
    var r = await groundCall(end, h, AI.proxy ? 'min' : models[0], [{ role:'system', content:sys }, { role:'user', content:q }], 700, 30000, run, AI.proxy ? { level:'min', attempt:0, kind:'route' } : null);
    var o = JSON.parse(r.text.slice(r.text.indexOf('{'), r.text.lastIndexOf('}') + 1));
    ['concepts', 'terms', 'works', 'persons'].forEach(function(k){ if (Array.isArray(o[k])) out[k] = o[k].map(String).filter(function(x){ return x.trim(); }).slice(0, 8); });
    if (Array.isArray(o.forms)) out.forms = o.forms.map(function(f){ return Array.isArray(f) ? f.map(String).slice(0, 8) : [String(f)]; });
    out.restated = String(o.restated || '').slice(0, 600); out.respect = o.respect; out.lang = o.lang;
    out.kind = /^(differ|why|article|talk|again|unclear)$/.test(o.kind) ? o.kind : 'what'; out.look = o.look && typeof o.look === 'object' ? o.look : null; out.to = String(o.to || ''); out.read = true;
    out.asks = Array.isArray(o.asks) ? o.asks.map(function(x){ return String(x).trim(); }).filter(function(x){ return x.length > 5; }).slice(0, 4) : []; if (out.kind === 'differ' && Array.isArray(o.parts)) out.parts = o.parts.map(function(x){ return String(x).trim().slice(0, 60); }).filter(Boolean).slice(0, 4);
    if (!out.parts || out.parts.length < 2){ out.parts = null; if (out.kind === 'differ') out.kind = 'what'; }
  } catch (e){
    if (/^(badkey|ratelimited|levellimit|forbidden|access|nocredit)$/.test(e && e.message)) out.fatal = e;   /* anything else: the search goes on with the question as typed */
  } finally { run.done(); }
  out.stopped = run.stopped; return out;
}

/* ---------- 2. the sources ---------- */
function cut(t, q, max){ t = String(t || '').trim(); if (t.length <= max) return t; var ps = passageParts(t, max); return ps[bestParts(ps, q, 1)[0]]; }
async function fromKosh(q, rt, m2, room){
  var units = [], size = 0, room = room || ROOM.kosh, seen = {}, words = q + ' ' + rt.restated + ' ' + rt.forms.concat([rt.terms]).map(function(f){ return f.join(' '); }).join(' ');
  function add(t, s, max){
    if (!s || typeof s.s !== 'string' || s.t === 'परिचय') return; var x = cut(s.s, words, max), k = t.no + x.slice(0, 80);
    if (seen[k] || size + x.length > room) return; seen[k] = 1; size += x.length;
    units.push({ kind:'verse', src:'kosh', no:t.no, v:t.v, label:t.no + ' ' + t.dev + ((s.g && s.g.length) ? ' · ' + s.g.join('; ') : ''), type:s.t, text:x });
  }
  /* the sub-subjects nearest to the question, and those it names, with their first passages (स्वरूप); then the verses found across the whole Kosh */
  var nos = []; retrieve(q, 2); (S.rankAll || []).filter(function(x){ return x.named; }).slice(0, 3).forEach(function(x){ nos.push(x.e.no); });
  ggMeaningSubs(m2 || await ggMeaning(q), 3).forEach(function(n){ if (nos.indexOf(n) < 0) nos.push(n); });
  var ts = nos.slice(0, 4).map(function(n){ return entryRec(KN_BY[n]); }).filter(Boolean);
  try { await ggEnsurePassages(ts); } catch (e){}
  (rt.best || []).forEach(function(h){ var t = byNo(h.no); if (t) add(t, t.sc[h.i], 1100); });   /* v44.46: the passages that list the kinds asked for */
  ts.forEach(function(t){ t = byNo(t.no) || t; leadPassages(t).forEach(function(s){ add(t, s, 1100); }); });
  var hits = []; try { hits = await ggVerseHits(rt); } catch (e2){ console.warn('[Kosh] verse search', e2); }
  hits.forEach(function(h){ var t = byNo(h.no); add(t || { no:h.no, dev:h.dev, v:+h.no.split('.')[0] }, t && t.sc && t.sc[h.i], 1100); });
  return units;
}
/* the book's own pointers of a piece, told to the engine beside the piece (never part of its text, so never quotable) */
function pointers(d, i){
  return d.hooks[i].slice(0, 8).map(function(h){ return (h.length === 6 ? '[' + h[2] + ']' : '"' + h[2] + '"') + ' leads to ' + (h.length === 4 ? 'that remark' : ggKal.where(d, d.pieces[h[3]]) + ': "' + d.pieces[h[3]][4].slice(h[4] && h.length === 6 ? h[4] : 0).slice(0, 50) + '..."'); }).join('; ');
}
var REMARK = null;   /* the remark behind a hook that was pressed: { q, n } */
/* v44.38 READING ON: the question at the end of an answer was pressed: { q, at: the piece that answers it, seen: the quotations already read } */
var MORE = null;
/* v44.39 (owner's word): a typed or changed question goes to the AI with the whole conversation, so that it finds the right chapter. The newest is kept when it is long */
function talk(max){
  var L = ((now && now.msgs) || []).map(function(m){ var v = m.v, t = 'Reader: ' + (m.rq && m.rq !== m.q ? m.q + ' (' + m.rq + ')' : m.q) + (m.all ? '\n' + ggAll.facts(m.all, 900).split('\n')[0].replace(/^- /, '') : '') + (m.look ? '\n' + ggDesk.text(m.look).slice(0, 700) : ''); if (!v) return (m.all || m.look) && !m.none ? t : t + '\nAnswer: none was found.';
    var a = (v.base ? v.base.direct || v.base.points.map(function(p){ return p.text; }).join(' ') : v.direct || v.points.map(function(p){ return p.text; }).join(' ')).slice(0, 700), f = []; v.points.forEach(function(p){ p.proofs.forEach(function(x){ if (f.indexOf(x.link.t) < 0) f.push(x.link.t); }); });
    return t + '\nAnswer: ' + a + (f.length ? ' [from: ' + f.slice(0, 5).join('; ').slice(0, 300) + ']' : ''); });
  if (WAS) L.push('Reader first wrote, and has now changed it: ' + WAS);
  /* v44.45: too long: the oldest turns keep their question and the first words of the answer, so that nothing that was asked is forgotten */
  for (var i = 0; i < L.length - 2 && L.join('\n').length > max; i++) L[i] = L[i].replace(/\nAnswer: ([\s\S]{0,120})[\s\S]*$/, '\nAnswer: $1...').slice(0, 400);
  while (L.length > 1 && L.join('\n').length > max) L.shift(); return L.join('\n').slice(-max);
}
var FIND = null;   /* v44.45: what was counted for the question being answered (gg-all.js) */
var DK = null;     /* v44.47: what was looked up for it (gg-desk.js) */
W.GG_DESK_FROM = FROM; W.GG_DESK_EG = ALL ? null : (P.ask.eg || []).concat('What does this book hold?');
/* v44.47: WHAT A BOOK HOLDS: its own headings, for a page that answers from one book. PART = the part that is asked about: { head, units, of }; HOLDS = the list was shown */
var PART = null, HOLDS = null, TOCS = null;
function top0(h){ return String(h || '').split(' · ')[0].trim(); }
async function tocs(){
  if (TOCS || ALL) return TOCS || []; var out = [];
  for (var i = 0; i < FROM.length; i++){ var s = FROM[i], m = /^K(\d{3}|FC)$/.exec(s), L = [], at = {};
    if (s === 'kal'){ var d0 = await ggKal.load(); Object.keys(d0.books).forEach(function(k){ var pr = PRODUCTS.filter(function(x){ return x.ask && x.ask.from.length === 1 && x.ask.from[0] === 'K' + k; })[0]; if (pr) L.push([d0.books[k], '', 1, 'ask.html?in=' + pr.id]); }); out.push({ src:s, list:L }); }
    else if (m){ var d = await ggKal.load(); d.pieces.forEach(function(p){ var t = top0(p[2]); if (p[0] !== m[1] || !t) return; if (!at[t]) L.push(at[t] = [t, p[1], 0]); at[t][2]++; }); out.push({ src:s, list:L }); }
    else if (/^[A-Z]+\d+$/.test(s)){ var r = await ggAll.post({ contents:s }); if (r && r.ok) out.push({ src:s, list:r.contents }); } }
  return (TOCS = out);
}
async function partOf(q){
  var B = await tocs();
  for (var i = 0; i < B.length; i++){ var s = B[i].src, h = s === 'kal' ? [] : ggDesk.part(q, B[i].list); if (!h.length) continue;
    if (/^K(\d{3}|FC)$/.test(s)){ var d = await ggKal.load(), ix = []; d.pieces.forEach(function(p, j){ if (p[0] === s.slice(1) && h.indexOf(top0(p[2])) > -1) ix.push(j); }); var size = ix.reduce(function(n, j){ return n + d.pieces[j][4].length; }, 0), k = size > 14000 ? Math.max(1, Math.floor(ix.length * 14000 / size * .9)) : ix.length, U = [], n = 0;
      for (var z = 0; z < k; z++){ var j2 = ix[Math.floor(z * ix.length / k)]; if ((n += d.pieces[j2][4].length) < 17000) U.push(kalUnit(d, j2)); } if (U.length) return { head:h.join(' / '), units:U, of:ix.length }; }
    else { var R = (await Promise.all(h.map(function(x){ return ggAll.post({ contents:s, head:x }); }))).filter(function(r){ return r && r.ok && r.pieces.length; }), bk = {}, un = [], of = 0, sz = 0; R.forEach(function(r){ bk[s] = r.book; of += r.of; un = un.concat(r.pieces); }); un = un.filter(function(p){ return (sz += p[3].length) < 20000; }); if (un.length) return { head:h.join(' / '), of:of, units:ggBooks.units(bk, un) }; } }
  return null;
}
function askPart(h){ askThis(T('What does the book say under “{x}”?').replace('{x}', h)); }
/* the sub-subjects of the Kosh that the last answer was about: for "and the synonyms?" */
function spoken(){
  var m = now && now.msgs[now.msgs.length - 1], n = {}, L; if (!m) return []; if (m.look && m.look.subs && m.look.subs.length) return m.look.subs;
  if (m.v) m.v.points.forEach(function(p){ p.proofs.forEach(function(x){ var k = /#browse\/\d+\/(\d+\.\d+)$/.exec(x.link.href); if (k) n[k[1]] = (n[k[1]] || 0) + 1; }); });
  L = Object.keys(n).sort(function(a, b){ return n[b] - n[a]; }); return L.slice(0, L.length > 1 && n[L[1]] === n[L[0]] ? 2 : 1);
}
function asUnit(h){ var t = byNo(h.no); return { kind:'verse', src:'kosh', no:h.no, v:+h.no.split('.')[0], label:h.no + ' ' + h.dev + (h.g ? ' · ' + h.g : ''), type:h.type, text:h.text.length > 1100 ? ggKal.toEnd(h.text.slice(0, 1000), h.text) : h.text }; }
var EDIT = null, WAS = '';   /* a question that is being changed: its place in the conversation; and its old words */
function onward(q){ return MORE && (MORE.q === q || MORE.q === said(q)) ? MORE : null; }
async function forced(q, m){
  var a = m && m.at; if (!a) return []; if (a.unit) return [a.unit];
  try { var d = await ggKal.load(), p = d.pieces[a.ix]; if (!p || HN(p[4]).slice(0, 40) !== a.h) return [];
    var rm = d.remarks[p[0] + ':' + p[1]], L = [a.ix]; for (var i = a.ix + 1; a.on && i < d.pieces.length && L.length < 6; i++){ var y = d.pieces[i]; if (y[0] !== p[0] || !(y[1] === p[1] || (rm && d.remarks[y[0] + ':' + y[1]] === rm))) break; L.push(i); }   /* a question of the book: its answer follows it */
    return L.map(function(i){ return kalUnit(d, i); }); } catch (e){ return []; }
}
function kalUnit(d, i){ var p = d.pieces[i]; return { kind:'kal', src:'kal', label:ggKal.where(d, p), head:(d.remarks[p[0] + ':' + p[1]] ? 'Analytical remark no. ' + d.remarks[p[0] + ':' + p[1]] + ' · ' : '') + p[2], type:p[3], text:p[4], piece:p, points:d.hooks[i] ? pointers(d, i) : '' }; }
async function fromKal(q, rt, more, quiet){
  var h; try { h = await ggKal.find(q, rt, quiet ? (more && more.remark) || 0 : REMARK && (REMARK.q === q || REMARK.q === said(q)) ? REMARK.n : 0); } catch (e){ console.info('[Kosh] Aagam Kalanidhan not searched: ' + (e && e.message)); return []; }
  var d = await ggKal.load(), size = 0;
  if (ALL && !(h.strong || h.mean >= d.settings.meanElse)) return [];   /* all products: only when something is near enough */
  return h.ids.map(function(i){ return kalUnit(d, i); }).filter(function(u){ return (size += u.text.length) <= ROOM.kal; });
}
/* the three directories: records whose work AND person carry the names in the question, in any script (gg-match.js) */
var DIRS = {
  'aagam-suchi':{ file:'aagam-data.js', list:'AAGAM', work:['a', 'nm'], person:['ed', 'pu'], text:function(r){ return [['Text', r.a], ['Title', r.nm], ['Editor', r.ed], ['Publisher', r.pu], ['Year', r.y ? 'V.S. ' + r.y : ''], ['Pages', r.pg]]; } },
  'kruti-suchi':{ file:'kruti-data.js', list:'KRUTI', work:['a'], person:['au'], text:function(r){ return [['Text', r.a], ['Kind of work', r.t + (r.te ? ' / ' + r.te : '')], ['Author', r.au], ['Date', r.d], ['Language', (r.l || []).join(', ')], ['Form', (r.f || []).join(', ')], ['Extent', r.sz], ['Printed editions recorded', (r.pb || []).length || '']]; } },
  'jain-kruti-parivarik-kosh':{ file:'pariv-data.js', list:'PARIV', work:['w', 'nm'], person:['au'], text:function(r){ return [['Work', r.w], ['Kind of work', r.t], ['Name', r.nm], ['Author', r.au], ['Language', (r.l || []).join(', ')], ['Details', String(r.sv || '').slice(0, 300)]]; } }
};
function loadDir(id){
  var d = DIRS[id]; if (W[d.list]) return Promise.resolve(true);
  return d.wait || (d.wait = new Promise(function(res){ var s = D.createElement('script'); s.src = d.file + STAMP; s.onload = function(){ res(true); }; s.onerror = function(){ d.wait = null; res(false); }; D.head.appendChild(s); }));
}
var STAMP = '?v=v44.47-2026-12-31', KEYS = {};
/* one name without its ending (सूत्र, sutra), so that "निशीथसूत्र", "निशीथ" and "Nishith Sutra" meet */
function nameKey(s){ return ggMatch.loose(s).replace(/\b(sutram|sutra|sutr|sut|suri|surisvarji|ji|maharaj|muni|acarya)\b/g, ' ').replace(/\s+/g, '').replace(/(sutram|sutra|suri)$/, ''); }
async function fromDirs(rt){
  var W1 = rt.works.map(nameKey).filter(function(k){ return k.length >= 4; }), P1 = rt.persons.map(nameKey).filter(function(k){ return k.length >= 4; }), out = { units:[], found:[] };
  if (!W1.length && !P1.length) return out;
  var ids = FROM.filter(function(x){ return DIRS[x]; }), each = Math.floor(ROOM.dirs / (ids.length || 1));
  await Promise.all(ids.map(loadDir));
  ids.forEach(function(id){
    var d = DIRS[id], L = W[d.list]; if (!L) return;
    var K = KEYS[id] || (KEYS[id] = L.map(function(r){ function k(fs){ return fs.map(function(f){ return ggMatch.loose(r[f]).replace(/\s+/g, ''); }).join('|'); } return [k(d.work), k(d.person)]; }));
    function on(names, x){ return !names.length || names.some(function(n){ return x.indexOf(n) > -1; }); }
    var hit = L.filter(function(r, i){ return on(W1, K[i][0]) && on(P1, K[i][1]); }); if (!hit.length) return;
    out.found.push({ id:id, n:hit.length, q:(rt.works[0] || rt.persons[0]) });
    var size = 0;
    hit.forEach(function(r){
      var t = d.text(r).filter(function(x){ return x[1]; }).map(function(x){ return x[0] + ': ' + String(x[1]).replace(/\s+/g, ' ').trim(); }).join(' · ');
      if (size + t.length > each) return; size += t.length;
      out.units.push({ kind:'record', src:id, label:product(id).latin + ' no. ' + r.n, type:'', text:t, n:r.n });
    });
  });
  return out;
}

/* v44.45: the records of the directories of this page that carry every word that is counted, in the name of the work or of the person */
async function records(typed, words){
  var ids = FROM.filter(function(x){ return DIRS[x]; }), out = {}; if (!ids.length) return out; await Promise.all(ids.map(loadDir));
  var L = typed.map(function(w, i){ return [w].concat(words[i] || []).map(nameKey).filter(function(k){ return k.length >= 4; }); }); if (!L.length || L.some(function(k){ return !k.length; })) return out;
  ids.forEach(function(id){ var d = DIRS[id], R = W[d.list]; if (!R) return; out[id] = R.filter(function(r){ var t = d.work.concat(d.person).map(function(f){ return ggMatch.loose(r[f]).replace(/\s+/g, ''); }).join('|'); return L.every(function(k){ return k.some(function(z){ return t.indexOf(z) > -1; }); }); }).length; });
  return out;
}
/* the same "how many" question, answered and checked before: in this conversation, else in another one with this product */
function same(q){ var k = ggAll.qkey(said(q)), L = [].concat.apply([], kept().filter(function(c){ return c.in === HERE; }).map(function(c){ return c.msgs; })).concat((now && now.msgs) || []); return L.filter(function(m){ return m.v && m.all && !m.on && ggAll.qkey(m.q) === k; }).pop() || null; }
/* everything that is sent for a question; also used by the scholars' test page (gg-tests.js) */
/* v44.41: a question about the difference between several things looks for each of them by itself. Found together, the pieces of the one that is nearest took all the room */
async function eachPart(rt){
  var L = rt.parts, n = L.length, M = await Promise.all(L.map(function(p, i){ return ggMeaning(rt.concepts[i] || p); })), out = [];
  for (var i = 0; i < n; i++){
    var r1 = { restated:rt.concepts[i] || L[i], concepts:[rt.concepts[i] || L[i]], forms:rt.forms[i] ? [rt.forms[i]] : [], terms:[], works:[], persons:[] }, B = null, U = [];
    if (FROM.indexOf('kosh') > -1) U = U.concat(await fromKosh(L[i], r1, M[i], ROOM.kosh * .8 / n));
    if (FROM.some(function(x){ return x === 'kal' || /^K(\d{3}|FC)$/.test(x); })){ var s = 0; U = U.concat((await fromKal(L[i], r1, null, true)).filter(function(u){ return (s += u.text.length) <= ROOM.kal * .7 / n; })); }
    B = ggBooks.pieces(M[i], null, ROOM.books * .7 / n); if (B && (!ALL || B.enough)) U = U.concat(B.units);
    out.push(U);
  }
  var mix = []; for (var k = 0; out.some(function(U){ return U[k]; }); k++) out.forEach(function(U){ if (U[k]) mix.push(U[k]); });   /* one of each in turn, so that a cut at the end takes from all alike */
  return mix;
}
async function gather(q, rt, quiet){
  var parts = rt.parts && !quiet ? await eachPart(rt) : [];
  var more = quiet || onward(q);
  var second = (rt.restated && rt.restated !== q) ? ggMeaning([rt.restated].concat(rt.concepts).join('. ')) : Promise.resolve(null), two = await Promise.all([ggMeaning(q), second]);
  var got = await Promise.all([FROM.indexOf('kosh') > -1 ? fromKosh(q, rt, two[1]) : [], FROM.some(function(x){ return x === 'kal' || /^K(\d{3}|FC)$/.test(x); }) ? fromKal(q, rt, more, !!quiet) : [], fromDirs(rt)]);
  var B = ggBooks.pieces(two[0], two[1], ROOM.books), dirs = got[2], units = dirs.units.concat(got[0], got[1], (B && (!ALL || B.enough)) ? B.units : []);
  if (parts.length){ var had = {}, sum = 0; units = dirs.units.concat(parts, units.slice(dirs.units.length)).filter(function(u){ var k = HN(u.text).slice(0, 200); if (had[k] || sum + u.text.length > 27000) return false; had[k] = 1; sum += u.text.length; return true; }); }
  /* v44.45: a count of kinds: pages of Aagam Kalanidhan that hold the word itself are among the pieces, in the order of the book */
  if (FIND && !quiet && FIND.pages.some(function(p){ return /^K(\d{3}|FC)$/.test(p[0]); })) try { var dk = await ggKal.load(), pg = {}, room = 5000; FIND.pages.forEach(function(p){ pg[p[0].slice(1) + ':' + p[1]] = 1; });
    var wd = [].concat.apply([], FIND.words); dk.pieces.forEach(function(p, i){ if (!pg[p[0] + ':' + p[1]] || p[4].length > room || got[1].some(function(u){ return u.text === p[4]; }) || !wd.some(function(w){ return ggToDev(p[4]).indexOf(w) > -1; })) return; room -= p[4].length; units.push(kalUnit(dk, i)); }); } catch (e){}
  var F = await forced(q, more); if (F.length) units = F.concat(units.filter(function(u){ return !F.some(function(f){ return f.text === u.text; }); }));
  while (units.length > 1 && prompt(units, dirs.found, 'Gujarati', '', more, F.length, '', rt).length > 39000){   /* the server cuts a message at 40,000: the source with most pieces gives up its last one */
    var n = {}, most = ''; units.forEach(function(u){ var k = product(u.src).id; n[k] = (n[k] || 0) + 1; if (!most || n[k] > n[most]) most = k; });
    for (var z = units.length - 1; z > 0 && product(units[z].src).id !== most; z--); units.splice(z, 1);
  }
  return { lead:F.length, units:units, dirs:dirs, meaning:!!(two[0] || two[1]) };
}

/* ---------- 3. the answer ---------- */
/* v44.41 (owner's word: "the instructions should depend on question"): what is asked decides how the answer is built, who reads decides how far it goes */
var KIND = {
  differ:function(rt){ return '- THE QUESTION ASKS FOR THE DIFFERENCE between ' + rt.parts.map(function(p, i){ return (i + 1) + '. ' + p; }).join('; ') + '. Give for EACH of them, in this order, at least one point whose proof states what that one is by itself: its definition, or the mark by which it is known. Add "part": its number to that point. Then, when a piece itself sets them against each other or says how their results differ, a point for that with "part":0. A passage about one of them never proves what another is. "direct" says what separates them. When no piece says what one of them is, "gaps" names it.'; },
  why:function(){ return '- THE QUESTION ASKS FOR A REASON. Give the reason itself first; then each condition or step of the reasoning that the pieces give, one to a point, so that a reader can follow it from beginning to end. When the pieces give more than one reason, give each.'; },
  article:function(){ return '- THE READER GATHERS MATERIAL FOR AN ARTICLE. Give 4 to 6 points, each another side of the matter: the definition; the kinds; the cases that come nearest to those the reader names; the ground or reason; and what limits the claim or stands against it. The reader\'s claim is not to be taken as proved: where the pieces do not carry it, say so in "gaps". Add "analysis": two to five sentences of your own reasoning that apply these principles to what the reader asks. It is shown apart, as yours: no quotation, no name of a scripture and no verse number in it.'; }
};
var READER = {
  student:'- THE READER IS A STUDENT: 1 to 3 points. Of the passages that answer, take the plainest.',
  teacher:'- THE READER IS A TEACHER: 2 to 4 points, in the order in which the matter is best explained.',
  researcher:'- THE READER IS A RESEARCHER: be thorough. When the pieces hold it, give 3 to 6 points: beside the main statement also its kinds, conditions, exceptions and what other passages add, each with its own proof. Never pad: a point that brings nothing new is left out.'
};
function prompt(units, found, lang, why, more, lead, full, rt, ids){
  var kind = rt && !more && KIND[rt.kind] ? KIND[rt.kind](rt) : '', who = W.ggSum && ggSum.role ? READER[ggSum.role()] : '';
  return [
    'You answer a question for Gitarth Ganga, a Jain scriptural research institute of the Śvetāmbara Mūrtipūjaka tradition, ONLY from the pieces below' + (ALL ? ', which come from several of its products' : ', which come from its product ' + P.latin) + '. Each piece has its label in square brackets.',
    'RULES',
    '- Use only these pieces: no outside knowledge. No exception, reason, number or claim that they do not state.',
    '- Many pieces were found by a search and have nothing to do with the question: leave those out. Use the ones that answer it' + (ALL ? ', whichever product they are from; when several products speak to it, use each' : '') + '.',
    '- If no piece answers the question, reply exactly: {"fit":"none","covered":false,"points":[]}. Being near the topic is not enough. Never fill the answer with other facts.',
    '- If the question is about a modern matter that the pieces do not name, but they state the principle it turns on, answer with "fit":"analogy", say which principle it is, and claim no more.',
    '- Write "direct", "text", "differs" and "gaps" in ' + lang + '.' + (lang === 'English' ? ' Pure, correct English, also when the question is in Hindi or Gujarati words written in Latin letters. A Jain term may stand, with its meaning beside it.' : ''),
    '- Keep apart what a book says by itself and what it quotes from a scripture: name the scripture only where the piece names it. "સાહેબજી" is the speaker of a discourse and "સભા" a listener: a listener\'s words are a question, never the teaching.',
    '- Every point must give what is ASKED, not only speak of the same thing. When the question asks WHY something is so, only the reason answers it: a piece that merely says again that it is so, or uses it to explain something else, is no answer. Give each point a "role": "answer" (its proof itself gives what was asked, or a needed part of it), "repeats" (its proof only states what the question already takes for granted) or "background". Only "answer" is shown. One good point is better than two of which one repeats. A passage that only asks a question, or only sends the reader to a remark or page, is never a point: give what stands THERE instead.',
    '- THE BOOK\'S OWN POINTERS: a mark in a piece, such as [M3], [A], [4] or [८], or "see Analytical remark no. 2", leads to another piece, named after it under POINTERS. Those pieces are given too. When a piece that answers carries one, read what it leads to: a remark that carries the reason further is a further point; an M note (મતાંતર) is another opinion and goes into "differs", with the text that holds it. Never quote a POINTERS line.',
    W.ggRules ? ggRules() : '',
    DK && !more ? ggDesk.facts(DK) : '',
    PART && !more ? '- THE READER ASKS ABOUT ONE PART OF THE BOOK, "' + PART.head.slice(0, 200) + '". Every piece below is from it' + (PART.of > PART.units.length ? ', ' + PART.units.length + ' of its ' + PART.of + ' pieces, spread evenly from its beginning to its end: give the thread, and say in "gaps" that not every detail is covered' : '') + '. When the question is general, say what this part is about and give its main steps in their order, each a point with its proof.' : '',
    HOLDS && !more ? '- THE CONTENTS OF THE BOOK stand above your answer already: ' + HOLDS.map(function(b){ return b.list.map(function(x){ return x[0]; }).join('; '); }).join('; ').slice(0, 3000) + '. Do not write them out again. Say from the pieces what the book is about, for whom it is and how it is built.' : '',
    more && more.make ? '' : FIND && !ids ? ggAll.facts(FIND, 3000) : FIND ? ggAll.facts(FIND, 1200) : '',
    '- Where a piece speaks of another religion, its followers or its teachers, say plainly that this is the book\'s own view, keep to its reasoning, and pass on no word of contempt.',
    '- A remedy, a medicine, a mantra, an omen or a fast is what an old text records. Say so, and never put it as advice.',
    '- A piece marked TABLE has each row written out: "row — column: value". In other table rows the cells are divided by |; the sign > means "the same as the cell to the left" and " means "the same as the cell above". ज./જ. = least, उ./ઉ. = most.',
    found.length ? '- The directory records below are only the first of those found. In all: ' + found.map(function(f){ return product(f.id).latin + ' ' + f.n; }).join(', ') + '. Never count the records yourself.' : '',
    ids ? '- Every sentence of the pieces has a number, such as #3.2. "points": 1 to 4, each "text" one to three sentences that say only what its proofs say. "proof": the NUMBERS of the one or two sentences that prove it, never their words. The page puts the sentence in.' :
    '- "points": 1 to 6, each "text" one to four sentences that say only what its proofs say. "proof": 1 to 2 exact copies, letter for letter, of 20 to 250 characters from ONE line of ONE piece, whole sentences where possible and never without the words that hold the conclusion; leave marks such as [3] as they stand. A point whose proof is not found word for word is deleted.',
    kind, who,
    '- "direct": one to three sentences that answer the question and say only what the points prove. The quotation is shown right below it, so never copy it: say it shorter and simpler, as to a student. Its FIRST sentence is the answer itself, complete, and never begins with a word like "moreover" or "therefore". "differs": another opinion the pieces record, with whose it is, or "". "gaps": what is asked and not answered here, or "". When the question names a circumstance of which no piece speaks (a motive, a situation, a time, a person), do not answer as if they did: "fit" is "partial" and "gaps" says that the pieces do not speak of it.',
    '- "next": 0 to 3 short questions a reader could well ask after this answer, in the language of "direct", each fully answered by a piece below that your points do not use; "from" is that piece\'s label. Prefer what a POINTERS line leads to. Ask about the matter itself and make the reader want to know; never name a remark, a page or a number of the book. No such piece: [].',
    !more && full ? 'The reader\'s message, as a complete question: ' + full : '',
    more && more.make ? '- THIS ANSWER IS MADE READY before the reader asks. When the question is broad, give what is most worth knowing in the first ' + (lead > 1 ? 'pieces' : 'piece') + ' and goes on from what was read. "asked": the question that your points really answer, ONE natural sentence in ' + lang + ' of 10 to 200 letters that makes a reader curious, clear when it stands alone, without the answer and without the name of a remark, a page or a number. Add it to the JSON: "asked":"...?".' : '',
    more && more.seen && more.seen.quotes.length ? '- THE READER IS READING ON: this question was pressed at the end of an answer. What was already read: ' + more.seen.quotes.slice(-8).map(function(x){ return '"' + x.slice(0, 300) + '"'; }).join('; ') + '. Never give those quotations or what they say again: begin where they end, and bring what is new.' + (lead ? ' The first ' + (lead > 1 ? lead + ' pieces were' : 'piece was') + ' chosen for this question: answer from ' + (lead > 1 ? 'them' : 'it') + ' first.' : '') : '',
    why ? '- Your previous reply could not be used (' + why + ').' + (ids ? '' : ' Copy every proof letter for letter; keep proofs short.') : '',
    'REPLY WITH JSON ONLY: {"fit":"full","direct":"...","points":[{"role":"answer","text":"...","proof":' + (ids ? '["3.2"]' : '[{"quote":"...","granth":"the label of the piece"}]') + '}],"differs":"","gaps":"","covered":true,"next":[{"q":"...","from":"the label of the piece"}]}',
    '',
    '=== PIECES ==='
  ].filter(Boolean).concat(units.map(function(u){ return '[' + u.label + (u.head ? ' · ' + u.head : '') + ']' + (u.type === 'table' ? ' TABLE' : u.type === 'footnote' ? ' FOOTNOTE' : '') + '\n' + u.text + (u.points ? '\nPOINTERS: ' + u.points : ''); })).join('\n');
}
function link(u){
  var p = product(u.src), href = u.src === 'kosh' ? 'achaurya.html#browse/' + u.v + '/' + u.no : u.kind === 'record' ? 'product.html?id=' + u.src + '&open=' + u.n : u.kind === 'kal' ? 'product.html?id=' + p.id + '#kal-' + u.piece[0] + '-' + encodeURIComponent(u.piece[1]) : '';
  return { t:(ALL && u.kind !== 'record' ? p.latin + ' · ' : '') + u.label, href:href };
}
function used(C, u){ return C.points.some(function(x){ return x.proofs.some(function(y){ return HN(u.text).indexOf(HN(y.quote)) > -1; }); }); }
/* below an answer: the product each proof is from, and the records found. A list of { href, a: words of the page (translated when shown), b: a name } */
function further(C, found, q){
  var out = [], seen = {};
  found.forEach(function(f){ out.push({ b:product(f.id).latin + ': ' + f.n, a:f.n === 1 ? 'record' : 'records', href:'product.html?id=' + f.id + '&q=' + encodeURIComponent(f.q) }); seen[f.id] = 1; });
  if (ALL && C.points) C.units.forEach(function(u){
    var p = product(u.src); if (seen[p.id] || !used(C, u)) return; seen[p.id] = 1;
    out.push({ a:'Ask only in', b:p.latin, first:1, href:p.href ? p.href + '?qf=' + encodeURIComponent(q) : p.page === 'books' ? 'ask.html?in=' + p.id + '&ask=' + encodeURIComponent(q) : 'product.html?id=' + p.id });   /* ?qf= = the whole question (round6.js) */
  });
  if (!ALL && !C.box && !C.fatal) out.push({ a:'Ask all products', b:'', href:'ask.html?ask=' + encodeURIComponent(q) });
  return out;
}
function paintMore(box, L){
  if (!L || !L.length) return; var row = el('div', 'm-ask-more');
  L.forEach(function(x){ if (!/^(achaurya|product|ask)\.html(?=[?#]|$)/.test(x.href)) return; var a = el('a', 'm-cite', x.first ? T(x.a) + ' ' + x.b : (x.b ? x.b + ' ' : '') + T(x.a)); a.href = x.href; row.appendChild(a); });
  box.appendChild(row);
}
/* the row under an answer: gg-answer.js */
function acts(box, m){
  if (W.ggAnswer) ggAnswer.tools(box, m.q, m.v, { ask:askThis, askNew:askNew, product:HERE || 'all', copy:1, save:1, url:'ask.html?' + (P ? 'in=' + P.id + '&' : '') + 'ask=' + encodeURIComponent(m.q), changed:function(){ if (now && now.id && now.msgs.indexOf(m) > -1) store(kept().map(function(c){ return c.id === now.id ? now : c; })); } });
}
function askThis(q){ if (S.run || busy) return; var t = D.getElementById('aiIn'); t.value = q; W.askAI(); }
/* a question of the book's remarks: a conversation of its own, with the map beside it (on a phone the map would hide the answer: there it opens by its button) */
var MAP = null;
function askNew(a){
  if (S.run || busy) return; if (ALL || (P.shelf === 'volume' && a.remark && P.id !== 'kal-remarks')){ location.href = 'ask.html?in=aagam-kalanidhan&map=1' + (a.remark ? '&remark=' + a.remark : '') + '&ask=' + encodeURIComponent(a.q); return; }
  fresh(); if (a.remark) REMARK = { q:a.q, n:a.remark }; drawn(a); askThis(a.q);
}
/* v44.34: the question at the end of a summary is asked in the same conversation; with the remark that answers it, when the book has one */
/* what this conversation has shown and asked, so that it never comes round again */
function past(){
  var o = { quotes:[], qs:[], remarks:[] }; ((now && now.msgs) || []).forEach(function(m){ o.qs.push(m.q); if (m.rq) o.qs.push(m.rq); if (m.on){ o.qs.push(m.on.q); if (m.on.n) o.remarks.push(m.on.n); } if (m.v) m.v.points.forEach(function(p){ p.proofs.forEach(function(x){ o.quotes.push(x.quote); }); }); });
  var c = onward(S.askQ || ''); if (c){ o.qs.push(c.base); if (c.remark) o.remarks.push(c.remark); } return o;
}
async function askMore(a){ if (S.run || busy) return; if (a.hook && await pressed(a)) return; if (S.run || busy) return; if (a.remark && !ALL && P.shelf === 'volume' && P.id !== 'kal-remarks'){ askNew(a); return; } MORE = { q:a.q, at:a.at || null, base:a.base || a.q, remark:a.remark || 0, seen:{ quotes:past().quotes.concat((a.seen && a.seen.quotes) || []).filter(function(x, i, L){ return L.indexOf(x) === i; }) } }; REMARK = a.remark ? { q:a.q, n:a.remark } : null; askThis(a.q); }
function drawn(a){ if (W.ggMap && W.matchMedia('(min-width:1100px)').matches){ MAP = a; ggMap.open(a.q, null, { start:a.link && a }); } }
function mapped(m){ var a = MAP; MAP = null; if (!a) return; if (m && m.v && m.q === a.q && D.documentElement.classList.contains('ask-panel-on')) ggMap.open(m.q, m.v, { start:a.link && a, ask:askThis, askNew:askNew }); else if (W.ggAnswer) ggAnswer.close(); }
function said(q){ return W.ggLang ? ggLang.said(q) : q; }   /* v44.33: the question as typed */
function mine(q){
  var b = push('me', q); chat.pop(); var e = el('button', 'ask-edit', T('Edit question')); e.type = 'button'; e.setAttribute('data-i18n-own', '');
  e.onclick = function(){ if (S.run || busy) return; var t = D.getElementById('aiIn'), m = b.ggMsg; EDIT = m && now && now.msgs.indexOf(m) > -1 ? { m:m, b:b } : null; t.value = b.querySelector('.m-body').textContent; t.focus(); }; b.appendChild(e); return b;
}
/* the changed question takes the place of the old one: what came after it goes */
function changed(){
  var e = EDIT; EDIT = null; WAS = ''; if (!e || !now || now.msgs.indexOf(e.m) < 0) return;
  WAS = e.m.q; now.msgs = now.msgs.slice(0, now.msgs.indexOf(e.m)); for (var n = e.b; n;){ var x = n.nextSibling; n.remove(); n = x; }
  var l = now.msgs[now.msgs.length - 1]; prev = l ? { q:l.rq || l.q, direct:'' } : null; if (W.ggAnswer) ggAnswer.close();
}

/* ---------- 3b. THE NEXT ANSWER LIES READY (v44.39, owner's word) ----------
   While the reader reads, the question at the end of the summary is answered in the background, by the same search and the same checks. Only a question whose
   answer was found stays there; else the next of the list takes its place. A press shows the answer at once, and the one after it is made. A typed question stops it */
var READY = null, TRIES = 6;
function stopReady(){ var r = READY; READY = null; if (r && !r.msg){ r.run.stopped = true; try { if (r.run.ctrl) r.run.ctrl.abort(); } catch (e){} } }
function away(c){ return c.remark && !ALL && P.shelf === 'volume' && P.id !== 'kal-remarks'; }   /* its answer is in another book */
async function answer(c, m, run){
  var pa = past(); pa.qs.push(c.q); if (c.remark) pa.remarks.push(c.remark);
  var more = { q:c.q, at:c.at || null, base:c.q, remark:c.remark || 0, seen:{ quotes:pa.quotes }, make:1 }, R = S.route || {}, rt = { restated:c.q, concepts:[], forms:(R.forms || []).slice(0, 2), terms:[], works:[], persons:[] };
  var G = await gather(c.q, rt, more); if (run.stopped || !G.units.length) return null;
  var C = { run:run, who:ALL ? 'All products' : P.latin, cls:'m-ask', units:G.units, link:link, q:c.q, lang:m.v.wl || answerLang(m.q) || 'English', tl:m.v.tl, past:pa, seen:more.seen,
    note:G.units.some(function(u){ return u.kind === 'kal' || u.kind === 'book'; }) ? 'Compare with the printed book before citing.' : '', prompt:function(lang, why, ids){ return prompt(ids || G.units, [], lang, why, more, G.lead, '', null, !!ids); } };
  var v = await ggKal.checked(c.q, C); if (C.fatal) throw C.fatal; if (!v || run.stopped) return null;
  C.box = 1; return { q:v.asked || c.q, rq:c.q, v:v, more:further(C, [], c.q), on:{ q:c.q, n:c.remark || 0 }, direct:C.direct };
}
/* the last way on, when no answer passed the checks: the book itself goes on. The next passage stands there word for word, chosen by the page; the summary is made from it as always */
async function onInBook(c, m, run){
  var pa = past(); pa.qs.push(c.q); if (c.remark) pa.remarks.push(c.remark); var U = await forced(c.q, { at:c.at }), S1 = pa.quotes.map(HN).filter(function(x){ return x.length > 14; });
  for (var i = 0; i < U.length; i++){
    var u = U[i], t = u.text; if (u.type === 'table' || u.kind === 'record') continue; var at = c.book ? t.indexOf(c.q) : -1; if (at > -1) t = t.slice(at + c.q.length).replace(/^[\s"”’)]+/, '');
    var line = t.split('\n').filter(function(x){ return x.trim().length > 60; })[0]; if (!line) continue; line = line.trim();
    var q = ggKal.ended(line.length > 260 ? ggKal.toEnd(line.slice(0, 220).replace(/\s+\S*$/, ''), line) : line), h = HN(q); if (h.length < 30 || q.length > 700 || S1.some(function(x){ return x.indexOf(h) > -1 || h.indexOf(x) > -1; })) continue;
    var v = ggKal.view({ who:ALL ? 'All products' : P.latin, cls:'m-ask', link:link, q:c.q, past:pa, note:u.kind === 'kal' || u.kind === 'book' ? 'Compare with the printed book before citing.' : '' }, [u], { fit:'full', direct:'', differs:'', gaps:'', next:[], points:[{ text:'', proofs:[{ quote:q, label:u.label }] }] });
    if (!v.points[0].proofs.length) continue; if (W.ggSum) await ggSum.add(v, run, m.v.wl || 'English'); if (W.ggLang && m.v.tl) await ggLang.out(v, run, m.v.tl); if (run.stopped) return null;
    return { q:c.book ? c.q : T('What do the books say next?'), rq:c.q, v:v, more:[], on:{ q:c.q, n:c.remark || 0 }, direct:'' };
  }
  return null;
}
function ready(m, box){
  stopReady(); if (!m || !m.v) return null; if (!m.v.cand) m.v.cand = [];
  /* what earlier answers left open comes after its own questions: the thread does not end while there is something unread */
  if (!m.ready && !m.v.more){ m.v.more = 1; var had = past(), Q0 = had.qs.concat(m.v.cand.map(function(c){ return c.q; })).map(HN), S1 = had.quotes.map(HN).filter(function(x){ return x.length > 14; });
    now.msgs.slice().reverse().forEach(function(o){ if (o === m || !o.v || !o.v.cand) return; o.v.cand.forEach(function(c){ var h = HN(c.at && c.at.unit ? c.at.unit.text : ''); if (m.v.cand.length > 11 || Q0.indexOf(HN(c.q)) > -1 || (c.remark && had.remarks.indexOf(c.remark) > -1) || (h && S1.some(function(x){ return h.indexOf(x) > -1; }))) return; Q0.push(HN(c.q)); m.v.cand.push(Object.assign({}, c, { late:1 })); }); }); }
  if (!m.v.cand.length) return null;
  if (m.ready){ READY = { m:m, msg:m.ready, p:Promise.resolve(m.ready) }; return READY; }
  var r = READY = { m:m, run:{ stopped:false, ctrl:null, log:[], t0:Date.now(), done:function(){} } }, v = m.v, n0 = v.sum && v.sum.n ? v.sum.n - 1 : -1;
  r.p = (async function(){
    var L = v.cand.map(function(c, i){ return i; }).filter(function(i){ return !away(v.cand[i]); }).sort(function(a, b){ return (b === n0) - (a === n0) || a - b; }), t0 = Date.now();
    try {
      for (var k = 0; k < L.length && k < TRIES && !r.run.stopped; k++){
        var i = L[k], c = v.cand[i], x = await answer(c, m, r.run); if (r.run.stopped) return null;
        if (!x || (c.soft && !x.v.asked && i !== n0)) continue;
        v.only = i; v.hookAsk = i === n0 && v.sum.ask ? v.sum.ask : x.v.asked || c.q; r.msg = m.ready = x;
        console.info('[Kosh] the next answer lies ready: ' + Math.round((Date.now() - t0) / 1000) + ' s, question ' + (k + 1)); settle(m, box, c); return x;
      }
      for (var z = 0; z < L.length && !r.run.stopped; z++){ var y = v.cand[L[z]], w = await onInBook(y, m, r.run); if (r.run.stopped) return null; if (!w) continue; v.only = L[z]; v.hookAsk = L[z] === n0 && v.sum.ask ? v.sum.ask : w.q; r.msg = m.ready = w; settle(m, box, y); return w; }
      if (!r.run.stopped && L.length){ v.only = -1; settle(m, box); }
    } catch (e){ console.info('[Kosh] the next answer was not made ready: ' + (e && e.message)); }   /* no network or no credit: the question stays, and is asked when it is pressed */
    return null;
  })();
  return r;
}
function settle(m, box, c){
  if (W.ggSum) ggSum.fix(m.v); var b = box && box.querySelector && box.querySelector('.m-sum'); if (b && b.ggPaint && !b.classList.contains('m-sum-wait')) b.ggPaint();
  if (c && box && box.querySelectorAll) Array.prototype.forEach.call(box.querySelectorAll('.m-next .m-cite'), function(x){ if (x.textContent === c.q) x.remove(); }); saveNow();
}
function saveNow(){ if (S.hist && now && now.id) store(kept().map(function(c){ return c.id === now.id ? now : c; })); }
/* the answer that lies ready is shown under the question as the reader saw it */
function release(x, m, shown, bubble){
  var msg = { q:shown || x.q, rq:x.rq, t:Date.now(), v:x.v, more:x.more, on:x.on }; if (m) delete m.ready; READY = null; S.askQ = x.rq;
  if (!bubble) bubble = mine(msg.q); bubble.ggMsg = msg; var box = ggKal.show(msg.v, askThis, askNew); acts(box, msg); paintMore(box, msg.more); prev = { q:x.rq, direct:x.direct }; quotaUse(); keep(msg); see(bubble); ready(msg, box);
}
/* the last question of an answer was pressed. false = not the end of this conversation, or nothing could be made ready: then it is asked as before */
async function pressed(a){
  var m = now && now.msgs[now.msgs.length - 1]; if (!m) return false;
  if (m.v !== a.hook){   /* pressed again further up: its answer already stands below */
    var B = D.querySelectorAll('#aiMsgs .m.me'), at = now.msgs.filter(function(o){ return o.on && o.on.q === a.base; })[0]; for (var i = 0; at && i < B.length; i++) if (B[i].ggMsg === at){ see(B[i]); return true; } return false;
  }
  if (away(a)) return false;
  var r = READY && READY.m === m ? READY : ready(m, null), bubble = null, wait = null; if (!r) return false;
  busy = true;
  try { if (!r.msg){ bubble = mine(a.q); see(bubble); wait = own(T('Reading the pieces found…')); wait.querySelector('.m-body').classList.add('m-wait'); } var x = await r.p; if (wait) wait.remove(); if (!x || READY !== r){ if (bubble) bubble.remove(); return false; }
    busy = false; release(x, m, m.v.hookAsk && m.v.only > -1 && a.base !== x.rq ? m.v.hookAsk : a.q, bubble); if (bubble && a.base !== x.rq) bubble.querySelector('.m-body').textContent = m.v.hookAsk; return true; }
  finally { busy = false; }
}
/* v44.47: the last checked answer once more, for another reader or in another language. Nothing new is searched; every sentence passes the same check of the summary (gg-sum.js) or is a translation (gg-lang.js) */
async function againNow(a, q, shown){
  var m = now && now.msgs[now.msgs.length - 1]; if (!m || !m.v || S.run || (busy && !shown)) return false;
  var v = JSON.parse(JSON.stringify(m.v)), was = busy, ta = D.getElementById('aiIn'), b0 = v.base, lang = a.lang || v.tl || ''; busy = true; stopReady();
  if (b0){ v.direct = b0.direct; v.points.forEach(function(p, i){ if (b0.points[i]) p.text = b0.points[i].text; }); delete v.base; delete v.tl; }
  if (!shown){ ta.value = ''; } var bubble = shown ? null : mine(q), run = groundStart(), ok = false; if (bubble) see(bubble);
  try {
    run.wait = own(T('Writing the summary…')); run.wait.querySelector('.m-body').classList.add('m-wait'); delete v.more; delete v.only; delete v.hookAsk; v.lean = 1;
    if (a.role || b0) await ggSum.add(v, run, v.wl || 'English', a.role || v.role); if (lang && lang !== v.wl && W.ggLang && !run.stopped){ await ggLang.out(v, run, lang); if (v.tl) v.tl = lang; }
    if (run.stopped) return true; run.done(); var msg = { q:q, rq:m.rq || m.q, t:Date.now(), v:v, more:[] }, box = ggKal.show(v, askThis, askNew); acts(box, msg); if (bubble) bubble.ggMsg = msg; quotaUse(); keep(msg); ok = true; busy = false; ready(msg, box); return true;
  } finally { run.done(); busy = shown ? was : false; if (!ok && !shown && !ta.value) ta.value = q; }
}
W.ggDeskPage = { who:ALL ? 'All products' : P.latin, again:function(a, q){ return againNow(a, q); }, sources:function(){ var m = now && now.msgs[now.msgs.length - 1], out = []; if (!m || !m.v) return out; m.v.points.forEach(function(p){ p.proofs.forEach(function(x){ if (!out.some(function(y){ return y.t === x.link.t; })) out.push({ t:x.link.t, href:x.link.href || '' }); }); }); return out; } };
function see(b){ try { b.scrollIntoView({ block:'start' }); } catch (e){} }

/* ---------- 4. conversations, kept in this browser ---------- */
var KEY = 'gg.asks', HERE = P ? P.id : '', now = null;   /* now = the conversation on the page: { id, in, title, t, msgs:[{ q, rq, t, v: what was shown (ggKal.show) or none: 1, more }] } */
/* a conversation held with a product that is no more ("Other Books") is listed under all products */
function mineHere(c){ return c.in === HERE || (ALL && !!c.in && !PRODUCTS.some(function(p){ return p.id === c.in; })); }
function kept(){ try { var L = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(L) ? L : []; } catch (e){ return []; } }
function store(L){ L = L.slice(-40); for (;;){ try { localStorage.setItem(KEY, JSON.stringify(L)); return true; } catch (e){ if (L.length < 2) return false; L.shift(); } } }   /* no room: the oldest goes */
function address(q){ try { history.replaceState(null, '', location.pathname + '?' + [P ? 'in=' + P.id : '', now && now.id ? 'chat=' + now.id : q ? 'ask=' + encodeURIComponent(q) : ''].filter(Boolean).join('&')); } catch (e){} }
function keep(m){
  if (!now) now = { id:'', in:HERE, title:m.q.slice(0, 80), t:Date.now(), msgs:[] };
  now.msgs.push(m); now.msgs = now.msgs.slice(-30);
  if (S.hist){ if (!now.id) now.id = 'a' + Date.now().toString(36); store(kept().filter(function(c){ return c.id !== now.id; }).concat(now)); }
  address(m.q); paintList();
}
function fresh(){ if (S.run || busy) return; if (W.ggAnswer) ggAnswer.close(); stopReady(); EDIT = null; WAS = ''; now = null; prev = null; D.getElementById('aiMsgs').textContent = ''; address(''); paintList(); var t = D.getElementById('aiIn'); t.value = ''; t.focus(); }
function open(id, once){
  if (S.run || busy) return false; var c = once || kept().filter(function(x){ return x.id === id && mineHere(x); })[0]; if (!c) return false;
  now = c; D.getElementById('aiMsgs').textContent = ''; var b = null;
  /* kept before v44.30: its hook is made when the book is at hand, and the conversation painted once more */
  if (!once && c.msgs.some(function(m){ return m.v && !m.v.made && m.v.points.some(function(p){ return p.proofs.some(function(x){ return x.kal; }); }); })) ggKal.load().then(function(){ c.msgs.forEach(function(m){ if (m.v && !m.v.made) ggKal.lure(m.v, m.q, []); }); if (now === c && !S.run && !busy) open(id, c); }, function(){});
  stopReady(); EDIT = null; WAS = '';
  c.msgs.forEach(function(m){ b = mine(m.q); b.ggMsg = m; if (m.holds && !ALL && W.ggDesk){ var hb = own(''); tocs().then(function(x){ ggDesk.contentsCard(hb, x, askPart); }, function(){}); } if (m.look && W.ggDesk){ ggDesk.card(m.look, own('')); if (!m.v && !m.none) return; } if (m.all && W.ggAll){ ggAll.card(m.all, own('')); if (!m.v && !m.none) return; } var x = m.v ? ggKal.show(m.v, askThis, askNew) : own(noneText(m.all || m.look)); if (m.v) acts(x, m); paintMore(x, m.more); });
  var l = c.msgs[c.msgs.length - 1]; prev = l ? { q:l.rq || l.q, direct:l.v ? l.v.direct || (l.v.points[0] || {}).text || '' : '' } : null;
  address(''); paintList(); shut(); if (b) see(b); return true;
}
function drop(id){ store(kept().filter(function(c){ return c.id !== id; })); if (now && now.id === id) fresh(); else paintList(); }
function shut(){ var h = D.getElementById('askHist'); h.classList.remove('open'); D.getElementById('askHistBtn').setAttribute('aria-expanded', 'false'); }
function paintList(){
  var h = D.getElementById('askConvs'), L = kept().filter(mineHere).reverse(); h.textContent = '';
  if (!L.length) h.appendChild(el('p', 'rs-empty', T('Your conversations will be listed here.')));
  var ul = el('ul', 'rs-convs ask-convs');
  L.forEach(function(c){
    var li = el('li', now && now.id === c.id ? 'on' : ''), b = el('button', 'ask-open'), x = el('button', 'ask-del', '×'), t = el('b', '', c.title); t.setAttribute('data-no-i18n', '');
    b.type = x.type = 'button'; b.appendChild(t); b.appendChild(el('small', '', c.msgs.length + ' · ' + new Date(c.msgs[c.msgs.length - 1].t).toLocaleDateString('en-GB', { day:'numeric', month:'short' })));
    x.setAttribute('aria-label', T('Delete') + ': ' + c.title); x.title = T('Delete'); b.onclick = function(){ open(c.id); };
    x.onclick = async function(){ if (!W.ggTools || !ggTools.dialog || await ggTools.dialog({ title:'Delete this conversation?', body:'It is removed from this browser.', ok:'Delete', cancel:'Cancel', danger:true })) drop(c.id); };
    li.appendChild(b); li.appendChild(x); ul.appendChild(li);
  });
  if (L.length) h.appendChild(ul);
  var s = el('button', 'rs-mini ask-save', T(S.hist ? 'Saving: On' : 'Saving: Off')); s.type = 'button'; s.setAttribute('aria-pressed', String(!!S.hist));
  s.onclick = function(){ if (W.toggleHistory) toggleHistory(); if (!S.hist && now) now.id = ''; paintList(); }; h.appendChild(s);
}
function noneText(f){ return f ? T('No passage was found that says more about it. What the texts hold is listed above.') : T(NONE); }   /* v44.46: never "nothing answers" below a list of what was found */
var NONE = ALL ? 'None of the products answers this question. Try other words, or name a text or a subject.' : 'This product does not answer this question. Try other words, or ask all products together.';
askAI = W.askAI = async function(){
  if (S.run){ if (!(W.event && W.event.type === 'keydown')) ggStop(); return; }
  var ta = D.getElementById('aiIn'), q = ta.value.trim(); if (!q || busy) return;
  if (!S.user){ if (typeof W.openAuth === 'function') openAuth('old'); return; }
  if (W.GG_NEEDS_ACCESS && !W.GG_ACCESS){
    var code = W.ggTools && ggTools.dialog ? await ggTools.dialog({ title:'Access code', body:'This copy of the Kosh is in testing inside the institute. Enter the access code you were given.', input:true, placeholder:'access code', ok:'Continue' }) : W.prompt('Access code');
    if (!code) return; W.GG_ACCESS = String(code).trim(); try { localStorage.setItem('gg.access', W.GG_ACCESS); } catch(e){}
  }
  if (quotaLeft() <= 0){ own(T('The Free plan allows three questions a day, and today\'s are used. Come back tomorrow, or see Plans in the top bar (or My account → My subscription) to move to a larger plan.')); return; }
  busy = true; if (!onward(q)){ stopReady(); changed(); } S.askQ = q; ta.value = ''; var bubble = mine(q), done = false; see(bubble);
  S.verseHits = []; S.lastRefs = []; S.style = null; FIND = null; DK = null; PART = null; HOLDS = null;
  try {
    if (!AI.proxy) await proxyReady;
    /* v44.45: "how many", "find all" is counted in the whole text (gg-all.js). Asked again, a question of this kind gets the checked answer it had */
    var lastAll = null; ((now && now.msgs) || []).forEach(function(m){ if (m.all) lastAll = m.all; }); var COUNT = !onward(q) && W.ggAll, cardBox = null, rt = null, maybe = null, best = null;
    /* v44.47 (gg-desk.js): what is asked is read first. What the Kosh records is looked up in its table, word for word and complete; it is not searched for */
    async function looked(o){ DK = o; cardBox = own(''); await ggDesk.card(o, cardBox); see(bubble); }
    function onlyLook(){ var m3 = { q:said(q), rq:q, t:Date.now(), look:DK }; done = true; bubble.ggMsg = m3; WAS = ''; prev = { q:q, direct:ggDesk.text(DK) }; keep(m3); }
    var plan = !onward(q) && W.ggDesk && FROM.indexOf('kosh') > -1 ? await ggDesk.plan(q, { subs:spoken() }) : null;
    if (plan && plan.k === 'what'){ best = plan; plan = null; } else if (plan && !plan.sure){ maybe = plan; plan = null; }
    if (plan && /^(granths?|map|nono)$/.test(plan.k)){ await looked(plan); onlyLook(); return; }
    if (!ALL && !onward(q) && W.ggDesk){
      try { PART = await partOf(q); } catch (e3){}
      if (PART) rt = { restated:q, concepts:[], forms:[], terms:[], works:[], persons:[], subs:[], kind:'what', lang:answerLang(q) };
      else if (ggDesk.contents(q)){ try { HOLDS = await tocs(); } catch (e4){} if (HOLDS && HOLDS.some(function(x){ return x.list.length; })) ggDesk.contentsCard(cardBox = own(''), HOLDS, askPart); else HOLDS = null; }
    }
    var F = COUNT && !PART && !HOLDS && !(plan && plan.k === 'look') ? await ggAll.run(q, FROM, lastAll, { records:records, force:plan && plan.k === 'kinds' ? { kind:'kinds', words:[plan.word] } : null }) : null;
    if (plan && plan.k === 'look'){ await looked(plan); rt = { restated:plan.on ? ggDesk.say(plan) : q, concepts:[], forms:[], terms:[], works:[], persons:[], subs:[], kind:'what', lang:answerLang(q) }; }
    if (F && F.stopped) return;
    if (F && F.failed && F.kind === 'places'){ own(T('The count could not be made just now. Please try again.')); return; }
    function counted(){ cardBox = own(''); ggAll.card(F, cardBox); FIND = F; }
    function onlyCount(rq){ var m1 = { q:said(q), rq:rq || q, t:Date.now(), all:F }; done = true; bubble.ggMsg = m1; WAS = ''; prev = { q:rq || q, direct:ggAll.text(F) }; keep(m1); }
    if (F && !F.failed){
      counted(); if (F.kind === 'places'){ onlyCount(); return; }
      var old = same(q); if (old){ own(T('This was asked before. Here is the same checked answer.')); var v0 = JSON.parse(JSON.stringify(old.v)), m2 = { q:said(q), rq:old.rq, t:Date.now(), all:F, v:v0, more:old.more || [] }, b2 = ggKal.show(v0, askThis, askNew); acts(b2, m2); paintMore(b2, m2.more); prev = { q:old.rq || q, direct:v0.direct || '' }; done = true; bubble.ggMsg = m2; WAS = ''; keep(m2); busy = false; ready(m2, b2); return; }
    }
    if (!rt){
      rt = await read(q); if (rt.stopped) return;   /* ggStop has said so */
      if (rt.fatal){ own(groundError(rt.fatal)); return; }
      var last = now && now.msgs[now.msgs.length - 1], many = !onward(q) && !S.inQueue && said(q) === q ? rt.asks || [] : [];
      if (rt.kind === 'talk' || rt.kind === 'unclear'){ done = true; W.ggDesk && ggDesk.talkCard(rt.kind, own(''), askThis); return; }
      if (rt.kind === 'again' && last && last.v && await againNow({ role:rt.to ? '' : 'student', lang:rt.to }, q, true)){ done = true; return; }
      if (many.length > 1 && W.ggDesk){ own(T('Your questions are answered one after the other.')); ggDesk.queue(many); done = true; bubble.remove(); return; }
      /* the rules were not sure, or did not know the words: the router says what is to be looked up, the page finds it in the Kosh. If the router did not answer, the page goes by its own reading */
      var o2 = !onward(q) && W.ggDesk && !F && rt.respect !== 'decline' && FROM.indexOf('kosh') > -1 ? (rt.look && rt.kind === 'what' ? await ggDesk.of(rt.look, q) : !rt.read && maybe && maybe.k === 'look' ? maybe : null) : null;
      if (o2) await looked(o2);
    }
    if (rt.respect === 'decline'){ done = true; if (cardBox) cardBox.remove(); if (W.ggGuard) ggGuard.refuse(q, true); return; }
    /* "and how many of them?": the thing is named only in the conversation; the question as it was completed is counted */
    if (COUNT && !F && talk(100) && ggAll.want(q) && rt.restated && rt.restated !== q){ F = await ggAll.run(rt.restated, FROM, lastAll, { records:records }); if (F && F.stopped) return; if (F && F.failed) F = null; if (F){ counted(); if (F.kind === 'places'){ onlyCount(rt.restated); return; } } }
    if (rt.kind === 'talk' || rt.kind === 'again' || rt.kind === 'unclear') rt.kind = 'what';
    S.route = rt; S.style = { lang:/[ऀ-ॿ઀-૿]/.test(q) && /^(Hindi|Gujarati)$/.test(rt.lang) ? rt.lang : answerLang(q) || 'English' };
    var wait = own(T(ALL ? 'Searching all products…' : 'Searching…')); wait.querySelector('.m-body').classList.add('m-wait');
    var units = [], dirs = { units:[], found:[] };
    if (FIND && FIND.fam) rt.best = await ggAll.listed(FIND); else if (best) rt.best = await ggDesk.hits(best, 5);
    /* after a look-up the AI explains the passages that were shown, and nothing else; only when the Kosh records nothing there is it searched as always */
    try { var H = DK ? (await ggDesk.hits(DK)).map(asUnit) : [], G = null, sum = 0; H = H.filter(function(u){ return (sum += u.text.length) < 24000; }); if (PART) units = PART.units; else if (H.length) units = H; else { G = await gather(q, rt); units = G.units; dirs = G.dirs; } } finally { wait.remove(); }
    var full = now && now.msgs.length && rt.restated !== q ? rt.restated : '';
    var C = { lean:!!H.length, full:full, who:ALL ? 'All products' : P.latin, cls:'m-ask', wait:'Reading the pieces found…', units:units, link:link, ask:askThis, askNew:askNew, q:q,
      note:units.some(function(u){ return u.kind === 'kal' || u.kind === 'book'; }) ? 'Compare with the printed book before citing.' : '',
      before:talk(100) ? 'THE CONVERSATION SO FAR, oldest first. It is what was really said here; it is only for understanding the question and for staying consistent, never a source, and nothing is quoted from it:\n' + talk(16000) + '\nEND OF THE CONVERSATION. The next message is the question.' : '',
      past:past(), seen:(onward(q) || {}).seen || null, prompt:function(lang, why, ids){ return prompt(ids || units, dirs.found, lang, why, onward(q), G && G.lead, full, rt, !!ids); } };
    if (!onward(q)){ C.parts = rt.parts || null; C.kind = rt.kind; if (rt.kind === 'article' && ALL) C.article = 'achaurya.html?qf=' + encodeURIComponent(q.slice(0, 1500)); }
    W.GG_LAST_ASK = { route:rt, units:units, found:dirs.found };
    if (!units.length) C.none = true; else await ggKal.checked(q, C);
    if (C.none && onward(q) && units.length) C.none = false;   /* read on, and nothing new was found: the places are offered instead */
    if (C.stopped) return;
    if (C.box){
      S.lastRefs = C.units.filter(function(u){ return u.src === 'kosh' && used(C, u); });   /* gg-care.js: a quiet helpline line under an answer that rests on Vishay 4 */
      var more = further(C, dirs.found, q), msg = { q:said(q), rq:rt.restated, t:Date.now(), v:C.view, more:more }; if (FIND) msg.all = FIND; if (DK) msg.look = DK; if (HOLDS) msg.holds = 1; if (onward(q)) msg.on = { q:MORE.base, n:MORE.remark }; acts(C.box, msg); paintMore(C.box, more); prev = { q:rt.restated || q, direct:C.direct }; done = true;
      bubble.ggMsg = msg; WAS = ''; keep(msg); mapped(msg); ready(msg, C.box); return;
    }
    /* a suggested question that led to nothing new: what lies ready under the last answer is shown instead */
    if (onward(q) && !C.fatal && now && now.msgs.length){
      var m0 = now.msgs[now.msgs.length - 1], r0 = READY && READY.m === m0 ? READY : ready(m0, null), w0 = own(T('Reading the pieces found…')), x0 = null; w0.querySelector('.m-body').classList.add('m-wait');
      try { x0 = r0 && await r0.p; } finally { w0.remove(); }
      if (x0 && READY === r0){ bubble.remove(); done = true; busy = false; release(x0, m0, m0.v.hookAsk); return; }
    }
    var b = own(C.fatal ? groundError(C.fatal) : (C.none && (FIND || DK || HOLDS) ? DK && ggDesk.card.lost ? T('The passages could not be loaded. Please try again.') : noneText(FIND || DK || HOLDS) : T(C.none ? NONE : onward(q) ? 'Nothing new was found to add to what you have just read.' : 'The AI did not give a usable answer this time. Please ask again.')) + (!C.none && !C.fatal && C.why && C.why.length ? ' (' + C.why.join(', ') + ')' : '')), more2 = further(C, dirs.found, q);
    if (!C.none && !C.fatal){ var pl = ggKal.places(units, P ? P.latin : ''); if (pl) b.appendChild(pl); var ag = el('button', 'btn btn-ghost btn-sm', T('Try again')); ag.type = 'button'; ag.onclick = function(){ askThis(q); }; b.appendChild(ag); }
    paintMore(b, more2); if (!C.none){ if (DK) onlyLook(); return; }   /* what was looked up stands and is kept; only its explanation is missing */
    done = true; prev = { q:rt.restated || q, direct:'' }; keep(Object.assign({ q:said(q), rq:rt.restated, t:Date.now(), none:1, more:more2 }, FIND ? { all:FIND } : {}, DK ? { look:DK } : {})); WAS = '';
  } finally { busy = false; if (!done && !ta.value) ta.value = q; see(bubble); }   /* a question without an answer goes back into the box */
};
W.ggAsk = { more:askMore, product:P, all:ALL, from:FROM, open:open, fresh:fresh, gather:gather, read:read };
W.deleteChat = function(){ if (now && now.id) drop(now.id); else fresh(); };   /* My account, Settings: "Delete chat" is the one on this page */

/* ---------- the page ---------- */
var ta = D.getElementById('aiIn'), eg = D.getElementById('askEg');
if (!ALL){
  D.title = P.latin + ' · Gitarth Ganga'; D.getElementById('askDev').textContent = P.dev; D.getElementById('askTitle').textContent = P.latin; D.getElementById('askLine').textContent = P.ask.line;
  var back = D.getElementById('askBack'); back.href = 'product.html?id=' + P.id; back.textContent = (D.documentElement.dir === 'rtl' ? '\u200f→ \u200e' : '← ') + P.latin; back.setAttribute('data-no-i18n', '');
}
((ALL ? null : P.ask.eg) || ['What is the difference between maya, mrishavada and maya-mrishavada?', 'Why are yugalik animals only countable in number?', 'How many passages speak of aparigraha?']).forEach(function(t){
  var b = el('button', 'm-cite', t); b.type = 'button'; b.onclick = function(){ if (S.run || busy) return; ta.value = b.textContent; W.askAI(); };   /* asked as it is shown, so the answer comes in that language */ eg.appendChild(b);
});
/* a question brought along in the address is asked once; coming back to the page, or loading it again, only puts it in the box */
D.getElementById('askNew').onclick = fresh;
D.getElementById('askHistBtn').onclick = function(){ var o = D.getElementById('askHist').classList.toggle('open'); this.setAttribute('aria-expanded', String(o)); };
W.addEventListener('load', function(){
  paintList(); var id = ''; try { id = new URLSearchParams(location.search).get('chat') || ''; } catch(e){}
  if (id && open(id)) return;
  var q = ''; try { q = (new URLSearchParams(location.search).get('ask') || '').trim().slice(0, 1200); } catch(e){}
  if (!q){ ta.focus(); return; }
  ta.value = q; var n = (performance.getEntriesByType('navigation') || [])[0];
  if (S.user && !(n && /^(reload|back_forward)$/.test(n.type))){ if (P && /[?&]map=1(&|$)/.test(location.search)) drawn({ q:q }); var rm = /[?&]remark=(\d)(&|$)/.exec(location.search); if (P && rm) REMARK = { q:q, n:+rm[1] }; W.askAI(); }
});
})();
