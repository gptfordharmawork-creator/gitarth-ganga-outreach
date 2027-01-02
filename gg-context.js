/* ============================================================
   Gitarth Ganga — Context-Aware AI Engine (gg-context.js)
   Modular layer integrating into the existing Ask pipeline:
     1. Role-based base prompt loader (GET /api/prompts)
     2. Individual teacher customization layer
     3. Continuous conversation context & memory (per chatId)
     4. Dynamic intent detection & contextual counter-questions
     5. Adaptive research & critical-curation plan note

   Strict non-overridable hierarchy:
     System Instructions -> Admin Role Base Prompt ->
     Individual Teacher Customization -> Conversation Context ->
     User Query

   SAFETY (2 Jan 2027): this file's hooks run BEFORE gg-care.js, whatever the order of the script tags.
   So runStage1AndProceed asks ggCare.first(q) itself, before anything is sent. Do not remove that call.
   ============================================================ */
(function(){
'use strict';
var W = window, D = document;
var PROMPTS_CACHE = 'gg.ai.prompts';
var TEACHER_KEY = 'gg.teacher.custom';

var DEFAULTS = {
  student: {
    label: 'Student',
    prompt: 'Focus on conceptual understanding, educational level, examination requirements, clear explanations, and learning outcomes.'
  },
  teacher: {
    label: 'Teacher',
    prompt: 'Focus on teaching objectives, student age groups, prior knowledge level, curriculum requirements, lesson planning, and classroom delivery.'
  },
  researcher: {
    label: 'Researcher',
    prompt: 'Focus on critical research, source reliability, evidence evaluation, methodology, conflicting viewpoints, academic writing, and accurate referencing.'
  }
};

var promptStore = { prompts: DEFAULTS, teacherCustom: {} };
var skipOnce = false;
var lastClarifiedKey = '';

function getRole(){
  try {
    var s = JSON.parse(localStorage.getItem('gg.session') || 'null');
    var r = (s && s.user && s.user.role) || localStorage.getItem('gg.role') || 'student';
    r = String(r).toLowerCase();
    if (r === 'teacher' || r === 'educator') return 'teacher';
    if (r === 'researcher' || r === 'scholar') return 'researcher';
    return 'student';
  } catch(e){ return 'student'; }
}

function getChatId(){
  if (W.ggTrack && typeof W.ggTrack.currentChatId === 'function') return W.ggTrack.currentChatId();
  try { return localStorage.getItem('gg.chatCur') || 'default'; } catch(e){ return 'default'; }
}

function ctxKey(){ return 'gg.ctx.' + getChatId(); }
function emptyState(){
  return {
    originalQuery: '',
    role: getRole(),
    intent: '',
    audience: '',
    scope: '',
    format: '',
    depth: '',
    qaPairs: [],
    answeredKeys: [],
    researchPlan: null
  };
}
function loadState(){
  try {
    var raw = sessionStorage.getItem(ctxKey());
    if (!raw) return emptyState();
    var s = JSON.parse(raw);
    return Object.assign(emptyState(), s || {});
  } catch(e){ return emptyState(); }
}
function saveState(s){
  try { sessionStorage.setItem(ctxKey(), JSON.stringify(s)); } catch(e){}
}
function reset(){
  try { sessionStorage.removeItem(ctxKey()); } catch(e){}
  lastClarifiedKey = '';
}

function loadLocalPrompts(){
  try {
    var p = JSON.parse(localStorage.getItem(PROMPTS_CACHE) || 'null');
    if (p && p.student && p.teacher && p.researcher) promptStore.prompts = p;
  } catch(e){}
  try {
    var tc = JSON.parse(localStorage.getItem(TEACHER_KEY) || 'null');
    if (tc && typeof tc === 'object') promptStore.teacherCustom = tc;
  } catch(e){}
}

async function fetchPrompts(){
  loadLocalPrompts();
  try {
    var hdr = {};
    if (W.ggAuth && typeof W.ggAuth.authHeaders === 'function'){
      var ah = await W.ggAuth.authHeaders();
      if (ah && typeof ah === 'object') hdr = ah;
    }
    var r = await fetch('/api/prompts', { headers: hdr, cache: 'no-store' });
    if (!r.ok) return promptStore;
    var j = await r.json();
    if (j && j.ok){
      if (j.prompts){
        promptStore.prompts = j.prompts;
        try { localStorage.setItem(PROMPTS_CACHE, JSON.stringify(j.prompts)); } catch(e){}
      }
      if (j.teacherCustom && typeof j.teacherCustom === 'object'){
        var hasVal = Object.keys(j.teacherCustom).some(function(k){ return !!j.teacherCustom[k]; });
        if (hasVal){
          promptStore.teacherCustom = j.teacherCustom;
          try { localStorage.setItem(TEACHER_KEY, JSON.stringify(j.teacherCustom)); } catch(e){}
        }
      }
    }
  } catch(e){}
  return promptStore;
}

function setTeacherCustom(tc){
  promptStore.teacherCustom = (tc && typeof tc === 'object') ? tc : {};
  try { localStorage.setItem(TEACHER_KEY, JSON.stringify(promptStore.teacherCustom)); } catch(e){}
}

/* ---------- Hierarchy Composer (Layers 2 -> 3 -> 4) ---------- */
function composeLayer(role){
  role = role || getRole();
  var bp = (promptStore.prompts && promptStore.prompts[role]) || DEFAULTS[role] || DEFAULTS.student;
  var out = ['[ADMIN ROLE BASE PROMPT — ' + (bp.label || role).toUpperCase() + ']\n' + (bp.prompt || '')];
  if (role === 'teacher' && promptStore.teacherCustom){
    var tc = promptStore.teacherCustom, tl = [];
    if (tc.methodology) tl.push('- Methodology: ' + tc.methodology);
    if (tc.explanationStyle) tl.push('- Explanation style: ' + tc.explanationStyle);
    if (tc.proficiencyLevel) tl.push('- Student level: ' + tc.proficiencyLevel);
    if (tc.subjectFocus) tl.push('- Subject focus: ' + tc.subjectFocus);
    if (tc.materialFormats) tl.push('- Preferred formats: ' + tc.materialFormats);
    if (tc.extraInstructions) tl.push('- Extra instructions: ' + tc.extraInstructions);
    if (tl.length) out.push('[INDIVIDUAL TEACHER CUSTOMIZATION]\n' + tl.join('\n'));
  }
  var st = loadState(), cl = [];
  if (st.originalQuery) cl.push('- Original objective: ' + st.originalQuery);
  if (st.intent) cl.push('- Intent: ' + st.intent);
  if (st.audience) cl.push('- Audience: ' + st.audience);
  if (st.scope) cl.push('- Scope/tradition: ' + st.scope);
  if (st.format) cl.push('- Format/depth: ' + st.format);
  if (st.qaPairs && st.qaPairs.length){
    cl.push('- User clarifications:');
    st.qaPairs.slice(-6).forEach(function(p){ cl.push('  * ' + p.q + ' -> ' + p.a); });
  }
  if (st.researchPlan){
    cl.push('- Critical research plan: focus=' + (st.researchPlan.focus || '') + '; include differing/counter viewpoints; distinguish facts vs interpretations; cite primary texts.');
  }
  if (cl.length) out.push('[CONVERSATION CONTEXT]\n' + cl.join('\n'));
  return out.join('\n\n');
}

/* ---------- Smart Query Intent & Missing-Context Heuristic ---------- */
function needsFollowUp(q, st){
  var t = String(q || '').trim().toLowerCase();
  if (!t || t.length < 14) return null;
  if (/^(what is|define|meaning of|list|how many|who wrote)\b/.test(t) && t.split(/\s+/).length <= 7 && !/overview|essay|article|lesson|two[- ]page|page|compare|critically|research|explain/.test(t)){
    return null; /* crisp factual lookup — answer directly without slowing the user down */
  }
  var broad = /\b(overview|article|essay|paper|report|two[- ]?page|2[- ]?page|lesson|teach|plan|explain|analyse|analyze|critical|compare|discuss|guide|notes|summary|ahimsa|non[- ]?violence|karma|syadvada|anekanta|achaurya|moksha|dharma)\b/i.test(t);
  if (!broad) return null;

  var role = getRole();
  var answered = {};
  (st.answeredKeys || []).forEach(function(k){ answered[k] = true; });
  var qs = [];

  if (role === 'student'){
    if (!answered.purpose){
      qs.push({ key:'purpose', label:'What is this for?', options:['Exam preparation', 'Conceptual understanding', 'Memorisation & quick revision', 'General knowledge'] });
    }
    if (!answered.depth && /overview|article|essay|page|notes|explain|ahimsa|karma/.test(t)){
      qs.push({ key:'depth', label:'What depth do you need?', options:['Simple intro', 'Detailed with examples', 'Critical analysis with references'] });
    }
  } else if (role === 'teacher'){
    if (!answered.audience){
      qs.push({ key:'audience', label:'What age / knowledge level are your students?', options:['School (beginner)', 'Undergraduate', 'Postgraduate / advanced'] });
    }
    if (!answered.purpose){
      qs.push({ key:'purpose', label:'What is your teaching objective?', options:['Introduce the concept', 'Lead critical discussion', 'Lesson plan & assessment'] });
    }
  } else {
    if (!answered.purpose){
      qs.push({ key:'purpose', label:'What is the purpose of this response?', options:['Academic publication', 'Critical analysis', 'Literature review', 'General awareness'] });
    }
    if (!answered.scope){
      qs.push({ key:'scope', label:'Which scope / perspective should be prioritised?', options:['Jainism primary texts', 'Multiple traditions (Jain/Buddhist/Gandhian)', 'Philosophical & ethical debate'] });
    }
    if (!answered.depth && /overview|article|essay|page|report/.test(t)){
      qs.push({ key:'depth', label:'Include academic references & counterarguments?', options:['Yes — critical with citations', 'Balanced overview', 'Introductory only'] });
    }
  }

  /* Filter out questions already obvious from query text */
  qs = qs.filter(function(item){
    if (item.key === 'purpose' && /\b(exam|publication|literature review|lesson plan)\b/.test(t)) return false;
    if (item.key === 'scope' && /\b(jainism|buddhism|gandhian|comparative|multiple)\b/.test(t)) return false;
    return true;
  });

  if (!qs.length) return null;
  return {
    role: role,
    intent: /lesson|teach/.test(t) ? 'lesson_plan' : /article|paper|publication|two[- ]?page|essay/.test(t) ? 'structured_article' : /compare|critical|debate|analyse|analyze/.test(t) ? 'critical_analysis' : 'overview',
    questions: qs.slice(0, 3),
    researchPlan: {
      focus: 'direct answer, supporting textual context, differing/contradictory viewpoints, exclude off-topic tangents'
    }
  };
}

function getOutLang(){
  if (W.ggOutLang && typeof W.ggOutLang.get === 'function') return W.ggOutLang.get();
  try { return localStorage.getItem('gg.outlang') || 'English'; } catch(e){ return 'English'; }
}

var CARD_I18N = {
  English: {
    thinking:'Understanding your question and checking if any context is needed\u2026',
    title:'Quick check before answering',
    sub:'A couple of details will help tailor the depth, sources, and critical analysis for your exact goal:',
    extra:'Any extra requirement (optional)...',
    skip:'Skip & answer directly',
    go:'Tailor & answer \u2192'
  },
  Hindi: {
    thinking:'आपके प्रश्न को समझा जा रहा है और जाँचा जा रहा है कि क्या अतिरिक्त संदर्भ चाहिए\u2026',
    title:'उत्तर देने से पहले एक छोटा सा प्रश्न',
    sub:'आपके उद्देश्य के अनुसार गहराई, स्रोत और विश्लेषण तय करने के लिए कृपया चुनें:',
    extra:'कोई अतिरिक्त आवश्यकता (वैकल्पिक)...',
    skip:'छोड़ें और सीधे उत्तर दें',
    go:'अनुकूलित उत्तर पाएँ \u2192'
  },
  Gujarati: {
    thinking:'તમારા પ્રશ્નને સમજી રહ્યા છીએ અને વધુ સંદર્ભની જરૂર છે કે નહીં તે ચકાસી રહ્યા છીએ\u2026',
    title:'જવાબ આપતા પહેલા નાની તપાસ',
    sub:'તમારા ઉદ્દેશ મુજબ ઊંડાણ, સ્ત્રોતો અને વિશ્લેષણ નક્કી કરવા કૃપા કરીને પસંદ કરો:',
    extra:'કોઈ વધારાની જરૂરિયાત (વૈકલ્પિક)...',
    skip:'છોડો અને સીધો જવાબ આપો',
    go:'અનુકૂળ જવાબ મેળવો \u2192'
  },
  Hinglish: {
    thinking:'Aapka question samajh rahe hain aur check kar rahe hain ki aur context chahiye ya nahi\u2026',
    title:'Jawab dene se pehle quick check',
    sub:'Aapke goal ke hisaab se depth, sources aur analysis set karne ke liye choose karein:',
    extra:'Koi extra requirement (optional)...',
    skip:'Skip & seedha jawab dein',
    go:'Tailor karke jawab dein \u2192'
  },
  Gujlish: {
    thinking:'Tamaro prashn samji rahya chhiye ane vadhu context joie che ke nahi te check kari rahya chhiye\u2026',
    title:'Jawab aapta pehla quick check',
    sub:'Tamara goal mujab depth, sources ane analysis set karva mate pasand karo:',
    extra:'Koi extra requirement (optional)...',
    skip:'Skip & sidho jawab aapo',
    go:'Tailor karine jawab aapo \u2192'
  },
  Marathi: {
    thinking:'तुमचा प्रश्न समजून घेतला जात आहे आणि अतिरिक्त संदर्भाची गरज आहे का ते तपासले जात आहे\u2026',
    title:'उत्तर देण्यापूर्वी एक छोटी तपासणी',
    sub:'तुमच्या उद्दिष्टानुसार खोली, स्रोत आणि विश्लेषण ठरवण्यासाठी कृपया निवडा:',
    extra:'काही अतिरिक्त आवश्यकता (पर्यायी)...',
    skip:'वगळा आणि थेट उत्तर द्या',
    go:'योग्य उत्तर मिळवा \u2192'
  }
};
function uiText(){ return CARD_I18N[getOutLang()] || CARD_I18N.English; }

/* ---------- Inline Interactive Clarification Card ---------- */
function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function showClarifyCard(q, plan, onContinue, onSkip){
  var msgs = D.getElementById('aiMsgs');
  if (!msgs){ onSkip(); return; }
  var old = D.getElementById('ggClarifyCard');
  if (old) old.remove();

  var tx = uiText();
  var card = D.createElement('div');
  card.className = 'gg-clarify-card';
  card.id = 'ggClarifyCard';
  card.setAttribute('data-no-i18n', '');
  var picked = {};

  var html =
    '<div class="gg-clarify-head">' +
      '<strong>' + esc(tx.title) + '</strong>' +
      '<span class="gg-clarify-role">' + esc(plan.role) + ' mode</span>' +
    '</div>' +
    '<p class="gg-clarify-sub">' + esc(tx.sub) + '</p>';

  plan.questions.forEach(function(item){
    html += '<div class="gg-clarify-q" data-qkey="' + esc(item.key) + '">' +
      '<div class="gg-clarify-lbl">' + esc(item.label) + '</div>' +
      '<div class="gg-clarify-opts">' +
        item.options.map(function(opt){
          return '<button type="button" class="gg-clarify-opt" data-opt="' + esc(opt) + '">' + esc(opt) + '</button>';
        }).join('') +
      '</div>' +
    '</div>';
  });

  html +=
    '<div class="gg-clarify-note">' +
      '<input type="text" class="gg-clarify-in" id="ggClarifyExtra" placeholder="' + esc(tx.extra) + '" autocomplete="off">' +
    '</div>' +
    '<div class="gg-clarify-acts">' +
      '<button type="button" class="gg-clarify-skip" id="ggClarifySkip">' + esc(tx.skip) + '</button>' +
      '<button type="button" class="gg-clarify-go" id="ggClarifyGo">' + esc(tx.go) + '</button>' +
    '</div>';

  card.innerHTML = html;
  msgs.appendChild(card);
  try { msgs.scrollTop = msgs.scrollHeight; } catch(e){}

  card.querySelectorAll('.gg-clarify-q').forEach(function(group){
    var key = group.getAttribute('data-qkey');
    group.querySelectorAll('.gg-clarify-opt').forEach(function(btn){
      btn.onclick = function(){
        var val = btn.getAttribute('data-opt');
        picked[key] = val;
        group.querySelectorAll('.gg-clarify-opt').forEach(function(b){ b.classList.toggle('on', b === btn); });
      };
    });
  });

  card.querySelector('#ggClarifySkip').onclick = function(){
    card.remove();
    onSkip();
  };
  card.querySelector('#ggClarifyGo').onclick = function(){
    var extra = (card.querySelector('#ggClarifyExtra') || {}).value || '';
    card.remove();
    onContinue(picked, extra.trim());
  };
}

function buildEnrichedQuery(originalQ, plan, picked, extra){
  var st = loadState();
  if (!st.originalQuery) st.originalQuery = originalQ;
  st.role = getRole();
  st.intent = plan.intent;
  st.researchPlan = plan.researchPlan;
  var summary = [];
  plan.questions.forEach(function(item){
    var ans = picked[item.key];
    if (ans){
      if (st.answeredKeys.indexOf(item.key) < 0) st.answeredKeys.push(item.key);
      st.qaPairs.push({ q: item.label, a: ans });
      if (item.key === 'audience') st.audience = ans;
      if (item.key === 'scope') st.scope = ans;
      if (item.key === 'depth') st.depth = ans;
      if (item.key === 'purpose') st.format = ans;
      summary.push(item.label + ' ' + ans);
    }
  });
  if (extra){
    st.qaPairs.push({ q: 'Additional requirement', a: extra });
    summary.push(extra);
  }
  saveState(st);
  if (!summary.length) return originalQ;
  return originalQ + '\n\n[User context (' + st.role + '): ' + summary.join(' | ') + '. Critically distinguish direct answers, supporting context, differing viewpoints/counterarguments, and exclude irrelevant tangents.]';
}

/* ---------- Stage 1: Lightweight LLM Call to Understand Query & Decide Counter-Questions ---------- */
var ANALYZE_SYS = [
  'You are Stage 1 (Intent Understanding & Research Planner) for Gitarth Ganga, a scholarly Jain scripture library.',
  'Analyze the user query using the provided role, customization, and accumulated conversation context.',
  'Do NOT answer the query. Decide if important context is missing and a short counter-question is genuinely needed before searching RAG.',
  'If the query is vague, broad, or asks for an article/overview/lesson/critical analysis without key details (purpose, audience, depth, tradition/scope, format), set needs_clarification=true and generate 1-3 concise dynamic counter-questions tailored to this exact query and role. Never re-ask anything already present in conversation context.',
  'LANGUAGE RULE: Write every question "label", every option in "options", and "intent" strictly in the requested OUTPUT LANGUAGE (e.g. Hindi in Devanagari, Gujarati in Gujarati script, Marathi in Devanagari, Hinglish in natural Hindi-Latin, Gujlish in natural Gujarati-Latin, English in English). Keep "refined_query" in plain clear English for accurate RAG retrieval.',
  'If the query is already clear/specific (or a crisp factual lookup), set needs_clarification=false and questions=[].',
  'Always rewrite the query into refined_query: a clear, unambiguous, properly prompted question for Stage 2 (RAG search + final answer generation).',
  'Reply with strict JSON only:',
  '{"needs_clarification":true,"intent":"...","refined_query":"...","questions":[{"key":"purpose","label":"...","options":["...","..."]}],"research_plan":{"direct":"...","supporting":"...","counterarguments":"...","exclude":"..."}}'
].join('\n');

async function analyzeWithLLM(q, st){
  if (typeof W.groundCall !== 'function' && typeof W.fetch !== 'function') return null;
  var role = getRole();
  var end = (W.AI && W.AI.proxy) || '/api/chat';
  var hdr = { 'Content-Type':'application/json' };
  if (typeof W.visitorId === 'function') hdr['X-GG-Visitor'] = W.visitorId();
  if (W.GG_ACCESS) hdr['X-GG-Access'] = W.GG_ACCESS;
  if (W.ggAuth && typeof W.ggAuth.authHeaders === 'function'){
    try {
      var ah = await W.ggAuth.authHeaders();
      if (ah && typeof ah === 'object') Object.assign(hdr, ah);
    } catch(e){}
  }
  var layer = composeLayer(role);
  var outLang = getOutLang();
  var userMsg = [
    layer,
    '',
    'USER ROLE: ' + role,
    'OUTPUT LANGUAGE (for counter-questions label, options, and intent): ' + outLang,
    'ALREADY ANSWERED KEYS: ' + JSON.stringify(st.answeredKeys || []),
    'NEW USER QUERY: ' + q
  ].join('\n');

  var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  var tm = ctrl ? setTimeout(function(){ try { ctrl.abort(); } catch(e){} }, 4500) : null;
  try {
    var r = await fetch(end, {
      method: 'POST',
      headers: hdr,
      signal: ctrl ? ctrl.signal : undefined,
      body: JSON.stringify({
        kind: 'route',
        level: 'min',
        max_tokens: 650,
        temperature: 0.2,
        messages: [
          { role:'system', content: ANALYZE_SYS },
          { role:'user', content: userMsg }
        ]
      })
    });
    if (!r.ok) return null;
    var j = await r.json();
    var txt = (j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
    var i0 = txt.indexOf('{'), i1 = txt.lastIndexOf('}');
    if (i0 < 0 || i1 <= i0) return null;
    var o = JSON.parse(txt.slice(i0, i1 + 1));
    if (!o || typeof o !== 'object') return null;

    var answered = {};
    (st.answeredKeys || []).forEach(function(k){ answered[k] = true; });
    var qs = Array.isArray(o.questions) ? o.questions.filter(function(item){
      return item && item.label && !answered[String(item.key || '').toLowerCase()];
    }).slice(0, 3).map(function(item, idx){
      return {
        key: String(item.key || ('q' + idx)).toLowerCase().replace(/[^a-z0-9_]/g, ''),
        label: String(item.label).slice(0, 140),
        options: Array.isArray(item.options) ? item.options.slice(0, 4).map(function(x){ return String(x).slice(0, 80); }) : []
      };
    }) : [];

    return {
      role: role,
      source: 'llm',
      needsClarification: !!o.needs_clarification && qs.length > 0,
      intent: String(o.intent || '').slice(0, 200),
      refinedQuery: String(o.refined_query || q).trim().slice(0, 1200) || q,
      questions: qs,
      researchPlan: (o.research_plan && typeof o.research_plan === 'object') ? o.research_plan : null
    };
  } catch(e){
    return null;
  } finally {
    if (tm) clearTimeout(tm);
  }
}

function showAnalyzingNote(){
  var msgs = D.getElementById('aiMsgs');
  if (!msgs) return null;
  var el = D.createElement('div');
  el.className = 'gg-clarify-card';
  el.id = 'ggCtxThinking';
  el.setAttribute('data-no-i18n', '');
  el.style.cssText = 'padding:9px 13px;font-size:12px;opacity:.85;';
  el.textContent = uiText().thinking;
  msgs.appendChild(el);
  try { msgs.scrollTop = msgs.scrollHeight; } catch(e){}
  return el;
}

function buildStage2Prompt(refinedQ, st, plan, picked, extra){
  var summary = [];
  if (plan && Array.isArray(plan.questions) && picked){
    plan.questions.forEach(function(item){
      var ans = picked[item.key];
      if (ans){
        if (st.answeredKeys.indexOf(item.key) < 0) st.answeredKeys.push(item.key);
        st.qaPairs.push({ q: item.label, a: ans });
        if (item.key === 'audience') st.audience = ans;
        if (item.key === 'scope') st.scope = ans;
        if (item.key === 'depth') st.depth = ans;
        if (item.key === 'purpose') st.format = ans;
        summary.push(item.label + ' ' + ans);
      }
    });
  }
  if (extra){
    st.qaPairs.push({ q: 'Additional requirement', a: extra });
    summary.push(extra);
  }
  if (plan && plan.intent) st.intent = plan.intent;
  if (plan && plan.researchPlan) st.researchPlan = plan.researchPlan;
  st.role = getRole();
  saveState(st);

  /* 2 Jan 2027: the engine's own "Intent" and "Research plan" are not added here any more. This text is what the library is SEARCHED with,
     and those words pulled the search away from the question. They stay in the state (composeLayer: articles, the next Stage 1 call) */
  var extraLines = [];
  if (summary.length) extraLines.push('User context (' + st.role + '): ' + summary.join(' | '));
  /* Explicit length & depth directive when user asks for multi-page / detailed / essay output */
  var allText = (st.originalQuery + ' ' + (refinedQ || '') + ' ' + summary.join(' ')).toLowerCase();
  var pageMatch = allText.match(/\b(\d+|one|two|three|four|five)\s*[- ]?pages?\b/);
  if (pageMatch || /\b(detailed|in[- ]?depth|comprehensive|essay|article|long|advanced|thorough)\b/.test(allText)){
    var pWord = pageMatch ? pageMatch[1] : '';
    var pNum = { one:1, two:2, three:3, four:4, five:5 }[pWord] || parseInt(pWord, 10) || 2;
    var words = Math.max(850, Math.min(2400, pNum * 500));
    extraLines.push(
      'LENGTH & DEPTH REQUIREMENT: Produce a thorough, well-structured ~' + pNum + '-page (~' + words + '+ word) comprehensive response. ' +
      'Cover all key dimensions in depth: clear conceptual definitions, primary scriptural/textual foundations with exact citations, nuanced distinctions, practical examples, differing interpretations/counterarguments, and a concise synthesis. Do NOT give a brief summary.'
    );
  }
  var base = refinedQ || st.originalQuery;
  return extraLines.length ? (base + '\n\n[' + extraLines.join(' | ') + ']') : base;
}

/* ---------- Live Thinking Bar (shown until answer finishes) ---------- */
var thinkObs = null, thinkTimer = null;
function starsHTML(){
  return '<svg class="gg-flake" viewBox="0 0 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></g><circle cx="12" cy="12" r="2.2" fill="currentColor"/></svg>' +
    '<svg class="gg-flake" viewBox="0 0 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></g><circle cx="12" cy="12" r="2.2" fill="currentColor"/></svg>' +
    '<svg class="gg-flake" viewBox="0 0 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></g><circle cx="12" cy="12" r="2.2" fill="currentColor"/></svg>';
}

/* Hide internal thought process / refined prompt from user completely.
   Only show the user's exact clean question (double-click to edit). */
function cleanUserBubbles(){
  var msgs = D.getElementById('aiMsgs');
  if (!msgs) return;
  msgs.querySelectorAll('.m.me .m-body, .m-me .m-body').forEach(function(b){
    if (b.__ggCleaned) return;
    var raw = b.textContent || '';
    var match = raw.match(/\n*(\[\s*(?:Intent|User context|Research plan|LENGTH & DEPTH)[\s\S]*)$/i);
    var clean = match ? raw.slice(0, match.index).trim() : raw;
    if (clean) b.textContent = clean;
    b.title = 'Double-click to edit question';
    b.__ggCleaned = true;
    b.addEventListener('dblclick', function(){
      var ta = D.getElementById('aiIn');
      if (ta){
        ta.value = clean;
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
        lastClarifiedKey = '';
        ta.scrollIntoView({ behavior:'smooth', block:'center' });
      }
    });
  });
}

/* Hide the empty KOSH wait card above streamed passages and show a compact
   status label ("Reading the Kosh" / "Summarizing") right BEFORE the 3 rotating stars. */
function pickWaitLabel(waits){
  for (var i = 0; i < waits.length; i++){
    var t = (waits[i].textContent || '').replace(/\s+/g, ' ').trim();
    if (!t) continue;
    if (/summar/i.test(t)) return 'Summarizing';
    if (/kosh|search|find|read|piece|look/i.test(t)) return 'Reading the Kosh';
    if (/writ|generat|answer|check|verif/i.test(t)) return 'Summarizing';
    return t.replace(/\.+$/, '').slice(0, 28);
  }
  return 'Reading the Kosh';
}

function replaceWaitWithStars(){
  var msgs = D.getElementById('aiMsgs');
  if (!msgs) return false;
  var waits = msgs.querySelectorAll('.m-wait');
  if (!waits.length) return false;
  var lbl = pickWaitLabel(waits);
  for (var i = 0; i < waits.length; i++){
    var w = waits[i];
    var card = w.closest('.m.ai, .m-ai');
    if (card && (card.textContent || '').trim().length < 120){
      if (!card.classList.contains('gg-hide-wait-card')) card.classList.add('gg-hide-wait-card');
    } else if (w.style.display !== 'none'){
      w.style.display = 'none';
    }
  }
  var bar = D.getElementById('ggThinkingBar');
  if (!bar){
    bar = D.createElement('div');
    bar.className = 'gg-dots-bubble';
    bar.id = 'ggThinkingBar';
    bar.setAttribute('data-no-i18n', '');
    bar.setAttribute('aria-label', 'Thinking');
    bar.innerHTML = '<span class="gg-wait-lbl"></span>' + starsHTML();
  }
  var lblEl = bar.querySelector('.gg-wait-lbl');
  if (lblEl && lblEl.textContent !== lbl) lblEl.textContent = lbl;
  if (msgs.lastElementChild !== bar) msgs.appendChild(bar);
  return true;
}

function showThinkingBar(label){
  var msgs = D.getElementById('aiMsgs');
  if (!msgs) return null;
  var bar = D.getElementById('ggThinkingBar');
  if (!bar){
    bar = D.createElement('div');
    bar.className = 'gg-dots-bubble';
    bar.id = 'ggThinkingBar';
    bar.setAttribute('data-no-i18n', '');
    bar.setAttribute('aria-label', 'Thinking');
    bar.innerHTML = '<span class="gg-wait-lbl"></span>' + starsHTML();
  }
  var nextLbl = label || 'Reading the Kosh';
  var lblEl = bar.querySelector('.gg-wait-lbl');
  if (lblEl && lblEl.textContent !== nextLbl) lblEl.textContent = nextLbl;
  if (msgs.lastElementChild !== bar) msgs.appendChild(bar);
  try { msgs.scrollTop = msgs.scrollHeight; } catch(e){}
  clearTimeout(thinkTimer);
  thinkTimer = setTimeout(hideThinkingBar, 75000);
  return bar;
}
function hideThinkingBar(){
  clearTimeout(thinkTimer);
  var bar = D.getElementById('ggThinkingBar');
  if (bar && bar.parentNode) bar.remove();
}

/* Thought process & refined prompt are intentionally hidden from end users (kept internal + in admin logs only). */
function showRefinedBadge(){ /* hidden from user UI per owner instruction */ }

/* ---------- Clickable Numbered Citation Pills [1] [2] [12] ---------- */
function linkifyCitations(){
  var msgs = D.getElementById('aiMsgs');
  if (!msgs) return;
  msgs.querySelectorAll('.m.ai, .m-ai').forEach(function(m){
    if (m.__ggCitesDone || m.querySelector('.m-wait')) return;
    var body = m.querySelector('.m-body');
    if (!body) return;
    var txt = (body.innerText || body.textContent || '').trim();
    if (txt.length < 40) return;

    /* Collect unique source links present in this answer */
    var links = [];
    var seenHref = {};
    m.querySelectorAll('a[href]').forEach(function(a){
      var href = a.getAttribute('href') || '';
      if (!href || href === '#' || /^javascript:/i.test(href) || seenHref[href]) return;
      seenHref[href] = 1;
      links.push({ el:a, href:href, title:(a.textContent || a.getAttribute('title') || ('Source ' + (links.length + 1))).trim().slice(0, 70) });
    });

    /* Make inline [1], [2], [12] citations clickable inside text nodes */
    var walker = D.createTreeWalker(body, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())){
      if (n.parentNode && /^(A|BUTTON|SCRIPT|STYLE|CODE|PRE)$/i.test(n.parentNode.tagName)) continue;
      if (/\[\s*\d{1,2}\s*\]/.test(n.nodeValue)) nodes.push(n);
    }
    nodes.forEach(function(tn){
      var frag = D.createDocumentFragment();
      var parts = tn.nodeValue.split(/(\[\s*\d{1,2}\s*\])/g);
      parts.forEach(function(p){
        var mm = p.match(/^\[\s*(\d{1,2})\s*\]$/);
        if (!mm){ frag.appendChild(D.createTextNode(p)); return; }
        var num = parseInt(mm[1], 10);
        var btn = D.createElement('button');
        btn.type = 'button';
        btn.className = 'gg-cite-num';
        btn.textContent = String(num);
        var target = links[num - 1];
        btn.title = target ? ('Open source ' + num + ': ' + target.title) : ('Jump to reference ' + num);
        btn.onclick = function(){
          if (target && target.el){
            target.el.scrollIntoView({ behavior:'smooth', block:'center' });
            target.el.classList.add('gg-cite-flash');
            setTimeout(function(){ target.el.classList.remove('gg-cite-flash'); }, 1500);
            if (/^https?:\/\//i.test(target.href) || /\.html|\/browse/i.test(target.href)){
              try { target.el.click(); } catch(e){}
            }
          } else {
            var srcSec = m.querySelector('.m-src, .m-cites, .m-refs');
            if (srcSec) srcSec.scrollIntoView({ behavior:'smooth', block:'center' });
          }
        };
        frag.appendChild(btn);
      });
      tn.parentNode.replaceChild(frag, tn);
    });

    /* Add compact numbered source pill strip beside/under the answer when sources exist */
    if (links.length && !m.querySelector('.gg-cite-strip')){
      var strip = D.createElement('div');
      strip.className = 'gg-cite-strip';
      strip.setAttribute('data-no-i18n', '');
      var lbl = D.createElement('span');
      lbl.className = 'gg-cite-strip-lbl';
      lbl.textContent = 'Sources:';
      strip.appendChild(lbl);
      links.slice(0, 14).forEach(function(item, idx){
        var pill = D.createElement('button');
        pill.type = 'button';
        pill.className = 'gg-cite-pill';
        pill.textContent = String(idx + 1);
        pill.title = item.title;
        pill.onclick = function(){
          item.el.scrollIntoView({ behavior:'smooth', block:'center' });
          item.el.classList.add('gg-cite-flash');
          setTimeout(function(){ item.el.classList.remove('gg-cite-flash'); }, 1500);
          try { item.el.click(); } catch(e){}
        };
        strip.appendChild(pill);
      });
      m.appendChild(strip);
    }

    if (links.length || nodes.length) m.__ggCitesDone = true;
  });
}

function observeAnswerUI(){
  var msgs = D.getElementById('aiMsgs');
  if (!msgs || thinkObs) return;
  var tm = null, runTm = null, mutating = false;
  var handle = function(){
    if (mutating) return;
    mutating = true;
    try {
      if (thinkObs) thinkObs.disconnect();
      cleanUserBubbles();
      var hasWait = replaceWaitWithStars();
      var hasDoneAI = Array.prototype.some.call(msgs.querySelectorAll('.m.ai, .m-ai'), function(m){
        return !m.classList.contains('gg-hide-wait-card') && !m.querySelector('.m-wait') && (m.textContent || '').trim().length > 60;
      });
      if (!hasWait && hasDoneAI && !(W.S && W.S.run)){
        hideThinkingBar();
        scheduleCloudSync();
      }
    } finally {
      if (thinkObs) thinkObs.observe(msgs, { childList:true, subtree:true });
      mutating = false;
    }
    clearTimeout(tm);
    tm = setTimeout(function(){
      if (mutating) return;
      mutating = true;
      try {
        if (thinkObs) thinkObs.disconnect();
        linkifyCitations();
      } finally {
        if (thinkObs) thinkObs.observe(msgs, { childList:true, subtree:true });
        mutating = false;
      }
    }, 450);
  };
  thinkObs = new MutationObserver(function(){
    if (mutating) return;
    clearTimeout(runTm);
    runTm = setTimeout(handle, 80);
  });
  thinkObs.observe(msgs, { childList:true, subtree:true });
}

/* ---------- Automatic Cloud Chat History Sync (persist across logout/login) ---------- */
var syncTimer = null, pulledOnce = false;
function scheduleCloudSync(){
  clearTimeout(syncTimer);
  syncTimer = setTimeout(pushChatsToCloud, 1800);
}
async function pushChatsToCloud(){
  try {
    if (!W.ggAuth || typeof W.ggAuth.authHeaders !== 'function') return;
    var hdr = await W.ggAuth.authHeaders();
    if (!hdr || !hdr.Authorization) return;
    var asks = [];
    try { asks = JSON.parse(localStorage.getItem('gg.asks') || '[]') || []; } catch(e){ asks = []; }
    if (!Array.isArray(asks) || !asks.length) return;
    hdr['Content-Type'] = 'application/json';
    await fetch('/api/sync', {
      method: 'POST',
      headers: hdr,
      body: JSON.stringify({ conversations: asks.slice(0, 30) })
    }).catch(function(){});
  } catch(e){}
}
async function pullChatsFromCloud(){
  if (pulledOnce) return;
  try {
    if (!W.ggAuth || typeof W.ggAuth.authHeaders !== 'function') return;
    if (W.ggAuth.ready){ try { await W.ggAuth.ready; } catch(e){} }
    var hdr = await W.ggAuth.authHeaders();
    if (!hdr || !hdr.Authorization) return;
    pulledOnce = true;
    var res = await fetch('/api/sync', { headers: hdr, cache: 'no-store' });
    if (!res.ok) return;
    var data = await res.json().catch(function(){ return null; });
    var remote = data && (data.conversations || (data.data && data.data.conversations));
    if (!Array.isArray(remote) || !remote.length) return;
    var local = [];
    try { local = JSON.parse(localStorage.getItem('gg.asks') || '[]') || []; } catch(e){ local = []; }
    var byId = {};
    local.forEach(function(c){ if (c && c.id) byId[c.id] = c; });
    var changed = false;
    remote.forEach(function(c){
      if (!c || !c.id) return;
      if (!byId[c.id]){ byId[c.id] = c; changed = true; }
    });
    if (changed){
      var merged = Object.keys(byId).map(function(k){ return byId[k]; });
      merged.sort(function(a, b){ return (Date.parse(b.updatedAt || b.t || 0) || 0) - (Date.parse(a.updatedAt || a.t || 0) || 0); });
      try { localStorage.setItem('gg.asks', JSON.stringify(merged.slice(0, 40))); } catch(e){}
      try { W.dispatchEvent(new CustomEvent('gg-chats-synced', { detail:{ count: merged.length } })); } catch(e){}
      if (typeof W.askConvs === 'function'){ try { W.askConvs(); } catch(e){} }
    }
  } catch(e){}
}
W.addEventListener('gg-session', function(ev){
  var ses = ev && ev.detail && ev.detail.session;
  if (ses && ses.user && ses.user.email){ pulledOnce = false; setTimeout(pullChatsFromCloud, 400); }
});

/* ---------- 2 Jan 2027: what goes on exactly as typed, and what the reader sees ---------- */
var typedNow = null;   /* { text: what the search gets, q: what the reader typed } */
function typed(x){ return typedNow && x === typedNow.text ? typedNow.q : ''; }
/* words that gg-desk.js answers by rule ("yes", "thanks", "in Hindi please"), a prepared next question, "Search anyway": no engine is needed to understand them, and a rewritten text would not be recognised */
function goesAsTyped(q){
  try {
    if (W.S && (W.S.queued || W.S.fresh === q)) return true;
    if (W.ggOnward && W.ggOnward(q)) return true;
    if (W.ggMind && W.ggMind.isAnyway && W.ggMind.isAnyway(q)) return true;
    var d = W.ggDesk; if (d && (d.talk(q) || d.on(q) || d.source(q) || d.again(q) || d.several(q).length > 1)) return true;
  } catch(e){}
  return false;
}
/* the clearer wording is used only when nothing exact is lost: a count, a look-up, a pasted verse and every number stay as typed */
async function clearer(q, refined){
  refined = String(refined || '').trim(); if (!refined || refined === q) return q;
  try {
    if (/[\u0964\u0965]|\|\|/.test(q)) return q;
    var has = (refined.match(/\d+/g) || []); if (!(q.match(/\d+/g) || []).every(function(n){ return has.indexOf(n) > -1; })) return q;
    if (W.ggAll && W.ggAll.want && W.ggAll.want(q)) return q;
    var p = W.ggDesk ? await W.ggDesk.plan(q, { subs:[] }) : null; if (p && p.k !== 'what' && (p.sure || /^(granths?|map|nono)$/.test(p.k))) return q;
  } catch(e){}
  return refined;
}

var ctxBusy = false, lastSendAt = 0, bypassedOnce = false, _baseAskAI = null;

async function runStage1AndProceed(invokeNext){
  var ta = D.getElementById('aiIn');
  var q = ta ? ta.value.trim() : '';
  if (!q || bypassedOnce || (W.S && W.S.run)){
    bypassedOnce = false;
    return typeof invokeNext === 'function' ? invokeNext() : (_baseAskAI ? _baseAskAI() : undefined);
  }
  /* Demo crash protection: prevent rapid double-clicks from firing duplicate calls */
  var nowMs = Date.now();
  if (ctxBusy || (nowMs - lastSendAt) < 1200) return;
  typedNow = null;
  /* Signed out: the sign-in window comes first, no engine is asked. And words that need no understanding. The care check runs inside, on these same words */
  if ((W.S && !W.S.user) || goesAsTyped(q)){
    bypassedOnce = true;
    try { return await (typeof invokeNext === 'function' ? invokeNext() : (_baseAskAI ? _baseAskAI() : undefined)); } finally { bypassedOnce = false; }
  }

  /* Never intercept crisis/safety messages — let gg-care.js handle them immediately */
  if (W.ggGuard && typeof W.ggGuard.look === 'function' && W.ggGuard.look(q) === 'no'){
    bypassedOnce = true;
    return typeof invokeNext === 'function' ? invokeNext() : (_baseAskAI ? _baseAskAI() : undefined);
  }

  var st = loadState();
  var qSig = getChatId() + '|' + q.slice(0, 80);
  if (qSig === lastClarifiedKey){
    bypassedOnce = true;
    try {
      return await (typeof invokeNext === 'function' ? invokeNext() : (_baseAskAI ? _baseAskAI() : undefined));
    } finally {
      bypassedOnce = false;
    }
  }

  /* Show user's question bubble IMMEDIATELY (0ms UI feedback) before Stage 1 LLM call begins */
  var msgsEl = D.getElementById('aiMsgs');
  var pendingMe = null;
  if (msgsEl){
    pendingMe = D.createElement('div');
    pendingMe.className = 'm me gg-pending-me';
    pendingMe.setAttribute('data-no-i18n', '');
    var pb = D.createElement('div');
    pb.className = 'm-body';
    pb.textContent = q;
    pendingMe.appendChild(pb);
    msgsEl.appendChild(pendingMe);
    try { msgsEl.scrollTop = msgsEl.scrollHeight; } catch(e){}
  }

  /* A PERSON IN NEED COMES FIRST: the person's own words are checked on this device before anything is sent (gg-care.js) */
  ctxBusy = true;
  var held = false;
  try { held = !!(W.ggCare && W.ggCare.first && await W.ggCare.first(q)); } finally { ctxBusy = false; }
  if (held || !ta || ta.value.trim() !== q){ if (pendingMe && pendingMe.parentNode) pendingMe.remove(); hideThinkingBar(); return; }
  lastSendAt = nowMs;

  /* Stage 1: LLM always runs first to understand query & decide if counter-question is needed */
  ctxBusy = true;
  var stageStart = Date.now();
  showThinkingBar('Reading the Kosh');
  var analysis = null;
  try {
    analysis = await analyzeWithLLM(q, st);
  } finally {
    ctxBusy = false;
  }
  /* Ensure at least ~1s of smooth "Reading the Kosh" feedback on instant/cached queries */
  var elapsed = Date.now() - stageStart;
  if (elapsed < 1000){
    await new Promise(function(r){ setTimeout(r, 1000 - elapsed); });
  }

  /* words that the check cannot read itself: once more, now that they are in English (as gg-lang.js does) */
  if (analysis && W.ggLang && !W.ggLang.plain(q) && W.ggCare && W.ggCare.again && W.ggCare.again(analysis.refinedQuery, q)){
    if (pendingMe && pendingMe.parentNode) pendingMe.remove(); hideThinkingBar(); return;
  }

  var localPlan = needsFollowUp(q, st);
  /* Fall back cleanly to local heuristic if LLM call is unavailable or returns null */
  var plan = analysis || localPlan;
  if (analysis && !analysis.needsClarification && localPlan && !st.answeredKeys.length){
    /* For very broad first-turn queries, prefer interactive counter-questions */
    var isVeryBroad = /\b(overview|two[- ]?page|2[- ]?page|article|essay|paper|lesson|tell me about|explain)\b/i.test(q);
    if (isVeryBroad){
      plan = Object.assign({}, analysis, { needsClarification: true, questions: localPlan.questions });
    }
  }
  try { console.info('[gg-context] Stage 1:', plan || { source:'none' }); } catch(e){}

  st.originalQuery = st.originalQuery || q;
  st.role = getRole();
  saveState(st);

  /* Remove temporary pending bubble right before real KOSH bubble renders (or keep cleanly for clarify card) */
  function dropPending(){ if (pendingMe && pendingMe.parentNode) pendingMe.remove(); pendingMe = null; }

  /* Build a visible understanding badge even on direct/fallback paths */
  var badgeData = analysis || {
    role: st.role,
    intent: (plan && plan.intent) || 'Direct question',
    refinedQuery: q,
    researchPlan: (plan && plan.researchPlan) || null
  };

  if (!plan || (plan.source === 'llm' && !plan.needsClarification) || !(plan.questions && plan.questions.length)){
    dropPending();
    showRefinedBadge(badgeData, st);
    showThinkingBar('Reading the Kosh');
    lastClarifiedKey = qSig;
    var refined = q;
    if (analysis && analysis.refinedQuery){
      var plainer = await clearer(q, analysis.refinedQuery); refined = plainer === q ? q : buildStage2Prompt(plainer, st, analysis, null, '').trim();
    }
    handOn(ta, refined, q);
    bypassedOnce = true;
    try {
      return await invokeNext();
    } finally {
      bypassedOnce = false;
      hideThinkingBar();
      if (ta && ta.value === refined) ta.value = q;
    }
  }

  hideThinkingBar();
  lastClarifiedKey = qSig;
  var baseRefined = (analysis && analysis.refinedQuery) ? analysis.refinedQuery : q;
  return new Promise(function(resolve){
    showClarifyCard(
      q,
      plan,
      async function onContinue(picked, extra){
        dropPending();
        if (extra && W.ggCare && W.ggCare.first && await W.ggCare.first(extra)){ if (ta) ta.value = ''; resolve(); return; }   /* what is added here is read by the care check too */
        var enriched = buildStage2Prompt(baseRefined, st, plan, picked, extra).trim();
        showRefinedBadge(Object.assign({}, badgeData, {
          intent: (badgeData.intent || 'Tailored answer') + ' (clarified)',
          refinedQuery: baseRefined
        }), st);
        showThinkingBar('Reading the Kosh');
        handOn(ta, enriched, q);
        bypassedOnce = true;
        Promise.resolve(invokeNext()).then(resolve, resolve).finally(function(){
          hideThinkingBar();
          if (ta && ta.value === enriched) ta.value = q;
        });
      },
      function onSkip(){
        dropPending();
        showRefinedBadge(badgeData, st);
        showThinkingBar('Reading the Kosh');
        var passthrough = buildStage2Prompt(baseRefined, st, plan, null, '').trim();
        handOn(ta, passthrough, q);
        bypassedOnce = true;
        Promise.resolve(invokeNext()).then(resolve, resolve).finally(function(){
          hideThinkingBar();
          if (ta && ta.value === passthrough) ta.value = q;
        });
      }
    );
  });
}

/* the text for the search goes into the box; the reader keeps seeing the question as typed (gg-lang.js, said), and the care check knows that these words were read */
function handOn(ta, text, q){
  if (!ta) return;
  ta.value = text; typedNow = text === q ? null : { text:text, q:q };
  if (W.ggCare && W.ggCare.clear) W.ggCare.clear(text);
}

function callBaseAskAI(){
  bypassedOnce = true;
  try {
    var fn = _baseAskAI;
    if (typeof fn === 'function') return fn.apply(W, arguments);
  } finally {
    setTimeout(function(){ bypassedOnce = false; }, 50);
  }
}

/* ---------- Bulletproof Capture-Phase Hooks on #aiSend + #aiIn + window.askAI ---------- */
function hookComposer(){
  var send = D.getElementById('aiSend');
  var ta = D.getElementById('aiIn');
  if (send && !send.__ggCtxBtn){
    send.__ggCtxBtn = true;
    send.addEventListener('click', function(e){
      if (bypassedOnce) return;
      var q = ta ? ta.value.trim() : '';
      if (!q || (W.S && W.S.run)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      runStage1AndProceed(callBaseAskAI);
    }, true);
  }
  if (ta && !ta.__ggCtxKey){
    ta.__ggCtxKey = true;
    ta.addEventListener('keydown', function(e){
      if (e.key !== 'Enter' || e.shiftKey || bypassedOnce) return;
      var q = ta.value.trim();
      if (!q || (W.S && W.S.run)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      runStage1AndProceed(callBaseAskAI);
    }, true);
  }
}

function hookAskAI(){
  if (typeof W.askAI === 'function' && !W.askAI.__ggCtxWrapped){
    _baseAskAI = W.askAI;
    var _prev = _baseAskAI;
    var wrapped = async function(){
      if (bypassedOnce){
        bypassedOnce = false;
        return _prev.apply(this, arguments);
      }
      return runStage1AndProceed(function(){ return _prev.apply(W, arguments); });
    };
    wrapped.__ggCtxWrapped = true;
    W.askAI = wrapped;
  }
  hookComposer();
  observeAnswerUI();
}

W.ggContext = {
  typed: typed,
  getRole: getRole,
  getState: loadState,
  reset: reset,
  fetchPrompts: fetchPrompts,
  setTeacherCustom: setTeacherCustom,
  getPrompts: function(){ return promptStore; },
  composeLayer: composeLayer,
  needsFollowUp: needsFollowUp,
  showClarifyCard: showClarifyCard
};

loadLocalPrompts();
fetchPrompts();
setTimeout(pullChatsFromCloud, 900);
if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', hookAskAI);
else hookAskAI();
})();
