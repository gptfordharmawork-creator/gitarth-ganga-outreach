/* v44.17 AAGAM KALANIDHAN, Volume 1: finding its pieces, and one checked answer from a separate source. Loaded on ask.html only (v44.23, owner's word of
   31 Dec 2026: every product answers from its own source; the Ask page of the Kosh no longer loads this file).
   - find(): its own search (words of the question + meaning) over kalanidhan/kal-pieces.json (built by _source/hybrid-search/kal.py from the reader's
     data; the pages on the owner's do-not-publish list hold no text there);
   - checked(): one answer from the pieces given to it, whichever source they are from. groundCheck shows a point only with a proof found word for word in them. */
(function(){
'use strict';
var W = window, D = document;
if (typeof groundCheck !== 'function' || !W.ggMeaning) return;
var STAMP = '?v=v44.47-2026-12-31', PAGE = 'product.html?id=aagam-kalanidhan', DATA = null, LOADING = null;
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
/* v44.30: a question that names a remark or a printed page ("what does Analytical remark no. 2 say?", "p. 396") gets those pages. The book does not write the number
   of a remark on its pages, so no search by words can find it. force = the number of the remark behind a hook that was pressed */
function digits(s){ return s.replace(/[०-९૦-૯]/g, function(c){ var o = c.charCodeAt(0); return String(o - (o >= 0x0AE6 ? 0x0AE6 : 0x0966)); }); }
function named(d, q, force){
  var t = digits(q), sc = script(q), m = force ? [0, force] : /remarks?\s*(?:no\.?|number|-|#)?\s*(\d)(?!\d)/i.exec(t), p = m ? null : /(?:\bp(?:age|g)?\b\.?|પાના|પાનું|પાનાં|પૃષ્ઠ|પેજ|पृष्ठ|पेज|पन्ना)\s*(?:no\.?|number|નં\.?|નંબર|नं\.?)?\s*-?\s*(\d{1,3})(?!\d)/i.exec(t);
  if (!m && !p) return [];
  var L = []; d.pieces.forEach(function(y, i){ if (m ? d.remarks[y[0] + ':' + y[1]] === +m[1] : y[1] === p[1]) L.push(i); });
  var own = L.filter(function(i){ return script(d.pieces[i][4]) === sc; }); if (own.length) L = own;
  return L.filter(function(i){ return d.pieces[i][3] === 'text'; }).concat(L.filter(function(i){ return d.pieces[i][3] !== 'text'; }));
}
/* v44.31: the page of ONE book of Volume 1 looks into that book only: nothing of another book is searched, sent or shown */
var ONLY = ((W.GG_ASK_IN && W.GG_ASK_IN.ask.from) || []).filter(function(x){ return /^K(\d{3}|FC)$/.test(x); }).map(function(x){ return x.slice(1); });
function mayUse(d, i){ return !ONLY.length || ONLY.indexOf(d.pieces[i][0]) > -1; }
async function find(q, rt, force){
  var d = await load(), texts = [{ s:q, w:1 }];
  if (rt){ (rt.forms || []).slice(0, 4).forEach(function(f){ texts.push({ s:(f || []).slice(0, 5).join(' '), w:0.6 }); }); texts.push({ s:(rt.terms || []).join(' '), w:0.4 }); }
  var words = byWords(d, texts, ONLY.length ? 1e9 : 0).filter(function(x){ return mayUse(d, x.i); }).slice(0, 60), m = await ggMeaning(q), m2 = (rt && rt.restated && rt.restated !== q) ? await ggMeaning([rt.restated].concat(rt.concepts || []).join('. ')) : null;
  var f = {}, best = 0;
  function rank(L, w){ L.forEach(function(i, r){ f[i] = (f[i] || 0) + w / (12 + r); }); }
  rank(words.map(function(x){ return x.i; }), 1);
  [m, m2].forEach(function(x){ if (!x || !x.kal) return; var near = x.kal.filter(function(h){ return mayUse(d, h[0]); }); near.forEach(function(h){ best = Math.max(best, h[1]); }); rank(near.map(function(h){ return h[0]; }), 0.9); });
  var strong = /[ऀ-ॿ઀-૿]/.test(q) && words.length && words[0].n >= d.settings.wordsMet && words[0].share >= d.settings.wordShare;   /* English words are too common to decide by themselves: meaning decides there */
  var order = Object.keys(f).map(Number).sort(function(a, b){ return f[b] * (d.pieces[b][3] === 'table' ? 0.8 : 1) - f[a] * (d.pieces[a][3] === 'table' ? 0.8 : 1) || a - b; });
  var out = [], per = {}, size = 0;
  function add(i, cap){ var p = d.pieces[i], k = p[0] + ':' + p[1]; if (!mayUse(d, i) || out.indexOf(i) > -1 || (cap && (per[k] || 0) >= cap) || size + p[4].length > d.settings.letters) return; per[k] = (per[k] || 0) + 1; size += p[4].length; out.push(i); }
  var NM = named(d, q, force); NM.forEach(function(i){ if (size < d.settings.letters * 0.8) add(i); });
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
  return { ids:out, mean:best, strong:!!strong || NM.length > 0, share:words.length ? words[0].share : 0, n:words.length ? words[0].n : 0 };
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
      if (x.length === 6 && !mayUse(d, x[3])) return;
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
/* v44.30: a reply that was cut off: the points that are complete are kept, and go through the same checks as any other */
function rescue(raw){
  var s = String(raw || ''), a = s.search(/"points"\s*:\s*\[/), out = []; if (a < 0) return null;
  for (var i = s.indexOf('[', a) + 1, deep = 0, from = -1, str = false; i < s.length; i++){
    var c = s[i]; if (str){ if (c === '\\') i++; else if (c === '"') str = false; continue; }
    if (c === '"') str = true; else if (c === '{'){ if (!deep++) from = i; } else if (c === '}'){ if (!--deep){ try { out.push(JSON.parse(s.slice(from, i + 1))); } catch (e){} } } else if (c === ']' && !deep) break;
  }
  if (!out.length) return null; var m = /"direct"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(s), f = /"fit"\s*:\s*"(\w+)"/.exec(s), d = ''; try { d = m ? JSON.parse(m[1]) : ''; } catch (e2){}
  return { fit:f ? f[1] : 'full', direct:d, points:out };
}
/* v44.43: ANSWERING BY NUMBER. An engine that has to copy a long Gujarati or Sanskrit sentence slips in a letter, and the check then rightly throws the point away. After a reply that
   failed, the nearest pieces are sent again with every sentence numbered: the engine names the number and the page puts in the source's own words. groundCheck follows as always */
function sentences(t){
  var out = []; String(t || '').split('\n').forEach(function(line){
    var R = new RegExp(STOP.source, 'gi'), a = 0, m; function put(z){ var s = line.slice(a, z).trim(); if (HN(s).length >= 15){ out.push(s); a = z; } }
    while ((m = R.exec(line))){ if (!m[0]){ R.lastIndex++; continue; } put(m.index + m[0].length); } if (line.slice(a).trim()) put(line.length);
  }); return out;
}
function numbered(units, max){
  var map = {}, size = 0, U = [];
  units.forEach(function(u){ if (size > max) return; var i = U.length + 1, L = sentences(u.text); if (!L.length) return; size += u.text.length;
    U.push(Object.assign({}, u, { text:L.map(function(s, j){ map[i + '.' + (j + 1)] = { quote:s, granth:u.label }; return '#' + i + '.' + (j + 1) + ' ' + s; }).join('\n') })); });
  return { units:U, map:map };
}
function byNumber(obj, map){
  obj.points.forEach(function(p){ if (!p) return; var L = Array.isArray(p.proof) ? p.proof : [p.proof];
    p.proof = L.map(function(x){ var t = String(x && typeof x === 'object' ? x.id || x.quote || '' : x || ''), n = /^\s*#?(\d+\.\d+)\s*$/.exec(t) || /^\s*#(\d+\.\d+)\s/.exec(t); return n ? map[n[1]] : x; }).filter(Boolean); }); return obj;   /* only a number that stands alone or carries the #: "12.5" inside copied words is not one */
}
async function checked(q, C){
  if (S.run && !C.run) return null;   /* v44.39: C.run = an answer made ready in the background: nothing on the page is touched (gg-ask.js) */
  var units = C.units;
  var virt = [{ no:'', dev:'', sc:units.map(function(u){ return { t:'', s:u.text }; }) }];
  var lang = C.lang || (S.style && S.style.lang) || answerLang(q) || 'English', level = W.ggLevel ? ggLevel() : 'min', run = C.run || groundStart(), g = null, best = null, why = '', bad = '';
  var keep = { analogy:S.analogy, multi:S.multi, article:S.article, briefCtx:S.briefCtx };
  if (!C.run){ run.wait = push('ai', ''); chat.pop(); var wb = run.wait.querySelector('.m-body'); wb.classList.add('m-wait'); wb.textContent = T(C.wait); }
  if (!C.run) S.briefCtx = null;   /* Stop here must not record the question, which already has its answer, as stopped */
  try {
    var headers = { 'Content-Type':'application/json' }, end = AI.proxy || AI.url, models = null;
    if (AI.proxy){ headers['X-GG-Visitor'] = visitorId(); if (W.GG_ACCESS) headers['X-GG-Access'] = W.GG_ACCESS; }
    else { headers['Authorization'] = 'Bearer ' + AI.key; models = await candidateModels(); }
    C.why = [];
    for (var k = 0; k < 3 && !g && !C.none && !(best && k > 1) && !run.stopped; k++){
      var N = bad || k > 1 ? numbered(units, 15000) : null; bad = '';
      try {
        var r = await groundCall(end, headers, AI.proxy ? level : models[Math.min(k, models.length - 1)], [{ role:'system', content:C.prompt(lang, why, N && N.units) }].concat(C.before ? [{ role:'user', content:C.before }] : [], [{ role:'user', content:q }]), N ? 4000 : 7000, k ? 45000 : GROUND_MS, run, AI.proxy ? { level:level, attempt:k, kind:'kal' } : null);
        if (run.stopped) break;
        var obj = parseGround(r.text) || rescue(r.text); if (!obj){ why = 'it was not complete JSON: give at most 3 points and short texts'; bad = 'format'; C.why.push(bad); continue; }
        if (N) byNumber(obj, N.map);
        if (obj.fit === 'none' || obj.covered === false){ C.none = true; break; }
        /* v44.24: the engine says of every point whether its quotation gives what was asked. One that only says again what the question takes for granted, or is
           background, is not shown; when there is no other, the question is asked once more, and then the pieces do not answer it */
        var said = obj.points.filter(function(p){ return !p || !p.role || /^answer/i.test(p.role); });
        if (said.length < obj.points.length) console.info('[Kosh] ' + C.who + ': ' + (obj.points.length - said.length) + ' points left out: they do not answer the question');
        if (!said.length && obj.points.length){ why = 'no point gives what was asked: they repeat the question or are background'; if (k) C.none = true; continue; }
        obj.points = said;
        S.analogy = false; S.multi = null; S.article = null;
        var c; try { c = groundCheck(obj, units, virt, C.seen ? { quotes:C.seen.quotes.map(HN), texts:[] } : null); } finally { S.analogy = keep.analogy; S.multi = keep.multi; S.article = keep.article; }
        console.info('[Kosh] ' + C.who + ': ' + c.points.length + ' of ' + obj.points.length + ' points have a proof found in its text' + (c.dropped.length ? ' | ' + c.dropped.join(' | ') : ''));
        /* the summary is held to the points sentence by sentence (ggBacked); without its first sentence the rest is not a summary: then the first point leads */
        if (c.direct && HN(c.direct).indexOf(HN(String(obj.direct).trim().split(/(?<=[।॥.?!])\s+/)[0])) !== 0) c.direct = '';
        c.points.forEach(function(p){ var n = +(obj.points[p.n - 1] || {}).part; p.part = C.parts && n >= 1 && n <= C.parts.length ? Math.floor(n) : 0; }); c.many = !!C.parts;
        c.analysis = C.kind === 'article' && c.points.length ? ggAnalysis(obj.analysis, units, virt) : '';
        if (!c.points.length){ bad = 'quotation'; C.why.push(bad); why = C.seen ? 'it gave again what the reader has already read, or no proof was found: give what the first pieces say beyond it' : 'no proof was found in the pieces'; continue; }
        c.points.forEach(function(p){ p.proofs.forEach(function(x){ var h = HN(x.quote), u = units.filter(function(y){ return y.label === x.label && HN(y.text).indexOf(h) > -1; })[0]; if (u) x.quote = toEnd(x.quote, u.text); }); });
        if (W.ggSecond){   /* v44.25, gg-verify.js: does each quotation say what its point says, and answer the question? */
          await ggSecond((C.run && askedOk(obj.asked)) || C.full || q, c, units, run, true); if (run.stopped) break;
          if (!c.points.length){ why = 'the quotations did not carry the points, or did not answer what was asked'; if (k) C.none = true; continue; }
        }
        c.next = nextOnes(obj.next, units, c.points, q); c.nextAt = nextOnes.at; if (C.run) c.asked = askedOk(obj.asked); if (W.ggNoNames){ c.next = c.next.map(ggNoNames); if (c.asked) c.asked = ggNoNames(c.asked); }
        /* v44.41: a difference needs every one of its things; when one has no point, the question is asked once more and the fuller answer is kept */
        if (C.parts){ var gone = C.parts.filter(function(x, i){ return !c.points.some(function(p){ return p.part === i + 1; }); }); c.gone = gone.length;
          if (gone.length && !k){ best = c; why = 'no point with a proof says what this is: ' + gone.join(', ') + '. Give one for each, with its "part"'; continue; } if (best && best.gone <= c.gone) c = best; }
        g = c;
      } catch (e){ if (/^(badkey|ratelimited|levellimit|forbidden|access|nocredit)$/.test(e && e.message)){ C.fatal = e; break; }
        bad = e && e.name === 'AbortError' ? 'time' : /^http \d+( site)?$/.test(e && e.message) ? e.message.slice(5) : 'network'; if (run.stopped) break; C.why.push(bad); why = bad === 'time' ? 'it took too long: at most 3 points, short texts' : ''; console.warn('[Kosh] ' + C.who + ': try ' + (k + 1) + ' failed: ' + (e && e.message)); }
    }
    if (!g && best && !run.stopped){ g = best; C.none = false; C.fatal = null; }
    if (g && !run.stopped){
      C.view = view(C, units, g); if (g.asked) C.view.asked = g.asked;
      if (W.ggSum) await ggSum.add(C.view, run, lang);   /* v44.34: the summary under the quotation */
      if (W.ggLang && !run.stopped) await ggLang.out(C.view, run, C.tl);   /* v44.33: back into the language of the question */
    }
  } finally { run.done(); if (!C.run) S.briefCtx = keep.briefCtx; }
  C.stopped = !!run.stopped; if (!g || run.stopped) return null;
  if (!C.run) quotaUse(); C.direct = g.direct || g.points[0].text; C.points = g.points;
  if (C.run) return C.view;
  return (C.box = show(C.view, C.ask, C.askNew));
}
/* the question that an answer made ready really answers, in the engine's words */
function askedOk(t){ t = String(t || '').trim(); return t.length > 9 && t.length < 221 && /[?？؟]$/.test(t) && !LEAK_RE.test(t) && !/remarks?\s*(?:no|\d|section)|\bp(?:age)?\.?\s*\d/i.test(digits(t)) ? t : ''; }
/* questions a reader could ask next: each must name a piece that was sent and that this answer did not use, so that there is something to answer it from */
/* v44.38: the piece that answers a suggested question is kept with it, so that a press reads on THERE (gg-ask.js) */
function keepUnit(u){ if (u.kind === 'kal') return { ix:DATA.pieces.indexOf(u.piece), h:HN(u.text).slice(0, 40) }; var o = {}; Object.keys(u).forEach(function(k){ if (/^(string|number|boolean)$/.test(typeof u[k])) o[k] = typeof u[k] === 'string' ? u[k].slice(0, 4000) : u[k]; }); return { unit:o }; }
function nextOnes(L, units, points, q){
  var out = [], AT = nextOnes.at = [];
  (Array.isArray(L) ? L : []).forEach(function(x){
    var t = String((x && x.q) || '').trim(), from = HN(String((x && x.from) || '').replace(/^\[|\]$/g, '')); if (/remarks?\s*(?:no|\d|section)|\bp(?:age)?\.?\s*\d|પાના|પૃષ્ઠ|पृष्ठ/i.test(digits(t))) return;   /* a number is no question: what stands there is */
    if (t.length < 8 || t.length > 200 || from.length < 4 || HN(t) === HN(q)) return;
    var U = units.filter(function(u){ var l = HN(u.label); return l.length > 3 && (from === l || from.indexOf(l + '·') === 0); });
    if (!U.length || !U.every(function(u){ return !points.some(function(p){ return p.proofs.some(function(y){ return HN(u.text).indexOf(HN(y.quote)) > -1; }); }); }) || out.indexOf(t) > -1) return;
    out.push(t); AT.push(keepUnit(U.slice().sort(function(a, b){ return near(t, [b.text]) - near(t, [a.text]); })[0]));
  });
  return out.slice(0, 3);
}
/* the passage a quotation stands in, for the page beside the answer; Aagam Kalanidhan shows its whole page instead */
function around(t, quote){ t = String(t || ''); if (t.length <= 1400) return t; var a = Math.max(0, t.indexOf(quote) - 500); return (a ? '…' : '') + t.slice(a, a + 1400) + (a + 1400 < t.length ? '…' : ''); }
/* what is shown, as plain data, so that a kept conversation shows the same answer again without asking (gg-ask.js) */
/* v44.35: a quotation ends before a last sentence that only sends the reader on ("for this see Analytical remark no. 2"): the pointer is followed by the page itself. What is shown is unchanged */
function ended(q){
  var m = /^([\s\S]*[.?!।])\s*([^?!।]*\bremarks?\b[^?!।]*)[।]?\s*$/i.exec(q); if (!m || !/જુઓ|જોવ|જોઈ|જાણવા|देख|\bsee\b|\brefer/i.test(m[2]) || HN(m[2]).length > 90) return q;
  var c = m[1]; if (/\b(?:no|nos)\.$/i.test(c)) return q; return HN(c).length >= 15 ? c : q;
}
/* v44.37: a quotation that stops in the middle of a sentence goes on to its end, letter for letter from the same piece: the conclusion often stands there ("then there | is not Bhava Himsa") */
var STOP = /(?:[?!।॥]|(?<!\b(?:no|nos|p|pp|vol|ch|dr|st|cf|etc|e\.g|i\.e))\.)["”’)\]]*(?=\s|$)/i;
function toEnd(q, text){
  var at = text.indexOf(q), n = q.length;
  if (at < 0){ var m; try { m = new RegExp(q.trim().split(/\s+/).map(function(w){ return w.replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&'); }).join('\\s+')).exec(text); } catch (e){} if (!m) return q; at = m.index; n = m[0].length; }
  var got = text.slice(at, at + n), rest = text.slice(at + n).split('\n')[0]; if (!rest.trim() || new RegExp(STOP.source + '\\s*$', 'i').test(got.trim()) || /[;:|]\s*$/.test(got)) return q;
  if (/^["”’)\]]*[.?!।॥;|]/.test(rest)) return got + /^["”’)\]]*[.?!।॥]*/.exec(rest)[0];
  var e = STOP.exec(rest), semi = rest.search(/;|\s\|/), k = e ? e.index + e[0].length : rest.length; if (semi > -1 && semi < k) k = semi;
  return k > 320 ? q : (got + rest.slice(0, k)).trim();
}
function near(t, L){ var had = {}; ggStems(L.join(' ')).forEach(function(k){ had[k] = 1; }); return ggStems(t).filter(function(k, i, A){ return had[k] && A.indexOf(k) === i; }).length; }
function said(v){ return [v.q || '', v.direct || ''].concat([].concat.apply([], v.points.map(function(p){ return [p.text].concat(p.proofs.map(function(x){ return x.quote; })); }))); }
function view(C, units, g){
  var seen = [], v = { who:C.who, cls:C.cls || '', fit:g.fit, direct:g.direct, differs:g.differs, gaps:g.gaps, note:C.note || '', lean:C.lean ? 1 : 0, leads:[], points:[], next:g.next || [], nextAt:g.nextAt || [] };
  if (C.parts){ v.parts = C.parts; g.points = g.points.slice().sort(function(a, b){ return (a.part || 99) - (b.part || 99); }); } if (g.analysis) v.analysis = g.analysis; if (C.article) v.article = C.article;
  v.points = g.points.map(function(p){
    return { text:p.text, told:!!p.told, part:p.part || 0, proofs:p.proofs.map(function(x){
      var h = HN(x.quote), u = units.filter(function(v){ return v.label === x.label && HN(v.text).indexOf(h) > -1; })[0] || units.filter(function(v){ return HN(v.text).indexOf(h) > -1; })[0]; if (!u) return null;
      var L = DATA && u.kind === 'kal' ? leads(DATA, DATA.pieces.indexOf(u.piece), x.quote) : [];
      L.forEach(function(l){ var k = l.i + l.text; if (seen.indexOf(k) < 0){ seen.push(k); v.leads.push(l); } });
      return { quote:ended(x.quote), table:u.type === 'table', link:C.link(u), kal:u.kind === 'kal' ? [u.piece[0], u.piece[1]] : null, ctx:u.kind === 'kal' ? '' : around(u.text, x.quote),
        notes:L.filter(function(l){ return l.text; }).map(function(l){ return pointer(C, l); }) };
    }).filter(Boolean) };
  });
  var shown = HN(v.points.map(function(p){ return p.proofs.map(function(x){ return x.quote; }).join(' '); }).join(' '));
  v.leads = v.leads.filter(function(l){ return !l.text || shown.indexOf(HN(l.text)) < 0; }).slice(0, 8).map(function(l){ return pointer(C, l); });
  if (DATA) lure(v, C.q || '', units);
  v.q = C.q || ''; v.cand = cands(v);
  /* never a question that this conversation has already had, nor one whose piece it has already shown */
  if (C.past){ var Q0 = C.past.qs.map(HN), S1 = C.past.quotes.map(HN); v.cand = v.cand.filter(function(c){ var p = c.at && (c.at.unit ? c.at.unit.text : (DATA.pieces[c.at.ix] || [])[4]), h = HN(p || ''); return Q0.indexOf(HN(c.q)) < 0 && !(c.remark && C.past.remarks.indexOf(c.remark) > -1) && !(h && !c.book && S1.some(function(x){ return x.length > 14 && h.indexOf(x) > -1; })); }); }
  /* v44.37: what other pieces found speak of, nearest first; v44.39: and what follows the quotation in the book itself, so that there is always something to read on. Only for the AI to make a question of (soft) */
  var L = said(v), seenH = [], P1 = ((C.past && C.past.quotes) || []).concat([].concat.apply([], g.points.map(function(p){ return p.proofs.map(function(y){ return y.quote; }); }))).map(HN).filter(function(x){ return x.length > 14; }), soft = [];
  function fresh(t){ var h = HN(t); return !P1.some(function(x){ return h.indexOf(x) > -1; }); }
  function put(h, u, w){ h = String(h || '').split(' · ').pop().trim(); if (h.length < 8 || seenH.indexOf(h) > -1 || u.text.length < 80 || (u.kind === 'kal' && /^[ivxl]+$/i.test(u.piece[1])) || !fresh(u.text)) return; seenH.push(h); soft.push({ w:w, c:{ q:'What is said about "' + h.slice(0, 160) + '"?', soft:1, at:keepUnit(u) } }); }
  if (DATA) g.points.forEach(function(p){ p.proofs.forEach(function(x){ var h = HN(x.quote), u = units.filter(function(y){ return y.kind === 'kal' && HN(y.text).indexOf(h) > -1; })[0]; if (!u) return;
    var i = DATA.pieces.indexOf(u.piece), n = 0; for (var k = i + 1; k < DATA.pieces.length && k < i + 12 && n < 2; k++){ var y = DATA.pieces[k]; if (y[0] !== u.piece[0]) break; if (y[3] === 'text' && y[4].length > 150 && fresh(y[4])){ n++; put(y[2], { kind:'kal', piece:y, text:y[4] }, 1.5); } } }); });
  units.forEach(function(u){ var w = near((u.head || '') + ' ' + u.text.slice(0, 400), L); if (w > 0 && u.kind !== 'record') put(u.head || u.label, u, w); });
  soft.sort(function(a, b){ return b.w - a.w; }); v.cand = v.cand.concat(soft.slice(0, 4).map(function(x){ return x.c; }));
  return v;
}
/* v44.30 THE HOOK under an answer (owner's wish of 31 Dec 2026: "natural ... make the reader curious"). Never a number ("see Analytical remark no. 2"): the question the book asks at
   that place, and the first lines of the remark that answers it, word for word. By rule, no AI. Also made for a conversation kept from before v44.30 */
function opening(d, n, sc){
  var i = d.pieces.findIndex(function(y){ return d.remarks[y[0] + ':' + y[1]] === n && y[3] === 'text' && script(y[4]) === sc; }); if (i < 0) return null;
  var S0 = d.pieces[i][4].split(/(?<=[.?!।])\s+/), t = ''; for (var k = 0; k < S0.length && (t.length < 60 || t.length + S0[k].length < 190); k++) t += (t ? ' ' : '') + S0[k];
  return { i:i, text:t, head:d.pieces[i][2].split(' · ')[0] };
}
function place(d, i){ var p = d.pieces[i]; return { kal:[p[0], p[1]], link:{ t:where(d, p), href:'product.html?id=aagam-kalanidhan#kal-' + p[0] + '-' + encodeURIComponent(p[1]) } }; }
/* v44.34: what can really be answered next, for the last sentence of the summary (gg-sum.js): the book's own questions, then those of the AI that a piece answers */
function cands(v){ return (v.hook ? [v.hook] : []).concat(v.asks || []).map(function(a){ return { q:a.q, remark:a.remark || 0, kal:a.kal, link:a.link, at:a.ix == null ? null : { ix:a.ix, h:HN(DATA.pieces[a.ix][4]).slice(0, 40), on:1 }, book:1 }; }).concat((v.next || []).map(function(t, i){ return { q:t, at:(v.nextAt || [])[i] || null }; }).filter(function(c){ return !/remark/i.test(c.q); })).slice(0, 6); }
function lure(v, q, units){
  var d = DATA, L = asks(d, units || [], v, q), P0 = [], n = 0, ask = '', at = -1; v.hook = null;
  v.points.forEach(function(p){ p.proofs.forEach(function(x){ if (x.kal) d.pieces.forEach(function(y, i){ if (y[0] === x.kal[0] && y[1] === x.kal[1] && P0.indexOf(i) < 0 && HN(y[4]).indexOf(HN(x.quote)) > -1) P0.push(i); }); }); });
  P0.some(function(i){ return (d.hooks[i] || []).some(function(h){
    if (h.length !== 4 || (d.remarks[d.pieces[i][0] + ':' + d.pieces[i][1]] === h[3])) return false; n = h[3];
    var t = d.pieces[i][4].slice(h[0], h[1]), z = t.indexOf(h[2]), Q = (t.slice(0, z < 0 ? t.length : z).match(/[^?।.\n!]*\?/g) || []).map(function(x){ return core(x.replace(/^[^\p{L}\p{N}]+/u, '').trim()); }).filter(function(x){ return HN(x).length >= 20 && HN(x) !== HN(q); });
    if (Q.length){ ask = Q[Q.length - 1]; at = i; } return true;
  }); });
  if (!n && L.length){ n = d.remarks[L[0].kal.join(':')] || 0; if (n && P0.some(function(i){ return d.remarks[d.pieces[i][0] + ':' + d.pieces[i][1]] === n; })) n = 0; }
  if (n){
    var o = opening(d, n, script(P0.length ? d.pieces[P0[0]][4] : q)); if (o){ if (!ask){ ask = L.length && !d.remarks[L[0].kal.join(':')] ? L[0].q : o.head; at = o.i; } if (HN(ask) !== HN(q)) v.hook = Object.assign({ q:ask, tease:HN(o.text).indexOf(HN(ask)) > -1 ? '' : o.text, remark:n }, place(d, o.i)); }
  }
  if (!v.hook && L.length) v.hook = Object.assign({ tease:'', remark:0 }, L[0]);
  /* the questions of the passage that the hook comes from have the same answer: one of them is enough */
  var from = v.hook && v.hook.remark && at > -1 ? HN(d.pieces[at][4]) : '';
  v.asks = L.filter(function(a){ return !v.hook || (from.indexOf(HN(a.q)) < 0 && HN(a.q) !== HN(v.hook.q) && !(v.hook.remark && d.remarks[a.kal.join(':')] === v.hook.remark) && HN(v.hook.q).indexOf(HN(a.q)) < 0); }).slice(0, 2); v.made = 1; return v;
}
/* does this only say again what the quotations say? Three letters at a time, so that another spelling counts as the same */
function same(t, quotes){ function g(s){ var o = {}, h = HN(s); for (var i = 0; i + 3 <= h.length; i++) o[h.slice(i, i + 3)] = 1; return o; } var a = Object.keys(g(t)), b = g(quotes.join(' ')); return a.length > 5 && a.filter(function(x){ return b[x]; }).length / a.length >= 0.8; }
/* a "point" that only asks a question or sends the reader elsewhere: the hook says it better */
function sends(p){ return p.proofs.length > 0 && p.proofs.every(function(x){ return HN(x.quote.replace(/[^?।.!]*\?/g, ' ').replace(/[^?।.!]*(?:જુઓ|જોવું|જોવી|देखें|देखिए|देखिये|\bsee\b|\brefer to\b)[^?।!]*$/i, ' ')).length < 15; }); }
function solid(v){ var L = v.points.filter(function(p){ return !sends(p); }); return L.length ? L : v.points; }
/* v44.27 THE QUESTIONS THE BOOK ITSELF ASKS, in its own words: in the passages quoted, then the "Analytical remark" they lead to (its heading and its questions),
   then the other pieces found in the Remarks. No AI. A short one ("What is the reason?") cannot stand alone; the pages with Roman numbers are the book's front matter */
var ALONE = 40;
function script(t){ return /[\u0A80-\u0AFF]/.test(t) ? 'gu' : /[\u0900-\u097F]/.test(t) ? 'hi' : 'en'; }
/* "Here the question may arise that, <question>": only the question itself, its words untouched */
function core(t){ var c = t.replace(/^[^?]*(?:પૂછે|પ્રશ્ન|पूछे|पूछें|प्रश्न)[^,?]*?\s(?:કે|कि),?\s+/, ''); return HN(c).length >= 20 ? c : t; }
function asks(d, units, v, asked){
  var out = [], had = HN(asked), P0 = [], more = [];
  v.points.forEach(function(p){ p.proofs.forEach(function(x){ if (!x.kal) return; d.pieces.forEach(function(y, i){ if (y[0] === x.kal[0] && y[1] === x.kal[1] && P0.indexOf(i) < 0 && HN(y[4]).indexOf(HN(x.quote)) > -1) P0.push(i); }); }); });
  if (!P0.length) return out; var sc = script(d.pieces[P0[0]][4]);
  var L = said({ q:asked, direct:v.direct, points:v.points });
  function put(t, i, far){
    if (far && near(t, L) < 2) return;   /* v44.37: a question from another page must speak of the same matter */
    t = core(t.replace(/^[^\p{L}\p{N}]+/u, '').trim()); var h = HN(t); if (h.length < ALONE || script(t) !== sc || (had && (h.indexOf(had) > -1 || had.indexOf(h) > -1))) return;
    if (out.length < 4 && !out.some(function(x){ return HN(x.q) === h; })) out.push({ q:t.slice(0, 400), ix:i, kal:[d.pieces[i][0], d.pieces[i][1]], link:{ t:where(d, d.pieces[i]), href:'product.html?id=aagam-kalanidhan#kal-' + d.pieces[i][0] + '-' + encodeURIComponent(d.pieces[i][1]) } });
  }
  var here = P0.map(function(i){ return d.remarks[d.pieces[i][0] + ':' + d.pieces[i][1]]; }).filter(Boolean);
  function inside(i, far){ var y = d.pieces[i]; if ((d.hooks[i] || []).some(function(h){ return h.length === 4 && here.indexOf(h[3]) > -1; })) return;   /* its answer is the remark that has just been read */
    if (y[3] === 'text' && !/^[ivxl]+$/i.test(y[1])) (y[4].match(/[^?।.\n!]*\?/g) || []).forEach(function(t){ put(t, i, far); }); }
  P0.forEach(function(i){ inside(i); });
  P0.forEach(function(i){ (d.hooks[i] || []).forEach(function(h){ if (h.length === 4 && more.indexOf(h[3]) < 0) more.push(h[3]); }); });
  more.forEach(function(n){ var first = 1; d.pieces.forEach(function(y, i){ if (d.remarks[y[0] + ':' + y[1]] !== n || script(y[4]) !== sc) return; if (first){ put(y[2].split(' · ')[0], i); first = 0; } if (out.length < 3) inside(i); }); });
  var RB = Object.keys(d.remarks).map(function(k){ return k.split(':')[0]; });   /* the book(s) of remarks */
  units.forEach(function(u){ if (u.kind === 'kal' && RB.indexOf(u.piece[0]) > -1) inside(d.pieces.indexOf(u.piece), true); });
  return out;
}
function pointer(C, l){ var p = DATA.pieces[l.i]; return { kind:l.kind, mark:l.mark, text:l.text, head:l.head, kal:[p[0], p[1]], link:C.link({ kind:'kal', src:'kal', piece:p, label:where(DATA, p) }) }; }
var LEAD = { M:'Another opinion (matantar)', F:'Footnote', N:'Note', R:'See also in the book' };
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
/* another opinion (a matantar), as one line to be opened */
function other(y, who){
  var d = el('details', 'm-other'), s = el('summary', '', T('Another opinion in the book (મતાંતર)')), t = el('div', 'dev'), c = el('cite'); s.setAttribute('data-i18n-own', ''); marked(t, bare(y.text), y.notes || [], t); c.appendChild(source(y, who)); t.appendChild(c); d.appendChild(s); d.appendChild(t); return d;
}
/* where the book speaks of it, when the AI gave no usable answer: buttons that open the pages */
function places(units, from){
  var seen = {}, row = el('div', 'm-next'), h = el('span', 'm-act-l', T('The book speaks of it here')); h.setAttribute('data-i18n-own', ''); row.appendChild(h);
  units.filter(function(u){ var k = u.kind === 'kal' && u.piece[0] + u.piece[1]; return k && !seen[k] && (seen[k] = 1); }).slice(0, 3).forEach(function(u){ var i = DATA.pieces.indexOf(u.piece), x = place(DATA, i), z = el('button', 'm-cite', x.link.t); z.type = 'button'; z.setAttribute('data-no-i18n', ''); z.onclick = function(){ ggAnswer.panel({ kal:x.kal, link:x.link, quote:u.text.slice(0, 120).replace(/\s+\S*$/, '') }, z, from); }; row.appendChild(z); });
  return row.children.length > 1 ? row : null;
}
/* v44.41 (owner's word: "if researcher is doing it why small passage"): how much of the passage stands around the quotation. A researcher reads the whole passage, a teacher
   the sentence before and after, a student the quotation. The words are the source's own, letter for letter; the quotation is marked in them */
function passage(x){
  if (x.table) return ''; if (x.ctx) return x.ctx; if (!x.kal || !DATA) return '';
  var p = DATA.pieces.filter(function(y){ return y[0] === x.kal[0] && String(y[1]) === String(x.kal[1]) && y[4].indexOf(x.quote) > -1; })[0]; return p ? p[4] : '';
}
function span(x, role){   /* [the passage, where it begins, where it ends, where the quotation begins] */
  var t = role === 'student' ? '' : passage(x), a = t ? t.indexOf(x.quote) : -1; if (a < 0) return null; var z = a + x.quote.length; if (role !== 'teacher') return [t, 0, t.length, a];
  var pre = t.slice(0, a), post = t.slice(z), b = 0, m, R = new RegExp(STOP.source, 'gi'), ends = []; while ((m = R.exec(pre))){ ends.push(m.index + m[0].length); if (!m[0]) break; }
  if (ends.length && !pre.slice(ends[ends.length - 1]).trim()) ends.pop(); if (ends.length) b = ends[ends.length - 1]; if (a - b > 400) b = a;
  var e = STOP.exec(post), k = e ? e.index + e[0].length : post.length; if (e && !post.slice(0, k).replace(/[\s"”’)\].?!।॥]/g, '')){ var e2 = STOP.exec(post.slice(k)); k = e2 ? k + e2.index + e2[0].length : post.length; } if (k > 400) k = 0;
  return [t, b, z + k, a];
}
/* the quotations of these points as blocks; two from one passage stand in it together, so that no passage is printed twice */
function blocks(L, role){
  var out = []; L.forEach(function(p){ p.proofs.forEach(function(x){
    var s = span(x, role), o = s && out.filter(function(y){ return y.s && y.s[0] === s[0] && s[1] <= y.s[2] && y.s[1] <= s[2]; })[0];
    if (o){ o.s[1] = Math.min(o.s[1], s[1]); o.s[2] = Math.max(o.s[2], s[2]); o.at.push([s[3], s[3] + x.quote.length]); o.notes = o.notes.concat(x.notes || []); }
    else out.push({ x:x, s:s, at:s ? [[s[3], s[3] + x.quote.length]] : [], notes:x.notes || [] });
  }); }); return out;
}
function show(v, ask, askNew){
  var box = push('ai', ''); chat.pop(); box.classList.add('m-kal'); if (v.cls) box.classList.add(v.cls);
  box.querySelector('.m-who').textContent = T(v.who);
  var b = box.querySelector('.m-body');
  function para(t, cls){ String(t || '').split(/\n\s*\n/).forEach(function(x){ if (x.trim()) b.appendChild(el('p', 'm-para' + (cls ? ' ' + cls : ''), x.trim())); }); }
  if (v.fit === 'analogy'){ var an = el('p', 'm-kal-note', T('The texts do not speak of this directly. This is their principle, applied to your question.')); an.setAttribute('data-i18n-own', ''); b.appendChild(an); }
  /* v44.34 (owner's word): the quotations first, then the summary; its last sentence is the next question */
  v.points.forEach(function(p){ p.proofs.forEach(function(x){ x.quote = ended(x.quote); }); });   /* also in a conversation kept from before */
  /* v44.38: a press reads on: with the piece that answers, and without the quotations that stand here */
  function on(c, t, hook){ var a = Object.assign({}, c, { q:t, base:c.q, hook:hook === true ? v : null, seen:{ quotes:[].concat.apply([], v.points.map(function(p){ return p.proofs.map(function(x){ return x.quote; }); })) } }); if (W.ggAsk && ggAsk.more) ggAsk.more(a); else if (askNew) askNew(a); else ask(t); }
  var others = [], first = true; if (!v.cand) v.cand = cands(v);
  var host = el('div', 'm-quotes');
  /* v44.47: the passages stand above already (what was looked up, gg-desk.js; or the same answer in other words): the explanation leads, its proofs are folded under it */
  if (v.lean){ var ld = el('details', 'm-all-l m-lean'), ls = el('summary', '', T('The passages this rests on')); ls.setAttribute('data-i18n-own', ''); ld.appendChild(ls); ld.appendChild(host); } else b.appendChild(host);
  function quotes(L, role){ blocks(L, role).forEach(function(o){ var x = o.x;
    var bq = el('blockquote', 'dev m-kal-q' + (first ? ' m-q-lead' : '') + (o.s ? ' m-kal-full' : '')), qt = el('span', 'm-kal-t'), c = el('cite'); first = false;
    if (!o.s) marked(qt, '“' + x.quote + '”', x.notes, qt);
    else { var t = o.s[0], i = o.s[1], put = function(host, a, z){ if (z > a) marked(host, t.slice(a, z), o.notes, qt); };
      qt.appendChild(D.createTextNode('“' + (i > 0 && !/^…/.test(t) ? '… ' : ''))); while (/\s/.test(t.charAt(i))) i++;
      o.at.sort(function(a, z){ return a[0] - z[0]; }).forEach(function(r){ if (r[1] <= i) return; put(qt, i, r[0]); var k = el('span', 'm-kal-k'); put(k, Math.max(i, r[0]), r[1]); qt.appendChild(k); i = r[1]; });
      put(qt, i, o.s[2]); qt.appendChild(D.createTextNode((o.s[2] < t.length ? ' …' : '') + '”')); }
    bq.appendChild(qt); c.appendChild(source(x, v.who));
    if (x.table) c.appendChild(D.createTextNode(' · ' + T('table row, written out by the page'))); bq.appendChild(c); host.appendChild(bq);
    o.notes.filter(function(y){ return y.kind === 'M' && others.indexOf(y.text) < 0; }).forEach(function(y){ others.push(y.text); host.appendChild(other(y, v.who)); });
  }); }
  function paintQuotes(){
    host.textContent = ''; others.length = 0; first = true; var L = solid(v), role = (v.sum && v.role) || (W.ggSum && ggSum.role ? ggSum.role() : 'researcher');
    if (!v.parts){ quotes(L, role); return; }
    v.parts.concat('').forEach(function(name, i){   /* a difference: each thing under its own name, then what sets them against each other */
      var M = L.filter(function(p){ return (p.part || 0) === (name ? i + 1 : 0); }); if (!M.length && !name) return;
      var h = el('p', 'm-part', name || T('Compared with each other')); h.setAttribute(name ? 'data-no-i18n' : 'data-i18n-own', ''); host.appendChild(h);
      if (!M.length){ var n0 = el('p', 'm-kal-note', T('No passage that says what this is was found.')); n0.setAttribute('data-i18n-own', ''); host.appendChild(n0); return; }
      M.forEach(function(p){ if (p.text && !same(p.text, p.proofs.map(function(x){ return x.quote; }))) host.appendChild(el('p', 'm-para', p.text)); }); quotes(M, role);
    });
  }
  paintQuotes(); if (!DATA && v.points.some(function(p){ return p.proofs.some(function(x){ return x.kal; }); })) load().then(paintQuotes, function(){});   /* a kept conversation: the passage is read from the book again */
  if (W.ggSum) b.appendChild(ggSum.block(v, ask || askNew ? function(c, t){ on(c, t, true); } : null, paintQuotes));
  else para(v.direct || (v.points[0] || {}).text, 'm-direct');
  if (ld) b.appendChild(ld);
  if (v.differs && !others.some(function(t){ return same(v.differs, [t]); })) b.appendChild(el('p', 'm-para', T('Where the texts differ:') + ' ' + v.differs));
  if (v.gaps) b.appendChild(el('p', 'm-para', T('What the texts do not say here:') + ' ' + v.gaps));
  if (v.analysis){ var az = el('div', 'm-analysis'), ab = el('b', '', T('AI reasoning, not from the books')); ab.setAttribute('data-i18n-own', ''); az.appendChild(ab); az.appendChild(D.createTextNode(' ' + v.analysis)); b.appendChild(az); }
  if (v.article){ var aw = el('a', 'btn m-write', T('Write the article')); aw.href = v.article; aw.setAttribute('data-i18n-own', ''); b.appendChild(aw); }
  if (v.note){ var n = el('p', 'm-kal-note', T(v.note)); n.setAttribute('data-i18n-own', ''); b.appendChild(n); }
  /* the others that can be asked: at most two, never the one that ends the summary */
  var end = v.sum || (W.ggSum ? ggSum.plain(v) : { n:0 }), go = v.cand.filter(function(c, i){ return i !== end.n - 1 && !c.soft && !c.late; }).slice(0, 2).map(function(c){ return [c.q, function(){ if (ask || askNew) on(c, c.q); }]; });
  if (go.length){
    var nx = el('div', 'm-next'), nh = el('span', 'm-act-l', T('Keep exploring')); nh.setAttribute('data-i18n-own', ''); nx.appendChild(nh);
    go.forEach(function(x){ var z = el('button', 'm-cite', x[0]); z.type = 'button'; z.setAttribute('data-no-i18n', ''); z.onclick = x[1]; nx.appendChild(z); }); box.appendChild(nx);
  }
  return box;
}

W.ggKal = { view:view, toEnd:toEnd, asks:asks, ended:ended, find:find, load:load, checked:checked, where:where, leads:leads, show:show, bare:bare, lure:lure, same:same, solid:solid, places:places };
})();
