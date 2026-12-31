/* v44.17 AAGAM KALANIDHAN, Volume 1: finding its pieces, and one checked answer from a separate source. Loaded on ask.html only (v44.23, owner's word of
   31 Dec 2026: every product answers from its own source; the Ask page of the Kosh no longer loads this file).
   - find(): its own search (words of the question + meaning) over kalanidhan/kal-pieces.json (built by _source/hybrid-search/kal.py from the reader's
     data; the pages on the owner's do-not-publish list hold no text there);
   - checked(): one answer from the pieces given to it, whichever source they are from. groundCheck shows a point only with a proof found word for word in them. */
(function(){
'use strict';
var W = window, D = document;
if (typeof groundCheck !== 'function' || !W.ggMeaning) return;
var STAMP = '?v=v44.29-2026-12-31', PAGE = 'product.html?id=aagam-kalanidhan', DATA = null, LOADING = null;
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
/* the pieces to send: words and meaning joined, explanations before tables; then what the best pieces lead to by the book's own pointers
   (d.hooks, built by kal.py: a mark such as [M3], a footnote, "Analytical remark no. 2", "see the remark of the ... dvar"), and their own page */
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
  function follow(i, deep){
    (d.hooks[i] || []).slice(0, 6).forEach(function(h){
      if (h.length === 6){ add(h[3]); if (deep) follow(h[3], deep - 1); return; }
      nearest(d, texts, i, h).slice(0, h.length === 5 ? 3 : 5).forEach(function(x){ add(x); if (h.length === 5 && deep) follow(x, deep - 1); });
    });
  }
  order.slice(0, 5).forEach(function(i){ follow(i, 1); });
  order.slice(0, 3).forEach(function(i){
    var p = d.pieces[i];
    for (var j = Math.max(0, i - 3); j <= i + 6 && j < d.pieces.length; j++) if (d.pieces[j][0] === p[0] && d.pieces[j][1] === p[1] && d.pieces[j][3] !== 'table') add(j);
  });
  order.slice(5, 40).forEach(function(i){ if (out.length < d.settings.send) add(i, 3); });
  return { ids:out, mean:best, strong:!!strong, share:words.length ? words[0].share : 0, n:words.length ? words[0].n : 0 };
}
/* where a pointer to a whole remark or section leads: its explaining pieces, in the script of the piece that points, nearest first to the question and to
   that piece's own words. h = a pointer of piece i: [from, to, mark, number of the remark] or [from, to, mark, first piece, last piece] */
function target(d, i, h){
  var gu = /[઀-૿]/.test(d.pieces[i][4]);
  return function(j){ var y = d.pieces[j]; return y[3] !== 'table' && j !== i && (h.length === 5 ? j >= h[3] && j <= h[4] : y[3] === 'text' && d.remarks[y[0] + ':' + y[1]] === h[3] && /[઀-૿]/.test(y[4]) === gu); };
}
function nearest(d, texts, i, h){ var ok = target(d, i, h); return byWords(d, texts.concat([{ s:d.pieces[i][4], w:1 }]), 1e9).map(function(x){ return x.i; }).filter(ok); }
/* the pointers that stand in the same paragraph (or table row) as a quotation. Each: its mark, its kind, the book's own text (a note) or heading, and its page */
function leads(d, i, quote){
  var h = HN(quote), out = [];
  function take(i, L, deep){
    L.forEach(function(x){
      var kind = x[2][0] === 'M' ? 'M' : /^[०-९]/.test(x[2]) ? 'F' : x.length === 6 ? 'N' : 'R', j = x[3], text = '';
      if (x.length === 6) text = d.pieces[j][4].slice(x[4], x[5]).trim();
      else if (x.length === 4){ var ok = target(d, i, x); j = d.pieces.findIndex(function(y, k){ return ok(k); }); if (j < 0) return; }
      if (!out.some(function(y){ return y.i === j && y.text === text; })) out.push({ i:j, mark:x[2], kind:kind, text:text, head:kind === 'R' ? d.pieces[j][2].split(' · ')[0] : '' });
      if (deep && x.length === 6) take(j, (d.hooks[j] || []).filter(function(y){ return y[0] >= x[4] && y[0] < x[5]; }), 0);
    });
  }
  take(i, (d.hooks[i] || []).filter(function(x){ return HN(d.pieces[i][4].slice(x[0], x[1])).indexOf(h) > -1; }), 1);
  return out.filter(function(x){ return !x.text || HN(x.text).indexOf(h) < 0; });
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
        /* v44.24: the engine says of every point whether its quotation gives what was asked. One that only says again what the question takes for granted, or is
           background, is not shown; when there is no other, the question is asked once more, and then the pieces do not answer it */
        var said = obj.points.filter(function(p){ return !p || !p.role || /^answer/i.test(p.role); });
        if (said.length < obj.points.length) console.info('[Kosh] ' + C.who + ': ' + (obj.points.length - said.length) + ' points left out: they do not answer the question');
        if (!said.length && obj.points.length){ why = 'no point gives what was asked: they repeat the question or are background'; if (k) C.none = true; continue; }
        obj.points = said;
        S.analogy = false; S.multi = null; S.article = null;
        var c; try { c = groundCheck(obj, units, virt, null); } finally { S.analogy = keep.analogy; S.multi = keep.multi; S.article = keep.article; }
        console.info('[Kosh] ' + C.who + ': ' + c.points.length + ' of ' + obj.points.length + ' points have a proof found in its text' + (c.dropped.length ? ' | ' + c.dropped.join(' | ') : ''));
        /* the summary is held to the points sentence by sentence (ggBacked); without its first sentence the rest is not a summary: then the first point leads */
        if (c.direct && HN(c.direct).indexOf(HN(String(obj.direct).trim().split(/(?<=[।॥.?!])\s+/)[0])) !== 0) c.direct = '';
        if (!c.points.length){ why = 'no proof was found in the pieces'; continue; }
        if (W.ggSecond){   /* v44.25, gg-verify.js: does each quotation say what its point says, and answer the question? */
          await ggSecond(q, c, units, run, true); if (run.stopped) break;
          if (!c.points.length){ why = 'the quotations did not carry the points, or did not answer what was asked'; if (k) C.none = true; continue; }
        }
        c.next = nextOnes(obj.next, units, c.points, q); g = c;
      } catch (e){ if (/^(badkey|ratelimited|levellimit|forbidden|access|nocredit)$/.test(e && e.message)){ C.fatal = e; break; } }
    }
  } finally { run.done(); S.briefCtx = keep.briefCtx; }
  C.stopped = !!run.stopped; if (!g || run.stopped) return null;
  quotaUse(); C.direct = g.direct || g.points[0].text; C.points = g.points; C.view = view(C, units, g);
  return (C.box = show(C.view, C.ask, C.askNew));
}
/* questions a reader could ask next: each must name a piece that was sent and that this answer did not use, so that there is something to answer it from */
function nextOnes(L, units, points, q){
  var out = [];
  (Array.isArray(L) ? L : []).forEach(function(x){
    var t = String((x && x.q) || '').trim(), from = HN(String((x && x.from) || '').replace(/^\[|\]$/g, '')); if (t.length < 8 || t.length > 200 || from.length < 4 || HN(t) === HN(q)) return;
    var U = units.filter(function(u){ var l = HN(u.label); return l.length > 3 && (from === l || from.indexOf(l + '·') === 0); });
    if (!U.some(function(u){ return !points.some(function(p){ return p.proofs.some(function(y){ return HN(u.text).indexOf(HN(y.quote)) > -1; }); }); }) || out.indexOf(t) > -1) return;
    out.push(t);
  });
  return out.slice(0, 3);
}
/* the passage a quotation stands in, for the page beside the answer; Aagam Kalanidhan shows its whole page instead */
function around(t, quote){ t = String(t || ''); if (t.length <= 1400) return t; var a = Math.max(0, t.indexOf(quote) - 500); return (a ? '…' : '') + t.slice(a, a + 1400) + (a + 1400 < t.length ? '…' : ''); }
/* what is shown, as plain data, so that a kept conversation shows the same answer again without asking (gg-ask.js) */
function view(C, units, g){
  var seen = [], v = { who:C.who, cls:C.cls || '', fit:g.fit, direct:g.direct, differs:g.differs, gaps:g.gaps, note:C.note || '', leads:[], points:[], next:g.next || [] };
  v.points = g.points.map(function(p){
    return { text:p.text, proofs:p.proofs.map(function(x){
      var h = HN(x.quote), u = units.filter(function(v){ return v.label === x.label && HN(v.text).indexOf(h) > -1; })[0] || units.filter(function(v){ return HN(v.text).indexOf(h) > -1; })[0]; if (!u) return null;
      var L = DATA && u.kind === 'kal' ? leads(DATA, DATA.pieces.indexOf(u.piece), x.quote) : [];
      L.forEach(function(l){ var k = l.i + l.text; if (seen.indexOf(k) < 0){ seen.push(k); v.leads.push(l); } });
      return { quote:x.quote, table:u.type === 'table', link:C.link(u), kal:u.kind === 'kal' ? [u.piece[0], u.piece[1]] : null, ctx:u.kind === 'kal' ? '' : around(u.text, x.quote),
        notes:L.filter(function(l){ return l.text; }).map(function(l){ return pointer(C, l); }) };
    }).filter(Boolean) };
  });
  var shown = HN(v.points.map(function(p){ return p.proofs.map(function(x){ return x.quote; }).join(' '); }).join(' '));
  v.leads = v.leads.filter(function(l){ return !l.text || shown.indexOf(HN(l.text)) < 0; }).slice(0, 8).map(function(l){ return pointer(C, l); });
  if (DATA) v.asks = asks(DATA, units, v, C.q || '');
  return v;
}
/* v44.27 THE QUESTIONS THE BOOK ITSELF ASKS, in its own words: in the passages quoted, then the "Analytical remark" they lead to (its heading and its questions),
   then the other pieces found in the Remarks. No AI. A short one ("What is the reason?") cannot stand alone; the pages with Roman numbers are the book's front matter */
var ALONE = 40;
function script(t){ return /[\u0A80-\u0AFF]/.test(t) ? 'gu' : /[\u0900-\u097F]/.test(t) ? 'hi' : 'en'; }
function asks(d, units, v, asked){
  var out = [], had = HN(asked), P0 = [], more = [];
  v.points.forEach(function(p){ p.proofs.forEach(function(x){ if (!x.kal) return; d.pieces.forEach(function(y, i){ if (y[0] === x.kal[0] && y[1] === x.kal[1] && P0.indexOf(i) < 0 && HN(y[4]).indexOf(HN(x.quote)) > -1) P0.push(i); }); }); });
  if (!P0.length) return out; var sc = script(d.pieces[P0[0]][4]);
  function put(t, i){
    t = t.replace(/^[^\p{L}\p{N}]+/u, '').trim(); var h = HN(t); if (h.length < ALONE || script(t) !== sc || (had && (h.indexOf(had) > -1 || had.indexOf(h) > -1))) return;
    if (out.length < 4 && !out.some(function(x){ return HN(x.q) === h; })) out.push({ q:t.slice(0, 400), kal:[d.pieces[i][0], d.pieces[i][1]], link:{ t:where(d, d.pieces[i]), href:'product.html?id=aagam-kalanidhan#kal-' + d.pieces[i][0] + '-' + encodeURIComponent(d.pieces[i][1]) } });
  }
  function inside(i){ var y = d.pieces[i]; if (y[3] === 'text' && !/^[ivxl]+$/i.test(y[1])) (y[4].match(/[^?।.\n!]*\?/g) || []).forEach(function(t){ put(t, i); }); }
  P0.forEach(inside);
  P0.forEach(function(i){ (d.hooks[i] || []).forEach(function(h){ if (h.length === 4 && more.indexOf(h[3]) < 0) more.push(h[3]); }); });
  more.forEach(function(n){ var first = 1; d.pieces.forEach(function(y, i){ if (d.remarks[y[0] + ':' + y[1]] !== n || script(y[4]) !== sc) return; if (first){ put(y[2].split(' · ')[0], i); first = 0; } if (out.length < 3) inside(i); }); });
  var RB = Object.keys(d.remarks).map(function(k){ return k.split(':')[0]; });   /* the book(s) of remarks */
  units.forEach(function(u){ if (u.kind === 'kal' && RB.indexOf(u.piece[0]) > -1) inside(d.pieces.indexOf(u.piece)); });
  return out;
}
function pointer(C, l){ var p = DATA.pieces[l.i]; return { kind:l.kind, mark:l.mark, text:l.text, head:l.head, kal:[p[0], p[1]], link:C.link({ kind:'kal', src:'kal', piece:p, label:where(DATA, p) }) }; }
/* a link of an answer: { t: its words, href: a page of this site or '' } */
function linkEl(x){
  var ok = /^(achaurya|product|ask)\.html(?=[?#]|$)/.test(x.href || ''), a = el(ok ? 'a' : 'span', '', x.t); a.setAttribute('data-no-i18n', '');
  if (ok){ a.href = x.href; a.target = '_blank'; a.rel = 'noopener'; } return a;
}
/* the source of a quotation: a press opens it beside the answer (gg-answer.js); with Ctrl, or without that file, its link opens as usual */
function source(x, who){
  var a = linkEl(x.link); if (!W.ggAnswer || !(x.kal || x.ctx)) return a;
  if (a.tagName !== 'A'){ var b = el('button', 'm-src', x.link.t); b.type = 'button'; b.setAttribute('data-no-i18n', ''); a = b; }
  a.addEventListener('click', function(e){ if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); ggAnswer.panel(x, a, who); }); return a;
}
/* the book's own text with its marks ([M3], [८]) as buttons: a press opens the note right there */
function marked(host, text, notes, after){
  String(text).split(/(\[[^\[\]]{1,9}\])/).forEach(function(s, i){
    var k = i % 2 ? s.slice(1, -1).split(/[,-]/).map(function(z){ return z.replace(/[૦-૯]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0x180); }); }) : [], N = (notes || []).filter(function(n){ return n.text && k.indexOf(n.mark) > -1; });
    if (!N.length){ if (s) host.appendChild(D.createTextNode(s)); return; }
    var b = el('button', 'm-mark', s), open = null; b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.title = N.map(function(n){ return T(LEAD[n.kind]); }).join(', ');
    b.onclick = function(){
      if (open){ open.remove(); open = null; b.setAttribute('aria-expanded', 'false'); return; }
      open = el('span', 'm-mark-note'); N.forEach(function(n){ var o = el('span', 'm-mark-one'), h = el('b', 'm-lead-k', T(LEAD[n.kind]) + ' ' + n.mark); h.setAttribute('data-i18n-own', ''); o.appendChild(h); marked(o, bare(n.text), notes, o); open.appendChild(o); });
      after.appendChild(open); b.setAttribute('aria-expanded', 'true');
    };
    host.appendChild(b);
  });
}
function bare(t){ return t.replace(/^(Footnote )?(M?\d+|[A-H]|[०-९૦-૯]+)\s?[.:]?\s+/, ''); }
var LEAD = { M:'Another opinion (matantar)', F:'Footnote', N:'Note', R:'See also in the book' };
function show(v, ask, askNew){
  var box = push('ai', ''); chat.pop(); box.classList.add('m-kal'); if (v.cls) box.classList.add(v.cls);
  box.querySelector('.m-who').textContent = T(v.who);
  var b = box.querySelector('.m-body');
  function para(t, cls){ String(t || '').split(/\n\s*\n/).forEach(function(x){ if (x.trim()) b.appendChild(el('p', 'm-para' + (cls ? ' ' + cls : ''), x.trim())); }); }
  if (v.fit === 'analogy'){ var an = el('p', 'm-kal-note', T('The texts do not speak of this directly. This is their principle, applied to your question.')); an.setAttribute('data-i18n-own', ''); b.appendChild(an); }
  para(v.direct, 'm-direct');
  v.points.forEach(function(p, i){
    para(p.text, !v.direct && !i ? 'm-direct' : '');
    p.proofs.forEach(function(x){
      var bq = el('blockquote', 'dev m-kal-q'), qt = el('span', 'm-kal-t'), c = el('cite'); marked(qt, '“' + x.quote + '”', x.notes, qt); bq.appendChild(qt); c.appendChild(source(x, v.who));
      if (x.table) c.appendChild(D.createTextNode(' · ' + T('table row, written out by the page'))); bq.appendChild(c); b.appendChild(bq);
    });
  });
  if (v.differs) b.appendChild(el('p', 'm-para', T('Where the texts differ:') + ' ' + v.differs));
  if (v.leads && v.leads.length){   /* placed by the page, word for word from the book: the AI cannot forget or change it */
    var L = el('div', 'm-leads'), t = el('p', 'm-leads-h', T('The book itself points to')); t.setAttribute('data-i18n-own', ''); L.appendChild(t);
    v.leads.forEach(function(x){
      var q = el('blockquote', 'dev m-kal-q'), k = el('b', 'm-lead-k', T(LEAD[x.kind] || LEAD.N) + (x.kind === 'R' ? '' : ' ' + x.mark)); k.setAttribute('data-i18n-own', ''); q.appendChild(k);
      var tx = bare(x.text) || (x.head && HN(x.head) !== HN(x.mark) ? x.mark + ' · ' + x.head : x.mark); var lt = el('span', 'm-lead-t'); marked(lt, tx, v.leads, lt); q.appendChild(lt);
      var c = el('cite'); c.appendChild(source(x, v.who)); q.appendChild(c); L.appendChild(q);
    });
    b.appendChild(L);
  }
  if (v.gaps) b.appendChild(el('p', 'm-para', T('What the texts do not say here:') + ' ' + v.gaps));
  if (v.note){ var n = el('p', 'm-kal-note', T(v.note)); n.setAttribute('data-i18n-own', ''); b.appendChild(n); }
  if (v.asks && v.asks.length && askNew){
    var rq = el('div', 'm-asks'), rh = el('p', 'm-leads-h', T('The book itself asks')); rh.setAttribute('data-i18n-own', ''); rq.appendChild(rh);
    v.asks.forEach(function(a){
      var z = el('button', 'm-askq'), t = el('span', 'dev', a.q), s = el('small', '', a.link.t + ' · '), g = el('b', '', T('Ask in a new chat') + ' →'); z.type = 'button'; t.setAttribute('data-no-i18n', ''); s.setAttribute('data-i18n-own', '');
      s.appendChild(g); z.appendChild(t); z.appendChild(s); z.onclick = function(){ askNew(a); }; rq.appendChild(z);
    }); box.appendChild(rq);
  }
  if (v.next && v.next.length && ask){
    var nx = el('div', 'm-next'), nh = el('span', 'm-act-l', T('Ask next')); nh.setAttribute('data-i18n-own', ''); nx.appendChild(nh);
    v.next.forEach(function(t){ var z = el('button', 'm-cite', t); z.type = 'button'; z.onclick = function(){ ask(t); }; nx.appendChild(z); }); box.appendChild(nx);
  }
  return box;
}

W.ggKal = { find:find, load:load, checked:checked, where:where, leads:leads, show:show, bare:bare };
})();
