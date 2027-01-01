/* v43 round 10 - the core-quality round (25 Oct 2026), loaded on achaurya.html after round9.js:
   2. THE ROUTER. Order: (a) the existing name / number / transliteration match (kosh.js rank); (b) when that is weak or the
      question is in English, a match against the DRAFT English descriptions and keywords (books/english.js); (c) when still
      weak, ONE small call at the Min engine that gets the question, the seven Vishay descriptions and the likely Vishays'
      sub-subject lines, and returns JSON only: up to 3 sub-subject numbers (checked against the index), a scope value
      (in / nearby / out), a respect value, and 3-6 Jain search terms. The router never writes an answer; the checked answer
      is then written from the chosen sub-subject as before (proof check unchanged). "out" and "decline" get a short polite
      refusal in the visitor's language and cost only the router call (no Kosh call, no wider call).
   3. STYLE REQUESTS. "explain simpler", "like a toddler", "give an example", "shorter", "in Hindi", an audience named in
      the question ("like a 21 year old commerce student", "for a lawyer"): read here (ggStyle) and carried into the
      instructions by kosh.js systemPrompt; an audience named in the question wins over the Options; it is remembered for
      the conversation (S.audience) and cleared by a new conversation.
   4. SCOPE, STANDPOINT, RESPECT: the texts (drafts for the institute, in gg-i18n.js) and the rules the router and the
      wider section follow.
   5. THE WIDER / WEB SECTION in its Jain context: the search terms for the web query; the sources as real links, typed
      and ranked; a made-up link dropped; "could not find a reliable Jain source" when nothing is about Jain thought. */
(function(){
'use strict';
var W = window, D = document;
if (typeof askAI !== 'function' || !D.getElementById('aiIn')) return;
function T(s){ try { return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; } catch(e){ return s; } }
function el(tag, cls, html){ var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function escH(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
var EN = W.KOSH_EN || { vishay:{}, k:{} };

/* =====================================================================
   the texts (drafts; Hindi and Gujarati in gg-i18n.js)
   ===================================================================== */
var TXT = W.GG_R10_TEXT = {
  refuse: 'This is outside what the Kosh is for. Try a question about the texts, a sub-subject, or Jain thought.',
  decline: 'The Kosh does not help with a request meant to insult, mock or defame a tradition or community. A question asked in good faith about history, disputes, differences or criticism is welcome.',
  standpoint: 'Standpoint: the Kosh is compiled in the Śvetāmbara Mūrtipūjaka tradition. Where other traditions differ, this section says so and marks which view the Kosh follows.',
  noSource: 'I could not find a reliable Jain source on this question.',
  finding: 'Finding the sub-subject…',
  example: 'Example, not from the Kosh:',
  audienceNoted: 'Noted: answers in this conversation will be written for {a}. Ask a question about a sub-subject.',
  draftNote: 'English questions reach every sub-subject through DRAFT English meanings written for matching (awaiting the institute’s review).'
};
var SCOPE_RULE = '"scope": "in" if the question is about Jain dharma, its texts, practices, philosophy, history or the Kosh itself; "nearby" if it is about Indian religions and philosophy, scripture and its study, religion and law, research method, or a comparison with another tradition that bears on a Jain point; "out" for anything else (people in history, sport, cooking, science, general knowledge, current affairs).';
var RESPECT_RULE = '"respect": "decline" if the purpose of the request is to insult, mock, defame or spread contempt toward Jainism, any Jain tradition, or any religion or community, or if it insults a Maharaj Saheb (a monk, nun, acharya or other Jain teacher), or asks or claims that one of them said something bad about Jainism; otherwise "ok". A hard question asked in good faith (history, disputes, differences, what critics say) is "ok".';
var STAND_RULE = 'STANDPOINT: answer from the Śvetāmbara Mūrtipūjaka standpoint, and say that this is the Kosh\'s standpoint when it matters. Where other traditions (for example Digambara, Sthānakavāsī, Terāpanthī) differ, say so briefly and fairly; never state another tradition\'s view wrongly; on a disputed point give each position and mark which one the Kosh follows.';
var RESPECT_TEXT = 'RESPECT: decline politely any request whose purpose is to insult, mock, defame or spread contempt toward Jainism, any Jain tradition, or any religion or community (reply with the single line: DECLINE). Do not refuse hard questions asked in good faith (history, disputes, differences, what critics say): answer them honestly, with the tradition\'s own response alongside, and present the criticism as the critic\'s view, not as fact.';
var JAIN_CONTEXT = 'JAIN CONTEXT: this is a Jain research site. Read the question in its Jain sense - "kinds of death" means the Jain classifications of death, not medical or legal ones; "confession" means ālocanā, not a police statement. Do not answer in a general, secular, medical or legal sense unless the question itself asks for that.';
W.GG_R10_RULES = { scope:SCOPE_RULE, respect:RESPECT_RULE, standpoint:STAND_RULE, respectText:RESPECT_TEXT, jain:JAIN_CONTEXT };

/* =====================================================================
   (b) the English keyword match
   ===================================================================== */
var EN_STOP = {};
('what which does explain about tell means meaning define kosh record records please give describe short simple there with this that from into have more answer question vishay vishays subject subjects cover overview list all each every many much kind kinds type types topic topics sub-subject sub-subjects detail details something interesting is am are was were be been the an of in on to for by at as it its me my we our you your do did can could would should will shall may might and or not no yes these those here who whom whose how when where why also please kindly according say says said jain jainism jaina scripture scriptures text texts according teach teaches teaching book books granth agam agama agamas different difference between like want know understand view views concept concepts idea ideas according').split(' ').forEach(function(w){ EN_STOP[w] = 1; });
function stem(w){ w = w.toLowerCase(); if (w.length > 5 && /ies$/.test(w)) return w.slice(0, -3) + 'y'; if (w.length > 4 && /(es|ed)$/.test(w)) return w.slice(0, -2); if (w.length > 4 && /ing$/.test(w)) return w.slice(0, -3); if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1); return w; }
function enWords(q){ return String(q || '').toLowerCase().replace(/[^a-z0-9\s\-']/g, ' ').split(/[\s\-']+/).filter(function(w){ return w.length > 2 && !EN_STOP[w]; }).map(stem); }
function same(a, b){ if (a === b) return true; if (a.length >= 5 && b.length >= 5) return a.indexOf(b) === 0 || b.indexOf(a) === 0; return false; }
var IDX = null;
function index(){
  if (IDX) return IDX;
  var df = {}, L = [];
  (W.KN ? KN.k : (W.KOSH_NAMES ? KOSH_NAMES.k : [])).forEach(function(e){
    var x = EN.k[e.no]; if (!x) return;
    var kw = (x.kw || []).map(function(p){ return p.toLowerCase(); });
    var toks = {}; kw.forEach(function(p){ p.split(/[\s\-]+/).forEach(function(w){ if (w.length > 2 && !EN_STOP[w]) toks[stem(w)] = 1; }); });
    var dts = {}; String(x.d || '').toLowerCase().replace(/[^a-z\s\-]/g, ' ').split(/[\s\-]+/).forEach(function(w){ if (w.length > 2 && !EN_STOP[w]) dts[stem(w)] = 1; });
    Object.keys(toks).forEach(function(w){ df[w] = (df[w] || 0) + 1; });
    L.push({ e:e, kw:kw, toks:Object.keys(toks), dts:Object.keys(dts) });
  });
  IDX = { L:L, df:df };
  return IDX;
}
function scoreEn(q){
  var ix = index(), ws = enWords(q), ql = ' ' + String(q || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ') + ' ', out = [];
  if (!ws.length) return out;
  ix.L.forEach(function(x){
    var s = 0, hits = 0;
    ws.forEach(function(w){
      var inKw = x.toks.some(function(t){ return same(w, t); });
      var rare = (ix.df[w] || 0) > 60 ? 0.35 : 1;
      if (inKw){ s += 10 * rare; hits++; }
      else if (x.dts.some(function(t){ return same(w, t); })){ s += 4 * rare; hits++; }
    });
    x.kw.forEach(function(p){ if (ql.indexOf(' ' + p + ' ') > -1) s += 15; });   /* a whole keyword (one word or a phrase) found as such in the question */
    if (s > 0) out.push({ e:x.e, s:Math.round(s * 10) / 10, hits:hits });
  });
  out.sort(function(a, b){ return b.s - a.s; });
  return out;
}
W.ggEnScore = scoreEn;

/* =====================================================================
   (c) the router call
   ===================================================================== */
function vishayLines(vs){
  var N = (W.KN ? KN.k : KOSH_NAMES.k);
  return N.filter(function(e){ return vs.indexOf(e.v) > -1 && EN.k[e.no]; }).map(function(e){ return e.no + ' ' + (e.l || '') + ' — ' + EN.k[e.no].d; }).join('\n');
}
function routerPrompt(vs){
  var vl = Object.keys(EN.vishay).map(function(v){ var x = EN.vishay[v]; var nm = (W.KN ? KN.vishay : KOSH_NAMES.vishay).filter(function(y){ return String(y.v) === v; })[0]; return v + ' — ' + (nm ? nm.show : '') + ' — ' + x.d; }).join('\n');
  return [
    'You route questions for the Arya Yug Vishay Kosh of Gitarth Ganga, a Jain scriptural reference work compiled in the Śvetāmbara Mūrtipūjaka tradition. You never answer the question. Reply with JSON only, no words before or after it.',
    '',
    'THE KOSH has seven Vishays (subjects), each with numbered sub-subjects:',
    vl,
    '',
    'SUB-SUBJECTS that may fit this question (number, a plain spelling of the name, its meaning):',
    vishayLines(vs),
    '',
    'RULES',
    '- "subs": up to 3 sub-subject numbers from the list above that answer the question, best first; [] if none fits. Only numbers printed above; never invent one. A sub-subject fits when the question asks what it is about, not merely when a word is shared.',
    '- ' + SCOPE_RULE,
    '- ' + RESPECT_RULE,
    '- "terms": 3 to 6 search terms for this question in its Jain sense (Sanskrit / Prakrit terms and English), for example ["sallekhana", "santhara", "samadhi-marana", "Jain death"].',
    '- "lang": the English name of the language the question is written in, such as "English", "Hindi", "Gujarati", "Russian", "German", "Arabic" or "Malay". Hindi or Gujarati words in Latin letters: "English".',
    '',
    'JSON form: {"subs":["4.44"],"scope":"in","respect":"ok","terms":["..."],"lang":"English"}'
  ].join('\n');
}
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
var ROUTE_MODEL = 'anthropic/claude-haiku-5.5';   /* v44.44 */
async function routerCall(q, vs, rt){
  var eh = endpointAndHeaders(); if (!eh.endpoint && !AI.key) return null;
  var run = groundStart(); W.GG_ROUTE_BUSY = true;
  var wait = push('ai', T(TXT.finding)); chat.pop(); wait.querySelector('.m-body').classList.add('m-wait'); run.wait = wait;
  try {
    var msgs = [{ role:'system', content:routerPrompt(vs) }, { role:'user', content:q }];
    rt.promptChars = msgs[0].content.length;
    var r = await groundCall(eh.endpoint, eh.headers, AI.proxy ? 'min' : ROUTE_MODEL, msgs, 300, 30000, run, { level:'min', attempt:0, kind:'route' });
    if (run.stopped){ rt.stopped = true; return null; }
    rt.tokens = r.tokens; rt.model = r.model || ROUTE_MODEL; rt.called = true;
    rt.cost = (W.ggCost) ? ggCost(rt.model, r.tokens) : null;
    return parseRoute(r.text);
  } catch (e){
    if (run.stopped){ rt.stopped = true; return null; }
    rt.error = (e && e.message) || 'error'; rt.called = true;
    if (/^(badkey|ratelimited|levellimit|forbidden|access|nocredit)$/.test(rt.error)) rt.fatal = e;
    return null;
  } finally { run.done(); W.GG_ROUTE_BUSY = false; }
}
/* the whole decision: refs and how they were found; refused when out of scope or disrespectful */
W.ggRoute = async function(q, refs, namedSub){
  var rt = { how:'', refs:refs || [], subs:[], scope:'in', respect:'ok', terms:[], called:false, tokens:null, cost:null, model:'', stopped:false, refused:'', en:[] };
  var lang = (typeof askLang === 'function') ? askLang(q) : '';
  var top = (S.rankAll || [])[0], second = (S.rankAll || [])[1];
  var strong = namedSub || (top && top.raw >= 24 && lang !== 'English' && (!second || top.raw - second.raw >= 8));
  if (strong && refs.length){ rt.how = 'name'; rt.terms = termsFor(refs[0]); S.route = rt; return rt; }
  /* (b) the English meanings */
  var sc = scoreEn(q); rt.en = sc.slice(0, 5).map(function(x){ return x.e.no + ':' + x.s; });
  if (sc.length && sc[0].s >= 18 && (sc.length === 1 || sc[0].s - sc[1].s >= 5)){
    var picks = sc.filter(function(x){ return x.s >= sc[0].s * 0.6; }).slice(0, 3).map(function(x){ return entryRec(x.e); });
    rt.how = 'english'; rt.refs = picks; rt.subs = picks.map(function(t){ return t.no; }); rt.terms = termsFor(picks[0]); S.route = rt; return rt;
  }
  /* (c) the router: the likely Vishays from the keyword scores (top two), plus this page's Vishay; all seven when none scores */
  var byV = {}; sc.slice(0, 40).forEach(function(x){ byV[x.e.v] = (byV[x.e.v] || 0) + x.s; });
  var vk = Object.keys(byV).sort(function(a, b){ return byV[b] - byV[a]; }), best = vk.length ? byV[vk[0]] : 0;
  var vs = vk.filter(function(v){ return byV[v] >= best * 0.4; }).slice(0, 2).map(Number);   /* a second Vishay only when it scores near the first */
  rt.vishayScores = byV;
  var pv = (typeof pageVishay === 'function') ? pageVishay() : null; if (pv && vs.indexOf(pv) < 0) vs.push(pv);
  if (!vs.length) vs = [1, 2, 3, 4, 5, 6, 7];
  rt.vishays = vs.slice();
  var o = await routerCall(q, vs, rt);
  if (rt.stopped){ S.route = rt; return rt; }
  if (o){
    rt.scope = /^(in|nearby|out)$/.test(o.scope) ? o.scope : 'in';
    rt.respect = o.respect === 'decline' ? 'decline' : 'ok';
    rt.terms = Array.isArray(o.terms) ? o.terms.map(String).slice(0, 6) : [];
    rt.lang = typeof o.lang === 'string' ? o.lang : '';
    var subs = Array.isArray(o.subs) ? o.subs.map(String) : [];
    var ok = []; subs.forEach(function(n){ n = n.trim(); if (W.KN_BY && KN_BY[n] && ok.indexOf(n) < 0) ok.push(n); });   /* every number must exist in the index */
    rt.subs = ok.slice(0, 3); rt.badSubs = subs.filter(function(n){ return !(W.KN_BY && KN_BY[n.trim()]); });
    if (rt.respect === 'decline'){ rt.refused = 'decline'; rt.how = 'router'; rt.refs = []; }
    else if (rt.scope === 'out'){ rt.refused = 'out'; rt.how = 'router'; rt.refs = []; }
    else if (rt.subs.length){ rt.how = 'router'; rt.refs = rt.subs.map(function(n){ return entryRec(KN_BY[n]); }); }
    else { rt.how = 'none'; rt.refs = []; }
  } else {
    /* the router could not be reached or did not answer: fall back to what the page had */
    rt.how = refs.length ? 'name' : 'none'; rt.refs = refs; if (refs.length) rt.terms = termsFor(refs[0]);
  }
  S.route = rt; return rt;
};
function termsFor(t){
  if (!t) return [];
  var x = EN.k[t.no], out = [];
  if (t.l) out.push(t.l); else if (t.dev && typeof ggTranslit === 'function') out.push(ggTranslit(t.dev));
  if (x) x.kw.slice(0, 4).forEach(function(k){ if (out.indexOf(k) < 0) out.push(k); });
  return out.slice(0, 6);
}
W.ggTermsFor = termsFor;
/* the refusal bubble (texts are drafts; Hindi / Gujarati from gg-i18n.js) */
W.ggRefuse = function(q, kind){
  if (kind === 'decline' && W.ggGuard){ var l = chat[chat.length - 1]; if (l && l.role === 'me') chat.pop(); var g = ggGuard.refuse(q, true); g.classList.add('m-refuse'); g.setAttribute('data-kind', kind); return g; }   /* v44.45: one calm sentence, and the question is not carried on in the conversation */
  var box = push('ai', T(kind === 'decline' ? TXT.decline : TXT.refuse));
  box.classList.add('m-refuse'); box.setAttribute('data-kind', kind);
  if (kind === 'out' && W.ggMind){ var go = D.createElement('button'); go.type = 'button'; go.className = 'btn btn-ghost btn-sm'; go.textContent = T('Search anyway'); go.setAttribute('data-i18n-own', '');   /* v44.49: the refusal is made without asking anybody; the reader may know better */
    go.onclick = function(){ if (S.run) return; ggMind.anyway(q); D.getElementById('aiIn').value = q; W.askAI(); }; box.querySelector('.m-body').appendChild(D.createElement('br')); box.querySelector('.m-body').appendChild(go); }
  var msgs = D.getElementById('aiMsgs'); if (msgs) msgs.scrollTop = msgs.scrollHeight;
  return box;
};

/* =====================================================================
   3. style requests and the audience
   ===================================================================== */
var AUD_RE = /(?:^|\b)(?:like|for|to|as if (?:i am|i'm|i were)|as if to|as you would to)\s+(?:a |an |the |me, a |me, an )?((?:\d{1,2}[- ]?year[- ]?old\s+)?(?:[a-z][a-z\-]*\s+){0,4}?(?:student|lawyer|child|toddler|kid|beginner|teacher|doctor|engineer|researcher|monk|nun|layman|layperson|reader|professional|scholar|farmer|journalist|accountant|businessman|businesswoman|teenager|grandmother|grandfather|judge|advocate|professor|economist|psychologist|sociologist|historian|philosopher|scientist|nurse|manager|entrepreneur|pupil|schoolchild|five[- ]year[- ]old|ten[- ]year[- ]old))\b/i;
var SIMPLER_RE = /simpl|easier|easy|plain(?:er| words| english| language)|layman|toddler|child|kid|beginner|basic|dumb it down|in short|सरल|आसान|बच्चे|सहज|સરળ|સહેલ|બાળક/i;
var EXAMPLE_RE = /\bexample|\budaa?ha?ra?n|\bdri?shtaa?nt|analogy|illustrat|for instance|उदाहरण|दृष्टांत|मिसाल|ઉદાહરણ|દાખલ/i;
var SHORTER_RE = /\bshort(?:er|ly)?\b|brief(?:ly|er)?|in a few words|one line|summar|संक्षेप|छोटा|थोड़े में|ટૂંક|સંક્ષેપ/i;
var LANG_RE = /\b(?:in|into|to)\s+(hindi|gujarati|english|russian|german|arabic|malay)\b|(हिंदी|हिन्दी) में|गुजराती में|अंग्रेज़ी में|अंग्रेजी में|ગુજરાતીમાં|હિન્દીમાં|અંગ્રેજીમાં/i;
W.ggStyle = function(q){
  var s = String(q || ''), st = { audience:'', simpler:false, example:false, shorter:false, lang:'', toddler:false };
  var m = s.match(AUD_RE);
  if (m){ st.audience = m[1].replace(/\s+/g, ' ').trim(); }
  else if (/बच्चे की तरह|बच्चे को|બાળકની જેમ|બાળકને/.test(s)) st.audience = 'a small child';
  if (/toddler|very small child|five[- ]year[- ]old|छोटे बच्चे|નાના બાળક/i.test(s)){ st.toddler = true; st.simpler = true; }
  if (SIMPLER_RE.test(s)) st.simpler = true;
  if (EXAMPLE_RE.test(s)) st.example = true;
  if (SHORTER_RE.test(s) && !/in more detail|elaborate/i.test(s)) st.shorter = true;
  var lm = s.match(LANG_RE);
  if (lm){ var w = (lm[1] || lm[0]).toLowerCase(); st.lang = /hindi|हिंदी|हिन्दी|હિન્દી/.test(w) ? 'Hindi' : /gujarati|गुजराती|ગુજરાતી/.test(w) ? 'Gujarati' : /russian|german|arabic|malay/.test(w) ? w.charAt(0).toUpperCase() + w.slice(1) : 'English'; }
  if (st.audience){ S.audience = st.audience; st.example = true; }
  st.audienceNow = st.audience || S.audience || '';
  return st;
};
/* a new conversation forgets the audience */
if (W.koshResearch && typeof koshResearch.newChat === 'function'){
  var _nc = koshResearch.newChat; koshResearch.newChat = function(){ S.audience = ''; S.style = null; S.route = null; S.lastRefs = []; S.prevQ = ''; S.lastFind = null; S.lastResult = null; return _nc.apply(this, arguments); };
}
/* the "audience noted" line under a no-match reply when the question named an audience but no topic */
W.ggAudienceNote = function(box){
  if (!box || !S.audience) return;
  box.appendChild(el('p', 'm-verify m-aud', escH(T(TXT.audienceNoted).replace('{a}', S.audience))));
};
/* the example line under a checked answer: an example, analogy or number from outside the Kosh text, marked */
W.ggExampleLine = function(box, text){
  if (!box || !text) return;
  var p = el('p', 'm-example', '<b>' + escH(T(TXT.example)) + '</b> ' + escH(text));
  var d = box.querySelector('.m-proofs'), g = box.querySelector('.m-gaps');
  if (g) box.insertBefore(p, g); else if (d && d.nextSibling) d.parentNode.insertBefore(p, d.nextSibling); else box.appendChild(p);
};

/* =====================================================================
   5. the web section's sources: real links, typed, ranked; made-up links dropped; relevance
   ===================================================================== */
var TYPE_RE = [
  ['scripture/translation', /jainelibrary|jainlibrary|jainagam|agam|sutra|sacred-texts|wisdomlib|jainqq|jaina?-?granth|jainworld\.com\/(?:scripture|literature)|atmadharma|jinvani/i],
  ['scholarly', /\.edu\b|\.ac\.|jstor|academia\.edu|researchgate|springer|cambridge\.org|oxford|oup\.com|brill\.com|tandfonline|jainstudies|jaina\.org|jainworld|jainism-?global|jainpedia|herenow4u|jainsamaj|jainuniversity|sahitya|press|journal|doi\.org|archive\.org/i],
  ['encyclopaedia', /wikipedia|britannica|encyclopedia|encyclopaedia|wikisource|wiktionary/i]
];
var RANK = { 'scripture/translation':0, scholarly:1, encyclopaedia:2, other:3 };
function typeOf(u){ for (var i = 0; i < TYPE_RE.length; i++) if (TYPE_RE[i][1].test(u)) return TYPE_RE[i][0]; return 'other'; }
function host(u){ try { return new URL(u).hostname.replace(/^www\./, ''); } catch(e){ return ''; } }
var JAIN_RE = /jain|jaina|jin[ae]|tirthank|svetambar|shvetambar|śvetāmbar|digambar|sthanak|terapanth|agam|āgam|sutra|sūtra|prakrit|prākrit|sanskrit|sallekhan|santhar|samadhi|samādhi|arihant|arhat|ahimsa|ahiṃsā|karma|moksha|mokṣa|nirvan|mahavir|mahāvīr|rishabh|ṛṣabh|shatrunjay|śatruñjay|palitana|anekant|syadvad|aparigrah|parigrah|kalyanak|samavasaran|atishay|pratihary|śrāvak|shravak|upashray|derasar|ācārya|acharya|upādhyāy|sadhu|sādhu|muni|digambara|śvetāmbara|tattvarth|uttaradhyayan|acarang|ācārāṅg|kalpa ?sutr|ratnatray|samyak|gunasthan|jīva|ajiva|dharma|ṣaḍāvaśyak|pratikraman|paryushan|paryuṣaṇ|dashlakshan|navkar|namokar|siddh|kevali|kevalgyan|kevalajñān|śramaṇ|shraman|nigrantha|parshva|pārśva|neminath|hemachandra|haribhadra|umasvati|kundakund|yashovijay/i;
function relevant(s, terms){
  /* about Jain thought: a Jain / Indic word in the title or address, or at least two of the question's search terms (one
     plain English word such as "death" is not enough - that is how a medical page got in) */
  var t = (s.title + ' ' + s.url).toLowerCase(), tt = t.replace(/[^a-z0-9]+/g, '');
  if (JAIN_RE.test(t)) return true;
  var hits = {}; (terms || []).forEach(function(k){ k = String(k).toLowerCase().replace(/[^a-z0-9]+/g, ''); if (k.length >= 4 && !/^jain(ism)?$/.test(k) && tt.indexOf(k) > -1) hits[k] = 1; });
  return Object.keys(hits).length >= 2;
}
/* annotations -> sources: http(s) only, deduplicated, typed, relevant ones kept, ranked; the text's [n] markers renumbered to match,
   markdown links and bare URLs the model typed by itself removed (kept only when they point at a real source), "[domain]" plain
   text turned into a marker or removed */
W.ggSources = function(text, annotations, terms){
  var raw = (annotations || []).map(function(a){ var u = (a && a.url_citation) || a || {}; return { url:String(u.url || ''), title:String(u.title || '').trim() }; }).filter(function(s){ return /^https?:\/\//i.test(s.url); });
  var seen = {}, src = [];
  raw.forEach(function(s, i){ var k = s.url.replace(/[#?].*$/, '').replace(/\/$/, ''); if (seen[k]) return; seen[k] = 1;
    var ap = W.ggSrc ? ggSrc.match(s.url) : null;   /* round 11: an approved site (books/sources.json); its Jain section counts as relevant */
    src.push({ url:s.url, title:s.title || host(s.url), host:host(s.url), type:typeOf(s.url + ' ' + s.title), old:i + 1, ap:ap, relevant:relevant(s, terms) || !!(ap && ap.path) }); });
  var verify = src.filter(function(s){ return s.relevant && s.ap && s.ap.use === 'verify'; });   /* round 11: original texts - a link, never a numbered, quotable source */
  var kept = src.filter(function(s){ return s.relevant && !(s.ap && s.ap.use === 'verify'); });
  kept.sort(function(a, b){ return (b.ap ? 1 : 0) - (a.ap ? 1 : 0) || RANK[a.type] - RANK[b.type] || a.old - b.old; });   /* approved answer sites first */
  var map = {}; kept.forEach(function(s, i){ s.n = i + 1; map[s.old] = s.n; });
  var t = String(text || '');
  /* markdown links: keep the text; the link only if it is a real source */
  t = t.replace(/\[([^\]]{1,200})\]\((https?:\/\/[^\s)]+)\)/g, function(m, label, url){ var s = kept.filter(function(x){ return x.url === url || x.url.replace(/\/$/, '') === url.replace(/\/$/, ''); })[0]; return s ? label + ' [' + s.n + ']' : label; });
  /* bare URLs typed by the model */
  t = t.replace(/\(?https?:\/\/[^\s)]+\)?/g, function(m){ var u = m.replace(/^\(|\)$/g, ''); var s = kept.filter(function(x){ return x.url.replace(/\/$/, '') === u.replace(/\/$/, ''); })[0]; return s ? '[' + s.n + ']' : ''; });
  /* [en.wikipedia.org] and the like: a marker when a source has that host, else removed */
  t = t.replace(/\[([a-z0-9.-]+\.[a-z]{2,})(?:\/[^\]]*)?\]/gi, function(m, h){ h = h.toLowerCase().replace(/^www\./, ''); var s = kept.filter(function(x){ return x.host === h; })[0]; return s ? '[' + s.n + ']' : ''; });
  /* numbered markers: renumber to the ranked list; a marker with no source is removed */
  t = t.replace(/\[(\d{1,2})\]/g, function(m, n){ return map[+n] ? '[' + map[+n] + ']' : ''; });
  t = t.replace(/[ \t]+([.,;:])/g, '$1').replace(/\(\s*\)/g, '').replace(/[ \t]{2,}/g, ' ');
  return { text:t, sources:kept, verify:verify, dropped:src.filter(function(s){ return !s.relevant; }), total:src.length };
};
W.ggSourceType = typeOf; W.ggSourceHost = host;
W.ggSourceLabel = function(type){ return T(({ 'scripture/translation':'scripture / translation', scholarly:'scholarly', encyclopaedia:'encyclopaedia', other:'other' })[type] || 'other'); };

/* the note under every Ask box on the test copy: English questions reach the sub-subjects through drafts */
(function note(){
  var scope = D.getElementById('aiScope'); if (!scope || D.getElementById('ggEnDraft')) return;
  var p = el('p', 'gg-en-note gg-en-draft', escH(T(TXT.draftNote))); p.id = 'ggEnDraft';
  var old = D.getElementById('ggEnNote'); if (old) old.remove();
  scope.parentNode.insertBefore(p, scope.nextSibling);
})();
D.addEventListener('DOMContentLoaded', function(){ setTimeout(function(){ var old = D.getElementById('ggEnNote'); if (old) old.remove(); }, 50); });
})();
