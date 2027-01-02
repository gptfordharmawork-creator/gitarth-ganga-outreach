/* ============================================================
   Gitarth Ganga — Preferred Output Language (gg-outlang.js)
   - Works for ANY input language (English, Hindi, Gujarati,
     Hinglish, Gujlish, Marathi, etc.)
   - Onboarding modal on first visit
   - Inline "Which language do you want the answer in?" tab
     when a query is sent
   - Persistent dropdown beside the chat panel (#aiIn / #aiSend)
   ============================================================ */
(function(){
'use strict';
var W = window, D = document;
var KEY = 'gg.outlang';
var ASKED_KEY = 'gg.outlang.asked';

var LANGS = [
  { id:'English',  label:'English',  sub:'English' },
  { id:'Hindi',    label:'हिन्दी',    sub:'Hindi' },
  { id:'Gujarati', label:'ગુજરાતી',  sub:'Gujarati' },
  { id:'Hinglish', label:'Hinglish', sub:'Hindi in Latin' },
  { id:'Gujlish',  label:'Gujlish',  sub:'Gujarati in Latin' },
  { id:'Marathi',  label:'मराठी',    sub:'Marathi' }
];
var EXTRA_LANGS = [
  { id:'Sanskrit', label:'संस्कृत', sub:'Sanskrit' },
  { id:'German',   label:'Deutsch', sub:'German' },
  { id:'Russian',  label:'Русский', sub:'Russian' },
  { id:'Arabic',   label:'العربية', sub:'Arabic' },
  { id:'Malay',    label:'Melayu',  sub:'Malay' }
];
var ALL = LANGS.concat(EXTRA_LANGS);

function get(){
  try { return localStorage.getItem(KEY) || 'English'; } catch(e){ return 'English'; }
}
function wasAsked(){
  try { return localStorage.getItem(ASKED_KEY) === '1'; } catch(e){ return true; }
}
function set(lang, markAsked){
  var clean = String(lang || 'English').trim();
  if (!clean) clean = 'English';
  try {
    localStorage.setItem(KEY, clean);
    if (markAsked !== false) localStorage.setItem(ASKED_KEY, '1');
  } catch(e){}
  syncControls(clean);
  if (W.ggLang && typeof W.ggLang.setPreferred === 'function'){
    W.ggLang.setPreferred(clean);
  }
  try { W.dispatchEvent(new CustomEvent('gg-outlang', { detail:{ lang:clean } })); } catch(e){}
  return clean;
}
function labelOf(id){
  for (var i = 0; i < ALL.length; i++){ if (ALL[i].id === id) return ALL[i].label; }
  return id || 'English';
}
function optionsHTML(selected){
  return ALL.map(function(l){
    return '<option value="' + l.id + '"' + (l.id === selected ? ' selected' : '') + '>' + l.label + (l.label !== l.sub ? ' (' + l.sub + ')' : '') + '</option>';
  }).join('');
}
function syncControls(lang){
  lang = lang || get();
  D.querySelectorAll('select[data-gg-outlang-sel]').forEach(function(sel){
    if (sel.value !== lang) sel.value = lang;
  });
  D.querySelectorAll('[data-gg-outlang-chip]').forEach(function(btn){
    btn.classList.toggle('on', btn.getAttribute('data-gg-outlang-chip') === lang);
  });
}

/* ---------- 1. Welcome window ----------
   v44.78 (user's word of 2 Jan 2027: the first visit was poor, things lay over each other). Before, the language was asked on every page 0.7 s after it had
   opened, the role 0.2 s later in a second window over the first (on a phone under the bar), and the sign-in window could come on top of both.
   Now: ONE window with two short steps, only where a question can be put (the home page stays free), only when nothing else is open, and each step only
   when it was not answered before. It can be skipped at once. */
function lsg(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function lss(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
function roleKnown(){ if (lsg('gg.role') || lsg('gg.role.asked') === '1') return true; try { var s = JSON.parse(lsg('gg.session')); return !!(s && s.user && s.user.role); } catch(e){ return false; } }
function setRole(r){
  lss('gg.role', r); try { var s = JSON.parse(lsg('gg.session')); if (s && s.user){ s.user.role = r; lss('gg.session', JSON.stringify(s)); } } catch(e){}
  if (W.S && W.S.user) W.S.user.role = r; if (W.koshPlus && W.koshPlus.paintRole) try { W.koshPlus.paintRole(); } catch(e){}
  try { W.dispatchEvent(new CustomEvent('gg-role', { detail:{ role:r } })); } catch(e){}
}
var ROLES = [['student', 'Student', 'Plain words, every term explained.'], ['teacher', 'Teacher', 'In the order in which it is best explained.'], ['researcher', 'Researcher', 'Passages first, with kinds, conditions and exceptions.']];
function somethingOpen(){ return !!D.querySelector('.modal-backdrop.open, .gg-clarify-card') || D.documentElement.classList.contains('gg-dr-open') || !!(W.S && W.S.run); }
function openOnboarding(force){
  var steps = []; if (force || !wasAsked()) steps.push('lang'); if (force || !roleKnown()) steps.push('role');
  if (!steps.length || D.getElementById('ggObBack')) return;
  function tr(x){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(x) : x; }
  var i = 0, lang = get(), role = 'researcher', back = D.createElement('div'), last = D.activeElement; back.className = 'gg-ob-back'; back.id = 'ggObBack'; back.setAttribute('data-no-i18n', '');
  function done(){ if (steps.indexOf('lang') > -1) set(lang, true); if (steps.indexOf('role') > -1) lss('gg.role.asked', '1'); W.removeEventListener('keydown', key, true); back.remove(); D.documentElement.classList.remove('gg-ob-open'); if (last && last.focus) try { last.focus({ preventScroll:true }); } catch(e){} }
  function key(e){ if (e.key === 'Escape'){ e.preventDefault(); e.stopImmediatePropagation(); done(); } }
  function next(){ if (steps[i] === 'role') setRole(role); if (++i >= steps.length) done(); else paint(); }
  function paint(){
    var L = steps[i] === 'lang', opts = L ? LANGS.map(function(l){ return [l.id, l.label, l.sub]; }) : ROLES.map(function(r){ return [r[0], tr(r[1]), tr(r[2])]; });
    back.innerHTML = '<div class="gg-ob-card" role="dialog" aria-modal="true" aria-labelledby="ggObTitle">' +
      (steps.length > 1 ? '<div class="gg-ob-dots" aria-hidden="true">' + steps.map(function(x, n){ return '<i' + (n === i ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' : '') +
      '<h3 id="ggObTitle"></h3><p></p><div class="gg-ob-grid' + (L ? '' : ' one') + '" role="radiogroup" aria-labelledby="ggObTitle"></div>' +
      '<div class="gg-ob-acts"><button type="button" class="gg-ob-skip"></button><button type="button" class="gg-ob-save"></button></div></div>';
    back.querySelector('h3').textContent = tr(L ? 'In which language shall we answer?' : 'How do you read?');
    back.querySelector('p').textContent = tr(L ? 'You can ask in any language. This can be changed beside the question box at any time.' : 'The answers are written for you. You can change this in My account.');
    back.querySelector('.gg-ob-skip').textContent = tr('Skip'); back.querySelector('.gg-ob-save').textContent = tr(i < steps.length - 1 ? 'Continue' : 'Start');
    var g = back.querySelector('.gg-ob-grid');
    opts.forEach(function(o){
      var b = D.createElement('button'), s1 = D.createElement('span'), on = (L ? lang : role) === o[0]; b.type = 'button'; b.className = 'gg-ob-opt' + (on ? ' sel' : ''); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(on)); b.textContent = o[1]; s1.textContent = o[2]; b.appendChild(s1);
      b.onclick = function(){ if (L) lang = o[0]; else role = o[0]; g.querySelectorAll('.gg-ob-opt').forEach(function(x){ var y = x === b; x.classList.toggle('sel', y); x.setAttribute('aria-checked', String(y)); }); }; g.appendChild(b);
    });
    back.querySelector('.gg-ob-skip').onclick = done; back.querySelector('.gg-ob-save').onclick = next; back.querySelector('.gg-ob-save').focus({ preventScroll:true });
  }
  back.addEventListener('click', function(e){ if (e.target === back) done(); });
  W.addEventListener('keydown', key, true); D.body.appendChild(back); D.documentElement.classList.add('gg-ob-open'); paint();
}
/* when the page has come to rest and nothing else is open or being written */
function welcomeWhenFree(){
  if (!D.getElementById('aiIn') || (wasAsked() && roleKnown())) return;
  if (/[?&](ask|qf|q|chat|sel|no|auth)=/.test(location.search)) return;   /* somebody who comes with a question or for a conversation is not held up */
  var n = 0, t = setInterval(function(){ var ta = D.getElementById('aiIn'); if (++n > 40){ clearInterval(t); return; } if (D.hidden || somethingOpen() || (ta && ta.value.trim())) return; clearInterval(t); openOnboarding(false); }, 900);
}

/* ---------- 2. Persistent Output Language Selector beside Chat Panel ---------- */
function mountComposerSelector(){
  var ta = D.getElementById('aiIn'), send = D.getElementById('aiSend');
  if (!ta || !send || D.getElementById('ggOutLangBar')) return;
  var parent = send.parentNode;
  if (!parent) return;
  var wrap = D.createElement('div');
  wrap.className = 'gg-outlang-bar';
  wrap.id = 'ggOutLangBar';
  wrap.setAttribute('data-no-i18n', '');
  wrap.innerHTML =
    '<label class="gg-outlang-pill" title="Output language for AI answers">' +
      '<span aria-hidden="true">&#127760;</span>' +
      '<select data-gg-outlang-sel aria-label="Answer language">' + optionsHTML(get()) + '</select>' +
    '</label>';
  parent.insertBefore(wrap, send);
  var sel = wrap.querySelector('select');
  sel.onchange = function(){ set(sel.value, true); };
}

/* ---------- 3. Inline "Which language do you want the answer in?" Tab on Query Send ---------- */
function showQueryLangTab(){
  var msgs = D.getElementById('aiMsgs');
  if (!msgs) return;
  var existing = D.getElementById('ggQLangTab');
  if (existing) existing.remove();
  var cur = get();
  var bar = D.createElement('div');
  bar.className = 'gg-qlang-tab';
  bar.id = 'ggQLangTab';
  bar.setAttribute('data-no-i18n', '');
  bar.innerHTML =
    '<strong>Which language do you want the answer in?</strong>' +
    LANGS.map(function(l){
      return '<button type="button" class="gg-qlang-chip' + (l.id === cur ? ' on' : '') + '" data-gg-outlang-chip="' + l.id + '">' + l.label + '</button>';
    }).join('');
  msgs.appendChild(bar);
  bar.querySelectorAll('[data-gg-outlang-chip]').forEach(function(btn){
    btn.onclick = function(){
      var chosen = btn.getAttribute('data-gg-outlang-chip');
      set(chosen, true);
      var note = bar.querySelector('.gg-qlang-picked');
      if (!note){
        note = D.createElement('span');
        note.className = 'gg-qlang-picked';
        note.style.cssText = 'font-size:11.5px;opacity:.85;margin-left:4px;';
        bar.appendChild(note);
      }
      note.textContent = '\u2713 Replies set to ' + labelOf(chosen);
    };
  });
  try { msgs.scrollTop = msgs.scrollHeight; } catch(e){}
}
function hookAskSend(){
  var ta = D.getElementById('aiIn'), send = D.getElementById('aiSend');
  if (!send || send.__ggLangHooked) return;
  send.__ggLangHooked = true;
  send.addEventListener('click', function(){
    if (ta && ta.value.trim()) setTimeout(showQueryLangTab, 80);
  }, true);
  if (ta){
    ta.addEventListener('keydown', function(e){
      if (e.key === 'Enter' && !e.shiftKey && ta.value.trim()){
        setTimeout(showQueryLangTab, 80);
      }
    }, true);
  }
}

W.ggOutLang = {
  LANGS: ALL,
  get: get,
  set: set,
  labelOf: labelOf,
  optionsHTML: optionsHTML,
  openOnboarding: openOnboarding,
  showQueryLangTab: showQueryLangTab
};

/* ---------- 4. "Re-ask / Translate in another language" under every AI reply ---------- */
async function translateReply(bodyEl, targetLang, btn){
  if (!bodyEl || !targetLang) return;
  var orig = bodyEl.getAttribute('data-gg-orig');
  if (!orig){
    orig = (bodyEl.innerText || bodyEl.textContent || '').trim();
    if (!orig) return;
    bodyEl.setAttribute('data-gg-orig', orig.slice(0, 6000));
  }
  if (orig.length < 20) return;

  var box = bodyEl.parentNode.querySelector('.gg-tl-out');
  if (!box){
    box = D.createElement('div');
    box.className = 'gg-tl-out';
    box.setAttribute('data-no-i18n', '');
    bodyEl.parentNode.insertBefore(box, btn.closest('.gg-reread-bar'));
  }
  btn.disabled = true;
  var oldLabel = btn.textContent;
  btn.textContent = 'Translating\u2026';
  box.textContent = 'Translating answer into ' + labelOf(targetLang) + '\u2026';

  try {
    var hdr = { 'Content-Type':'application/json' };
    if (typeof W.visitorId === 'function') hdr['X-GG-Visitor'] = W.visitorId();
    if (W.GG_ACCESS) hdr['X-GG-Access'] = W.GG_ACCESS;
    if (W.ggAuth && typeof W.ggAuth.authHeaders === 'function'){
      try { Object.assign(hdr, await W.ggAuth.authHeaders() || {}); } catch(e){}
    }
    var res = await fetch('/api/chat', {
      method: 'POST',
      headers: hdr,
      body: JSON.stringify({
        kind: 'route',
        level: 'min',
        max_tokens: 1800,
        temperature: 0.1,
        keep: true,
        messages: [
          { role:'system', content:'Translate the following verified answer about Jain scriptures accurately into ' + targetLang + '. Preserve every number, verse reference, name, and Devanagari/Gujarati quotation verbatim. Do not add or remove facts. Output only the translated text.' },
          { role:'user', content: orig.slice(0, 5000) }
        ]
      })
    });
    var j = await res.json().catch(function(){ return {}; });
    var out = (j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
    if (!res.ok || !out){
      box.textContent = (j && j.error && j.error.message) || 'Could not translate right now — please retry in a moment.';
    } else {
      box.innerHTML = '<div class="gg-tl-lbl">&#127760; ' + labelOf(targetLang) + ' translation</div><div class="gg-tl-txt"></div>';
      box.querySelector('.gg-tl-txt').textContent = out.trim();
      set(targetLang, true);
    }
  } catch(e){
    box.textContent = 'Translation service is busy — please retry in a few seconds.';
  } finally {
    btn.disabled = false;
    btn.textContent = oldLabel;
  }
}

function attachReReadBars(){
  var msgs = D.getElementById('aiMsgs');
  if (!msgs) return;
  msgs.querySelectorAll('.m.ai, .m-ai').forEach(function(m){
    if (m.querySelector('.gg-reread-bar') || m.querySelector('.m-wait')) return;
    var body = m.querySelector('.m-body');
    if (!body) return;
    if (body.hasAttribute('data-i18n-own')) return;   /* v44.78: the page's own words (the greeting) are no answer */
    var txt = (body.innerText || body.textContent || '').trim();
    if (txt.length < 60) return;

    var bar = D.createElement('div');
    bar.className = 'gg-reread-bar';
    bar.setAttribute('data-no-i18n', '');
    bar.innerHTML =
      '<span>&#127760; Re-read in:</span>' +
      '<select aria-label="Translate this answer">' + optionsHTML(get()) + '</select>' +
      '<button type="button" class="gg-reread-go">Go</button>';
    m.appendChild(bar);
    var sel = bar.querySelector('select');
    var go = bar.querySelector('.gg-reread-go');
    go.onclick = function(){ translateReply(body, sel.value, go); };
  });
}

function observeReplies(){
  var msgs = D.getElementById('aiMsgs');
  if (!msgs || msgs.__ggTlObs) return;
  msgs.__ggTlObs = true;
  var tm = null;
  var mo = new MutationObserver(function(){
    clearTimeout(tm);
    tm = setTimeout(attachReReadBars, 550);
  });
  mo.observe(msgs, { childList:true, subtree:true });
  attachReReadBars();
}

function mountGreeting(){
  if (!D.body || !D.body.classList.contains('gg-chat-shell')) return;
  var box = D.querySelector('.ask-box'), msgs = D.getElementById('aiMsgs'), ta = D.getElementById('aiIn');
  if (!box || !msgs) return;
  if (ta) ta.placeholder = 'How can I help you today?';
  if (!D.getElementById('ggGreeting')){
    var hr = new Date().getHours();
    var greet = hr < 12 ? 'Good morning' : (hr < 17 ? 'Good afternoon' : 'Good evening');
    var name = 'GG';
    try {
      var s = JSON.parse(localStorage.getItem('gg.session') || 'null');
      if (s && s.user && (s.user.name || s.user.email)){
        name = String(s.user.name || s.user.email.split('@')[0]).trim().split(/\s+/)[0];
      }
    } catch(e){}
    var h = D.createElement('div');
    h.className = 'gg-greeting';
    h.id = 'ggGreeting';
    h.setAttribute('data-no-i18n', '');
    h.innerHTML = '<span>' + greet + ', ' + name.replace(/[<>&"]/g,'') + '</span>';
    box.parentNode.insertBefore(h, box);
  }
  var syncEmpty = function(){
    D.body.classList.toggle('has-msgs', !!(msgs.children && msgs.children.length));
  };
  syncEmpty();
  if (!msgs.__ggGreetObs){
    msgs.__ggGreetObs = true;
    new MutationObserver(syncEmpty).observe(msgs, { childList:true });
  }
}

function init(){
  mountGreeting();
  mountComposerSelector();
  hookAskSend();
  observeReplies();
  syncControls(get());
  welcomeWhenFree();
}
if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
else init();
})();
