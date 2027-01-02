/* v43 round 7 (24 Oct 2026), loaded on every page after round6.js:
   2. HOME HERO RINGS - the rings (and the three dots on them) are centred on the logo emblem at the top left of the page,
      drawn for the hero's real size and re-drawn when the window changes, so they line up at every width. They sit behind
      the hero's content (the text and cards are above them) and are clipped by the hero, never by the screen.
   7. BRIEF RESEARCH NOTES: v44 (13 Nov 2026) removed the automatic mode and its switch (section 7 below). */
(function(){
'use strict';
var W = window, D = document;
function $(id){ return D.getElementById(id); }
function LSget(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function LSset(k, v){ try { localStorage.setItem(k, v); } catch(e){} }

/* =====================================================================
   2. HOME HERO RINGS
   ===================================================================== */
var NS = 'http://www.w3.org/2000/svg';
function ringsDraw(){
  var hero = $('home'); if (!hero || !hero.classList || !hero.classList.contains('hero')) return;
  var svg = hero.querySelector('svg.jal-rekha'), logo = D.querySelector('nav .nav-logo'), nav = D.querySelector('nav');
  if (!svg || !logo || !nav) return;
  var hr = hero.getBoundingClientRect(), lr = logo.getBoundingClientRect(), nr = nav.getBoundingClientRect();
  if (!hr.width || !lr.width) return;
  var Wd = Math.round(hero.clientWidth), H = Math.round(hero.clientHeight);
  /* the logo's centre in the hero's own coordinates; the nav is fixed at the top, so use the logo's place inside the nav
     and the hero's place on the page (independent of how far the page is scrolled) */
  var cx = lr.left + lr.width / 2 - hr.left, cy = (lr.top - nr.top + lr.height / 2) - hero.offsetTop;
  var D0 = Math.min(Math.max(Wd, H * 0.8), 1300);
  var R = [0.32, 0.45, 0.58, 0.72].map(function(f){ return Math.round(f * D0); });
  var STYLE = [ { c:'#A8DCF5', w:1.2, o:.5 }, { c:'#0DB6E7', w:1.8, o:.7 }, { c:'#276598', w:2.5, o:1 }, { c:'#276598', w:1.4, o:.55 } ];
  /* v44.77: everything is measured first and only then drawn, and nothing is drawn again when nothing moved. Before, the rings were taken out
     and the boxes of the text measured after that, so each of the four draws of a page's start made the browser lay the page out twice;
     and each drew the same picture again. */
  var boxes = [];
  Array.prototype.forEach.call(hero.querySelectorAll('.hero-copy .eyebrow, .hero-copy h1 .w, .hero-copy .lead, .hero-copy .hero-meta > div, .hero-copy .hero-actions > *, .hero-right .sticker, .collage .tile'), function(e){
    var r = e.getBoundingClientRect(); if (r.width > 1 && r.height > 1) boxes.push({ l:r.left - hr.left - 18, r:r.right - hr.left + 18, t:r.top - hr.top - 18, b:r.bottom - hr.top + 18 });
  });
  var sig = [Wd, H, cx.toFixed(1), cy.toFixed(1)].join(',') + '|' + boxes.map(function(b){ return [b.l, b.r, b.t, b.b].map(Math.round).join(','); }).join(';');
  if (svg.__ggSig === sig && svg.firstChild) return;
  svg.__ggSig = sig;
  svg.setAttribute('class', 'jal-rekha gg-rings'); svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + H); svg.setAttribute('width', Wd); svg.setAttribute('height', H);
  svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('data-cx', cx.toFixed(1)); svg.setAttribute('data-cy', cy.toFixed(1));
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  R.forEach(function(r, i){
    var c = D.createElementNS(NS, 'circle'); c.setAttribute('cx', cx.toFixed(1)); c.setAttribute('cy', cy.toFixed(1)); c.setAttribute('r', r); c.setAttribute('fill', 'none');
    c.setAttribute('stroke', STYLE[i].c); c.setAttribute('stroke-width', STYLE[i].w); c.setAttribute('opacity', STYLE[i].o); c.setAttribute('class', 'gg-ring'); svg.appendChild(c);
  });
  /* three dots on the rings, kept inside the hero and clear of every piece of text (18 px; the boxes were measured above) */
  function clear(x, y){ for (var i = 0; i < boxes.length; i++){ var b = boxes[i]; if (x > b.l && x < b.r && y > b.t && y < b.b) return false; } return true; }
  [[1, 62, '#0DB6E7', 5], [2, 31, '#A8DCF5', 4], [3, 47, '#276598', 6]].forEach(function(d){
    for (var k = 0; k < 40; k++){
      var ang = d[1] + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 2.5, a = ang * Math.PI / 180, x = cx + R[d[0]] * Math.cos(a), y = cy + R[d[0]] * Math.sin(a);
      if (x < 12 || x > Wd - 12 || y < 12 || y > H - 12 || !clear(x, y)) continue;
      var c = D.createElementNS(NS, 'circle'); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', d[3]); c.setAttribute('fill', d[2]); c.setAttribute('class', 'gg-ring-dot'); svg.appendChild(c);
      break;
    }
  });
}
var rt = 0;
var rt2 = 0;
/* twice: at once, and after the nav's own 0.35 s padding transition and the hero's reveal animation have settled */
function ringsSoon(){ clearTimeout(rt); rt = setTimeout(ringsDraw, 60); clearTimeout(rt2); rt2 = setTimeout(ringsDraw, 700); }
if ($('home')){
  W.addEventListener('resize', ringsSoon); W.addEventListener('load', function(){ ringsDraw(); setTimeout(ringsDraw, 700); setTimeout(ringsDraw, 2000); setTimeout(ringsDraw, 4200); });
  try { var nv = D.querySelector('nav'); if (nv) nv.addEventListener('transitionend', ringsSoon); } catch(e){}
  W.addEventListener('scroll', function(){ if ((W.scrollY || 0) < 4) ringsSoon(); }, { passive:true });
  try { if (W.ResizeObserver) new ResizeObserver(ringsSoon).observe($('home')); } catch(e){}
  try { if (D.fonts && D.fonts.ready) D.fonts.ready.then(ringsSoon); } catch(e){}
  if (D.readyState !== 'loading') ringsDraw(); else D.addEventListener('DOMContentLoaded', ringsDraw);
}
W.ggRings = { draw:ringsDraw };

/* =====================================================================
   7. BRIEF RESEARCH NOTES - v44 (13 Nov 2026): the automatic mode is removed for readers. No switch, no "Brief notes: saving"
   label: a brief is saved only when the reader chooses "Save as brief" in an answer's More menu (kosh-layout.js ggBriefSave,
   gg-v44.js). The test-only question runner (kosh-runner.js, never zipped) still saves every answer while it runs, so on()
   is true only then. A gg.brief = on stored by v43 is set back to off, so it can never switch automatic saving on again.
   ===================================================================== */
var B = W.ggBrief = {
  on: function(){ return !!(W.GG_RUNNER && W.GG_RUNNER.running); },
  set: function(v){ LSset('gg.brief', (v === 'on' || v === true) ? 'on' : 'off'); }   /* the runner turns it on and restores it */
};
if (LSget('gg.brief') === 'on' && !B.on()) LSset('gg.brief', 'off');
})();
