/* v44.17 AAGAM KALANIDHAN on the Ask page (asked for on 30 Dec 2026), loaded after gg-article.js.
   Volume 1 is DRAFT text: machine-read, not proofread by the institute. It is therefore a SEPARATE source with a separate answer:
   - its own search (words of the question + meaning) over kalanidhan/kal-pieces.json (built by _source/hybrid-search/kal.py from the
     reader's data; the pages on the owner's do-not-publish list hold no text there);
   - its own call and its own box under the Kosh's answer, with "draft, not proofread" on the box and on every quotation;
   - the same check as the Kosh: groundCheck shows a point only with a proof found word for word in the pieces sent.
   Its text is never put among the Kosh's references, never sent with them, and never kept in the conversation that is sent back.
   Nothing is shown when the book does not answer the question. */
(function(){
'use strict';
var W = window, D = document;
if (typeof askAI !== 'function' || typeof groundCheck !== 'function' || !W.ggMeaning) return;
var STAMP = '?v=v44.20-2026-12-30', PAGE = 'product.html?id=aagam-kalanidhan', DATA = null, LOADING = null;
/* how many pieces are sent, how near they must be, and whether the book is asked at all: d.settings, from _source/hybrid-search/sources.json */
function T(s){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; }
function el(tag, cls, text){ var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

/* ---------- the data: fetched once, only when a question is asked ---------- */
function load(){
  if (DATA) return Promise.resolve(DATA);
  if (LOADING) return LOADING;
  return (LOADING = Promise.all([fetch('kalanidhan/kal-pieces.json' + STAMP).then(function(r){ if (!r.ok) throw new Error('http ' + r.status); return r.json(); }), ggNormLoad()]).then(function(r){
    var d = r[0], words = {};
    if (!W.ggVerse) throw new Error('verse-norm');
    d.pieces.forEach(function(p, i){ ggVerse.vtokens(p[2] + ' ' + p[4]).forEach(function(k){ (words[k] = words[k] || []).push(i); }); });
    d.words = words; return (DATA = d);
  }).catch(function(e){ LOADING = null; throw e; }));
}
/* a word of the question also meets its longer forms (યુગલિક - યુગલિકોમાં): the first letters of a long key */
function postings(d, k){
  if (!d.stem){ d.stem = {}; Object.keys(d.words).forEach(function(w){ if (w.length >= 5){ var s = w.slice(0, 5); (d.stem[s] = d.stem[s] || []).push(w); } }); }
  var out = {}; (d.words[k] || []).forEach(function(i){ out[i] = 1; });
  if (k.length >= 5) (d.stem[k.slice(0, 5)] || []).forEach(function(w){ if (w.indexOf(k) === 0 || k.indexOf(w) === 0) d.words[w].forEach(function(i){ if (!out[i]) out[i] = 0.8; }); });
  return out;
}
function byWords(d, texts, max){
  var score = {}, N = d.pieces.length, seen = {}, total = 0, met = {};
  texts.forEach(function(x){ ggVerse.vtokens(x.s).forEach(function(k){
    if (seen[k]) return; seen[k] = 1;
    var P = postings(d, k), n = Object.keys(P).length; if (!n || n > N / 3) return;
    var idf = Math.log(1 + N / n) * x.w; total += idf;
    for (var i in P){ score[i] = (score[i] || 0) + idf * P[i]; met[i] = (met[i] || 0) + 1; }
  }); });
  return Object.keys(score).map(function(i){ return { i:+i, s:score[i] * (d.pieces[i][3] === 'table' ? 0.75 : 1), n:met[i] }; }).sort(function(a, b){ return b.s - a.s || a.i - b.i; }).slice(0, max || 60).map(function(x){ x.share = total ? x.s / total : 0; return x; });
}
/* the pieces to send: words and meaning joined, explanations before tables, then what the best pieces lead to on their own page and in the
   "Analytical remark" they name */
async function find(q, rt){
  var d = await load(), texts = [{ s:q, w:1 }];
  if (rt){ (rt.forms || []).slice(0, 4).forEach(function(f){ texts.push({ s:(f || []).slice(0, 5).join(' '), w:0.6 }); }); texts.push({ s:(rt.terms || []).join(' '), w:0.4 }); }
  var words = byWords(d, texts), m = await ggMeaning(q), m2 = (rt && rt.restated && rt.restated !== q) ? await ggMeaning([rt.restated].concat(rt.concepts || []).join('. ')) : null;
  var f = {}, best = 0;
  function rank(L, w){ L.forEach(function(i, r){ f[i] = (f[i] || 0) + w / (12 + r); }); }
  rank(words.map(function(x){ return x.i; }), 1);
  [m, m2].forEach(function(x){ if (!x || !x.kal) return; x.kal.forEach(function(h){ best = Math.max(best, h[1]); }); rank(x.kal.map(function(h){ return h[0]; }), 0.9); });
  var strong = /[ऀ-ॿ઀-૿]/.test(q) && words.length && words[0].n >= d.settings.wordsMet && words[0].share >= d.settings.wordShare;   /* English words are too common to decide by themselves: meaning decides there */
  var order = Object.keys(f).map(Number).sort(function(a, b){ return f[b] * (d.pieces[b][3] === 'table' ? 0.8 : 1) - f[a] * (d.pieces[a][3] === 'table' ? 0.8 : 1) || a - b; });
  var out = [], per = {}, size = 0;
  function add(i, cap){ var p = d.pieces[i], k = p[0] + ':' + p[1]; if (out.indexOf(i) > -1 || (cap && (per[k] || 0) >= cap) || size + p[4].length > d.settings.letters) return; per[k] = (per[k] || 0) + 1; size += p[4].length; out.push(i); }
  order.slice(0, 5).forEach(function(i){ add(i, 4); });
  order.slice(0, 3).forEach(function(i){
    var p = d.pieces[i];
    for (var j = Math.max(0, i - 3); j <= i + 6 && j < d.pieces.length; j++) if (d.pieces[j][0] === p[0] && d.pieces[j][1] === p[1] && d.pieces[j][3] !== 'table') add(j);
    if (d.follow[i]) ofRemark(d, texts, p, d.follow[i]).slice(0, 5).forEach(function(x){ add(x); });
  });
  order.slice(5, 40).forEach(function(i){ if (out.length < d.settings.send) add(i, 3); });
  return { ids:out, mean:best, strong:!!strong, share:words.length ? words[0].share : 0, n:words.length ? words[0].n : 0 };
}
/* the explaining text of one Analytical Remark, in the script of the piece that names it, nearest first to the question and to that piece's own words */
function ofRemark(d, texts, p, no){
  var gu = /[઀-૿]/.test(p[4]);
  return byWords(d, texts.concat([{ s:p[4], w:1 }]), 1e9).filter(function(x){ var y = d.pieces[x.i]; return d.remarks[y[0] + ':' + y[1]] === no && y[3] === 'text' && /[઀-૿]/.test(y[4]) === gu; }).map(function(x){ return x.i; });
}
function where(d, p){ return (d.books[p[0]] || p[0]) + (p[0] === 'FC' ? '' : ', p. ' + p[1]); }

/* ---------- the instructions ---------- */
function prompt(d, ids, lang, why){
  return [
    'You answer a question from ONE book only: Aagam Kalanidhan, Volume 1, of Gitarth Ganga, a Jain scriptural research institute. It explains the 24th Shataka of the Bhagavati Sutra: where beings are born (upapāta), in what number, with what body, bone structure, life-span, leshya, knowledge and so on. The pieces of the book that may bear on the question are below.',
    'RULES',
    '- Use only these pieces: no outside knowledge. No exception, reason, number or claim that they do not state.',
    '- If they do not answer the question, reply exactly: {"fit":"none","covered":false,"points":[]}. Being near the topic is not enough. Never fill the answer with other facts of the book.',
    '- Write "direct", "text", "differs" and "gaps" in ' + lang + '.' + (lang === 'English' ? ' Pure, correct English, also when the question is in Hindi or Gujarati words written in Latin letters. A Jain term may stand, with its meaning beside it.' : ''),
    '- When the question asks WHY, give the reason the book gives. Keep apart what the book says by itself and what it quotes from a scripture (its footnotes): name the scripture only where the piece names it.',
    '- When a piece raises the same question and sends the reader to an "Analytical remark", the pieces of that remark are given too: use them for the answer.',
    '- Another opinion (matāntara) that the pieces record goes in "differs", with whose it is.',
    '- A piece marked TABLE is a table of the book with each row written out: "row — column: value". ज./જ. = least, उ./ઉ. = most.',
    '- "points": 1 to 5, each "text" one to four sentences that say only what its proofs say. "proof": 1 to 2 exact copies, letter for letter, of 20 to 160 characters from ONE piece; leave the marks such as [3] as they stand. A point whose proof is not found word for word is deleted.',
    '- "direct": one to three sentences that answer the question and say only what the points prove. "gaps": what is asked and not answered here, or "".',
    why ? '- Your previous reply could not be used (' + why + '). Copy every proof letter for letter; keep proofs short.' : '',
    'REPLY WITH JSON ONLY: {"fit":"full","direct":"...","points":[{"text":"...","proof":[{"quote":"...","granth":"the label of the piece"}]}],"differs":"","gaps":"","covered":true}',
    '',
    '=== PIECES OF AAGAM KALANIDHAN ==='
  ].filter(Boolean).concat(ids.map(function(i){ var p = d.pieces[i]; return '[' + where(d, p) + (p[2] ? ' · ' + p[2] : '') + ']' + (p[3] === 'table' ? ' TABLE' : p[3] === 'footnote' ? ' FOOTNOTE' : '') + '\n' + p[4]; })).join('\n');
}

/* ---------- the answer ---------- */
async function answer(q, o){
  var rt = S.route && S.askQ === q ? S.route : null, hit;
  try { hit = await find(q, rt); } catch (e){ console.info('[Kosh] Aagam Kalanidhan not searched: ' + (e && e.message)); return null; }
  W.GG_LAST_KAL = hit;
  if (!DATA.settings.ask) return null;   /* switched off in sources.json */
  if (!hit.ids.length || !(hit.strong || hit.mean >= (o && o.status === 'answered' && o.fit === 'full' ? DATA.settings.meanFull : DATA.settings.meanElse))) return null;
  if (S.run) return null;   /* a new question has begun */
  var d = DATA;
  return checked(q, o, {
    who:'Aagam Kalanidhan', cls:'', wait:'Looking in Aagam Kalanidhan…', mark:'draft, not proofread',
    note:'From Aagam Kalanidhan, Volume 1: draft text, not proofread. Compare every quotation with the printed page before you use it.',
    units:hit.ids.map(function(i){ var p = d.pieces[i]; return { kind:'kal', label:where(d, p), type:p[3], text:p[4], piece:p }; }),
    prompt:function(lang, why){ return prompt(d, hit.ids, lang, why); }, link:function(u){ return link(d, u); }
  });
}
/* v44.20: one checked answer from a separate source, in its own box (also used by gg-books.js). C.units = the pieces sent; a point is shown only with a proof
   found word for word in them. null = nothing to show. */
async function checked(q, o, C){
  if (S.run) return null;
  var units = C.units;
  var virt = [{ no:'', dev:'', sc:units.map(function(u){ return { t:'', s:u.text }; }) }];
  var lang = (S.style && S.style.lang) || askLang(q) || 'English', level = W.ggLevel ? ggLevel() : 'min', run = groundStart(), g = null, why = '';
  var keep = { analogy:S.analogy, multi:S.multi, article:S.article, briefCtx:S.briefCtx };
  run.wait = push('ai', ''); chat.pop(); var wb = run.wait.querySelector('.m-body'); wb.classList.add('m-wait'); wb.textContent = T(C.wait);
  S.briefCtx = null;   /* Stop here must not record the question, which already has its answer, as stopped */
  try {
    var headers = { 'Content-Type':'application/json' }, end = AI.proxy || AI.url, models = null;
    if (AI.proxy){ headers['X-GG-Visitor'] = visitorId(); if (W.GG_ACCESS) headers['X-GG-Access'] = W.GG_ACCESS; }
    else { headers['Authorization'] = 'Bearer ' + AI.key; models = await candidateModels(); }
    for (var k = 0; k < 2 && !g && !run.stopped; k++){
      try {
        var r = await groundCall(end, headers, AI.proxy ? level : models[Math.min(k, models.length - 1)], [{ role:'system', content:C.prompt(lang, why) }, { role:'user', content:q }], 3000, GROUND_MS, run, AI.proxy ? { level:level, attempt:k, kind:'kal' } : null);
        if (run.stopped) break;
        var obj = parseGround(r.text); if (!obj){ why = 'it was not complete JSON'; continue; }
        if (obj.fit === 'none' || obj.covered === false) break;
        S.analogy = false; S.multi = null; S.article = null;
        var c; try { c = groundCheck(obj, units, virt, null); } finally { S.analogy = keep.analogy; S.multi = keep.multi; S.article = keep.article; }
        console.info('[Kosh] ' + C.who + ': ' + c.points.length + ' of ' + obj.points.length + ' points have a proof found in its text' + (c.dropped.length ? ' | ' + c.dropped.join(' | ') : ''));
        if (c.points.length) g = c; else why = 'no proof was found in the pieces';
      } catch (e){ if (/^(badkey|ratelimited|levellimit|forbidden|access|nocredit)$/.test(e && e.message)) break; }
    }
  } finally { run.done(); S.briefCtx = keep.briefCtx; }
  if (!g || run.stopped) return null;
  if (o && o.status !== 'answered' && !o.counted){ o.counted = true; quotaUse(); }   /* the question got its answer here: counted once, also when two sources answer */
  return show(C, units, g);
}
function link(d, u){
  var p = u.piece, a = el('a', '', 'Aagam Kalanidhan · ' + where(d, p)); a.href = PAGE + '#kal-' + p[0] + '-' + encodeURIComponent(p[1]); a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('data-no-i18n', ''); return a;
}
function show(C, units, g){
  var box = push('ai', ''); chat.pop(); box.classList.add('m-kal'); if (C.cls) box.classList.add(C.cls);
  box.querySelector('.m-who').textContent = T(C.who);
  var b = box.querySelector('.m-body'), n = el('p', 'm-kal-note', T(C.note)); n.setAttribute('data-i18n-own', '');
  b.appendChild(n);
  function para(t, cls){ String(t || '').split(/\n\s*\n/).forEach(function(x){ if (x.trim()) b.appendChild(el('p', 'm-para' + (cls ? ' ' + cls : ''), x.trim())); }); }
  para(g.direct, 'm-direct');
  g.points.forEach(function(p){
    para(p.text);
    p.proofs.forEach(function(x){
      var h = HN(x.quote), u = units.filter(function(v){ return v.label === x.label && HN(v.text).indexOf(h) > -1; })[0] || units.filter(function(v){ return HN(v.text).indexOf(h) > -1; })[0]; if (!u) return;
      var bq = el('blockquote', 'dev m-kal-q', '“' + x.quote + '”'), c = el('cite'); c.appendChild(C.link(u));
      c.appendChild(D.createTextNode((u.mark || C.mark ? ' · ' + T(u.mark || C.mark) : '') + (u.type === 'table' ? ' · ' + T('table row, written out by the page') : ''))); bq.appendChild(c); b.appendChild(bq);
    });
  });
  if (g.differs) b.appendChild(el('p', 'm-para', T('Where the texts differ:') + ' ' + g.differs));
  if (g.gaps) b.appendChild(el('p', 'm-para', T('What the book does not say here:') + ' ' + g.gaps));
  var m = D.getElementById('aiMsgs'); if (m) m.scrollTop = Math.max(0, box.offsetTop - m.offsetTop - 40);
  return box;
}

/* ---------- after the Kosh's own answer (or when it has none) ---------- */
var last = null, _bd = W.ggBriefDone, _ask = askAI;
W.ggBriefDone = function(o){ last = o; if (typeof _bd === 'function') return _bd.apply(this, arguments); };
askAI = W.askAI = async function(){
  var ta = D.getElementById('aiIn'), q = ta ? ta.value.trim() : '', busy = !!S.run; last = null;
  var r = await _ask.apply(this, arguments);
  if (!busy && q && last && last.q === q && /^(answered|no answer)$/.test(last.status) && last.how !== 'quoted' && !S.run) await answer(q, last);
  return r;
};
W.ggKal = { find:find, load:load, answer:answer, checked:checked };
})();
