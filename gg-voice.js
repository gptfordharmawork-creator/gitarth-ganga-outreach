/* v44.25 ASKING BY VOICE (owner's yes of 31 Dec 2026): the browser's own speech recognition (Web Speech API), nothing of ours. Chrome and Edge send the sound to their
   makers' servers for it; Safari may do so too. This site never receives or stores the sound: only the words come back, into the question box, and nothing is asked until
   the reader presses Ask. A browser without it (Firefox) shows no microphone. */
(function(){
'use strict';
var W = window, D = document, R = W.SpeechRecognition || W.webkitSpeechRecognition;
if (!R) return;
function T(s){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; }
var LANG = [['gu-IN', 'ગુજરાતી', 'ગુ'], ['hi-IN', 'हिन्दी', 'हि'], ['en-IN', 'English', 'EN'], ['de-DE', 'Deutsch', 'DE'], ['ru-RU', 'Русский', 'РУ'], ['ar-SA', 'العربية', 'ع'], ['ms-MY', 'Bahasa Melayu', 'MS']], KEY = 'gg.voice', on = null;
function saved(){
  var v = ''; try { v = localStorage.getItem(KEY) || ''; } catch (e){}
  if (!LANG.some(function(x){ return x[0] === v; })){ var l = 'en'; try { l = localStorage.getItem('gg.lang') || 'en'; } catch (e2){} v = (LANG.filter(function(x){ return x[0].slice(0, 2) === l; })[0] || ['en-IN'])[0]; }
  return v;
}
var MIC = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 0 0-7 0v6A3.5 3.5 0 0 0 12 15zm6.5-3.5a1 1 0 0 0-2 0 4.5 4.5 0 0 1-9 0 1 1 0 0 0-2 0 6.5 6.5 0 0 0 5.5 6.4V21a1 1 0 0 0 2 0v-3.1a6.5 6.5 0 0 0 5.5-6.4z"/></svg>';
var SAY = { 'not-allowed':'The microphone is not allowed. Allow it for this site in the browser, then try again.', 'service-not-allowed':'The microphone is not allowed. Allow it for this site in the browser, then try again.',
  'audio-capture':'No microphone was found.', 'no-speech':'Nothing was heard. Press the microphone and speak.', 'network':'The browser could not reach its speech service.', 'language-not-supported':'This browser cannot write down this language.' };
function attach(input, before, host){
  if (!input || !before || input._ggVoice) return; input._ggVoice = 1;
  var w = D.createElement('span'), b = D.createElement('button'), s = D.createElement('select'), st = D.createElement('p'), rec = null;
  w.className = 'gg-voice'; b.type = 'button'; b.className = 'gg-mic'; b.innerHTML = MIC; b.setAttribute('aria-pressed', 'false'); s.className = 'gg-voice-l'; s.setAttribute('data-no-i18n', ''); st.className = 'gg-voice-s'; st.setAttribute('role', 'status'); st.setAttribute('data-i18n-own', ''); st.hidden = true;
  function label(){ b.title = T('Speak your question'); b.setAttribute('aria-label', b.title); s.setAttribute('aria-label', T('Language you speak')); } label(); W.addEventListener('gg-lang', label);
  LANG.forEach(function(x){ var o = D.createElement('option'); o.value = x[0]; s.appendChild(o); });
  var narrow = W.matchMedia('(max-width:700px)'); function names(){ LANG.forEach(function(x, i){ s.options[i].textContent = x[narrow.matches ? 2 : 1]; s.options[i].title = x[1]; }); } names(); if (narrow.addEventListener) narrow.addEventListener('change', names); s.value = saved();
  s.onchange = function(){ try { localStorage.setItem(KEY, s.value); } catch (e){} if (rec) rec.abort(); };
  function say(t){ st.textContent = t ? T(t) : ''; st.hidden = !t; }
  b.onclick = function(){
    if (rec){ rec.stop(); return; } if (on) on.abort();
    var r = rec = on = new R(), base = input.value.replace(/\s+$/, ''), bad = '', max = +input.maxLength > 0 ? +input.maxLength : 1200;
    r.lang = s.value; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onstart = function(){ b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); say('Listening. Your browser turns the speech into text; Chrome sends the sound to Google for this.'); };
    r.onresult = function(e){ var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; input.value = ((base ? base + ' ' : '') + t.trim()).slice(0, max); input.dispatchEvent(new Event('input', { bubbles:true })); };
    r.onerror = function(e){ if (e.error !== 'aborted') bad = SAY[e.error] || 'The speech could not be written down. Please try again.'; };
    r.onend = function(){ b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); if (rec === r) rec = null; if (on === r) on = null; say(bad || (input.value.trim() !== base ? 'Check the words, then press Ask.' : '')); if (!bad) input.focus(); };
    try { r.start(); } catch (e){ rec = on = null; say('The speech could not be written down. Please try again.'); }
  };
  input.addEventListener('keydown', function(e){ if (e.key === 'Enter' && rec) rec.abort(); });
  w.appendChild(b); w.appendChild(s); before.parentNode.insertBefore(w, before); host.parentNode.insertBefore(st, host.nextSibling);
  D.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('#aiSend, #omni [type=submit]'); if (t){ if (rec) rec.abort(); say(''); } }, true);
}
function go(){
  var ai = D.getElementById('aiIn'), send = D.getElementById('aiSend'), om = D.getElementById('omniQ');
  if (ai && send){ var g = send.closest('.ai-send-grp'); attach(ai, g ? g.firstChild : send, send.closest('.search-row, .ai-input')); }
  if (om){ var row = om.closest('.omni-row'); attach(om, row.querySelector('button'), row); }
}
if (D.readyState === 'complete') go(); else W.addEventListener('load', go);
})();
