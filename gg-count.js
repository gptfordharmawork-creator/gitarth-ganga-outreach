/* ===========================================================
   GG COUNT — gg-count.js  (home page hero stats)
   -----------------------------------------------------------
   The three hero numbers count up from 0 to their real value
   over 4s, formatted the Indian way (5,00,000), the moment
   the hero is on screen. Replays whenever the Home link/logo
   is clicked. Respects reduced motion.
   =========================================================== */
(function(){
  var els = document.querySelectorAll('.hero-meta .num[data-target]');
  if (!els.length) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fmt(n){ return Math.round(n).toLocaleString('en-IN'); }
  /* v44.77 (2 Jan 2027): the numbers keep their place while they count. Before, each number grew from "0" to "5,00,000+" and changed its width on
     every frame for four seconds; the three stand in one row, so the whole hero was laid out again about 190 times while the page was starting
     (on a slow phone about 1.4 s of work, just when a reader begins to scroll). Now each number is given the width of its final text once,
     the text is written only when it changes and at most 20 times a second, and the page's translator is told to leave these boxes alone. */
  function hold(){
    var w = [];
    els.forEach(function(el){ el.textContent = fmt(+el.getAttribute('data-target')) + (el.getAttribute('data-suffix') || ''); el.style.minWidth = ''; });
    els.forEach(function(el, i){ w[i] = el.getBoundingClientRect().width; });          /* all read, then all written: one measuring of the page */
    els.forEach(function(el, i){ if (w[i]) el.style.minWidth = Math.ceil(w[i]) + 'px'; el.style.fontVariantNumeric = 'tabular-nums'; el.style.contain = 'layout style'; el.setAttribute('data-no-i18n', ''); });
  }
  function run(el){
    var target = +el.getAttribute('data-target'), suffix = el.getAttribute('data-suffix') || '';
    if (reduce){ el.textContent = fmt(target) + suffix; return; }
    el.textContent = '0' + suffix;
    var dur = 4000, t0 = null, shown = '', last = 0;
    function ease(x){ return 1 - Math.pow(1 - x, 3); }
    function frame(ts){
      if (t0 == null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      if (p >= 1){ el.textContent = fmt(target) + suffix; return; }
      if (ts - last >= 48){ var t = fmt(target * ease(p)) + suffix; if (t !== shown){ el.textContent = shown = t; last = ts; } }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function runAll(){ els.forEach(run); }
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting){ run(e.target); io.unobserve(e.target); } });
  }, { threshold: .4 });
  hold();
  var rz; window.addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(function(){ var busy = [].some.call(els, function(el){ return /^0/.test(el.textContent); }); if (!busy) hold(); }, 300); });
  els.forEach(function(el){ el.textContent = '0' + (el.getAttribute('data-suffix') || ''); io.observe(el); });
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href="#home"], .lockup');
    if (a) runAll();
  });
})();
