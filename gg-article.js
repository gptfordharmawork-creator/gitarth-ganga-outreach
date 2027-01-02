/* v44.16 ARTICLE MODE for the Ask page (owner's decision, 30 Dec 2026), loaded after round13.js.
   A question that asks for an article, an essay or a thesis is offered as one. The article is planned first (one call: a title and 4 to 7
   sections, each with sub-subjects chosen from the shortlist the page made), then written section by section. Every section goes through the
   same path as an ordinary answer - its own search over the Kosh, groundAttempts, groundCheck - so a point is shown only with a proof found
   word for word. The AI's own reasoning stands in a separate, marked block (ggAnalysis in kosh.js). A section with no checked passage says so.
   The list of sources is made by the page from the proofs shown, never by the AI. */
(function(){
'use strict';
var W = window, D = document;
if (typeof askAI !== 'function' || !W.ggRoute || !W.ggShortlist) return;
var ASKS = /\b(?:thesis|dissertation|essay|article|research paper|nibandh|lekh)\b|शोध-?\s?(?:पत्र|प्रबंध|निबंध)|निबंध|लेख\s*(?:लिख|चाहिए|तैयार)|શોધ-?\s?(?:પત્ર|નિબંધ)|નિબંધ|લેખ\s*(?:લખ|જોઈ|તૈયાર)/i;
function T(s){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; }
function el(tag, cls, text){ var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function note(text){ var b = ggOwnWords(push('ai', text)); chat.pop(); return b; }
function button(text, fn){ var b = el('button', 'm-cite', T(text)); b.type = 'button'; b.onclick = fn; return b; }

/* ---------- the offer ---------- */
var plain = '';   /* the question the reader wants answered shortly */
function offer(q){
  if (q === plain){ plain = ''; return false; }
  if (!ASKS.test(q)) return false;
  var ta = D.getElementById('aiIn'), box = note('This looks like a request for an article. An article is written section by section, with every quotation checked, and takes a few minutes. It counts as one question.');
  var row = el('div', 'm-art-acts');
  row.appendChild(button('Write the article', function(){ if (S.run) return; box.remove(); ta.value = ''; write(q); }));
  row.appendChild(button('Give a short answer', function(){ if (S.run) return; box.remove(); plain = q; ta.value = q; askAI(); }));
  box.appendChild(row);
  return true;
}

/* ---------- the plan ---------- */
function planPrompt(list, rt, lang){
  var EN = (W.KOSH_EN && KOSH_EN.k) || {};
  var ctxLayer = (W.ggContext && typeof W.ggContext.composeLayer === 'function') ? W.ggContext.composeLayer() : '';
  return [
    'You plan an article for the Arya Yug Vishay Kosh of Gitarth Ganga, a Jain scriptural reference work compiled in the Śvetāmbara Mūrtipūjaka tradition. You do not write it. Reply with JSON only.',
    ctxLayer ? ('\n' + ctxLayer + '\n') : '',
    'SUB-SUBJECTS of the Kosh that may be used (number, name, meaning):',
    list.map(function(no){ var e = KN_BY[no]; return no + ' ' + (e.l || '') + ' — ' + ((EN[no] || {}).d || ''); }).join('\n'),
    '',
    'THE REQUEST, restated: ' + (rt.restated || ''),
    '',
    '- "title": a plain title, in ' + lang + '.',
    '- "sections": 4 to 7, in the order of an argument: the terms and their definitions first; then the main grounds, one to a section; then the cases the reader names (modern ones too); one section on what stands AGAINST the claim, limits it, or is different; the conclusion last.',
    '  Each has "heading" (short, in ' + lang + '); "question": the one question this section must answer from the Kosh texts, in ' + lang + '; "subs": 1 to 3 numbers FROM THE LIST ABOVE whose texts bear on it, best first; "concepts": 1 to 3 Jain concepts with the Sanskrit or Prakrit term in brackets; "forms": for each concept, 3 to 6 spellings the texts would use, in Devanagari first.',
    '- Do not state in a heading anything the texts have yet to prove. Never invent a number.',
    'JSON form: {"title":"...","sections":[{"heading":"...","question":"...","subs":["1.3"],"concepts":["English words (Sanskrit or Prakrit term)"],"forms":[["the term in Devanagari","its other spellings"]]}]}'
  ].join('\n');
}
function readPlan(raw, list){
  var s = String(raw || ''), a = s.indexOf('{'), b = s.lastIndexOf('}'), o; try { o = JSON.parse(s.slice(a, b + 1)); } catch(e){ return null; }
  if (!o || !Array.isArray(o.sections)) return null;
  var secs = o.sections.map(function(x){
    var subs = []; (Array.isArray(x && x.subs) ? x.subs : []).forEach(function(n){ var m = String(n).match(/\d+\.\d+/); if (m && list.indexOf(m[0]) > -1 && subs.indexOf(m[0]) < 0) subs.push(m[0]); });
    return { heading:String((x && x.heading) || '').slice(0, 160), question:String((x && x.question) || '').slice(0, 500), subs:subs.slice(0, 3), concepts:Array.isArray(x && x.concepts) ? x.concepts.map(String).slice(0, 3) : [], forms:Array.isArray(x && x.forms) ? x.forms.slice(0, 3).map(function(f){ return Array.isArray(f) ? f.map(String).slice(0, 8) : []; }) : [] };
  }).filter(function(x){ return x.heading && x.question && x.subs.length; }).slice(0, 7);
  return secs.length >= 2 ? { title:String(o.title || '').slice(0, 200) || secs[0].heading, sections:secs } : null;
}

/* ---------- writing ---------- */
function waiting(run, text){
  if (!run.wait || !run.wait.parentNode){ run.wait = push('ai', ''); chat.pop(); run.wait.querySelector('.m-body').classList.add('m-wait'); }
  run.wait.parentNode.appendChild(run.wait);
  var b = run.wait.querySelector('.m-body'); if (run.tick) clearInterval(run.tick);
  function paint(){ b.textContent = text + ' ' + Math.round((Date.now() - run.t0) / 1000) + ' s'; } paint(); run.tick = setInterval(paint, 1000);
}
async function write(q){
  push('me', q);
  var level = W.ggLevel ? ggLevel() : 'min', doc = { q:q, title:'', sections:[] }, all = [], run = null, limit = false;
  S.askQ = q; S.route = null; S.how = ''; S.analogy = false; S.verseHits = []; S.quoted = null; S.fell = null; S.fellOnce = false; S.multi = null; S.article = null; S.moreMode = null; S.style = W.ggStyle ? ggStyle(q) : null; S.lastOv = null;
  var outLang = (W.ggOutLang && typeof W.ggOutLang.get === 'function') ? W.ggOutLang.get() : '';
  var lang = (outLang && outLang !== 'English') ? outLang : ((S.style && S.style.lang) || answerLang(q) || 'English');
  try {
    retrieve(q, 3);
    var rt = await ggRoute(q, [], false, { force:true });
    if (rt.stopped) return;
    if (rt.fatal){ ggOwnWords(push('ai', groundError(rt.fatal))); return; }
    if (rt.refused){ ggRefuse(q, rt.refused); return; }
    run = groundStart(); waiting(run, T('Planning the article…'));
    /* what the plan may choose from: the router's picks, the nearest in meaning to its concepts, its shortlist */
    var list = rt.subs.slice(), und = [rt.restated].concat(rt.concepts, rt.terms).join('. ');
    var near = W.ggMeaning ? ggMeaningSubs(await ggMeaning(und), 20) : [];
    near.concat(ggShortlist.shortlist(und, 30).map(function(x){ return x.no; }), rt.shortlist || []).forEach(function(no){ if (list.indexOf(no) < 0 && KN_BY[no]) list.push(no); });
    list = list.slice(0, 60);
    var headers = { 'Content-Type':'application/json' }, end = AI.proxy || AI.url, models = null;
    if (AI.proxy){ headers['X-GG-Visitor'] = visitorId(); if (W.GG_ACCESS) headers['X-GG-Access'] = W.GG_ACCESS; }
    else { headers['Authorization'] = 'Bearer ' + AI.key; models = await candidateModels(); }
    var plan = null, fail = null;
    for (var k = 0; k < 2 && !plan && !run.stopped; k++){
      try { var r = await groundCall(end, headers, AI.proxy ? level : models[0], [{ role:'system', content:planPrompt(list, rt, lang) }, { role:'user', content:q }], 3000, GROUND_MS, run, { level:level, attempt:k, kind:'article', section:0 }); plan = readPlan(r.text, list); }
      catch (e){ fail = e; if (/^(badkey|ratelimited|levellimit|forbidden|access)$/.test(e && e.message)) break; }
    }
    if (run.stopped) return;
    if (!plan){ ggOwnWords(push('ai', fail ? groundError(fail) : 'The article could not be planned from the Kosh. Ask about one part of it, or name the sub-subjects.')); return; }
    if (W.ggNoNames){ plan.title = ggNoNames(plan.title); plan.sections.forEach(function(x){ x.heading = ggNoNames(x.heading); }); }   /* v44.45 */
    doc.title = plan.title;
    var head = push('ai', ''); chat.pop(); var hb = head.querySelector('.m-body'); hb.appendChild(el('p', 'm-art-h', plan.title));
    var nt = el('p', 'm-verify'); nt.setAttribute('data-i18n-own', ''); nt.textContent = T('Draft article. The quotations were checked word for word against the Kosh; the wording and the reasoning are the AI’s. Have a scholar review it before you publish it.'); head.appendChild(nt);
    var used = { quotes:[], texts:[] };
    for (var i = 0; i < plan.sections.length; i++){
      var x = plan.sections[i], ts = x.subs.map(function(no){ return entryRec(KN_BY[no]); });
      waiting(run, (i + 1) + ' / ' + plan.sections.length + ' · ' + x.heading);
      try { if (W.ggEnsurePassages) await ggEnsurePassages(ts); } catch (e1){}
      S.askQ = x.question; S.analogy = false; S.multi = [ts[0]]; S.article = { title:plan.title, heading:x.heading, n:i + 1 };
      S.route = { r13:true, how:'router', restated:x.question, concepts:x.concepts, forms:x.forms, subs:x.subs, refs:ts, terms:[], jain:true }; S.how = 'router';
      S.briefCtx = { q:q, t:ts[0], level:level };
      S.mean = W.ggMeaning ? await ggMeaning(x.question) : null;   /* v44.18: the passages nearest to this section's question go first */
      S.verseHits = await ggVerseHits(S.route);
      if (run.stopped) return;
      var log0 = run.log.length, out = await groundAttempts(run, null, ts, [{ role:'me', text:x.question }], { quotes:used.quotes, texts:used.texts });
      if (run.stopped) return;
      var sec = { heading:x.heading, subs:x.subs, points:[], analysis:'', gaps:'', differs:'' };
      if (out.result && out.result.points.length){
        var g = out.result; S.multi = ts;   /* each point is labelled with its own sub-subject */
        var shown = showGrounded(g.points, x.subs, '', Object.assign({}, g, { missing:[] })); chat.pop();
        var b0 = shown.box.querySelector('.m-body'); b0.insertBefore(el('p', 'm-art-h', (i + 1) + '. ' + x.heading), b0.firstChild);
        g.points.forEach(function(p){ used.texts.push(HN(p.text)); all.push(p); p.proofs.forEach(function(y){ used.quotes.push(HN(y.quote)); }); });
        sec.points = g.points; sec.direct = g.direct; sec.analysis = g.analysis || ''; sec.gaps = g.gaps || ''; sec.differs = g.differs || '';
      } else {
        limit = !!(out.fatal && /ratelimited|levellimit/.test(out.fatal.message)) || run.log.slice(log0).some(function(a){ return /ratelimited|levellimit/.test(a.outcome || ''); });
        if (limit){ note('The article stopped here: the limit for this hour was reached. What is written above is kept.'); break; }
        var nb = note('No checked passage was found for this section, so nothing is written here.'); nb.insertBefore(el('p', 'm-art-h', (i + 1) + '. ' + x.heading), nb.querySelector('.m-body'));
      }
      doc.sections.push(sec);
    }
    if (all.length) quotaUse();
  } finally {
    if (run){ if (!run.stopped || S.run === run) run.done(); }
    S.article = null; S.multi = null; S.lastRefs = null; S.lastMulti = 1;
    if (all.length){
      var fin = push('ai', ''); chat.pop(); fin.classList.add('m-art-end');
      var src = sources(doc); if (src.length){ var ol = el('ol', 'm-art-src dev'); src.forEach(function(s){ ol.appendChild(el('li', '', s)); }); fin.querySelector('.m-body').appendChild(el('p', 'm-art-h', T('Sources'))); fin.querySelector('.m-body').appendChild(ol); }
      var acts = el('div', 'm-art-acts'); acts.appendChild(button('Download as Word', function(){ word(doc); })); fin.appendChild(acts);
      brief({ q:q, status:'answered', t:byNo(doc.sections.filter(function(s){ return s.points.length; })[0].subs[0]), box:fin, points:all, level:level, how:'article', route:null });
    }
  }
}
function proofLabel(x){ return ggProofLabel(x, x.label); }
function sources(doc){ var out = []; doc.sections.forEach(function(s){ s.points.forEach(function(p){ p.proofs.forEach(function(x){ var l = proofLabel(x); if (out.indexOf(l) < 0) out.push(l); }); }); }); return out; }

/* ---------- Word ---------- */
function word(doc){
  return ggDocxLoad().then(function(){
    var X = W.docx, F = 'Nirmala UI', kids = [];
    function run(t, o){ return new X.TextRun(Object.assign({ text:t, font:F, size:22 }, o || {})); }
    function para(t, o, po){ kids.push(new X.Paragraph(Object.assign({ children:[run(t, o)], spacing:{ after:120, line:300 } }, po || {}))); }
    function h(t, lv){ para(t, { bold:true, size:lv ? 26 : 36, color:'10334F' }, { heading:lv ? X.HeadingLevel.HEADING_1 : X.HeadingLevel.TITLE, spacing:{ before:lv ? 280 : 0, after:100 }, keepNext:true }); }
    h(doc.title, 0); para(T('Draft article. The quotations were checked word for word against the Kosh; the wording and the reasoning are the AI’s. Have a scholar review it before you publish it.'), { size:18, italics:true, color:'59636E' });
    doc.sections.forEach(function(s, i){
      h((i + 1) + '. ' + s.heading, 1);
      if (!s.points.length){ para(T('No checked passage was found for this section, so nothing is written here.'), { italics:true }); return; }
      if (s.direct) para(s.direct);
      s.points.forEach(function(p){ para(p.text); p.proofs.forEach(function(x){ para('“' + ggDispText(x.quote) + '”', { size:23 }, { indent:{ left:400 }, spacing:{ after:20 } }); para(proofLabel(x), { size:17, color:'59636E' }, { indent:{ left:400 } }); }); });
      if (s.analysis) para(T('AI reasoning, not from the Kosh') + ': ' + s.analysis, { italics:true });
      if (s.differs) para(T('Where the texts differ:') + ' ' + s.differs);
      if (s.gaps) para(T('What the Kosh does not cover here:') + ' ' + s.gaps);
    });
    h(T('Sources'), 1); sources(doc).forEach(function(s, i){ para((i + 1) + '. ' + s, { size:19 }); });
    return X.Packer.toBlob(new X.Document({ title:doc.title, sections:[{ children:kids }] }));
  }).then(function(blob){ var a = el('a'); a.href = URL.createObjectURL(blob); a.download = (doc.title.replace(/[^\wऀ-ॿ઀-૿]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80) || 'article') + '.docx'; D.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500); });
}
W.ggArticle = { offer:offer, write:write, readPlan:readPlan, asks:function(q){ return ASKS.test(q); } };
})();
