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

/* ---------- 1. Onboarding Modal (first visit) ---------- */
function openOnboarding(force){
  if (!force && wasAsked()) return;
  if (D.getElementById('ggObBack')){
    D.getElementById('ggObBack').hidden = false;
    return;
  }
  var cur = get();
  var back = D.createElement('div');
  back.className = 'gg-ob-back';
  back.id = 'ggObBack';
  back.setAttribute('data-no-i18n', '');
  back.innerHTML =
    '<div class="gg-ob-card" role="dialog" aria-modal="true" aria-labelledby="ggObTitle">' +
      '<h3 id="ggObTitle">Choose your answer language</h3>' +
      '<p>Ask in <b>English, Hindi, Gujarati, Hinglish, Gujlish, Marathi</b> or any language &mdash; we will reply in the language you pick here. You can change it beside the chat anytime.</p>' +
      '<div class="gg-ob-grid">' +
        LANGS.map(function(l){
          return '<button type="button" class="gg-ob-opt' + (l.id === cur ? ' sel' : '') + '" data-ob-lang="' + l.id + '">' +
            l.label + '<span>' + l.sub + '</span></button>';
        }).join('') +
      '</div>' +
      '<div class="gg-ob-acts">' +
        '<button type="button" class="gg-ob-skip" id="ggObSkip">Keep English</button>' +
        '<button type="button" class="gg-ob-save" id="ggObSave">Save preference</button>' +
      '</div>' +
    '</div>';
  D.body.appendChild(back);
  var picked = cur;
  back.querySelectorAll('[data-ob-lang]').forEach(function(btn){
    btn.onclick = function(){
      picked = btn.getAttribute('data-ob-lang');
      back.querySelectorAll('[data-ob-lang]').forEach(function(b){ b.classList.toggle('sel', b === btn); });
    };
  });
  D.getElementById('ggObSkip').onclick = function(){ set('English', true); back.hidden = true; };
  D.getElementById('ggObSave').onclick = function(){ set(picked, true); back.hidden = true; };
  back.onclick = function(e){ if (e.target === back){ set(picked, true); back.hidden = true; } };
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

function init(){
  mountComposerSelector();
  hookAskSend();
  syncControls(get());
  /* Show onboarding modal on first visit after brief settle (never on admin/super-admin) */
  if (!/\/(admin|super-admin)\.html$/i.test(location.pathname) && !wasAsked()){
    setTimeout(function(){ openOnboarding(false); }, 700);
  }
}
if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
else init();
})();
