/* v44.31 THE TOP BAR (owner's wish of 31 Dec 2026): it folds away while the reader scrolls down and comes back on scrolling up, at the top of the page, when it is
   reached with the keyboard, or with the small tab that stands in its place. Also here: the choice of language in the bar, for readers from other countries. */
(function(){
'use strict';
var W = window, D = document, nav = D.querySelector('nav'), root = D.documentElement; if (!nav) return;
function T(s){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; }

/* ---------- the language ---------- */
var links = nav.querySelector('.nav-links');
if (links && W.ggI18n){
  var box = D.createElement('label'), sel = D.createElement('select'); box.className = 'nav-lang'; sel.className = 'nav-lang-s'; box.setAttribute('data-no-i18n', '');
  box.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>';
  Object.keys(ggI18n.LANGS).forEach(function(k){ var o = D.createElement('option'); o.value = k; o.textContent = ggI18n.LANGS[k]; o.lang = k; sel.appendChild(o); });
  sel.value = ggI18n.lang(); sel.onchange = function(){ ggI18n.setLang(sel.value); }; box.appendChild(sel); links.insertBefore(box, links.firstChild);
}

/* ---------- folding ---------- */
var tab = D.createElement('button'), last = W.scrollY, sum = 0, up = false; tab.type = 'button'; tab.className = 'nav-tab'; tab.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>'; tab.hidden = true;
function name(){ tab.setAttribute('aria-label', T('Show the menu')); tab.title = T('Show the menu'); if (links && links.querySelector('.nav-lang-s')) links.querySelector('.nav-lang-s').setAttribute('aria-label', T('Language')); }
name(); W.addEventListener('gg-lang', name); nav.parentNode.insertBefore(tab, nav.nextSibling);
function fold(on){ if (on === up) return; up = on; root.classList.toggle('nav-up', on); tab.hidden = !on; }
function inUse(){ var m = D.querySelector('.nav-tools-menu'); return nav.contains(D.activeElement) && D.activeElement.matches(':focus-visible') || (m && !m.hidden) || root.classList.contains('menu-open') || D.body.classList.contains('menu-open'); }
W.addEventListener('scroll', function(){
  var y = Math.max(0, W.scrollY), d = y - last; last = y;
  if (y < 90){ sum = 0; fold(false); return; }
  if (y + W.innerHeight >= root.scrollHeight - 2 && d < 0) return;   /* the bounce at the end of a page is not a reader scrolling up */
  sum = (d > 0) === (sum > 0) ? sum + d : d;   /* small shakes of a finger do nothing */
  if (sum > 24 && !inUse()) fold(true); else if (sum < -36) fold(false);
}, { passive:true });
nav.addEventListener('focusin', function(){ fold(false); });
tab.onclick = function(){ fold(false); sum = 0; var a = nav.querySelector('a,button'); if (a) a.focus({ preventScroll:true }); };
})();
