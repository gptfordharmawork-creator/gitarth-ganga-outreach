/* ===========================================================
   GITARTH GANGA — motion.js  (v7)
   Scroll-driven presentation. Nothing here ever takes over the
   vertical scroll; it only reacts to it.

   - .intro   : logo-only opening on the home page, dissolves as you scroll
   - .sky     : orbital rings behind every page, drifting with the scroll
   - [data-theme] sections tint the page as they arrive
   - .reveal / .reveal-l / .reveal-r glide in when seen
   - .rail    : Products as a sideways carousel — mouse wheel, drag,
                arrows, trackpad; cards drift left/right as you scroll down
   All motion is skipped when the visitor prefers reduced motion.
   =========================================================== */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body, vh = function(){ return innerHeight; };

  /* ---------- Reveal ---------- */
  var seen = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); seen.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
  function watch(sel, cls, stagger){
    document.querySelectorAll(sel).forEach(function(el, i){
      if (cls) el.classList.add(typeof cls === 'function' ? cls(i) : cls);
      if (stagger) el.style.transitionDelay = (i * stagger) + 'ms';
      seen.observe(el);
    });
  }
  watch('.reveal, .reveal-l, .reveal-r');
  watch('.sec-head', 'reveal');
  watch('.price-card', function(i){ return i % 2 ? 'reveal-r' : 'reveal-l'; }, 110);
  watch('.arya-band, .kosh-note, .note-inner, .foot-grid, .gate, .search-box', 'reveal');
  watch('.kosh-switch .ks', function(i){ return i ? 'reveal-r' : 'reveal-l'; }, 80);

  /* ---------- Section themes ---------- */
  var themed = document.querySelectorAll('[data-theme]');
  if (themed.length){
    var tio = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) body.setAttribute('data-theme', e.target.getAttribute('data-theme')); });
    }, { rootMargin: '-40% 0px -40% 0px' });
    themed.forEach(function(s){ tio.observe(s); });
  }

  /* ---------- Scroll-linked: intro, sky, nav, rail drift ---------- */
  var sky   = document.querySelector('.sky');
  var hero  = document.querySelector('.hero');
  var rail  = document.querySelector('.rail');
  var ticking = false;

  function frame(){
    ticking = false;
    var y = scrollY;
    body.classList.toggle('scrolled', y > 40);

    body.classList.add('past-intro');

    if (sky && !reduce) sky.style.setProperty('--skyy', (-Math.min(y, 6000) * 0.05).toFixed(1) + 'px');
    if (hero && !reduce) hero.style.setProperty('--py', (y * 0.28) + 'px');

    // Products drift: as the rail approaches the centre of the screen the cards
    // slide in from alternating sides and settle. Gentle, never blocks scrolling.
    if (rail && !reduce){
      var r = rail.getBoundingClientRect();
      var centre = r.top + r.height / 2, d = (centre - vh() / 2) / vh(); // -1..1 around centre
      var k = Math.max(-1, Math.min(1, d));
      rail.querySelectorAll('.card').forEach(function(c, i){
        var side = i % 2 ? -1 : 1;
        c.style.setProperty('--drift', (k * side * 60).toFixed(1) + 'px');
        c.style.setProperty('--op', (1 - Math.abs(k) * 0.35).toFixed(3));
      });
    }
  }
  function onScroll(){ if (!ticking){ ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', onScroll, { passive:true });
  addEventListener('resize', frame);
  frame(); setTimeout(frame, 80); setTimeout(frame, 600);

  /* ---------- Products rail: sideways scrolling that never steals vertical ---------- */
  if (rail){
    var prog = document.querySelector('.rail-progress');
    function railProgress(){
      var max = rail.scrollWidth - rail.clientWidth;
      if (prog) prog.style.setProperty('--rp', max > 0 ? (rail.scrollLeft / max).toFixed(3) : 1);
      // the card nearest the viewport centre stands slightly taller
      var cx = innerWidth / 2;
      rail.querySelectorAll('.card').forEach(function(c){
        var b = c.getBoundingClientRect(), dist = Math.abs(b.left + b.width / 2 - cx) / innerWidth;
        c.style.setProperty('--sc', (1 - Math.min(dist, .6) * .08).toFixed(3));
      });
    }
    rail.addEventListener('scroll', railProgress, { passive:true });
    setTimeout(railProgress, 100); setTimeout(railProgress, 700);

    // arrows
    document.querySelectorAll('.rail-btn').forEach(function(b){
      b.addEventListener('click', function(){
        var card = rail.querySelector('.card'); var step = card ? card.getBoundingClientRect().width + 26 : 380;
        rail.scrollBy({ left: step * (+b.dataset.dir || 1), behavior: reduce ? 'auto' : 'smooth' });
      });
    });

    // horizontal wheel / shift+wheel already scroll the rail natively.
    // Plain vertical wheel over the rail: let the page scroll (no hijack).

    // drag to scroll (mouse) — starts only after the pointer really moves,
    // never captures the pointer, so ordinary clicks on cards still work
    var down = false, moved = false, sx = 0, sl = 0;
    rail.addEventListener('pointerdown', function(e){
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft;
    });
    addEventListener('pointermove', function(e){
      if (!down) return;
      var dx = e.clientX - sx;
      if (!moved && Math.abs(dx) < 6) return;
      moved = true; rail.classList.add('dragging'); rail.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', function(){ down = false; setTimeout(function(){ moved = false; rail.classList.remove('dragging'); }, 0); });
    rail.addEventListener('click', function(e){ if (moved){ e.preventDefault(); e.stopPropagation(); } }, true);
    // keyboard
    rail.addEventListener('keydown', function(e){
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ e.preventDefault(); rail.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 386, behavior:'smooth' }); }
    });
  }


  /* ---------- Tile rows: duplicate content once so the loop is seamless ---------- */
  document.querySelectorAll('.row[data-clone]').forEach(function(row){
    row.innerHTML += row.innerHTML; row.removeAttribute('data-clone');
  });

  /* ---------- How it works: the step nearest the middle of the screen is "live" ---------- */
  var steps = document.querySelectorAll('.how-step');
  if (steps.length){
    steps.forEach(function(s){ seen.observe(s); });
    var liveIO = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ steps.forEach(function(s){ s.classList.remove('live'); }); e.target.classList.add('live'); } });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function(s){ liveIO.observe(s); });
  }

  /* ---------- Floating CTA: hide over the plans and the footer, and once signed in ---------- */
  var fc = document.getElementById('floatCta');
  if (fc){
    var ses = null; try { ses = JSON.parse(localStorage.getItem('gg.session')); } catch(e){}
    if (ses && ses.user) fc.classList.add('hide');
    var hideNear = document.querySelectorAll('#pricing, footer, .cta-band');
    var fcIO = new IntersectionObserver(function(es){
      var over = false; es.forEach(function(e){ if (e.isIntersecting) over = true; });
      if (!(ses && ses.user)) fc.classList.toggle('hide', over);
    }, { threshold: 0.15 });
    hideNear.forEach(function(s){ fcIO.observe(s); });
  }


  /* ---------- Entrance: curtain, then the logo flies to its place in the bar ---------- */
  (function(){
    var curtain = document.getElementById('curtain'), fly = document.getElementById('flyLogo'), navLogo = document.querySelector('.nav-logo');
    if (!curtain || !fly){ body.classList.remove('entering'); body.classList.add('done'); return; }
    if (reduce){ body.classList.remove('entering'); body.classList.add('left','done'); return; }
    scrollTo(0, 0);
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ body.classList.add('arrived'); }); });
    setTimeout(function(){
      // where does the logo live in the bar?
      var r = navLogo ? navLogo.getBoundingClientRect() : { left: 40, top: 22, width: 40, height: 40 };
      var size = r.width || 40;
      // Glide, don't teleport: left/top stay at the screen centre and the whole
      // journey happens in transform (which is what the CSS transition animates),
      // shrinking as it travels to the bar logo's centre.
      var startW = fly.getBoundingClientRect().width || fly.offsetWidth;
      var dx = (r.left + size / 2) - innerWidth / 2;
      var dy = (r.top  + size / 2) - innerHeight / 2;
      fly.style.transform = 'translate(-50%,-50%) translate(' + dx + 'px,' + dy + 'px) scale(' + (size / startW) + ')';
      body.classList.add('left');
      document.documentElement.style.overflow = '';
      setTimeout(function(){ body.classList.remove('entering'); body.classList.add('done'); frame(); }, 1150);
    }, 1250);
  })();

  /* ---------- Wipe transition for long jumps ---------- */
  var wipe = document.getElementById('wipe');
  function jumpTo(target){
    var y = (target === 'top') ? 0 : target.getBoundingClientRect().top + scrollY - 96;
    var far = Math.abs(y - scrollY) > vh() * 1.3;
    if (!wipe || reduce || !far){ scrollTo({ top:y, behavior: reduce ? 'auto' : 'smooth' }); return; }
    wipe.classList.remove('leave'); wipe.classList.add('cover');
    setTimeout(function(){
      scrollTo({ top:y, behavior:'auto' });
      frame();
      setTimeout(function(){ wipe.classList.remove('cover'); wipe.classList.add('leave');
        setTimeout(function(){ wipe.classList.remove('leave'); }, 600); }, 120);
    }, 560);
  }
  window.ggJumpTo = jumpTo;
  function wipeToPage(href){
    if (!wipe || reduce){ location.href = href; return; }
    wipe.classList.remove('leave'); wipe.classList.add('cover');
    setTimeout(function(){ location.href = href; }, 520);
    // If the navigation is blocked or cancelled, never leave the cover up.
    setTimeout(function(){ wipe.classList.remove('cover'); }, 2600);
  }

  /* ---------- Coming BACK to this page ----------
     Mobile browsers restore a page from the back/forward cache exactly
     as it was left — which was: wipe covering the whole screen, or the
     entrance mid-flight. That looked like a hang. On every restore,
     clear all transition states so the page is instantly usable. */
  window.addEventListener('pageshow', function(e){
    if (!e.persisted) return;                       // normal load: entrance runs as usual
    if (wipe) wipe.classList.remove('cover', 'leave');
    document.documentElement.style.overflow = '';
    body.classList.remove('entering');
    body.classList.add('arrived', 'left', 'done', 'past-intro');
    var c = document.getElementById('curtain');  if (c) c.style.display = 'none';
    var f = document.getElementById('flyLogo');  if (f) f.style.display = 'none';
    var menu = document.getElementById('menu');
    if (menu) menu.classList.remove('open');
    document.querySelectorAll('.modal-backdrop.open').forEach(function(mb){ mb.classList.remove('open'); });
    document.body.style.overflow = '';
  });

  /* ---------- Smooth in-page links (also from the ☰ menu) ---------- */
  document.addEventListener('click', function(e){
    if (e.defaultPrevented) return;   /* v44.14 F17 (A8-P6): the account dialog has taken this click (site.js guardProductLinks) */
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var href = a.getAttribute('href');
    if (href === '#' || a.hasAttribute('onclick') || a.target === '_blank' || /^(mailto|tel|http)/.test(href)) return;
    /* v44.78: pages have addresses without .html (vercel.json, cleanUrls); an old link with it still names the same page */
    var bare = function(p){ return String(p || '').replace(/[?#].*$/, '').replace(/^\//, '').replace(/\.html$/, '').replace(/^index$/, ''); };
    var here = /^\/browse(\/|$)/.test(location.pathname) ? 'achaurya' : /^\/(home|products|how-it-works|plans|about)\/?$/.test(location.pathname) ? '' : bare(location.pathname.split('/').pop());
    var m1 = href.match(/^(\/|index\.html|(?:achaurya|help|ask|kosh|profile)(?:\.html)?(?:\?[^#]*)?|product(?:\.html)?[^#]*)?(#[\w-]*)?$/);
    if (!m1) return;
    var page = m1[1], hash = m1[2] || '';
    if (page && (bare(page) !== here || /\?/.test(page))){                        // another page: curtain, then go
      e.preventDefault(); if (typeof closeMenu === 'function') closeMenu();
      wipeToPage(href); return;
    }
    var id = hash.slice(1);
    e.preventDefault(); if (typeof closeMenu === 'function') closeMenu();
    if (!id || id === 'top' || id === 'home'){ jumpTo('top'); history.replaceState(null, '', location.pathname); return; }
    var t = document.getElementById(id); if (!t) return;
    jumpTo(t); history.replaceState(null, '', '#' + id);
  });
})();

/* v44.75b (2 Jan 2027): WHAT MOVES, MOVES ONLY WHILE IT CAN BE SEEN. The tile columns and rows of the home page (layers of 8,000 and 15,000 px),
   the badge that turns, the arcs of the Kosh page that sway and its card that floats went on for ever, also far above or below what the reader
   was looking at, and the browser kept putting the window together for them on every frame. A section that has left the screen now rests
   (class gg-still, style.css) and goes on when it comes back. Nothing is taken away: the hero is the collage, as the owner wants it. */
(function(){
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ e.target.classList.toggle('gg-still', !e.isIntersecting); }); }, { rootMargin:'80px 0px' });
  function watch(){ document.querySelectorAll('.hero, .prod-hero, #fieldRows, .band, .marquee, .rows').forEach(function(el){ if (!el.__ggStill){ el.__ggStill = 1; io.observe(el); } }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  window.addEventListener('load', watch);
  /* a tab that is not looked at rests too */
  document.addEventListener('visibilitychange', function(){ document.documentElement.classList.toggle('gg-away', document.hidden); });
})();
