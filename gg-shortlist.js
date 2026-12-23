/* v43 round 13 (30 Oct 2026): the SHORTLIST of sub-subjects for a question, built by code, no AI.
   Three lists feed it: the names index (books/names.js), the DRAFT English meanings (books/english.js: one line and a few
   keywords per sub-subject) and the DRAFT everyday phrases (books/everyday.js: 8-10 everyday wordings, 2-4 related
   principles and, where it fits, a modern-topic bridge per sub-subject). All three are drafts awaiting the institute's review.
   No DOM here: the same file runs in the page (round13.js hands the shortlist to the router) and in the offline test
   (tests/r13_shortlist.mjs), so what the test measures is what the page does. */
(function(W){
'use strict';
var STOP = {};
('what which does explain about tell means meaning define kosh record records please give describe short simple there with this that from into have more answer question vishay vishays subject subjects cover overview list all each every many much kind kinds type types topic topics sub-subject sub-subjects detail details something interesting is am are was were be been the an of in on to for by at as it its me my we our you your do did can could would should will shall may might and or not no yes these those here who whom whose how when where why also please kindly according say says said jain jainism jaina jains scripture scriptures text texts according teach teaches teaching book books granth agam agama agamas different difference between like want know understand view views concept concepts idea ideas per some any one someone something such than then too very really just because if into onto upon get got make made use used using way ways thing things people person').split(' ').forEach(function(w){ STOP[w] = 1; });
function stem(w){ w = w.toLowerCase(); if (w.length > 5 && /ies$/.test(w)) return w.slice(0, -3) + 'y'; if (w.length > 4 && /(es|ed)$/.test(w)) return w.slice(0, -2); if (w.length > 4 && /ing$/.test(w)) return w.slice(0, -3); if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1); return w; }
function toks(s){ return String(s || '').toLowerCase().replace(/[^a-z0-9\s\-']/g, ' ').split(/[\s\-']+/).filter(function(w){ return w.length > 2 && !STOP[w]; }).map(stem); }
function same(a, b){ if (a === b) return true; if (a.length >= 5 && b.length >= 5) return a.indexOf(b) === 0 || b.indexOf(a) === 0; return false; }
function norm(s){ return ' ' + String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }

var IDX = null;
function index(){
  if (IDX) return IDX;
  var N = (W.KOSH_NAMES && KOSH_NAMES.k) || [], EN = (W.KOSH_EN && KOSH_EN.k) || {}, EV = (W.KOSH_EVERYDAY && KOSH_EVERYDAY.k) || {};
  var df = {}, L = [];
  N.forEach(function(e){
    var x = EN[e.no] || {}, y = EV[e.no] || {};
    var kw = (x.kw || []).map(function(p){ return String(p).toLowerCase(); });
    var ph = (y.ph || []).map(function(p){ return String(p).toLowerCase(); });
    var pr = (y.pr || []).map(function(p){ return String(p).toLowerCase(); });
    var br = String(y.br || '').toLowerCase();
    function set(list){ var o = {}; list.forEach(function(p){ toks(p).forEach(function(w){ o[w] = 1; }); }); return o; }
    var tk = set(kw), tp = set(ph), td = set([x.d || '']), tr = set(pr), tb = set(br ? [br] : []);
    /* bigrams of the phrases: two words in a row ("share password", "aquatic life") identify better than single words */
    var bg = {}; ph.concat(pr).forEach(function(p){ var t = toks(p); for (var i = 0; i + 1 < t.length; i++) bg[t[i] + ' ' + t[i + 1]] = 1; });
    var all = {}; [tk, tp, td, tr, tb].forEach(function(o){ Object.keys(o).forEach(function(w){ all[w] = 1; }); });
    Object.keys(all).forEach(function(w){ df[w] = (df[w] || 0) + 1; });
    L.push({ e:e, no:e.no, v:e.v, kw:kw, ph:ph, phN:ph.map(norm), kwN:kw.map(norm), tk:tk, tp:tp, td:td, tr:tr, tb:tb, bg:bg });
  });
  IDX = { L:L, df:df, n:L.length };
  return IDX;
}
function rare(df, w){ var n = df[w] || 0; return n > 80 ? 0.25 : n > 40 ? 0.5 : n > 15 ? 0.8 : 1; }
/* every sub-subject with a score for the question, best first: {no, v, s, hits, why} */
function score(q){
  var ix = index(), ws = toks(q), qn = norm(q), out = [];
  if (!ws.length) return out;
  var qbg = {}; for (var i = 0; i + 1 < ws.length; i++) qbg[ws[i] + ' ' + ws[i + 1]] = 1;
  ix.L.forEach(function(x){
    var s = 0, hits = 0, why = [], rareHit = false, kwHits = 0, whole = false;
    ws.forEach(function(w){
      var r = rare(ix.df, w), best = 0;
      function has(o){ if (o[w]) return true; for (var k in o) if (same(w, k)) return true; return false; }
      if (has(x.tk)){ best = 10; kwHits++; }
      if (has(x.tp)) best = Math.max(best, 8);
      if (has(x.tb)) best = Math.max(best, 8);   /* the modern-topic bridge counts like a phrase */
      if (has(x.tr)) best = Math.max(best, 6);
      if (has(x.td)) best = Math.max(best, 4);
      if (best){ s += best * r; hits++; why.push(w); if (best >= 6 && w.length >= 5 && (ix.df[w] || 0) <= 15) rareHit = true; }   /* a rare, real word (5+ letters) found in a keyword, a phrase, a principle or the bridge */
    });
    Object.keys(qbg).forEach(function(b){ if (x.bg[b]){ s += 12; why.push('"' + b + '"'); } });
    x.kwN.forEach(function(p){ if (p.trim().indexOf(' ') > -1 && qn.indexOf(p) > -1) s += 15; });   /* a whole multi-word keyword in the question */
    x.kwN.forEach(function(p){ if (p.trim().indexOf(' ') > -1 && qn.indexOf(p) > -1) whole = true; });
    x.phN.forEach(function(p){ var t = p.trim(); if (t.length >= 12 && qn.indexOf(p) > -1){ s += 25; whole = true; } else if (t.length >= 12 && t.indexOf(qn.trim()) > -1 && qn.trim().length >= 12){ s += 20; whole = true; } });   /* a whole phrase in the question, or the question inside a phrase */
    /* direct: the match rests on the sub-subject's own keywords or a whole phrase, not on scattered words of the everyday phrases - only
       such a match may answer without the understand step */
    if (s > 0) out.push({ no:x.no, v:x.v, e:x.e, s:Math.round(s * 10) / 10, hits:hits, rareHit:rareHit, kwHits:kwHits, direct:(whole || kwHits >= 2 || (kwHits >= 1 && rareHit)), why:why.slice(0, 6) });
  });
  out.sort(function(a, b){ return b.s - a.s || a.no.localeCompare(b.no, undefined, { numeric:true }); });
  return out;
}
var FIT = 16;   /* at or above this a sub-subject is a real fit for a chip or for the nearest-principle mode; a rare keyword near the top counts too */
/* the shortlist for the router: n entries, the name-rank entries first (opts.first = numbers), then by score, and at least
   two entries of every Vishay that scored at all (so the engine always sees the neighbouring fields) */
function shortlist(q, n, opts){
  n = n || 40; opts = opts || {};
  var sc = score(q), by = {}; sc.forEach(function(x){ by[x.no] = x; });
  var out = [], seen = {};
  function add(no){ if (!no || seen[no]) return; var x = by[no] || fromIndex(no); if (!x) return; seen[no] = 1; out.push(x); }
  (opts.first || []).forEach(add);
  var perV = {}; sc.forEach(function(x){ if (out.length < n - 10 || (perV[x.v] || 0) < 2){ add(x.no); perV[x.v] = (perV[x.v] || 0) + 1; } });
  if (out.length < n) sc.forEach(function(x){ if (out.length < n) add(x.no); });
  /* a question that scores little (a modern case, a name the lists do not know) still gets the broad entries of every Vishay
     - the ones with most passages, round robin - so the engine can choose by concept */
  if (out.length < n / 2){
    var ix = index(), byV = {};
    ix.L.forEach(function(x){ (byV[x.v] = byV[x.v] || []).push(x); });
    Object.keys(byV).forEach(function(v){ byV[v].sort(function(a, b){ return (b.e.n || 0) - (a.e.n || 0); }); });
    var vs = Object.keys(byV).sort(), i = 0;
    while (out.length < n && i < 60){ var v = vs[i % vs.length], x = (byV[v] || [])[Math.floor(i / vs.length)]; if (x && !seen[x.no]){ seen[x.no] = 1; out.push({ no:x.no, v:x.v, e:x.e, s:0, hits:0, why:[], anchor:true }); } i++; }
  }
  return out.slice(0, n);
}
function fromIndex(no){ var ix = index(); for (var i = 0; i < ix.L.length; i++) if (ix.L[i].no === no) return { no:no, v:ix.L[i].v, e:ix.L[i].e, s:0, hits:0, why:[] }; return null; }
/* the entries that are a real fit (for the "closest names" chips and the nearest-principle mode) */
function fit(q, n){ var sc = score(q), top = sc.length ? sc[0].s : 0; return sc.filter(function(x){ return x.s >= FIT || (x.rareHit && x.s >= 12 && x.s >= top * 0.75); }).slice(0, n || 5); }
/* the phrases of one sub-subject, for the router's list (k of them) */
function phrasesOf(no, k){ var EV = (W.KOSH_EVERYDAY && KOSH_EVERYDAY.k) || {}, y = EV[no]; return y ? (y.ph || []).slice(0, k || 4) : []; }
function principlesOf(no){ var EV = (W.KOSH_EVERYDAY && KOSH_EVERYDAY.k) || {}, y = EV[no]; return y ? (y.pr || []) : []; }
function bridgeOf(no){ var EV = (W.KOSH_EVERYDAY && KOSH_EVERYDAY.k) || {}, y = EV[no]; return y ? String(y.br || '') : ''; }
W.ggShortlist = { score:score, shortlist:shortlist, fit:fit, FIT:FIT, phrasesOf:phrasesOf, principlesOf:principlesOf, bridgeOf:bridgeOf, toks:toks, reset:function(){ IDX = null; } };
})(typeof window !== 'undefined' ? window : this);
