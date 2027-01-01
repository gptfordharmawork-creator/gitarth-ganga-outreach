/* v44.25 THE SECOND READING of an answer (owner's yes of 31 Dec 2026). Loaded on ask.html and on the Ask page of the Kosh, after kosh.js.
   groundCheck has already proved that every quotation stands word for word in the source. This asks a different thing, in one short call that sees only the
   question, the points and their quotations: does the quotation really say what its point says (a wrong "not" is found here), and does it answer what was asked?
   A point that fails is left out. It only ever takes away: it adds no words and never puts a point back.
   If the call fails or is not understood, the answer is shown as groundCheck left it. */
(function(){
'use strict';
var W = window;
if (typeof groundCall !== 'function') return;
function sys(q, g, units){
  var rows = g.points.map(function(p, i){
    return 'POINT ' + (i + 1) + ': ' + p.text + '\n' + p.proofs.map(function(x){
      var h = HN(x.quote), u = units.filter(function(v){ return HN(v.text).indexOf(h) > -1; })[0], t = u ? String(u.text) : '', a = t.indexOf(x.quote);
      return 'QUOTATION: "' + x.quote + '"' + (t ? '\nWHERE IT STANDS: ' + (a < 0 ? t.slice(0, 700) : t.slice(Math.max(0, a - 300), a + x.quote.length + 300)) : '');
    }).join('\n');
  }).join('\n\n');
  return [
    'You check an answer written by somebody else about Jain scriptures. You do not answer the question yourself and you use no knowledge of your own. The texts are in Sanskrit, Prakrit, Gujarati, Hindi or English.',
    'For every point decide two things:',
    '- "supports": true only when its quotation, read where it stands, says what the point says. False when the point says more, the opposite, or something else, or leaves out a "not", "only", "some", "except" or a condition that changes the meaning. A point in other words than the quotation is right as long as the meaning is the same.',
    '- "answers": true when the point gives what was asked, or a needed part of it. False when it only repeats what the question already takes for granted, or speaks of a neighbouring matter. When the question asks WHY, only a reason answers it. When it asks for a DIFFERENCE, what one of the things is by itself is a needed part.',
    'When in doubt about "answers", say true. When in doubt about "supports", say false.',
    '- "same": the number of an EARLIER point that already says the same thing in other words, or 0. A point that adds a reason, a number, a case or another source is not the same.',
    g.direct ? '- "told": true when the SUMMARY already says everything this point says.' : '',
    g.direct ? 'Also decide "summary": true only when the SUMMARY says nothing that the points do not say.' : '',
    'Reply with JSON only: {"points":[{"n":1,"supports":true,"answers":true,"same":0,"told":false}],"summary":true}', '',
    'QUESTION: ' + q, g.direct ? 'SUMMARY: ' + g.direct : '', '', rows
  ].filter(function(x, i){ return x || i > 6; }).join('\n');
}
/* g = what groundCheck returned; it is changed in place. strict: also when nothing is left (ask.html then says so). On the Kosh's page a point that is true
   but off the question is kept when it is the only kind there is; one that its quotation does not support never is */
/* v44.31 (owner's wish: "no repeated meaning"): how much of t stands already in the texts u, three letters at a time */
function within(t, u){ function k(s){ var o = {}, h = HN(s); for (var i = 0; i + 3 <= h.length; i++) o[h.slice(i, i + 3)] = 1; return o; } var a = Object.keys(k(t)), b = k(u); return a.length > 5 ? a.filter(function(x){ return b[x]; }).length / a.length : 0; }
W.ggSecond = async function(q, g, units, run, strict){
  await second(q, g, units, run, strict);
  if (g.many || (S.multi && S.multi.length > 1)) return;   /* a comparison: every sub-subject keeps its own point */
  var kept = []; g.points.forEach(function(p){ if (kept.some(function(x){ return within(p.text, x.text) >= 0.8; })) return; kept.push(p); });
  if (kept.length < g.points.length) console.info('[Kosh] ' + (g.points.length - kept.length) + ' points left out: said before'); g.points = kept;
  g.points.forEach(function(p){ if (g.direct && within(p.text, g.direct) >= 0.8) p.told = true; if (!g.direct) p.told = false; });
};
/* v44.48 THE FINISHED TEXT IS CHECKED AGAINST THE ORIGINAL. The rules of the page hold a sentence to the WORDS of the points; they cannot see that it turns the passage round
   ("may be given" where the text says "is not allowed"), or gives to one person what is said of another. So every sentence that the reader will read, and the points behind it, go
   numbered to an engine that reads the languages of the scriptures well (kind "check": levels.config, LEVEL_CHECK), together with the quotations and the text around them. It names
   the wrong ones and gives each corrected from the passage. A correction is held to rules too (fair). If the call fails, the text stands as the other checks left it.
   o = { q, texts, points: whose quotations are the source, units, run, fit } -> [{ n: place in texts, why, say }] or null */
function nums(s){ return String(s).replace(/[\u0966-\u096F\u0AE6-\u0AEF]/g, function(c){ return c.charCodeAt(0) - (c < '\u0AE0' ? 0x966 : 0xAE6); }).match(/\d+/g) || []; }
function fair(t, was, src, U, points){
  if (!t || LEAK_RE.test(t) || t.length > was.length * 1.6 + 60) return ''; t = ggExactQuotes(t, U, []); if (!t) return '';
  var N = nums(src + ' ' + was); return nums(t).every(function(d){ return N.indexOf(d) > -1; }) ? (W.ggNamed && ggNamed.strange(t, points, src) ? '' : W.ggNoNames ? ggNoNames(t, W.ggNamed ? ggNamed.who(points) : []) : t) : '';
}
/* v44.49: a long list is read by two calls at the same time, the summary by one and the points by the other (o.cut = where the points begin): the time a list takes grows with its length */
W.ggWeigh = async function(o){
  var n = (o.texts || []).length, c = o.cut > 1 && o.cut < n - 1 ? o.cut : Math.ceil(n / 2); if (n < 8) return weigh(o);
  var R = await Promise.all([[0, c], [c, n]].map(function(p){ return weigh(Object.assign({}, o, { texts:o.texts.slice(p[0], p[1]) })).then(function(w){ return w && w.map(function(x){ x.n += p[0]; return x; }); }); }));
  return R[0] || R[1] ? (R[0] || []).concat(R[1] || []) : null;
};
async function weigh(o){
  var run = o.run || {}, L = o.texts || []; if (!L.length || !o.points.length || run.stopped) return null;
  var room = 30000, had = {}, t0 = Date.now(), thin = true, U = [], h = { 'Content-Type':'application/json' }, end = AI.proxy || AI.url, models = null;
  var rows = [].concat.apply([], o.points.map(function(p){ return p.proofs; })).map(function(x){
    var hq = HN(x.quote), u = (o.units || []).filter(function(v){ return HN(v.text).indexOf(hq) > -1; })[0], t = u ? String(u.text) : '', a = t.indexOf(x.quote), w = !t ? '' : t.length < 1300 ? t : a < 0 ? t.slice(0, 1200) : t.slice(Math.max(0, a - 450), a + x.quote.length + 450), lab = u && u.label || x.label || x.link && x.link.t || '';
    U.push({ u:{ kind:'passage', label:lab, text:t || x.quote } }); if (t) thin = false; if (had[w] || w.length > room || HN(w) === hq) w = ''; else if (w){ had[w] = 1; room -= w.length; }
    return 'QUOTATION: "' + x.quote + '"' + (lab ? ' (' + lab + ')' : '') + (x.lay && W.ggLayer ? ' {' + (x.lay.label ? x.lay.label + (x.lay.by ? ' by ' + x.lay.by : '') : ggLayer.line(ggLayer.addr(lab))) + '}' : '') + (w ? '\nTHE PASSAGE IN WHICH IT STANDS: ' + w : '');
  }).filter(function(t, i, A){ return A.indexOf(t) === i; }).join('\n\n');
  var sys = ['You check sentences about Jain scriptures that somebody else wrote from the passages below. The QUOTATIONS and the PASSAGES in which they stand are the only source; they are in Sanskrit, Prakrit, Gujarati, Hindi or English. Use no knowledge of your own.',
    'First read every quotation closely: who does what to whom, and every "not", "only", "even", "or" and "except" (na, no, m\u0101, eva, api, v\u0101). Then look at every numbered SENTENCE. It is WRONG only when it',
    '- says the opposite of the source, or loses or adds a "not", "only", "some", "except" or a condition so that the meaning changes,', '- gives to one thing or person what the source says of another,', '- gives the words of a commentary as those of the root text, or the other way round (the braces after a quotation say which it is), or names a scripture or a commentator that is not its source,',
    thin ? '' : '- states a reason, a result, a number, a name or a claim that is nowhere in the source,', '- or cannot be true together with another sentence that is right.',
    'Other words, a shorter form, the plain everyday meaning of a term, a sentence that joins two statements, one that says what the source does not speak of, and one that only leads on to a question are right as long as nothing in the source is against them. When you are not sure, it is right.' + (o.fit === 'analogy' ? ' The source does not speak of the case of the question itself: a sentence that applies its principle to that case is right when it says so.' : ''),
    'For a wrong sentence give in "say" the sentence corrected from the source: in the SAME LANGUAGE as the sentence, in the same style, no longer than it was, and so that it still fits between its neighbours. Give "" when nothing of it is in the source.',
    'Reply with JSON only: {"wrong":[{"n":2,"why":"at most ten words","say":"..."}]}. When nothing is wrong: {"wrong":[]}', '', 'THE QUESTION WAS: ' + o.q, '', rows, '', 'SENTENCES'].filter(function(x, i){ return x || i > 8; }).join('\n').slice(0, 33000) + '\n' + L.map(function(t, i){ return (i + 1) + '. ' + t; }).join('\n').slice(0, 6500);
  try {
    if (AI.proxy){ h['X-GG-Visitor'] = visitorId(); if (W.GG_ACCESS) h['X-GG-Access'] = W.GG_ACCESS; } else { h['Authorization'] = 'Bearer ' + AI.key; models = await candidateModels(); }
    for (var k = 0; k < 2 && !run.stopped; k++){
      try {
        var r = await groundCall(end, h, AI.proxy ? 'check' : models[Math.min(1, models.length - 1)], [{ role:'system', content:sys }, { role:'user', content:'Check the sentences.' }], 1800, k ? 14000 : 26000, run, AI.proxy ? { level:'min', attempt:0, kind:'check' } : null);
        var s = r.text, j = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); if (!Array.isArray(j.wrong)) continue;
        var out = j.wrong.map(function(x){ var n = Math.floor(+x.n) - 1, was = L[n]; return was ? { n:n, why:String(x.why || ''), say:fair(String(x.say || '').trim(), was, rows, U, o.points) } : null; }).filter(function(x){ return x && HN(x.say) !== HN(L[x.n]); });
        console.info('[Kosh] the text checked against the passages: ' + out.length + ' of ' + L.length + ' sentences corrected or left out (' + Math.round((Date.now() - t0) / 1000) + ' s)' + out.map(function(x){ return ' | ' + (x.n + 1) + (x.say ? '' : ' out') + ': ' + x.why; }).join('')); return out;
      } catch (e){ if (e && e.name === 'AbortError' || /^(ratelimited|badkey|nocredit|access|forbidden)$/.test(e && e.message)) break; }   /* once more only after a failure that came quickly. No weaker engine: its marks were wrong half of the time */
    }
  } catch (e2){}
  if (!run.stopped) console.info('[Kosh] the text could not be checked against the passages this time'); return null;
}
/* the points themselves (and the short answer above them), after ggWeigh: T = the places of their texts in its list, d = the place of the short answer or -1 */
W.ggWeighed = function(g, w, at, d){
  var off = []; w.forEach(function(x){ if (x.n === d){ g.direct = x.say; return; } var p = g.points[x.n - at]; if (x.n < at || !p) return; if (x.say) p.text = x.say; else off.push(p); });
  if (off.length && off.length < g.points.length) g.points = g.points.filter(function(p){ return off.indexOf(p) < 0; });
};
/* an answer that shows its points themselves (several things beside each other) */
W.ggWeighPoints = async function(q, g, units, run){
  var d = g.direct ? 1 : 0, w = await W.ggWeigh({ q:q, texts:(d ? [g.direct] : []).concat(g.points.map(function(p){ return p.text; })), points:g.points, units:units, run:run, fit:g.fit }); if (w && w.length) W.ggWeighed(g, w, d, d - 1);
};
async function second(q, g, units, run, strict){
  if (!q || !g.points.length || run.stopped) return;
  var h = { 'Content-Type':'application/json' }, end = AI.proxy || AI.url, o = null, t0 = Date.now();
  try {
    var models = null; if (AI.proxy){ h['X-GG-Visitor'] = visitorId(); if (W.GG_ACCESS) h['X-GG-Access'] = W.GG_ACCESS; } else { h['Authorization'] = 'Bearer ' + AI.key; models = await candidateModels(); }
    var body = sys(q, g, units).slice(0, 38000);
    for (var k = 0; k < 2 && !o && !run.stopped; k++){   /* another engine than the one that wrote the answer, when the level has one */
      try {
        var r = await groundCall(end, h, AI.proxy ? 'min' : models[Math.min(1 - k, models.length - 1)], [{ role:'system', content:body }, { role:'user', content:'Check the points.' }], 500, 14000, run, AI.proxy ? { level:'min', attempt:1 - k, kind:'verify' } : null);
        var s = r.text, j = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); if (j && Array.isArray(j.points) && j.points.length) o = j;
      } catch (e){ if (/^(ratelimited|badkey|nocredit|access|forbidden)$/.test(e && e.message)) break; }
    }
  } catch (e2){}
  if (!o || run.stopped){ if (!run.stopped) console.info('[Kosh] second reading not made: the answer is shown as checked word for word'); return; }
  var by = {}; o.points.forEach(function(p){ if (p && +p.n) by[+p.n] = p; });
  var ok = g.points.filter(function(p, i){ return !by[i + 1] || by[i + 1].supports !== false; });
  var best = g.fit === 'analogy' ? ok : ok.filter(function(p){ var x = by[g.points.indexOf(p) + 1]; return !x || x.answers !== false; });
  var many = g.many || S.multi && S.multi.length > 1, keep = (best.length || strict ? best : ok).filter(function(p, i, L){
    var x = by[g.points.indexOf(p) + 1], e = x && g.points[+x.same - 1]; if (x) p.told = x.told === true; return many || !e || e === p || L.indexOf(e) < 0 || L.indexOf(e) > i; }), n = g.points.length - keep.length;
  console.info('[Kosh] second reading: ' + n + ' of ' + g.points.length + ' points left out (' + Math.round((Date.now() - t0) / 1000) + ' s)');
  if (n) (g.dropped = g.dropped || []).push(n + ' left out at the second reading');
  g.points = keep; if (o.summary === false || !keep.length) g.direct = '';
  if (n && 'parPoints' in g){ g.parPoints = keep.filter(function(p){ return p.proofs.some(function(x){ return x.kind === 'parichay'; }); }).length; g.missing = ggMissing(keep); }
}
})();
