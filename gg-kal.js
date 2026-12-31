/* v44.17 AAGAM KALANIDHAN, Volume 1: finding its pieces, and one checked answer from a separate source. Loaded on ask.html only (v44.23, owner's word of
   31 Dec 2026: every product answers from its own source; the Ask page of the Kosh no longer loads this file).
   - find(): its own search (words of the question + meaning) over kalanidhan/kal-pieces.json (built by _source/hybrid-search/kal.py from the reader's
     data; the pages on the owner's do-not-publish list hold no text there);
   - checked(): one answer from the pieces given to it, whichever source they are from. groundCheck shows a point only with a proof found word for word in them. */
(function(){
'use strict';
var W = window, D = document;
if (typeof groundCheck !== 'function' || !W.ggMeaning) return;
var STAMP = '?v=v44.23-2026-12-31', PAGE = 'product.html?id=aagam-kalanidhan', DATA = null, LOADING = null;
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

/* v44.20: one checked answer from a separate source, in its own box. C.units = the pieces sent; a point is shown only with a proof
   found word for word in them. null = nothing to show; then C.fatal (an error that ends it), C.none (the engine said that the pieces do not answer)
   or neither (no usable answer). C.box = what was shown, C.direct = its first lines. */
async function checked(q, C){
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
        if (obj.fit === 'none' || obj.covered === false){ C.none = true; break; }
        S.analogy = false; S.multi = null; S.article = null;
        var c; try { c = groundCheck(obj, units, virt, null); } finally { S.analogy = keep.analogy; S.multi = keep.multi; S.article = keep.article; }
        console.info('[Kosh] ' + C.who + ': ' + c.points.length + ' of ' + obj.points.length + ' points have a proof found in its text' + (c.dropped.length ? ' | ' + c.dropped.join(' | ') : ''));
        if (c.points.length) g = c; else why = 'no proof was found in the pieces';
      } catch (e){ if (/^(badkey|ratelimited|levellimit|forbidden|access|nocredit)$/.test(e && e.message)){ C.fatal = e; break; } }
    }
  } finally { run.done(); S.briefCtx = keep.briefCtx; }
  C.stopped = !!run.stopped; if (!g || run.stopped) return null;
  quotaUse(); C.direct = g.direct; C.points = g.points;
  return (C.box = show(C, units, g));
}
function link(d, u){
  var p = u.piece, a = el('a', '', 'Aagam Kalanidhan · ' + where(d, p)); a.href = PAGE + '#kal-' + p[0] + '-' + encodeURIComponent(p[1]); a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('data-no-i18n', ''); return a;
}
function show(C, units, g){
  var box = push('ai', ''); chat.pop(); box.classList.add('m-kal'); if (C.cls) box.classList.add(C.cls);
  box.querySelector('.m-who').textContent = T(C.who);
  var b = box.querySelector('.m-body');
  function para(t, cls){ String(t || '').split(/\n\s*\n/).forEach(function(x){ if (x.trim()) b.appendChild(el('p', 'm-para' + (cls ? ' ' + cls : ''), x.trim())); }); }
  if (g.fit === 'analogy'){ var an = el('p', 'm-kal-note', T('The texts do not speak of this directly. This is their principle, applied to your question.')); an.setAttribute('data-i18n-own', ''); b.appendChild(an); }
  para(g.direct, 'm-direct');
  g.points.forEach(function(p){
    para(p.text);
    p.proofs.forEach(function(x){
      var h = HN(x.quote), u = units.filter(function(v){ return v.label === x.label && HN(v.text).indexOf(h) > -1; })[0] || units.filter(function(v){ return HN(v.text).indexOf(h) > -1; })[0]; if (!u) return;
      var bq = el('blockquote', 'dev m-kal-q', '“' + x.quote + '”'), c = el('cite'); c.appendChild(C.link(u));
      c.appendChild(D.createTextNode((u.type === 'table' ? ' · ' + T('table row, written out by the page') : ''))); bq.appendChild(c); b.appendChild(bq);
    });
  });
  if (g.differs) b.appendChild(el('p', 'm-para', T('Where the texts differ:') + ' ' + g.differs));
  if (g.gaps) b.appendChild(el('p', 'm-para', T('What the texts do not say here:') + ' ' + g.gaps));
  if (C.note){ var n = el('p', 'm-kal-note', T(C.note)); n.setAttribute('data-i18n-own', ''); b.appendChild(n); }
  var m = D.getElementById('aiMsgs'); if (m) m.scrollTop = Math.max(0, box.offsetTop - m.offsetTop - 40);
  return box;
}

W.ggKal = { find:find, load:load, checked:checked, where:where, link:link };
})();
