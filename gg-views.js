/* ===========================================================
   GG VIEWS  —  gg-views.js   (home page only)
   -----------------------------------------------------------
   The home page used to be one long scroll. Now each group of
   sections is its own screen, reached from the nav:

     Home          hero · choose your field
     Products      research products · the Arya Yug band
     How it works  read · ask · three moves · the walkthrough
     Plans         access plans · the note on charges
     About         why Gitarth Ganga · versus a chatbot · FAQ

   Links such as index.html#pricing (from the ☰ menu or other
   pages) open the right screen. Nothing is removed from the
   page; sections are only shown or hidden.
   =========================================================== */
(function(){
var D = document;
if (!D.getElementById('home') || !D.getElementById('products')) return;

var VIEWS = [
  { id:'home',     label:'Home',         pick:['#home', '#fields', '.cta-band'] },
  { id:'products', label:'Products',     pick:['#products', 'section.arya'] },
  { id:'how',      label:'How it works', pick:['section.feature', '#how', '#example', '#process'] },
  { id:'plans',    label:'Plans',        pick:['#pricing', '#note'] },
  { id:'about',    label:'About',        pick:['#why', '#versus', '#institute', '#faq'] }
];
if (window.GG_OPEN) document.querySelectorAll('#pricing, #note').forEach(function(e){ e.hidden = true; });   /* v44.32: no plans for now */
/* any in-page anchor belongs to the view that holds it */
var ANCHOR = { home:'home', fields:'home', products:'products', how:'how', example:'how', pricing:'plans', note:'plans', why:'about', versus:'about', institute:'about', faq:'about', process:'how' };
/* v38 (B3): each screen has a real address. vercel.json (and server.py locally)
   serve index.html for these paths; old #hash links keep working and are
   quietly rewritten to the path. "/how-it-works" is the public spelling of "how". */
var PATHS = { home:'/', products:'/products', how:'/how-it-works', plans:'/plans', about:'/about' };
if (window.GG_OPEN) { ANCHOR.pricing = 'products'; ANCHOR.note = 'about'; }
var PATH_TO_VIEW = { '/':'home', '/home':'home', '/index':'home', '/index.html':'home', '/products':'products', '/how-it-works':'how', '/how':'how', '/plans':'plans', '/pricing':'plans', '/about':'about' };
if (window.GG_OPEN) PATH_TO_VIEW['/plans'] = PATH_TO_VIEW['/pricing'] = 'products';
/* path addresses only where a host can rewrite them: http(s) and not an explicit .html file (file:// and a plain folder keep #hashes) */
var PATH_OK = /^https?:$/.test(location.protocol) && (!!PATH_TO_VIEW[location.pathname.replace(/\/+$/, '') || '/']);
function pathView(){ var p = location.pathname.replace(/\/+$/, '') || '/'; return PATH_TO_VIEW[p] || null; }
function addressFor(id, anchor){
  if (!PATH_OK) return anchor ? '#' + anchor : location.pathname;
  var base = PATHS[id] || '/';
  /* keep a block anchor (e.g. #faq inside About) so a shared link lands on the exact block */
  return (anchor && anchor !== id && ANCHOR[anchor] === id && anchor !== 'pricing' && anchor !== 'why' && anchor !== 'home') ? base + '#' + anchor : base;
}

var all = [];
VIEWS.forEach(function(v){
  v.els = [];
  v.pick.forEach(function(sel){ D.querySelectorAll(sel).forEach(function(e){ v.els.push(e); all.push(e); }); });
});
/* the decorative dividers between sections only make sense on the long page */
var dividers = D.querySelectorAll('body > .prism-edge:not(:first-of-type)');

function viewFor(hash){
  var h = String(hash || '').replace(/^#/, '');
  if (!h) return 'home';
  if (ANCHOR[h]) return ANCHOR[h];
  var el = D.getElementById(h);
  if (el){ for (var i = 0; i < VIEWS.length; i++){ if (VIEWS[i].els.some(function(x){ return x === el || x.contains(el); })) return VIEWS[i].id; } }
  return 'home';
}
function show(id, anchor, instant){
  var v = VIEWS.filter(function(x){ return x.id === id; })[0] || VIEWS[0];
  all.forEach(function(e){ e.classList.add('view-off'); });
  v.els.forEach(function(e){ e.classList.remove('view-off'); });
  all.forEach(function(e){ e.classList.remove('view-first'); });
  if (v.id !== 'home' && v.els[0]) v.els[0].classList.add('view-first');
  dividers.forEach(function(d){ d.classList.add('view-off'); });
  D.body.classList.toggle('view-sub', v.id !== 'home');
  D.querySelectorAll('.nav-views a').forEach(function(a){ a.classList.toggle('on', a.getAttribute('data-v') === v.id); });
  var target = anchor && D.getElementById(anchor);
  var first = v.els[0];
  if (target && target !== first && !(first && first.id === anchor)) target.scrollIntoView({ block:'start', behavior: instant ? 'auto' : 'smooth' });
  else window.scrollTo({ top:0, behavior: instant ? 'auto' : 'smooth' });
  /* elements that normally glide in on scroll never get their cue when a whole
     screen appears at once — give it to them, with a short stagger */
  setTimeout(function(){
    var k = 0;
    v.els.forEach(function(e){
      var list = Array.prototype.slice.call(e.querySelectorAll('.reveal,.reveal-l,.reveal-r'));
      if (/(^|\s)reveal(-l|-r)?(\s|$)/.test(e.className)) list.unshift(e);
      list.forEach(function(x){ if (!x.classList.contains('in')) setTimeout(function(){ x.classList.add('in'); }, Math.min(k++ * 60, 600)); });
    });
  }, 40);
  /* let scroll-driven effects re-measure */
  setTimeout(function(){ window.dispatchEvent(new Event('resize')); window.dispatchEvent(new Event('scroll')); }, 60);
}
function go(hash, push){
  /* Closing a box steps browser history back (so the phone's Back button
     closes boxes). That step-back lands a moment later; changing screen
     before it would be undone by it. So: close boxes, wait for the
     step-back, then change screen. */
  var pending = !!(history.state && history.state.ggModal);
  D.querySelectorAll('.modal-backdrop.open').forEach(function(m){ if (typeof window.closeModal === 'function') window.closeModal(m.id); else m.classList.remove('open'); });
  if (pending){
    var done = false;
    var run = function(){ if (done) return; done = true; window.removeEventListener('popstate', run); setTimeout(function(){ goNow(hash, push); }, 0); };
    window.addEventListener('popstate', run); setTimeout(run, 450);
    return;
  }
  goNow(hash, push);
}
function goNow(hash, push){
  var a = String(hash || '').replace(/^#/, '');
  var id = viewFor(a);
  if (push){ try { history.pushState({ v:id }, '', addressFor(id, a)); } catch(e){} }
  show(id, a, false);
}

/* nav: Products · How it works · Plans · About */
var links = D.querySelector('nav .nav-links');
if (links && !document.getElementById('ggBurger') && !document.querySelector('nav .nav-views')){
  var nv = D.createElement('span'); nv.className = 'nav-views';
  nv.innerHTML = VIEWS.slice(1).map(function(v){ return '<a href="#' + (v.id === 'plans' ? 'pricing' : v.id === 'about' ? 'why' : v.id) + '" data-v="' + v.id + '">' + v.label + '</a>'; }).join('');
  var hm = links.querySelector('.nav-home');
  if (hm){ hm.setAttribute('data-v', 'home'); nv.insertBefore(hm, nv.firstChild); }
  links.insertBefore(nv, links.firstChild);
}

/* every same-page link goes through the views */
D.addEventListener('click', function(e){
  var a = e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
  var href = a.getAttribute('href') || '';
  var m = href === '/' ? ['/', ''] : href.match(/^(?:\/|index\.html)?#([\w-]*)$/) || (Object.keys(PATHS).some(function(k){ return PATHS[k] === href; }) ? ['', { '/products':'products', '/how-it-works':'how', '/plans':'pricing', '/about':'why' }[href] || ''] : null); if (!m) return;   /* v44.78: the side menu names the screens by their addresses */
  if (a.hasAttribute('onclick') && /return false/.test(a.getAttribute('onclick'))) return;
  /* A link can carry its own action too (e.g. "Go to the products" also closes
     the "Your plan is active" box). Stopping the click here would cancel that
     action, so run it first, then change screen. */
  if (typeof a.onclick === 'function'){ var r = a.onclick.call(a, e); if (r === false) return; }
  e.preventDefault(); e.stopPropagation();
  if (typeof window.closeMenu === 'function') window.closeMenu();
  go('#' + m[1], true);
}, true);
function current(){
  /* a path address names the screen; a hash alone, or inside it, names the block to scroll to */
  var pv = pathView(), a = location.hash.replace(/^#/, '');
  if (pv && !a) return { id:pv, a:'' };
  return { id:viewFor(a), a:a };
}
window.addEventListener('popstate', function(){ var c = current(); show(c.id, c.a, true); });
window.addEventListener('hashchange', function(){ var c = current(); show(c.id, c.a, true); });

(function start(){
  var c = current();
  /* arriving on an old #hash link: show the screen, then swap in its real address */
  if (PATH_OK && location.hash) { try { history.replaceState({ v:c.id }, '', addressFor(c.id, c.a)); } catch(e){} }
  show(c.id, c.a, true);
})();
window.ggViews = { go:go, show:show };
})();
