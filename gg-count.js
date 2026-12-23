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
  function run(el){
    var target = +el.getAttribute('data-target'), suffix = el.getAttribute('data-suffix') || '';
    if (reduce){ el.textContent = fmt(target) + suffix; return; }
    el.textContent = '0' + suffix;
    var dur = 4000, t0 = null;
    function ease(x){ return 1 - Math.pow(1 - x, 3); }
    function frame(ts){
      if (t0 == null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      el.textContent = fmt(target * ease(p)) + suffix;
      if (p < 1) requestAnimationFrame(frame); else el.textContent = fmt(target) + suffix;
    }
    requestAnimationFrame(frame);
  }
  function runAll(){ els.forEach(run); }
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting){ run(e.target); io.unobserve(e.target); } });
  }, { threshold: .4 });
  els.forEach(function(el){ el.textContent = '0' + (el.getAttribute('data-suffix') || ''); io.observe(el); });
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href="#home"], .lockup');
    if (a) runAll();
  });
})();
