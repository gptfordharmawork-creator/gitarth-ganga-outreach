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

   Loaded BEFORE gg-care.js so safety checks are never bypassed.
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

/* ---------- Inline Interactive Clarification Card ---------- */
function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function showClarifyCard(q, plan, onContinue, onSkip){
  var msgs = D.getElementById('aiMsgs');
  if (!msgs){ onSkip(); return; }
  var old = D.getElementById('ggClarifyCard');
  if (old) old.remove();

  var card = D.createElement('div');
  card.className = 'gg-clarify-card';
  card.id = 'ggClarifyCard';
  card.setAttribute('data-no-i18n', '');
  var picked = {};

  var html =
    '<div class="gg-clarify-head">' +
      '<strong>Quick check before answering</strong>' +
      '<span class="gg-clarify-role">' + esc(plan.role) + ' mode</span>' +
    '</div>' +
    '<p class="gg-clarify-sub">A couple of details will help tailor the depth, sources, and critical analysis for your exact goal:</p>';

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
      '<input type="text" class="gg-clarify-in" id="ggClarifyExtra" placeholder="Any extra requirement (optional)..." autocomplete="off">' +
    '</div>' +
    '<div class="gg-clarify-acts">' +
      '<button type="button" class="gg-clarify-skip" id="ggClarifySkip">Skip &amp; answer directly</button>' +
      '<button type="button" class="gg-clarify-go" id="ggClarifyGo">Tailor &amp; answer &rarr;</button>' +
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

/* ---------- Wrap askAI cleanly (before gg-care.js!) ---------- */
function hookAskAI(){
  if (typeof W.askAI !== 'function' || W.askAI.__ggCtxWrapped) return;
  var _prev = W.askAI;
  var wrapped = async function(){
    var ta = D.getElementById('aiIn');
    var q = ta ? ta.value.trim() : '';
    if (!q || skipOnce || (W.S && W.S.run)){
      skipOnce = false;
      return _prev.apply(this, arguments);
    }
    var st = loadState();
    var qSig = getChatId() + '|' + q.slice(0, 80);
    if (qSig === lastClarifiedKey) return _prev.apply(this, arguments);

    var plan = needsFollowUp(q, st);
    if (!plan){
      st.originalQuery = st.originalQuery || q;
      st.role = getRole();
      saveState(st);
      return _prev.apply(this, arguments);
    }

    lastClarifiedKey = qSig;
    return new Promise(function(resolve){
      showClarifyCard(
        q,
        plan,
        function onContinue(picked, extra){
          var enriched = buildEnrichedQuery(q, plan, picked, extra);
          if (ta) ta.value = enriched;
          skipOnce = true;
          Promise.resolve(_prev.call(W)).then(resolve, resolve).finally(function(){
            if (ta && ta.value === enriched) ta.value = q;
          });
        },
        function onSkip(){
          skipOnce = true;
          Promise.resolve(_prev.call(W)).then(resolve, resolve);
        }
      );
    });
  };
  wrapped.__ggCtxWrapped = true;
  W.askAI = wrapped;
}

W.ggContext = {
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
if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', hookAskAI);
else hookAskAI();
})();
