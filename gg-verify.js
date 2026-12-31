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
