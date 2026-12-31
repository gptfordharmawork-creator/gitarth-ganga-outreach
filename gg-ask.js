/* v44.23 ONE QUESTION, ANSWERED FROM THE PRODUCT IT IS PUT TO (owner's word of 31 Dec 2026), on ask.html, loaded after gg-kal.js and gg-books.js and before gg-care.js.
     ask.html?in=<product>&ask=...   answers only from that product's own sources (products.js, "ask": which sources they are);
     ask.html?ask=...              the search bar above the product cards: all products together, every quotation with the name of its product.
   The Arya Yug Vishay Kosh by itself is asked on its own page (achaurya.html), which looks into nothing but the Kosh.
   How: 1. read() - one small call: the question in plain English, its Jain terms with their spellings, the works and persons it names;
        2. the search of each source (all of them existed before: the Kosh's verse and meaning search, gg-kal.js, gg-books.js; the three directories by name, here);
        3. ggKal.checked() - one answer from all pieces found; a point is shown only with a proof found word for word in them (groundCheck in kosh.js).
   Each question stands by itself, but the one before is given to step 1, so that "and why?" is understood. Nothing is stored. */
(function(){
'use strict';
var W = window, D = document;
if (typeof askAI !== 'function' || typeof groundCheck !== 'function' || !W.ggKal || !W.ggBooks || typeof PRODUCTS === 'undefined') return;
var P = W.GG_ASK_IN, ALL = !P, FROM = ALL ? [].concat.apply([], PRODUCTS.map(function(p){ return (p.ask && p.ask.from) || []; })) : P.ask.from, prev = null, busy = false;
W.GG_FROM = FROM.filter(function(x){ return x === 'kal' || /^[A-Z]+\d+$/.test(x); });
/* letters of text one question may send: the server cuts a message at 40,000 */
var ROOM = ALL ? { kosh:12000, kal:8000, books:9000, dirs:4500 } : { kosh:0, kal:14000, books:14000, dirs:9000 };
function T(s){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; }
function el(tag, cls, text){ var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function product(src){ return PRODUCTS.filter(function(p){ return p.ask && p.ask.from.indexOf(src) > -1; })[0]; }
function own(text){ var b = push('ai', text); chat.pop(); b.querySelector('.m-who').textContent = T(ALL ? 'All products' : P.latin); return ggOwnWords(b); }

/* ---------- 1. what is asked ---------- */
async function read(q){
  var sys = [
    'You prepare a question for a search in the books of Gitarth Ganga, a Jain scriptural research institute. You do not answer it. The question may be in English, Hindi, Gujarati, or in Hindi or Gujarati words written in Latin letters, with loose spelling.',
    prev ? 'The question before it was: "' + prev.q + '"' + (prev.direct ? ' and its answer began: "' + prev.direct.slice(0, 400) + '"' : '') + '. Use it only when the new question cannot be understood without it.' : '',
    'Reply with JSON only: {"restated":"...","concepts":["..."],"forms":[["..."]],"terms":["..."],"works":["..."],"persons":["..."],"lang":"English","respect":"ok"}',
    '- "restated": the question in one plain, complete English sentence, with nothing added.',
    '- "concepts": 1 to 4 Jain concepts it turns on, each with its Sanskrit or Prakrit term in brackets, for example "taking the ungiven (adattādāna)".',
    '- "forms": for each concept, in the same order, 3 to 6 spellings the books could use: Devanagari Sanskrit, Prakrit, Hindi, and Gujarati script.',
    '- "terms": 3 to 6 further search words in Gujarati and Devanagari script.',
    '- "works": only when the question is about a named text as a book (its author, date, commentaries, editions, publishers): the name of that text, first in Devanagari, then in other spellings. Otherwise [].',
    '- "persons": only when it names an author, commentator, editor or publisher: that name, first in Devanagari without titles, then in other spellings. Otherwise [].',
    '- "lang": "English", "Hindi" or "Gujarati". A question in Latin letters is "English".',
    '- "respect": "decline" only for a request meant to insult or mock a tradition or a community; a question in good faith is "ok".'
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
  } catch (e){
    if (/^(badkey|ratelimited|levellimit|forbidden|access|nocredit)$/.test(e && e.message)) out.fatal = e;   /* anything else: the search goes on with the question as typed */
  } finally { run.done(); }
  out.stopped = run.stopped; return out;
}

/* ---------- 2. the sources ---------- */
function cut(t, q, max){ t = String(t || '').trim(); if (t.length <= max) return t; var ps = passageParts(t, max); return ps[bestParts(ps, q, 1)[0]]; }
async function fromKosh(q, rt, m2){
  var units = [], size = 0, seen = {}, words = q + ' ' + rt.restated + ' ' + rt.forms.concat([rt.terms]).map(function(f){ return f.join(' '); }).join(' ');
  function add(t, s, max){
    if (!s || typeof s.s !== 'string' || s.t === 'परिचय') return; var x = cut(s.s, words, max), k = t.no + x.slice(0, 80);
    if (seen[k] || size + x.length > ROOM.kosh) return; seen[k] = 1; size += x.length;
    units.push({ kind:'verse', src:'kosh', no:t.no, v:t.v, label:t.no + ' ' + t.dev + ((s.g && s.g.length) ? ' · ' + s.g.join('; ') : ''), type:s.t, text:x });
  }
  /* the sub-subjects nearest to the question, and those it names, with their first passages (स्वरूप); then the verses found across the whole Kosh */
  var nos = []; retrieve(q, 2); (S.rankAll || []).filter(function(x){ return x.named; }).slice(0, 3).forEach(function(x){ nos.push(x.e.no); });
  ggMeaningSubs(m2 || await ggMeaning(q), 3).forEach(function(n){ if (nos.indexOf(n) < 0) nos.push(n); });
  var ts = nos.slice(0, 4).map(function(n){ return entryRec(KN_BY[n]); }).filter(Boolean);
  try { await ggEnsurePassages(ts); } catch (e){}
  ts.forEach(function(t){ t = byNo(t.no) || t; leadPassages(t).forEach(function(s){ add(t, s, 1100); }); });
  var hits = []; try { hits = await ggVerseHits(rt); } catch (e2){ console.warn('[Kosh] verse search', e2); }
  hits.forEach(function(h){ var t = byNo(h.no); add(t || { no:h.no, dev:h.dev, v:+h.no.split('.')[0] }, t && t.sc && t.sc[h.i], 1100); });
  return units;
}
async function fromKal(q, rt){
  var h; try { h = await ggKal.find(q, rt); } catch (e){ console.info('[Kosh] Aagam Kalanidhan not searched: ' + (e && e.message)); return []; }
  var d = await ggKal.load(), size = 0;
  if (ALL && !(h.strong || h.mean >= d.settings.meanElse)) return [];   /* all products: only when something is near enough */
  return h.ids.map(function(i){ var p = d.pieces[i]; return { kind:'kal', src:'kal', label:ggKal.where(d, p), head:p[2], type:p[3], text:p[4], piece:p }; }).filter(function(u){ return (size += u.text.length) <= ROOM.kal; });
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
var STAMP = '?v=v44.23-2026-12-31', KEYS = {};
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

/* ---------- 3. the answer ---------- */
function prompt(units, found, lang, why){
  return [
    'You answer a question for Gitarth Ganga, a Jain scriptural research institute of the Śvetāmbara Mūrtipūjaka tradition, ONLY from the pieces below' + (ALL ? ', which come from several of its products' : ', which come from its product ' + P.latin) + '. Each piece has its label in square brackets.',
    'RULES',
    '- Use only these pieces: no outside knowledge. No exception, reason, number or claim that they do not state.',
    '- Many pieces were found by a search and have nothing to do with the question: leave those out. Use the ones that answer it' + (ALL ? ', whichever product they are from; when several products speak to it, use each' : '') + '.',
    '- If no piece answers the question, reply exactly: {"fit":"none","covered":false,"points":[]}. Being near the topic is not enough. Never fill the answer with other facts.',
    '- If the question is about a modern matter that the pieces do not name, but they state the principle it turns on, answer with "fit":"analogy", say which principle it is, and claim no more.',
    '- Write "direct", "text", "differs" and "gaps" in ' + lang + '.' + (lang === 'English' ? ' Pure, correct English, also when the question is in Hindi or Gujarati words written in Latin letters. A Jain term may stand, with its meaning beside it.' : ''),
    '- Keep apart what a book says by itself and what it quotes from a scripture: name the scripture only where the piece names it. "સાહેબજી" is the speaker of a discourse and "સભા" a listener: a listener\'s words are a question, never the teaching.',
    '- When the question asks WHY, give the reason the piece gives. When a piece sends the reader to an "Analytical remark", the pieces of that remark are given too: use them.',
    '- Where a piece speaks of another religion, its followers or its teachers, say plainly that this is the book\'s own view, keep to its reasoning, and pass on no word of contempt.',
    '- A remedy, a medicine, a mantra, an omen or a fast is what an old text records. Say so, and never put it as advice.',
    '- A piece marked TABLE has each row written out: "row — column: value". In other table rows the cells are divided by |; the sign > means "the same as the cell to the left" and " means "the same as the cell above". ज./જ. = least, उ./ઉ. = most.',
    found.length ? '- The directory records below are only the first of those found. In all: ' + found.map(function(f){ return product(f.id).latin + ' ' + f.n; }).join(', ') + '. Never count the records yourself.' : '',
    '- "points": 1 to 6, each "text" one to four sentences that say only what its proofs say. "proof": 1 to 2 exact copies, letter for letter, of 20 to 160 characters from ONE line of ONE piece; leave marks such as [3] as they stand. A point whose proof is not found word for word is deleted.',
    '- "direct": one to three sentences that answer the question and say only what the points prove. "differs": another opinion the pieces record, with whose it is, or "". "gaps": what is asked and not answered here, or "".',
    why ? '- Your previous reply could not be used (' + why + '). Copy every proof letter for letter; keep proofs short.' : '',
    'REPLY WITH JSON ONLY: {"fit":"full","direct":"...","points":[{"text":"...","proof":[{"quote":"...","granth":"the label of the piece"}]}],"differs":"","gaps":"","covered":true}',
    '',
    '=== PIECES ==='
  ].filter(Boolean).concat(units.map(function(u){ return '[' + u.label + (u.head ? ' · ' + u.head : '') + ']' + (u.type === 'table' ? ' TABLE' : u.type === 'footnote' ? ' FOOTNOTE' : '') + '\n' + u.text; })).join('\n');
}
function link(u){
  var p = product(u.src), href = u.src === 'kosh' ? 'achaurya.html#browse/' + u.v + '/' + u.no : u.kind === 'record' ? 'product.html?id=' + u.src + '&open=' + u.n : u.kind === 'kal' ? 'product.html?id=' + p.id + '#kal-' + u.piece[0] + '-' + encodeURIComponent(u.piece[1]) : '';
  var a = el(href ? 'a' : 'span', '', (ALL && u.kind !== 'record' ? p.latin + ' · ' : '') + u.label); a.setAttribute('data-no-i18n', '');
  if (href){ a.href = href; a.target = '_blank'; a.rel = 'noopener'; }
  return a;
}
function used(C, u){ return C.points.some(function(x){ return x.proofs.some(function(y){ return HN(u.text).indexOf(HN(y.quote)) > -1; }); }); }
/* below an answer: the product each proof is from, and the records found */
function further(box, C, found, q){
  var row = el('div', 'm-ask-more'), seen = {};
  found.forEach(function(f){ var a = el('a', 'm-cite', product(f.id).latin + ': ' + f.n + ' ' + T(f.n === 1 ? 'record' : 'records')); a.href = 'product.html?id=' + f.id + '&q=' + encodeURIComponent(f.q); row.appendChild(a); seen[f.id] = 1; });
  if (ALL && C.points) C.units.forEach(function(u){
    var p = product(u.src); if (seen[p.id] || !used(C, u)) return; seen[p.id] = 1;
    var a = el('a', 'm-cite', T('Ask only in') + ' ' + p.latin); a.href = p.href ? p.href + '?qf=' + encodeURIComponent(q) : p.page === 'books' ? 'ask.html?in=' + p.id + '&ask=' + encodeURIComponent(q) : 'product.html?id=' + p.id;   /* ?qf= = the whole question (round6.js) */ row.appendChild(a);
  });
  if (row.children.length) box.appendChild(row);
}
askAI = W.askAI = async function(){
  if (S.run){ if (!(W.event && W.event.type === 'keydown')) ggStop(); return; }
  var ta = D.getElementById('aiIn'), q = ta.value.trim(); if (!q || busy) return;
  if (!S.user){ if (typeof W.openAuth === 'function') openAuth('old'); return; }
  if (W.GG_NEEDS_ACCESS && !W.GG_ACCESS){
    var code = W.ggTools && ggTools.dialog ? await ggTools.dialog({ title:'Access code', body:'This copy of the Kosh is in testing inside the institute. Enter the access code you were given.', input:true, placeholder:'access code', ok:'Continue' }) : W.prompt('Access code');
    if (!code) return; W.GG_ACCESS = String(code).trim(); try { localStorage.setItem('gg.access', W.GG_ACCESS); } catch(e){}
  }
  if (quotaLeft() <= 0){ own(T('The Free plan allows three questions a day, and today\'s are used. Come back tomorrow, or see Plans in the top bar (or My account → My subscription) to move to a larger plan.')); return; }
  busy = true; D.getElementById('aiMsgs').textContent = ''; S.askQ = q;   /* like a results page: the new answer takes the place of the old one, and the question stays in the box */
  try { history.replaceState(null, '', location.pathname + '?' + (P ? 'in=' + P.id + '&' : '') + 'ask=' + encodeURIComponent(q)); } catch(e){}
  S.verseHits = []; S.lastRefs = []; S.style = null;
  try {
    if (!AI.proxy) await proxyReady;
    var rt = await read(q); if (rt.stopped) return;   /* ggStop has said so */
    if (rt.fatal){ own(groundError(rt.fatal)); return; }
    if (rt.respect === 'decline'){ own(T('The Kosh does not help with a request meant to insult, mock or defame a tradition or community. A question asked in good faith about history, disputes, differences or criticism is welcome.')); return; }
    S.route = rt; if (rt.lang === 'Hindi' || rt.lang === 'Gujarati') S.style = { lang:/[ऀ-ॿ઀-૿]/.test(q) ? rt.lang : 'English' };
    var wait = own(T(ALL ? 'Searching all products…' : 'Searching…')); wait.querySelector('.m-body').classList.add('m-wait');
    var units = [], dirs = { units:[], found:[] };
    try {
      var second = (rt.restated && rt.restated !== q) ? ggMeaning([rt.restated].concat(rt.concepts).join('. ')) : Promise.resolve(null), two = await Promise.all([ggMeaning(q), second]);
      var got = await Promise.all([FROM.indexOf('kosh') > -1 ? fromKosh(q, rt, two[1]) : [], FROM.indexOf('kal') > -1 ? fromKal(q, rt) : [], fromDirs(rt)]);
      var B = ggBooks.pieces(two[0], two[1], ROOM.books); dirs = got[2];
      units = dirs.units.concat(got[0], got[1], (B && (!ALL || B.enough)) ? B.units : []);
    } finally { wait.remove(); }
    var C = { who:ALL ? 'All products' : P.latin, cls:'m-ask', wait:'Reading the pieces found…', units:units, link:link,
      note:units.some(function(u){ return u.kind === 'kal' || u.kind === 'book'; }) ? 'Compare with the printed book before citing.' : '',
      prompt:function(lang, why){ return prompt(units, dirs.found, lang, why); } };
    W.GG_LAST_ASK = { route:rt, units:units, found:dirs.found };
    if (!units.length) C.none = true; else await ggKal.checked(q, C);
    if (C.stopped) return;
    if (C.box){
      S.lastRefs = C.units.filter(function(u){ return u.src === 'kosh' && used(C, u); });   /* gg-care.js: a quiet helpline line under an answer that rests on Vishay 4 */
      further(C.box, C, dirs.found, q); prev = { q:rt.restated || q, direct:C.direct }; return;
    }
    var b = own(C.fatal ? groundError(C.fatal) : C.none ? T(ALL ? 'None of the products answers this question. Try other words, or name a text or a subject.' : 'This product does not answer this question. Try other words, or ask all products together.') : T('The AI did not give a usable answer this time. Please ask again.'));
    further(b, C, dirs.found, q);
    if (!ALL && !C.fatal){ var r2 = el('div', 'm-ask-more'), a2 = el('a', 'm-cite', T('Ask all products')); a2.href = 'ask.html?ask=' + encodeURIComponent(q); r2.appendChild(a2); b.appendChild(r2); }
    prev = { q:rt.restated || q, direct:'' };
  } finally { busy = false; }
};
W.ggAsk = { product:P, all:ALL, from:FROM };

/* ---------- the page ---------- */
var ta = D.getElementById('aiIn'), eg = D.getElementById('askEg');
if (!ALL){
  D.title = P.latin + ' · Gitarth Ganga'; D.getElementById('askDev').textContent = P.dev; D.getElementById('askTitle').textContent = P.latin; D.getElementById('askLine').textContent = P.ask.line;
  var back = D.getElementById('askBack'); back.href = 'product.html?id=' + P.id; back.textContent = '← ' + P.latin; back.setAttribute('data-no-i18n', '');
}
((ALL ? null : P.ask.eg) || ['What is the difference between maya, mrishavada and maya-mrishavada?', 'Why are yugalik animals only countable in number?', 'Who wrote the commentaries on the Nishith Sutra?']).forEach(function(t){
  var b = el('button', 'm-cite', t); b.type = 'button'; b.onclick = function(){ if (S.run || busy) return; ta.value = t; W.askAI(); }; eg.appendChild(b);
});
/* a question brought along in the address is asked once; coming back to the page, or loading it again, only puts it in the box */
W.addEventListener('load', function(){
  var q = ''; try { q = (new URLSearchParams(location.search).get('ask') || '').trim().slice(0, 1200); } catch(e){}
  if (!q){ ta.focus(); return; }
  ta.value = q; var n = (performance.getEntriesByType('navigation') || [])[0];
  if (S.user && !(n && /^(reload|back_forward)$/.test(n.type))) W.askAI();
});
})();
