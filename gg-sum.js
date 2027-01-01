/* ===========================================================
   gg-sum.js - v44.34 (31 Dec 2026), owner's word: under the quotation a proper AI summary of it, for a student, a teacher or a researcher,
   and the last sentence of that summary turns into the next question, which can be pressed to read more.
   One short call after every check. The AI sees ONLY the points and quotations that passed, and the list of things that can really be answered next.
   Every sentence is held to the points (ggBacked, ggExactQuotes, numbers); if too little is left, the checked sentences themselves are the summary.
   x = { q, direct, points:[{ text, proofs:[{ quote }] }], cand:[{ q, remark?, no?, dev? }], wl:language, sums:{ role:{ paras, lead, ask, n } }, role, base? }.
   Used by gg-kal.js (x = what is shown and kept) and by kosh.js (x = the checked answer). Not for overviews, comparisons and articles.
   =========================================================== */
(function(){
'use strict';
var W = window, D = document, ROLES = ['student', 'teacher', 'researcher'];
if (typeof groundCall !== 'function') return;
function T(s){ return W.ggI18n ? ggI18n.t(s) : s; }
function el(tag, cls, text){ var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function roleNow(){ var r = W.ggTools && ggTools.roleGet ? ggTools.roleGet() : ''; return ROLES.indexOf(r) > -1 ? r : 'researcher'; }
var HOW = {
  student:'a STUDENT who is new to Jain thought. One or two short paragraphs, short sentences, everyday words. Explain every Jain term the first time it comes, in a few words that the points support.',
  teacher:'a TEACHER who will explain this to others. Two paragraphs: first the teaching in the order in which it is best explained, one step leading to the next; then the one thing that is easily misunderstood, or the reason that makes it clear.',
  researcher:'a RESEARCHER. Two or three precise paragraphs: what the text states, the reasoning or the conditions it gives, and how far the statement reaches. Technical terms stay, with their meaning beside them once.'
};
function prompt(x, role, lang){
  return ['You write the summary that stands right under quotations from the books of Gitarth Ganga, a Jain scriptural research institute. The reader is ' + HOW[role], 'RULES',
    '- Say only what the POINTS and QUOTATIONS below say. No outside knowledge, no example, reason, number or name that they do not give. Use the key words of the points, so that it can be checked against them.',
    '- Explain the MEANING in your own words, as a good teacher speaks: whole, natural sentences. Name who or what a sentence is about; never begin with "their", "they", "it" or "this" before that is said. Keep every "not", "only", "some", "except" and every condition. No piece of a quotation, no reference and no verse number in the prose. The braces after a quotation say whether it is the root text of a scripture or a commentary, and whose: never give the one as the other, and where it matters say whose word it is ("the root text says", "the commentary of Haribhadra Suri explains"). Name a scripture or a commentator only as the source of the very quotation you speak of; no other monk, acharya or religious teacher is named (a Tirthankara may be): say "the author" or "the text". Where readings, teachers or traditions differ, report each and decide nothing. When the points do not carry what the question claims, say so plainly.',
    '- Flowing prose, no list, no heading. Never copy a quotation, it stands right above. The reader does not know the word POINT: write "the text" or "the texts". Nothing is said twice: each sentence brings something new, and when the points hold only one thing, ONE paragraph is enough. Begin with the matter itself, never with "this passage" or "the quotation". Do not speak to or about the reader. The source stands under each quotation: no sentence only to name it, and no page number.',
    x.parts ? '- The question asks for a difference. What each thing is stands above already. Say what separates them and where two of them could be taken for one another; do not define each again.' : '',
    '- Write in ' + lang + '.' + (lang === 'English' ? ' Pure, correct English.' : ''),
    x.cand && x.cand.length ? '- THE LAST SENTENCE leads on, in two parts. "lead": its beginning, a clause built from the words of your summary, of the form "Even though ... ," or "If ... , then". "ask": the question that completes the sentence and makes the reader want to know. "ask" must also be clear when it stands alone: name the thing, never "it" or "this". It asks the same as ONE entry of WHAT CAN BE ASKED NEXT, whose number is "n"; choose the one that follows most naturally. Take an entry that the points do not already answer. In "lead" say nothing of what the QUESTION names when the points do not speak of it. Do not hint at the answer, and never name a remark, a page or a number of the book.' : '- "lead" and "ask" are "" and "n" is 0.',
    'REPLY WITH JSON ONLY: {"summary":["paragraph","paragraph"],"lead":"...","ask":"...?","n":1}', '',
    'QUESTION: ' + x.q, x.direct ? 'ANSWER IN SHORT: ' + x.direct : '', '',
    P(x).map(function(p, i){ return 'POINT ' + (i + 1) + ': ' + p.text + p.proofs.map(function(y){ return '\nQUOTATION: "' + y.quote + '"' + (y.link || y.label ? ' (' + (y.link ? y.link.t : y.label) + ')' + (y.lay && W.ggLayer ? ' {' + ggLayer.line(ggLayer.addr(y.link ? y.link.t : y.label)) + '}' : '') : ''); }).join(''); }).join('\n\n'), '',
    x.cand && x.cand.length ? 'WHAT CAN BE ASKED NEXT\n' + x.cand.map(function(c, i){ return x.only > -1 && x.only !== i ? '' : (i + 1) + '. ' + (x.only === i && x.hookAsk ? x.hookAsk : c.q); }).filter(Boolean).join('\n') : ''].filter(function(s, i){ return s || i > 6; }).join('\n');
}
/* the points that say something themselves: one that only sends the reader to a remark is left out (gg-kal.js) */
function P(x){ return W.ggKal && ggKal.solid ? ggKal.solid(x) : x.points; }
/* v44.37: a full stop after "p" or "no" ends no sentence */
var CUT = /(?<=[।॥.?!])(?<!\b(?:no|nos|p|pp|vol|ch|dr|st|cf|etc|e\.g|i\.e|v\.s|a\.d|b\.c|c|approx)\.)\s+/i;
function digits(s){ return (String(s).replace(/[\u0966-\u096F\u0AE6-\u0AEF]/g, function(c){ return c.charCodeAt(0) - (c < "\u0AE0" ? 0x966 : 0xAE6); }).match(/\d+/g) || []); }
function same(a, L){ function g(s){ var o = {}, h = HN(s); for (var i = 0; i + 3 <= h.length; i++) o[h.slice(i, i + 3)] = 1; return o; } var k = Object.keys(g(a)), b = g(L.join(' ')); return k.length > 5 && k.filter(function(z){ return b[z]; }).length / k.length >= 0.8; }
/* v44.35: a sentence that brings almost nothing new after the ones before it */
function again(t, L){
  if (!L.length) return false; var N = digits(L.join(' ')); if (digits(t).some(function(d){ return N.indexOf(d) < 0; })) return false; if (same(t, L)) return true;
  var had = {}, w = ggStems(t).filter(function(k, i, A){ return A.indexOf(k) === i; }); ggStems(L.join(' ')).forEach(function(k){ had[k] = 1; });
  return w.length > 3 && w.filter(function(k){ return had[k]; }).length / w.length >= 0.65;
}
/* the checked sentences themselves, each thing once: when there is no usable summary, and for a conversation kept from before */
function plain(x){
  if (x.parts && x.direct){ var c0 = (x.cand || []).filter(function(y){ return !y.soft; })[0]; return { paras:[x.direct], lead:'', ask:c0 ? c0.q : '', n:c0 ? x.cand.indexOf(c0) + 1 : 0, fall:1 }; }   /* each point stands under its own name already */
  var out = [], Q = [].concat.apply([], P(x).map(function(p){ return p.proofs.map(function(y){ return y.quote; }); }));
  [x.direct].concat(P(x).map(function(p){ return p.text; })).forEach(function(t){ t = String(t || '').trim(); if (t && !same(t, Q.concat(out)) && !again(t, out)) out.push(t); });
  var c = (x.cand || []).filter(function(y){ return !y.soft; })[0]; return { paras:out, lead:'', ask:c ? c.q : '', n:c ? x.cand.indexOf(c) + 1 : 0, fall:1 };
}
function check(o, x, lost){
  lost = lost || []; var told = [];
  var kept = x.points.map(function(p){ return { text:p.text, proofs:p.proofs.map(function(y){ return { quote:y.quote, label:y.label || (y.link && y.link.t) || '' }; }) }; }).concat(x.direct ? [{ text:x.direct, proofs:[] }] : []);
  var lab = {}; kept.forEach(function(p){ p.proofs.forEach(function(y){ ggStems(y.label).forEach(function(k){ lab[k] = 1; }); }); });
  function namesOnly(s){ var w = ggStems(s), r = w.filter(function(k){ return !lab[k]; }); return w.length > r.length && r.length < 3; }   /* it only says where the words stand */
  var nums = digits(JSON.stringify(kept)), all = 0, left = 0, first = true, U = [];
  kept.forEach(function(p){ p.proofs.forEach(function(y){ U.push({ u:{ kind:'passage', label:y.label, text:y.quote } }); }); });
  function clean(t){ t = String(t || '').trim().replace(/\b(the|these) (?:given |supplied )?points\b/gi, function(m, a){ return a.charAt(0) === 'T' ? 'The texts' : 'the texts'; }); if (!t || LEAK_RE.test(t)) return ''; t = ggExactQuotes(t, U, []); return t === null ? '' : t; }
  var paras = (Array.isArray(o.summary) ? o.summary : [o.summary]).slice(0, 3).map(function(t){
    var gone = false;   /* v44.49: "His death is ..." after a sentence that fell says nothing by itself */
    return clean(t).split(CUT).filter(Boolean).filter(function(s){ return !namesOnly(s); }).filter(function(s){
      all++; if (gone && LOOSE.test(s)){ lost.push(s); return false; } var ok = digits(s).every(function(d){ return nums.indexOf(d) > -1; }) && !!ggBacked(s, kept, x.q).text && !(W.ggNamed && ggNamed.strange(s, x.points, x.q)); if (!ok && all === 1) first = false; if (ok) left++; else lost.push(s); gone = !ok; return ok; }).filter(function(s){ if (again(s, told)) return false; told.push(s); return true; }).join(' ');
  }).filter(Boolean);
  /* v44.45: a summary that begins with nobody ("Their fault is ..."), or pastes a line of the scripture into its own prose, is written again */
  if (paras.length && (/^(?:their|they|its|his|her|he|she)\b|^(?:this|these|those|such)\s+(?:is|are|was|were|means?|shows?)\b/i.test(paras[0]) || (!/^(Hindi|Gujarati)$/.test(x.wl || '') && paras.some(function(t){ return /(?:[\u0900-\u097F\u0A80-\u0AFF]+[ ,;।-]+){4}[\u0900-\u097F\u0A80-\u0AFF]+/.test(t); })))){ lost.push(paras[0].slice(0, 200)); return null; }
  if (!paras.length || !first || left / all < 0.5) return null;
  console.info('[Kosh] summary: ' + left + ' of ' + all + ' sentences are carried by the points');
  var c = (x.cand || [])[+o.n - 1], ask = clean(o.ask), lead = clean(o.lead), bad = /\b(remarks?|page|p\.)\s*(no\.?\s*)?\d/i;
  if (!c || ask.length < 10 || ask.length > 260 || !/[?？؟]$/.test(ask) || bad.test(ask)){ var z = plain(x); return { paras:paras, lead:'', ask:z.ask, n:z.n, bare:x.cand && x.cand.length ? 1 : 0 }; }
  /* the lead only bridges from the checked summary to the question: two in five of its words from the points, the summary or the question are enough */
  var sup = {}, w = ggStems(lead); kept.forEach(function(p){ ggStems(p.text + ' ' + p.proofs.map(function(y){ return y.quote + ' ' + y.label; }).join(' ')).forEach(function(k){ sup[k] = 1; }); }); ggStems(paras.join(' ') + ' ' + ask).forEach(function(k){ sup[k] = 1; });
  /* v44.37: a word of the question of which the points do not speak ("self-defence") would be a claim of ours */
  var held = {}, asked = {}; kept.forEach(function(p){ ggStems(p.text + ' ' + p.proofs.map(function(y){ return y.quote; }).join(' ')).forEach(function(k){ held[k] = 1; }); }); ggStems(x.q || '').forEach(function(k){ asked[k] = 1; });
  if (lead.length > 220 || bad.test(lead) || /[.?!।]$/.test(lead) || !digits(lead).every(function(d){ return nums.indexOf(d) > -1; }) || (w.length && w.filter(function(k){ return sup[k]; }).length / w.length < 0.4) || w.some(function(k){ return asked[k] && !held[k]; })) lead = '';
  if (!lead) ask = ask.charAt(0).toUpperCase() + ask.slice(1); else ask = ask.replace(/^(?:What|How|Why|Which|Who|Whom|Whose|When|Where|Is|Are|Was|Were|Do|Does|Did|Can|May|In|On|For|By)\b/, function(w){ return w.toLowerCase(); });
  return { paras:paras, lead:lead, ask:ask, n:+o.n };
}
async function make(x, role, run){
  var h = { 'Content-Type':'application/json' }, end = AI.proxy || AI.url, models = null, L = [], first = null, lv = W.ggLevel ? ggLevel() : 'min', src = x.base ? Object.assign({}, x, x.base) : x, r = null;
  try {
    if (AI.proxy){ h['X-GG-Visitor'] = visitorId(); if (W.GG_ACCESS) h['X-GG-Access'] = W.GG_ACCESS; } else { h['Authorization'] = 'Bearer ' + AI.key; models = await candidateModels(); }
    /* v44.35: one more try, told what was wrong, when the summary did not pass or its last sentence was no usable question */
    for (var i = 0; i < 2 && !(run && run.stopped); i++){
    var a = await groundCall(end, h, AI.proxy ? lv : models[0], [{ role:'system', content:prompt(src, role, x.wl || 'English').slice(0, 38000) }, { role:'user', content:'Write the summary.' + (i ? ' Your last reply could not be used.' + (L.length ? ' These sentences say more than the points, or say it in words that the points do not have: ' + JSON.stringify(L.slice(0, 5)) + '. Say it with the key words of the points, or leave it out.' : '') + (src.cand && src.cand.length ? ' "ask" must be ONE question of 10 to 250 letters that ends in a question mark, "n" the number of its entry, and "lead" a clause without a full stop.' : '') : '') }], 1400, i ? 14000 : 20000, run, AI.proxy ? { level:lv, attempt:i, kind:'verify' } : null);
    L = []; var o = {}; try { o = JSON.parse(a.text.slice(a.text.indexOf('{'), a.text.lastIndexOf('}') + 1)); } catch (e1){}
    r = check(o, src, L); if (r && !r.bare) break; if (r) first = r;
    }
  } catch (e){ console.info('[Kosh] summary not written: ' + (e && e.message)); }
  r = r || first || plain(src);
  if (W.ggNoNames){ var who = W.ggNamed ? ggNamed.who(src.points) : []; r.paras = r.paras.map(function(t){ return W.ggNoNames(t, who); }); r.lead = W.ggNoNames(r.lead, who); r.ask = W.ggNoNames(r.ask); }   /* v44.45, v44.49 */
  return r;
}
/* after the checks and before the translation (gg-lang.js), which finds the texts under x.sum. units = the passages that were sent */
async function add(x, run, lang, role, units){ x.wl = lang || 'English'; x.role = role || roleNow(); x.sum = await make(x, x.role, run); if (!(run && run.stopped)) await settle(x, run, units); refs(x.sum, x); x.sums = {}; x.sums[x.role] = x.sum; }
/* v44.48: every sentence of the summary, the lead, the short answer and the points are held against the passages by an engine that reads them well (ggWeigh in gg-verify.js), and what
   it finds wrong is corrected or left out. When little of the summary is left, it is written once more from the corrected points and looked at again */
async function settle(x, run, units){
  if (!W.ggWeigh || !x.sum || !x.points.length) return;
  for (var k = 0; k < 2; k++){
    var s = x.sum, at = [], T = []; s.paras.forEach(function(t, i){ t.split(CUT).filter(Boolean).forEach(function(z){ at.push(i); T.push(z); }); });
    var n = T.length, l = s.lead ? T.push(s.lead) - 1 : -1, d = x.direct ? T.push(x.direct) - 1 : -1, side = ['gaps', 'differs'].map(function(f){ return x[f] ? [f, T.push(x[f]) - 1] : null; }).filter(Boolean), p0 = T.length; x.points.forEach(function(p){ T.push(p.text); });
    var w = await W.ggWeigh({ q:x.q, texts:T, points:x.points, units:units, run:run, fit:x.fit, cut:p0 }); if (!w || !w.length || run && run.stopped) return;
    var by = {}, out = 0; w.forEach(function(y){ by[y.n] = y; }); W.ggWeighed(x, w, p0, d); side.forEach(function(y){ if (by[y[1]]) x[y[0]] = by[y[1]].say; });
    var P1 = s.paras.map(function(t, i){ var gone = false; return T.slice(0, n).map(function(z, m){ if (at[m] !== i) return ''; if (!by[m]){ if (gone && LOOSE.test(z)){ out++; return ''; } gone = false; return z; } if (!by[m].say) out++; gone = !by[m].say; return by[m].say; }).filter(Boolean).join(' '); }).filter(Boolean);
    if (l > -1 && by[l]){ s.lead = ''; s.ask = s.ask.charAt(0).toUpperCase() + s.ask.slice(1); } s.paras = P1;
    if (!out || (out / n < 0.4 && P1.length && !LOOSE.test(P1[0])) || k || run && run.stopped) return;
    x.sum = await make(x, x.role, run); if (run && run.stopped) return;
  }
}
var LOOSE = /^(?:their|they|its?|his|her|he|she|this|these|those|such|yet|but|however|only then|here|there)\b/i;
/* a point has fallen after the summary was written (gg-mind.js lets both work at the same time): its sentences are held to the points that are left. Only when too little of it stands is it written again */
async function recheck(x, was, run, lang, units, P0){
  /* what the check has corrected or dropped meanwhile */
  if (x.direct) x.direct = was.direct; var key = function(p){ return p.proofs.map(function(y){ return HN(y.quote); }).join('|'); }, L = x.points.filter(function(p){ var m = (P0 || []).filter(function(y){ return key(y) === key(p); })[0]; if (m && m !== p) p.text = m.text; return !m || was.points.indexOf(m) > -1; }); if (L.length) x.points = L;
  x.cand = was.cand; if (was.hook !== undefined) x.hook = was.hook; x.wl = lang || 'English'; x.role = was.role || roleNow();
  var s0 = was.sum, r = s0 && !s0.fall && s0.paras.length ? check({ summary:s0.paras, lead:s0.lead, ask:s0.ask, n:s0.n }, x) : null; if (!r || r.bare && !s0.bare) return add(x, run, lang, '', units);
  if (W.ggNoNames){ var wh = W.ggNamed ? ggNamed.who(x.points) : []; r.paras = r.paras.map(function(t){ return W.ggNoNames(t, wh); }); r.lead = W.ggNoNames(r.lead, wh); r.ask = W.ggNoNames(r.ask); } refs(r, x); x.sum = r; x.sums = {}; x.sums[x.role] = r;
}
/* v44.49 EVERY SENTENCE LEADS TO ITS PASSAGE: the small number after it is the number of the quotation that carries it. Which one that is, is counted by rule: the point that has most of the words
   of the sentence, a word that few points have counting for more. Kept with the summary (refs: paragraph -> sentence -> the beginnings of the quotations), because a translation has other words */
function keyOf(q){ return HN(q).slice(0, 48); }
function refs(s, x){
  var L = x.points.filter(function(p){ return p.proofs.length; }).map(function(p){ var o = {}; ggStems(p.text + ' ' + p.proofs.map(function(y){ return y.quote; }).join(' ')).forEach(function(k){ o[k] = 1; }); return { w:o, q:p.proofs.map(function(y){ return keyOf(y.quote); }) }; }), df = {};
  L.forEach(function(p){ Object.keys(p.w).forEach(function(k){ df[k] = (df[k] || 0) + 1; }); });
  s.refs = s.paras.map(function(t){ return t.split(CUT).filter(Boolean).map(function(z){
    var w = ggStems(z).filter(function(k, i, A){ return A.indexOf(k) === i; }), R = L.map(function(p){ var n = 0, one = 0, hit = 0; w.forEach(function(k){ if (!p.w[k]) return; hit++; n += 1 / df[k]; if (df[k] === 1) one++; }); return { p:p, n:n, one:one, hit:hit }; }).sort(function(a, b){ return b.n - a.n; });
    if (!R.length || !R[0].hit || R[0].hit / w.length < 0.25) return []; return R.filter(function(r, i){ return !i || (i < 3 && r.one > 1 && r.n >= R[0].n * 0.5); }).reduce(function(a, r){ return a.concat(r.p.q); }, []); }); });
}
/* the numbers: quotations (e.ggQ) in the order of the page, then every reference to them. host = one answer */
function link(host){
  if (!host) return; var Q = [].filter.call(host.querySelectorAll('blockquote'), function(e){ return e.ggQ; }), many = Q.length > 1;
  Q.forEach(function(e, i){ var n = e.querySelector(':scope > .m-qn'); if (!many){ if (n) n.remove(); return; } if (!n){ n = el('span', 'm-qn'); n.setAttribute('data-no-i18n', ''); e.insertBefore(n, e.firstChild); } n.textContent = i + 1; });
  [].forEach.call(host.querySelectorAll('.m-refs'), function(e){
    e.textContent = ''; if (!many) return; var had = {}; e.ggR.forEach(function(k){ Q.forEach(function(b, i){ if (!had[i] && b.ggQ.indexOf(k) > -1) had[i] = b; }); });
    Object.keys(had).slice(0, 3).forEach(function(i){ var b = el('button', 'm-ref', String(+i + 1)); b.type = 'button'; b.setAttribute('aria-label', T('Passage') + ' ' + (+i + 1)); b.onclick = function(){ show(had[i]); }; e.appendChild(b); });
  });
}
function show(b){ var d = b.closest('details'); if (d) d.open = true; b.scrollIntoView({ block:'center', behavior:W.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); b.classList.remove('m-hit'); void b.offsetWidth; b.classList.add('m-hit'); }
function mark(p, R){ if (!R.length) return; var e = el('span', 'm-refs'); e.ggR = R; e.setAttribute('data-no-i18n', ''); p.appendChild(e); }
/* one paragraph with its references; sentences after each other with the same passage carry its number once, at the last of them */
function para(t, R){
  var p = el('p', 'm-para'), L = t.split(CUT).filter(Boolean); if (!R) { p.textContent = t; return p; }
  if (L.length !== R.length){ p.textContent = t; mark(p, [].concat.apply([], R).filter(function(k, i, A){ return A.indexOf(k) === i; })); return p; }
  L.forEach(function(z, i){ p.appendChild(D.createTextNode((i ? ' ' : '') + z)); if (!R[i + 1] || R[i + 1].join() !== R[i].join()) mark(p, R[i]); }); return p;
}
function host(e){ return e.closest('.m') || e.parentNode; }
function text(x){ var s = x.sum || plain(x); return s.paras.join('\n\n') + (s.ask ? '\n\n' + (s.lead ? s.lead + ' ' : '') + s.ask : ''); }
/* the summary on the page. go(entry of the list, the question as shown) */
function block(x, go, onRole){
  var box = el('div', 'm-sum'), busy = false;
  function own(e){ e.setAttribute('data-i18n-own', ''); return e; }
  function paint(){
    fix(x);
    var s = x.sum || plain(x); box.textContent = '';
    var head = own(el('div', 'm-sum-h')); head.appendChild(el('span', 'm-sum-l', T('Summary')));
    ROLES.forEach(function(r){ var b = el('button', 'm-sum-r' + (x.role === r && x.sum ? ' on' : ''), T(r.charAt(0).toUpperCase() + r.slice(1))); b.type = 'button'; b.setAttribute('aria-pressed', String(x.role === r)); b.onclick = function(){ pick(r); }; head.appendChild(b); });
    if (s.paras.length) box.appendChild(head);
    if (!s.refs && !x.tl) refs(s, x); s.paras.forEach(function(t, i){ var Z = t.split(/\n\s*\n/), R = s.refs && s.refs[i]; Z.forEach(function(z, j){ box.appendChild(para(z, Z.length < 2 ? R : j < Z.length - 1 || !R ? null : [[].concat.apply([], R)])); }); });
    var c = (x.cand || [])[s.n - 1]; if (!s.ask || !c || !go) return;
    var p = el('p', 'm-para m-sum-n'), a = el('span', 'm-sum-q', s.ask); a.setAttribute('role', 'link'); a.tabIndex = 0;   /* not a <button>: that never flows inside a sentence */
    if (s.lead) p.appendChild(D.createTextNode(s.lead + ' '));
    var m = own(el('span', 'm-sum-m', T('Read more') + ' →')); a.appendChild(D.createTextNode(' ')); a.appendChild(m); a.onclick = function(){ go(c, s.ask); }; a.onkeydown = function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(c, s.ask); } }; p.appendChild(a); box.appendChild(p);
  }
  async function pick(r){
    if (busy || S.run || (r === x.role && x.sum && !x.sum.fall)) return; if (W.ggTools && ggTools.roleSet) ggTools.roleSet(r);
    x.sums = x.sums || {}; if (x.sum && x.role) x.sums[x.role] = x.sum;
    if (!x.sums[r] || x.sums[r].fall){
      busy = true; box.classList.add('m-sum-wait'); box.querySelector('.m-sum-l').textContent = T('Writing the summary…'); var run = groundStart(), n = null;
      try { var z = Object.assign({}, x, x.base || {}, { role:r, base:null, direct:(x.base || x).direct || '', points:(x.base || x).points.map(function(p){ return Object.assign({}, p); }) }); z.sum = n = await make(x, r, run); if (!run.stopped){ await settle(z, run); n = z.sum; refs(n, z); } if (x.tl && W.ggLang && !run.stopped){ var y = { sum:n }; await ggLang.out(y, run, x.tl); n = y.sum; } } finally { run.done(); busy = false; box.classList.remove('m-sum-wait'); }
      if (run.stopped){ paint(); link(host(box)); return; } x.sums[r] = n;
    }
    x.role = r; x.sum = x.sums[r]; paint(); if (onRole) onRole(); link(host(box));
  }
  paint(); box.ggPaint = paint; return box;
}
/* v44.39 (gg-ask.js): the question whose answer lies ready ends every summary of this answer. only = its place in the list; -1 = none could be answered */
function fix(x){
  if (x.only == null) return; [x.sum].concat(Object.keys(x.sums || {}).map(function(k){ return x.sums[k]; })).forEach(function(s){ if (!s) return; if (x.only < 0){ s.ask = s.lead = ''; s.n = 0; return; } if (s.n === x.only + 1 && s.ask) return; s.n = x.only + 1; s.lead = ''; s.ask = x.hookAsk; });
}
/* the page of the Kosh: quotations first, then the summary (kosh.js, after showGrounded). ask(question) */
function place(box, x, ask){
  var body = box && box.querySelector('.m-body'), pr = box && box.querySelector('.m-proofs'); if (!body || !x.sum) return;
  body.textContent = ''; body.appendChild(block(x, function(c, t){ ask(t + (c.no && t.indexOf(c.no) < 0 ? ' — ' + c.dev + ' (' + c.no + ')' : '')); })); if (pr) box.insertBefore(pr, body); link(box);
}
W.ggSum = { link:link, mark:mark, keyOf:keyOf, role:roleNow, fix:fix, add:add, recheck:recheck, block:block, place:place, text:text, plain:plain, check:check };
})();
