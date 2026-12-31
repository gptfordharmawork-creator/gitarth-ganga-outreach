/* v43 round 13 (30 Oct 2026), loaded on achaurya.html after round12.js and gg-shortlist.js:
   A. KOSH MATCHING FOR ANY WORDING.
      1. The shortlist: for every question, code builds a list of about 40 sub-subjects from the names index, the DRAFT
         English meanings and the DRAFT everyday phrases (books/everyday.js) - gg-shortlist.js. A clear code match is used
         without any call, as before.
      2. The "understand" step: the one routing call now gets the shortlist WITH its everyday phrases (not one Vishay's bare
         lines) and must, inside its JSON, first restate the question plainly, then list the Jain concepts behind it with
         their Sanskrit / Prakrit terms, then pick up to 3 sub-subjects from the shortlist, and say whether the pick is a
         direct answer or the nearest principle ("analogy"). If it picks none, ONE second reading is made at the Moderate
         engine before giving up.
      3. Never "outside what the Kosh is for" and never "no sub-subject" for a question that names Jain dharma (Jain,
         Jainism, Jina, Tirthankara, Mahavira, the Kosh ...): such a question is answered from the nearest Kosh texts in
         NEAREST-PRINCIPLE MODE, labelled "Applied by analogy, not stated in the texts" (the proofs are still checked word
         for word; the application is the AI's and is said so). The "closest names" chips are shown only for entries that are
         a real fit (shortlist score at or above the fit line), never by spelling similarity alone.
      4. The missed-questions list: every question the Kosh could not match (no sub-subject, outside, no fit, or answered by
         analogy) is kept in this browser (localStorage gg.missed, newest first, at most 300) and can be exported as a text
         file from Researcher tools. Safe in the PREVIEW: it holds questions and numbers only.
   C. PHONES: visible "Display" and "Researcher tools" buttons under the question box (max-width 760px), opening the same
      panels as the ⋯ menu rows. */
(function(){
'use strict';
var W = window, D = document;
if (typeof askAI !== 'function' || !D.getElementById('aiIn')) return;
function T(s){ try { return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; } catch(e){ return s; } }
function el(tag, cls, html){ var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function escH(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function $(id){ return D.getElementById(id); }
function LSget(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function LSset(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
var SL = W.ggShortlist;

var TXT = W.GG_R13_TEXT = {
  analogy: 'Applied by analogy, not stated in the texts',
  analogyNote: 'The Kosh has no sub-subject on this question as asked. The answer applies the nearest principle the Kosh texts do state; the proofs are from those texts, the application to your question is the AI’s.',
  noSub: 'The Kosh has no sub-subject on this question.',
  noTell: 'I could not tell which sub-subject you mean. Ask again with a name or a number (for example 5.45).',
  noReach: 'The Kosh texts do not reach this question as asked. The seven Vishays below are what the Kosh covers; the section further down comes from outside the Kosh.',
  noFitNear: 'The nearest Kosh texts, {t} ({n}), do not state this, and nothing could be applied from them.',
  finding2: 'Reading the question again…',
  missedOpt: 'Missed questions',
  missedNote: 'Questions the Kosh could not match (no sub-subject, outside, no fit, or taken by analogy), kept in this browser only. Export them as a text file for the institute.',
  missedCount: '{n} kept',
  missedNone: 'None yet',
  export: 'Export',
  clear: 'Clear',
  clearAsk: 'Clear the list of missed questions kept in this browser?',
  cleared: 'The missed-questions list was cleared.',
  exported: 'Exported.'
};
/* a question that names Jain dharma is never refused as outside, and never gets "no sub-subject" */
W.ggSeveral = function(q){ q = String(q || ''); return /\bcompar|\bdiffer|\bdistin(?:ct|gu)|\bversus\b|\bvs\b|\bteeno?n?\b|\bdono?n?\b|\bfar[ak]*k\b|\bantar\b|अंतर|अन्तर|फ़?र्क|तुलना|तीनों|दोनों|તફાવત|ફરક|તુલના|સરખામણી|ત્રણેય|બંને/i.test(q) || q.split(/\s+/).length > 45; };
var JAIN_Q = /\bjain(?:a|s|ism|ا)?\b|\bjin(?:a|e|as)?\b|t[iī]rtha?[nṅ]?kar|mah[aā]v[iī]r|arih?ant|\barhat|\b[aā]gam(?:a|as)?\b|[sś]rama[nṇ]|shraman|\bmuni\b|s[aā]dhu|[sś]r[aā]vak|shravak|\bkosh\b|जैन|जिन|तीर्थंकर|तीर्थकर|महावीर|अरिहंत|अरहंत|आगम|श्रमण|साधु|श्रावक|कोश|જૈન|જિન|તીર્થંકર|મહાવીર|અરિહંત|આગમ|શ્રમણ|સાધુ|શ્રાવક|કોશ/i;
W.ggJainWords = function(q){ return JAIN_Q.test(String(q || '')); };

/* =====================================================================
   A2. the understand step: the routing call with the shortlist and its phrases
   ===================================================================== */
var ROUTE_MODELS = { min:'anthropic/claude-haiku-5.5', moderate:'anthropic/claude-sonnet-5.6' };   /* when the key is in the page; through the server only the level name is sent */
function endpointAndHeaders(){
  var endpoint = AI.proxy || AI.url, headers = { 'Content-Type':'application/json' };
  if (AI.proxy){ headers['X-GG-Visitor'] = visitorId(); if (W.GG_ACCESS) headers['X-GG-Access'] = W.GG_ACCESS; }
  else { headers['Authorization'] = 'Bearer ' + AI.key; headers['HTTP-Referer'] = location.origin === 'null' ? 'https://gitarthganga.com' : location.origin; headers['X-Title'] = 'Gitarth Ganga - Arya Yug Vishay Kosh'; }
  return { endpoint:endpoint, headers:headers };
}
function parseRoute(raw){
  var s = String(raw || '').replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim(), a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { var o = JSON.parse(s.slice(a, b + 1)); return (o && typeof o === 'object') ? o : null; } catch(e){ return null; }
}
function vishayLines(){
  var EN = W.KOSH_EN || { vishay:{} }, V = (W.KN ? KN.vishay : (W.KOSH_NAMES ? KOSH_NAMES.vishay : []));
  return Object.keys(EN.vishay).map(function(v){ var nm = V.filter(function(y){ return String(y.v) === v; })[0]; return v + ' — ' + (nm ? nm.show : '') + ' — ' + EN.vishay[v].d; }).join('\n');
}
function listLines(list){
  var EN = (W.KOSH_EN && KOSH_EN.k) || {};
  return list.map(function(x){
    var e = x.e, d = (EN[e.no] || {}).d || '', ph = SL ? SL.phrasesOf(e.no, 4) : [], pr = SL ? SL.principlesOf(e.no).slice(0, 2) : [], br = SL ? SL.bridgeOf(e.no) : '';
    return e.no + ' ' + (e.l || '') + ' — ' + d + (ph.length ? ' | everyday: ' + ph.join('; ') : '') + (pr.length ? ' | principles: ' + pr.join('; ') : '') + (br ? ' | modern: ' + br : '');
  }).join('\n');
}
function understandPrompt(list, again){
  var R = W.GG_R10_RULES || {};
  return [
    'You route questions for the Arya Yug Vishay Kosh of Gitarth Ganga, a Jain scriptural reference work compiled in the Śvetāmbara Mūrtipūjaka tradition. You never answer the question. Reply with JSON only, no words before or after it.',
    '',
    (typeof ggTalk === 'function' && ggTalk(100)) ? 'THE CONVERSATION SO FAR, oldest first:\n' + ggTalk(9000) + '\nEND OF THE CONVERSATION. The message below is the reader\'s next one. When it goes on from any part of the conversation, doubts it or points back to it, "restated" is the complete question with every "it", "this", "they" or "the first one" filled in, and "subs" are the sub-subjects that THAT is about. When it begins something new, leave the conversation out.\n' : '',   /* v44.45 */
    'THE KOSH has seven Vishays (subjects), each with numbered sub-subjects:',
    vishayLines(),
    '',
    'SHORTLIST - the sub-subjects that may fit this question (number, a plain spelling of the name, its meaning; then everyday wordings, related principles and a modern bridge - all drafts):',
    listLines(list),
    '',
    'DO THESE STEPS IN ORDER, each as a field of the JSON:',
    '1. "restated": the question said again in one plain sentence, as a Jain scholar would read it. A modern case is read for the principle behind it: a password is a secret entrusted to one, software is property, a chat is speech, a river is water-bodied beings. When the question uses an everyday phrase for something the texts name by a technical category - "life in water", "life in fire", "life in air", "living things in the soil", "plants" - restate it with the scripture\'s own category (water-bodied beings / apkāya, fire-bodied beings / teukāya, air-bodied beings / vāukāya, earth-bodied beings / pṛthvīkāya, plant-bodied beings / vanaspatikāya; their harm and their protection). Use only the texts\' own categories, never a modern-science reading: no micro-organisms, no biology claims.',   /* step 4 B */
    '2. "concepts": 2 to 5 Jain concepts behind the restated question, each with its Sanskrit or Prakrit term in brackets, in the form "English words (term)", for example "water-bodied beings (apkāya)". The FIRST concept is the scripture\'s category term for what the question asks about (never the everyday phrase, never a generic word such as jīva or dharma alone). Never give the chosen sub-subject\'s own name or number as a concept, and never a number or count ("18,000 limbs", "the eighteen seats") - the concepts are the things and principles the texts name, which are searched for across the other sub-subjects.',   /* step 4 B; step 4b 3 */
    '2b. "forms": for EACH concept, in the same order, 3 to 8 spellings by which the Kosh texts could write it - the Sanskrit term in Devanagari, its Prakrit form, the Hindi and Gujarati words, the Latin transliteration (for example ["अप्काय", "अपकाय", "आउकाय", "अपकायिक", "apkāya", "पाणी", "जल"]). Closest first: the category term\'s own spellings (Sanskrit, Prakrit) first, then its Hindi / Gujarati words, the everyday phrase\'s words last; when a concept is a compound or a long technical term, ALSO give its bare core word or words as separate forms, placed right after the term\'s own spellings (for a compound meaning "revealing a secret", the word for "secret" on its own). Only words a text would use, never a sentence.',   /* verse search step 2; step 4 B; step 4c 2 */
    '3. "subs": up to 3 sub-subject numbers FROM THE SHORTLIST whose sub-subject speaks to the restated question or to one of the concepts, best first. Only numbers printed above; never invent one. A sub-subject fits when the question asks what it is about, or when it states the principle the question turns on - not merely when a word is shared.',
    '4. "analogy": false ONLY when the question asks about the chosen sub-subject\'s own topic (what it is, its kinds, what the texts say about it by that name or its plain meaning). true in every other case: a modern topic (passwords, the internet, medicine, business), a situation or case, or a being, thing or practice that the sub-subject only names inside a list or table (water-bodied beings inside a chariot table, a deposit inside the kinds of theft); then that sub-subject goes first in "subs". When in doubt, true.',
    '4b. "compare": true ONLY when the question itself names, or asks for the difference between, two to four topics that are different sub-subjects of the shortlist (also when one name is contained in another, as in "A, B and A-with-B"); then "subs" lists EVERY one of them, in the order of the question, up to 4. The names may be written loosely in Latin letters. Otherwise false.',   /* v44.16 */
    again ? '5. This is the second reading: the first found no sub-subject. Choose the nearest principle from the shortlist and set "analogy": true. Leave "subs" empty only if the question has nothing to do with Jain dharma, its texts, practices, philosophy or history.' : '',
    '- ' + (R.scope || '"scope": "in", "nearby" or "out".') + ' A question that names Jain dharma, Jainism, a Jina, a Tirthankara, Mahavira or the Kosh is never "out".',
    '- ' + (R.respect || '"respect": "ok" or "decline".'),
    '- "terms": 3 to 6 search terms for this question in its Jain sense (Sanskrit / Prakrit terms and English).',
    '- "lang": the English name of the language the question is written in, such as "English", "Hindi", "Gujarati", "Russian", "German", "Arabic" or "Malay". Hindi or Gujarati words in Latin letters: "English".',
    '- "jain": true when the question is about Jain dharma, its texts, practices, philosophy or history (also a modern case read for a Jain principle); false otherwise.',   /* verse search step 2 */
    '',
    'JSON form: {"restated":"...","concepts":["..."],"forms":[["..."]],"subs":["3.12"],"analogy":true,"compare":false,"scope":"in","respect":"ok","terms":["..."],"lang":"English","jain":true}'
  ].filter(Boolean).join('\n');
}
function addTokens(rt, t){ if (!t) return; rt.tokens = rt.tokens || { in:0, out:0 }; rt.tokens.in += t.in || 0; rt.tokens.out += t.out || 0; }
async function understandCall(q, list, rt, level, again){
  var eh = endpointAndHeaders(); if (!eh.endpoint && !AI.key) return null;
  var run = groundStart(); W.GG_ROUTE_BUSY = true;
  var wait = push('ai', T(again ? TXT.finding2 : ((W.GG_R10_TEXT && GG_R10_TEXT.finding) || 'Finding the sub-subject…'))); chat.pop(); wait.querySelector('.m-body').classList.add('m-wait'); run.wait = wait;
  try {
    var msgs = [{ role:'system', content:understandPrompt(list, again) }, { role:'user', content:q }];
    rt.promptChars = msgs[0].content.length;
    var r = await groundCall(eh.endpoint, eh.headers, AI.proxy ? level : ROUTE_MODELS[level], msgs, 900, 30000, run, { level:level, attempt:0, kind:'route' });   /* verse search step 2: room for the spelling forms */
    if (run.stopped){ rt.stopped = true; return null; }
    addTokens(rt, r.tokens); rt.model = r.model || ROUTE_MODELS[level]; rt.called = true; rt.calls = (rt.calls || 0) + 1; rt.levels.push(level);
    if (W.ggCost){ var c = ggCost(rt.model, r.tokens); if (c != null) rt.cost = (rt.cost || 0) + c; }
    return parseRoute(r.text);
  } catch (e){
    if (run.stopped){ rt.stopped = true; return null; }
    rt.error = (e && e.message) || 'error'; rt.called = true;
    if (/^(badkey|ratelimited|levellimit|forbidden|access|nocredit)$/.test(rt.error)) rt.fatal = e;
    return null;
  } finally { run.done(); W.GG_ROUTE_BUSY = false; }
}
function tf(t){ return (W.ggTermsFor && t) ? ggTermsFor(t) : []; }
function okSubs(o){ var subs = Array.isArray(o && o.subs) ? o.subs.map(String) : [], ok = []; subs.forEach(function(n){ var m = n.trim().match(/^\d+\.\d+/); n = m ? m[0] : n.trim();   /* real-engine round 5: "2.35 name" -> 2.35 */ if (W.KN_BY && KN_BY[n] && ok.indexOf(n) < 0) ok.push(n); }); return ok; }
/* no sub-subject chosen: a question that names Jain dharma, or one with a real-fit entry, is answered from the nearest
   principle (labelled); the rest get the "no sub-subject" reply, with chips only for real fits */
function nearest(rt, q, sc, list){
  var fits = SL ? SL.fit(q, 3) : [];
  if (rt.jain){
    var pick = fits.length ? fits : (sc.length && sc[0].s >= 8 ? sc.slice(0, 1) : []);   /* at least one keyword of evidence; never an arbitrary entry */
    if (pick.length){ rt.analogy = true; rt.how = 'analogy'; rt.subs = pick.map(function(x){ return x.no; }); rt.refs = pick.map(function(x){ return entryRec(x.e); }); if (!rt.terms.length) rt.terms = tf(rt.refs[0]); return; }
  }
  /* no Jain word: the "no sub-subject" reply, with chips only for the real fits (ggClosestFit); a Jain question with no evidence
     at all gets the "texts do not reach" wording instead (ggNoMatchText) */
  rt.how = 'none'; rt.refs = [];
}
var R10_ROUTE = W.ggRoute;
W.ggRoute = async function(q, refs, namedSub, opts){
  var force = !!(opts && opts.force);   /* step 5d 1: fall-through from the English / name match - straight to the understand step, one reading */
  var rt = { how:'', refs:refs || [], subs:[], scope:'in', respect:'ok', terms:[], called:false, calls:0, levels:[], tokens:null, cost:null, model:'', stopped:false, refused:'', en:[],
             restated:'', concepts:[], analogy:false, retried:false, shortlist:[], jain:JAIN_Q.test(q), r13:true, forced:force };
  if (!SL) return R10_ROUTE ? R10_ROUTE(q, refs, namedSub) : rt;
  var lang = (typeof askLang === 'function') ? askLang(q) : '';
  var top = (S.rankAll || [])[0], second = (S.rankAll || [])[1];
  var exactName = (S.rankAll || []).some(function(x){ return x.named && !x.latin; });   /* real-engine round 4: "Acharya" is not अचौर्य - a Latin skeleton alone does not name */
  var strong = (namedSub && exactName) || (top && top.raw >= 24 && lang !== 'English' && (!second || top.raw - second.raw >= 8));
  var bare = (W.ggBareName && ggBareName()) || null;   /* step 5d 2: a one-word name match beside a sub-subject covering another question word - the router decides */
  if (bare) rt.bareName = bare;
  /* v44.16 hybrid search: the sub-subjects nearest in MEANING. They join the shortlist (its English lists cannot read a Hindi or Gujarati
     question), and a direct match by code that is not among them is not taken as certain: the router decides. A question that names a
     sub-subject exactly (Devanagari name, number, alternate name) is not second-guessed; the search then only orders its passages. */
  var sure = namedSub && exactName, mean = W.ggMeaning ? await ggMeaning(q) : null;
  S.mean = mean;   /* v44.18: kosh.js contextBlock puts the passages it found first */
  var near = (W.ggMeaningSubs && (force || bare || !sure)) ? ggMeaningSubs(mean, 15) : []; rt.near = near;
  /* v44.16: a question on the difference between things, or a long one with several parts, is never settled by one matching word */
  var several = W.ggSeveral(q);
  function agrees(no){ if (several) return false; return !near.length || near.slice(0, 3).indexOf(no) > -1; }
  if (!force && !bare && strong && refs.length && ((sure && !several) || agrees(refs[0].no))){ rt.how = 'name'; rt.terms = tf(refs[0]); S.route = rt; return rt; }
  /* (b) the code scores (keywords, meanings, everyday phrases): a clear match needs no call */
  var sc = SL.score(q); rt.en = sc.slice(0, 5).map(function(x){ return x.no + ':' + x.s; });
  var gap = sc.length > 1 ? sc[0].s - sc[1].s : 99;
  if (!force && sc.length && sc[0].direct && ((sc[0].s >= 24 && gap >= 8) || (sc[0].s >= 16 && gap >= 6 && sc[0].rareHit)) && agrees(sc[0].no)){   /* a clear match on the sub-subject's own keywords or a whole phrase */
    var band = sc.filter(function(x){ return x.s >= sc[0].s * 0.6; }).map(function(x, i){ return { x:x, i:i }; });
    band.sort(function(a, b){ return (b.x.hits - a.x.hits) || (a.i - b.i); });   /* step 5d 2: within the band, the match covering most distinct question words first; ties keep the order */
    var picks = band.slice(0, 3).map(function(p){ return entryRec(p.x.e); });
    rt.how = 'english'; rt.refs = picks; rt.subs = picks.map(function(t){ return t.no; }); rt.terms = tf(picks[0]); S.route = rt; return rt;
  }
  /* (c) the understand step with the shortlist */
  var first = (S.rankAll || []).filter(function(x){ return x.named || x.raw >= 12; }).map(function(x){ return x.e.no; });
  if (bare) bare.alts.forEach(function(no){ if (first.indexOf(no) < 0) first.push(no); });   /* step 5d 2 */
  near.forEach(function(no){ if (first.indexOf(no) < 0) first.push(no); });   /* v44.16 */
  var list = SL.shortlist(q, 40, { first:first }); rt.shortlist = list.map(function(x){ return x.no; });
  var o = await understandCall(q, list, rt, 'min', false);
  if (rt.stopped){ S.route = rt; return rt; }
  if (!force && ((!o && !rt.fatal) || (o && o.respect !== 'decline' && !okSubs(o).length && !(o.scope === 'out' && !rt.jain)))){   /* step 5d 1: forced = one reading only */   /* real-engine round 5: a timed-out first reading gets the Moderate reading too */
    rt.retried = true;
    /* v44.16: the second reading gets a new list, made from what the first one understood (its restated question, concepts and terms) */
    if (o){
      var und = [o.restated || ''].concat(Array.isArray(o.concepts) ? o.concepts : [], Array.isArray(o.terms) ? o.terms : []).join('. ');
      var first2 = (W.ggMeaningSubs && und.length > 3) ? ggMeaningSubs(await ggMeaning(und), 15) : [];
      near.forEach(function(no){ if (first2.indexOf(no) < 0) first2.push(no); });
      if (und.length > 3){ list = SL.shortlist(und, 40, { first:first2 }); rt.shortlist = list.map(function(x){ return x.no; }); }
    }
    var o2 = await understandCall(q, list, rt, 'moderate', true);
    if (rt.stopped){ S.route = rt; return rt; }
    if (o2){ if (!o2.restated && o) o2.restated = o.restated; if (!(Array.isArray(o2.concepts) && o2.concepts.length) && o) o2.concepts = o.concepts; o = o2; }
  }
  if (o){
    rt.restated = String(o.restated || '').slice(0, 300); rt.concepts = Array.isArray(o.concepts) ? o.concepts.map(String).slice(0, 6) : [];
    rt.forms = Array.isArray(o.forms) ? o.forms.slice(0, 6).map(function(f){ return Array.isArray(f) ? f.map(String).slice(0, 10) : []; }) : []; rt.jainQ = (typeof o.jain === 'boolean') ? o.jain : null;   /* verse search step 2 */
    rt.scope = /^(in|nearby|out)$/.test(o.scope) ? o.scope : 'in'; if (rt.scope === 'out' && rt.jain) rt.scope = 'nearby';   /* A4: never outside for a Jain question */
    rt.respect = o.respect === 'decline' ? 'decline' : 'ok';
    rt.terms = Array.isArray(o.terms) ? o.terms.map(String).slice(0, 6) : [];
    rt.lang = typeof o.lang === 'string' ? o.lang : '';
    var subs = Array.isArray(o.subs) ? o.subs.map(String) : [];
    rt.compare = o.compare === true && okSubs(o).length > 1;   /* v44.16 */
    rt.subs = okSubs(o).slice(0, rt.compare ? 4 : 3); rt.badSubs = subs.filter(function(n){ return !(W.KN_BY && KN_BY[n.trim()]); });
    rt.analogy = o.analogy === true && !rt.compare;
    if (rt.respect === 'decline'){ rt.refused = 'decline'; rt.how = 'router'; rt.refs = []; }
    else if (rt.scope === 'out'){ rt.refused = 'out'; rt.how = 'router'; rt.refs = []; }
    else if (rt.subs.length){ rt.how = rt.analogy ? 'analogy' : 'router'; rt.refs = rt.subs.map(function(n){ return entryRec(KN_BY[n]); }); }
    else nearest(rt, q, sc, list);
  } else {
    /* the router could not be reached or did not answer: what the page had, else the nearest principle */
    if (refs.length && exactName){ rt.how = 'name'; rt.refs = refs; rt.terms = tf(refs[0]); } else nearest(rt, q, sc, list);   /* real-engine round 5: never a Latin-only name */
  }
  S.route = rt; return rt;
};

/* =====================================================================
   A3. nearest-principle mode: the label on the answer; the "closest" chips only when they fit
   ===================================================================== */
W.ggAnalogyLabel = function(box){
  if (!box || box.querySelector('.m-analogy')) return;
  var p = el('p', 'm-analogy', '<b>' + escH(T(TXT.analogy)) + '</b> ' + escH(T(TXT.analogyNote)));
  var body = box.querySelector('.m-body'); if (body) box.insertBefore(p, body); else box.appendChild(p);
};
W.ggAnalogyText = function(){ return T(TXT.analogy) + '. ' + T(TXT.analogyNote); };
W.ggClosestFit = function(q){
  var out = [], seen = {};
  (S.rankAll || []).forEach(function(x){ if (x.named && !x.latin && !seen[x.e.no]){ seen[x.e.no] = 1; out.push(x.e); } });   /* real-engine round 4: never a latin-only name */
  (SL ? SL.fit(q, 5) : []).forEach(function(x){ if (!seen[x.no]){ seen[x.no] = 1; out.push(x.e); } });
  return out.slice(0, 5);
};
W.ggNoMatchText = function(wider, chips){
  if (!chips && S.route && S.route.jain) return T(TXT.noReach);   /* a Jain question that even the second reading could not place: never "no sub-subject" */
  if (chips) return wider ? 'The Kosh has no sub-subject on this question. The closest names are below — click one if it is what you meant.' : 'I could not tell which sub-subject you mean. The closest are below — click one, or ask again with a name or a number (for example 5.45).';
  return T(wider ? TXT.noSub : TXT.noTell);
};
W.ggNoFitText = function(t){ return T(TXT.noFitNear).replace('{t}', t.dev || '').replace('{n}', t.no || ''); };

/* =====================================================================
   A5. the missed-questions list
   ===================================================================== */
var MISSED = 'gg.missed', MAX = 300;
function missedGet(){ try { var l = JSON.parse(LSget(MISSED) || '[]'); return Array.isArray(l) ? l : []; } catch(e){ return []; } }
function missedSet(l){ LSset(MISSED, JSON.stringify(l.slice(0, MAX))); }
function record(o){
  if (!o || !o.q) return;
  var how = '';
  if (o.status === 'refused' && o.refused === 'out') how = 'outside';
  else if (o.route && o.route.analogy) how = 'analogy';
  else if (o.status === 'no answer' && (o.how === 'none' || /no sub-subject|could not tell/i.test(o.message || ''))) how = 'no match';
  else if (o.status === 'no answer' && /does not answer this question|do not state this/i.test(o.message || '')) how = 'no fit';
  if (!how) return;
  var l = missedGet();
  if (l.length && l[0].q === o.q && Date.now() - l[0].at < 5000) return;
  l.unshift({ at:Date.now(), page:location.pathname.replace(/^.*\//, '') || 'index.html', q:String(o.q).slice(0, 500), how:how, sub:(o.t && o.t.no) || '', top:((o.route && o.route.shortlist) || []).slice(0, 3), restated:(o.route && o.route.restated) || '' });
  missedSet(l); paintMissed();
}
var _bd = W.ggBriefDone;
W.ggBriefDone = function(o){ try { record(o); } catch(e){} if (typeof _bd === 'function') return _bd.apply(this, arguments); };
W.ggMissed = { get:missedGet, set:missedSet, record:record, clear:function(){ missedSet([]); paintMissed(); } };
function exportText(){
  var l = missedGet(), lines = ['Arya Yug Vishay Kosh - missed questions (kept in this browser), exported ' + new Date().toLocaleString(), 'date\tpage\twhat happened\tquestion\tsub-subject used\tshortlist top 3\trestated by the AI'];
  l.forEach(function(x){ lines.push([new Date(x.at).toLocaleString(), x.page, x.how, x.q.replace(/\s+/g, ' '), x.sub || '', (x.top || []).join(' '), (x.restated || '').replace(/\s+/g, ' ')].join('\t')); });
  return lines.join('\n') + '\n';
}
function download(name, text){
  try {
    var blob = new Blob([text], { type:'text/plain;charset=utf-8' }), a = D.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; D.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    return true;
  } catch(e){ return false; }
}
W.ggMissed.exportText = exportText;
function toast(t){ if (W.ggTools && ggTools.toast) ggTools.toast(T(t)); }
function missedBlock(){
  var opts = D.querySelector('.rs-opts'); if (!opts) return null;
  var b = $('rsMissedBlk'); if (b) return b;
  b = el('div', 'rs-blk rs-missed'); b.id = 'rsMissedBlk'; b.setAttribute('data-grp', 'researcher');
  b.innerHTML = '<span class="rs-lbl"></span><div class="rs-chips rs-missed-acts"><button type="button" class="rs-mini rs-missed-export"></button><button type="button" class="rs-mini rs-missed-clear"></button></div><p class="rs-note rs-missed-count"></p><p class="rs-note rs-missed-note"></p>';
  b.querySelector('.rs-missed-export').onclick = function(){ if (!missedGet().length){ toast(TXT.missedNone); return; } if (download('kosh-missed-questions.txt', exportText())) toast(TXT.exported); };
  b.querySelector('.rs-missed-clear').onclick = function(){ if (!missedGet().length) return; if (W.confirm(T(TXT.clearAsk))){ W.ggMissed.clear(); toast(TXT.cleared); } };
  opts.appendChild(b);
  return b;
}
function paintMissed(){
  var b = $('rsMissedBlk'); if (!b) return;
  var n = missedGet().length;
  b.querySelector('.rs-lbl').textContent = T(TXT.missedOpt);
  b.querySelector('.rs-missed-export').textContent = T(TXT.export); b.querySelector('.rs-missed-clear').textContent = T(TXT.clear);
  b.querySelector('.rs-missed-export').disabled = !n; b.querySelector('.rs-missed-clear').disabled = !n;
  b.querySelector('.rs-missed-count').textContent = n ? T(TXT.missedCount).replace('{n}', n) : T(TXT.missedNone);
  b.querySelector('.rs-missed-note').textContent = T(TXT.missedNote);
}
function placeMissed(){
  var b = missedBlock(); if (!b) return;
  var opts = b.parentNode, reset = $('rsResReset');
  if (reset && reset.parentNode === opts){ if (b.nextSibling !== reset) opts.insertBefore(b, reset); }
  paintMissed();
}
if (W.ggR12 && ggR12.prepare){ var _prep = ggR12.prepare; W.ggR12.prepare = function(){ var r = _prep.apply(this, arguments); placeMissed(); return r; }; }
setTimeout(placeMissed, 300);

/* =====================================================================
   C1. phones: the two panel buttons under the question box
   ===================================================================== */
function openPanel(which){
  var side = $('aiSide'); if (!W.koshPlus || !koshPlus.openDrawer) return;
  if (side && side.classList.contains('open') && side.getAttribute('data-panel') === which) koshPlus.closeDrawer(); else koshPlus.openDrawer(which);
}
function phoneTools(){
  var inp = D.querySelector('.ai-input'); if (!inp || D.querySelector('.gg-phone-tools')) return;
  var row = el('div', 'gg-phone-tools'); row.setAttribute('role', 'group');
  var b1 = el('button', 'rs-mini gg-pt gg-pt-display'), b2 = el('button', 'rs-mini gg-pt gg-pt-res'); b1.type = 'button'; b2.type = 'button';
  b1.onclick = function(){ openPanel('display'); }; b2.onclick = function(){ openPanel('researcher'); };
  row.appendChild(b1); row.appendChild(b2); inp.parentNode.insertBefore(row, inp.nextSibling);
  paintPhone();
}
function paintPhone(){
  var b1 = D.querySelector('.gg-pt-display'), b2 = D.querySelector('.gg-pt-res'); if (!b1) return;
  b1.textContent = T('Display'); b2.textContent = T('Researcher tools');
  b1.setAttribute('aria-label', T('Display')); b2.setAttribute('aria-label', T('Researcher tools'));
}
phoneTools();
W.addEventListener('gg-lang', function(){ setTimeout(function(){ paintPhone(); paintMissed(); }, 30); });
})();
