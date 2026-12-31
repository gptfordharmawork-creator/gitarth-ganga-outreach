/* v44.28 READING A PAGE OF THE BOOK (owner's wish of 31 Dec 2026). Loaded on product.html and ask.html, after site.js, which writes the page (ggKalPageHTML):
   - a mark such as [1], [M3] or [८] opens its note right there (the notes of the same page);
   - the size of the letters, kept in this browser (gg.readsize), for the reader and for the page beside an answer;
   - the bar of the reader stays under the top bar. The text itself is never changed. */
(function(){
'use strict';
var W = window, D = document, KEY = 'gg.readsize', SIZES = [15, 17, 19, 22, 26], POP = null, FROM = null;
function T(s){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; }
function size(){ var n = 1; try { n = +localStorage.getItem(KEY); if (!localStorage.getItem(KEY)) n = 1; } catch (e){} return n >= 0 && n < SIZES.length ? n : 1; }
function apply(){ D.documentElement.style.setProperty('--kal-size', SIZES[size()] + 'px'); D.querySelectorAll('[data-readsize]').forEach(function(b){ var n = size() + +b.getAttribute('data-readsize'); b.disabled = n < 0 || n >= SIZES.length; }); }
function shut(back){ if (!POP) return; POP.remove(); POP = null; if (back && FROM && D.contains(FROM)) FROM.focus({ preventScroll:true }); if (FROM) FROM.setAttribute('aria-expanded', 'false'); FROM = null; }
/* the note of a mark: the nearest paragraph after it on the page that begins with the mark, with the lines that belong to it */
function note(root, mark, k){
  var L = [].filter.call(root.querySelectorAll('[data-d]'), function(e){ return e.getAttribute('data-d') === k && !e.contains(mark); }); if (!L.length) return null;
  var a = L.filter(function(e){ return mark.compareDocumentPosition(e) & 4; })[0] || L[0], out = [a.cloneNode(true)], n = a.nextElementSibling;
  while (n && out.length < 5 && n.tagName === 'P' && !n.hasAttribute('data-d') && !n.classList.contains('kal-foot')){ out.push(n.cloneNode(true)); n = n.nextElementSibling; }
  return out;
}
function open(m){
  var root = m.closest('.kal-text'), all = [].concat.apply([], m.getAttribute('data-k').split(',').map(function(k){ return note(root, m, k) || []; })); shut(); if (!all.length) return;
  POP = D.createElement('div'); POP.className = 'kal-pop'; POP.setAttribute('role', 'dialog'); POP.setAttribute('aria-label', T('Note')); POP.tabIndex = -1; FROM = m; m.setAttribute('aria-expanded', 'true');
  var x = D.createElement('button'); x.type = 'button'; x.className = 'kal-pop-x'; x.textContent = '×'; x.setAttribute('aria-label', T('Close')); x.onclick = function(){ shut(1); }; POP.appendChild(x);
  var b = D.createElement('div'); b.className = 'kal-text'; b.setAttribute('data-no-i18n', ''); all.forEach(function(e){ e.removeAttribute('id'); e.querySelectorAll('.kal-mk').forEach(function(y){ y.replaceWith(D.createTextNode(y.textContent)); }); b.appendChild(e); }); POP.appendChild(b); D.body.appendChild(POP);
  var r = m.getBoundingClientRect(), w = POP.offsetWidth, h = POP.offsetHeight, below = innerHeight - r.bottom;
  POP.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left - 30)) + 'px'; POP.style.top = (below > h + 16 || below > r.top ? Math.min(r.bottom + 8, innerHeight - h - 10) : Math.max(10, r.top - h - 8)) + 'px'; POP.focus({ preventScroll:true });
}
D.addEventListener('click', function(e){
  var t = e.target, m = t.closest && t.closest('.kal-mk'); if (m){ if (m === FROM) shut(1); else open(m); return; }
  if (POP && !POP.contains(t)) shut();
  var z = t.closest && t.closest('[data-readsize]'); if (z){ try { localStorage.setItem(KEY, String(Math.max(0, Math.min(SIZES.length - 1, size() + +z.getAttribute('data-readsize'))))); } catch (x){} apply(); }
});
W.addEventListener('keydown', function(e){ if (POP && e.key === 'Escape'){ e.preventDefault(); e.stopImmediatePropagation(); shut(1); } }, true);
W.addEventListener('scroll', function(e){ if (POP && !(e.target.nodeType === 1 && POP.contains(e.target))) shut(); }, true);
function bar(){ var n = D.querySelector('nav'); if (n) D.documentElement.style.setProperty('--navh', Math.round(n.getBoundingClientRect().height) + 'px'); }
W.addEventListener('resize', bar); W.addEventListener('scroll', bar, { passive:true }); W.addEventListener('load', bar); bar(); apply();
W.ggRead = { apply:apply, buttons:'<button type="button" class="kal-z" data-readsize="-1" aria-label="Smaller letters">A−</button><button type="button" class="kal-z" data-readsize="1" aria-label="Larger letters">A+</button>' };
})();
