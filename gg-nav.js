/* v44.78 THE TOP BAR AND THE SIDE MENU (user's word of 2 Jan 2027: the links hidden at the side behind three lines, as ChatGPT has it, on the whole website;
   the bar itself stays where it is). Before, this file folded the bar away on scrolling down, and the links stood in a row that had to be pushed sideways on a phone.
   - THE BAR: three lines, the name of the site (on a phone, on the pages with a question box: what is being asked), New chat, and the account. It never moves.
   - THE SIDE MENU (#ggDrawer, built on first use): where to go, the Tools, ALL conversations of this browser in one list (those of the Kosh's page, gg.chats, and those of
     the Ask page, gg.asks, whatever product they were held with), the language, the colours, the account.
   - W.openMenu / closeMenu / toggleMenu are this menu. The older one (#menu, site.js and achaurya.html) is not built or not shown any more.
   Also here: a question typed before signing in is sent after it (gg.pendingQ), and the conversations kept before v44.78 under the engine's wording get the reader's own back
   as far as it can be known. Styles: gg-shell.css. Texts: gg-i18n.js and lang/. */
(function(){
'use strict';
var W = window, D = document, root = D.documentElement, bar = D.getElementById('ggTop'), burger = D.getElementById('ggBurger'); if (!bar || !burger) return;
var PAGE = /^\/browse(\/|$)/.test(location.pathname) ? 'achaurya' : (location.pathname.split('/').pop() || '').replace(/\.html$/, '').replace(/^index$/, '');
var IN = ''; try { IN = new URLSearchParams(location.search).get('in') || ''; } catch (e){}
var CHAT = !!D.getElementById('aiIn');
function T(s){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; }
function jget(k){ try { var v = JSON.parse(localStorage.getItem(k)); return v; } catch (e){ return null; } }
function jset(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e){ return false; } }
function el(tag, cls, text){ var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function user(){ var s = jget('gg.session'); return s && s.user ? s : null; }
function toast(t){ if (W.ggTools && ggTools.toast) ggTools.toast(t); }

/* ---------- the conversations, as they are kept ---------- */
var STORE = { asks:'gg.asks', chats:'gg.chats' };
function kept(store){ var L = jget(STORE[store]); return Array.isArray(L) ? L.filter(function(c){ return c && c.id != null && Array.isArray(c.msgs); }) : []; }
function lastT(c){ var m = c.msgs[c.msgs.length - 1], t = (m && m.t) || c.u || c.t || 0; return typeof t === 'number' ? t : Date.parse(t) || 0; }
/* what the engine was sent is no name for a conversation: "... [Intent: ... | Research plan: ...]" goes (gg-context.js put it there before v44.78) */
function plain(t){ return String(t || '').replace(/\n+\s*\[[\s\S]*$/, '').replace(/\s*\[\s*(?:Intent|User context|Research plan|LENGTH & DEPTH)\b[\s\S]*$/, '').trim(); }
(function(){   /* once: the old entries */
  try { if (localStorage.getItem('gg.histfix') === '1') return; localStorage.setItem('gg.histfix', '1'); } catch (e){ return; }
  Object.keys(STORE).forEach(function(s){ var L = jget(STORE[s]), n = 0; if (!Array.isArray(L)) return;
    L.forEach(function(c){ if (!c || !Array.isArray(c.msgs)) return; var t = plain(c.title); if (t && t !== c.title){ c.title = t; n++; } c.msgs.forEach(function(m){ var q = m && m.q && plain(m.q); if (q && q !== m.q){ m.q = q; n++; } }); });
    if (n) jset(STORE[s], L); });
})();
function productName(c, store){
  if (store === 'chats') return 'Arya Yug Vishay Kosh';
  if (!c['in']) return T('All products');
  var p = (typeof PRODUCTS !== 'undefined' ? PRODUCTS : []).filter(function(x){ return x.id === c['in']; })[0]; return p ? p.latin : String(c['in']).replace(/-/g, ' ');
}
function history(){
  var out = []; Object.keys(STORE).forEach(function(s){ kept(s).forEach(function(c){ if (c.msgs.length) out.push({ s:s, c:c, t:lastT(c), title:plain(c.title) || plain(c.msgs[0].q) || '…' }); }); });
  return out.sort(function(a, b){ return b.t - a.t; });
}
function hrefOf(h){ return h.s === 'chats' ? '/achaurya?chat=' + encodeURIComponent(h.c.id) : '/ask?' + (h.c['in'] ? 'in=' + encodeURIComponent(h.c['in']) + '&' : '') + 'chat=' + encodeURIComponent(h.c.id); }
function openHere(h){   /* on its own page a conversation opens without loading the page again */
  if (h.s === 'asks' && PAGE === 'ask' && (h.c['in'] || '') === IN && W.ggAsk && ggAsk.open) return ggAsk.open(h.c.id) !== false;
  if (h.s === 'chats' && PAGE === 'achaurya' && typeof W.ggResearchOpenChat === 'function'){ if (location.hash && location.hash.indexOf('#browse') === 0) return false; W.ggResearchOpenChat(h.c.id); return true; }
  return false;
}
function current(h){ return h.s === 'asks' ? PAGE === 'ask' && !!(W.ggAsk && ggAsk.current && ggAsk.current() === h.c.id) : PAGE === 'achaurya' && localStorage.getItem('gg.chatCur') === String(h.c.id); }
async function remove(h){
  var yes = W.ggTools && ggTools.dialog ? await ggTools.dialog({ title:'Delete this conversation?', body:'It is removed from this browser.', ok:'Delete', cancel:'Cancel', danger:true }) : W.confirm(T('Delete this conversation?'));
  if (!yes) return;
  if (h.s === 'asks' && PAGE === 'ask' && W.ggAsk && ggAsk.drop) ggAsk.drop(h.c.id);
  else if (current(h) && typeof W.deleteChat === 'function') W.deleteChat();
  else jset(STORE[h.s], kept(h.s).filter(function(c){ return String(c.id) !== String(h.c.id); }));
  paintHistory(); if (W.ggSync && ggSync.push) ggSync.push({ only:'conversations' });
}

/* ---------- the side menu ---------- */
var I = {   /* drawn lines, 24 x 24 */
  plus:'M12 5v14M5 12h14', home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z', book:'M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4zM5 16a4 4 0 0 1 4-4h10', ask:'M4 5h16v11H10l-4 4v-4H4z', grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  tools:'M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6', how:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17v.01', plan:'M4 7h16v11H4zM4 11h16', about:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8v.01', help:'M5 5h14v10H9l-4 4z',
  me:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0', moon:'M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z', globe:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', out:'M14 4h5v16h-5M4 12h11M11 8l4 4-4 4', admin:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z' };
function icon(n){ var s = D.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = D.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'gg-i'); p.setAttribute('d', I[n]); s.appendChild(p); return s; }
var box = null, dim = null, isOpen = false, before = null;
function row(tag, ic, text, cls){ var e = el(tag, 'gg-dr-row' + (cls ? ' ' + cls : '')); if (tag === 'button') e.type = 'button'; e.appendChild(icon(ic)); e.appendChild(el('span', '', text)); return e; }
function link(ic, text, href, on){ var a = row('a', ic, text, on ? 'on' : ''); a.href = href; if (on) a.setAttribute('aria-current', 'page'); a.addEventListener('click', function(){ close(); }); return a; }
function newChat(e){
  if (PAGE === 'ask' && W.ggAsk && ggAsk.fresh){ if (e) e.preventDefault(); close(); ggAsk.fresh(); return; }
  if (PAGE === 'achaurya' && W.koshResearch && koshResearch.newChat){ if (e) e.preventDefault(); close(); if (location.hash.indexOf('#browse') === 0 || /^\/browse/.test(location.pathname)){ location.href = '/achaurya?new=1'; return; } koshResearch.newChat(); }
}
function build(){
  dim = el('div', 'gg-dr-dim'); dim.hidden = true; dim.addEventListener('click', function(){ close(); });
  box = el('aside', 'gg-dr'); box.id = 'ggDrawer'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', T('Menu')); box.inert = true;
  var top = el('div', 'gg-dr-top'), name = el('a', 'gg-dr-name'), x = el('button', 'gg-dr-x', '×'); name.href = '/'; name.setAttribute('data-no-i18n', '');
  var im = el('img'); im.src = (bar.querySelector('.nav-logo') || {}).src || 'logo-circle.png'; im.alt = ''; name.appendChild(im); name.appendChild(el('b', '', 'Gitarth Ganga')); x.type = 'button'; x.setAttribute('aria-label', T('Close')); x.onclick = function(){ close(); }; top.appendChild(name); top.appendChild(x); box.appendChild(top);
  var nc = link('plus', 'New chat', '/ask', false); nc.classList.add('gg-dr-new'); nc.addEventListener('click', newChat); box.appendChild(nc);
  var mid = el('div', 'gg-dr-mid'); box.appendChild(mid);
  var go = el('div', 'gg-dr-go'); go.setAttribute('role', 'navigation'); go.setAttribute('aria-label', T('Menu')); mid.appendChild(go);   /* no <nav>: style.css has rules for every nav */
  go.appendChild(link('home', 'Home', '/', PAGE === ''));
  var k = link('book', 'Arya Yug Vishay Kosh', '/achaurya', PAGE === 'achaurya'); k.querySelector('span').setAttribute('data-no-i18n', ''); go.appendChild(k);
  go.appendChild(link('ask', 'Ask all products', '/ask', PAGE === 'ask' && !IN)); go.appendChild(link('grid', 'Products', '/products'));
  if (W.ggTools && ggTools.notesOpen){
    var tb = row('button', 'tools', 'Tools', 'gg-dr-fold'), sub = el('div', 'gg-dr-sub'); sub.hidden = true; tb.setAttribute('aria-expanded', 'false'); tb.appendChild(el('i', 'gg-dr-caret'));
    tb.onclick = function(){ sub.hidden = !sub.hidden; tb.setAttribute('aria-expanded', String(!sub.hidden)); };
    [['Research notes', 'notesOpen'], ['Dictionary', 'dictOpen'], ['Common misconceptions', 'mythOpen'], ['Teach & learn', 'classOpen'], ['Collections', 'collectionsOpen'], ['Compare sub-subjects', 'compareOpen'], ['Bibliography', 'biblioOpen'], ['Notices', 'noticesOpen']].forEach(function(t){
      if (typeof ggTools[t[1]] !== 'function') return; var b = el('button', 'gg-dr-row gg-dr-in', t[0]); b.type = 'button'; b.onclick = function(){ close(); ggTools[t[1]](); }; sub.appendChild(b); });
    go.appendChild(tb); go.appendChild(sub);
  }
  go.appendChild(link('how', 'How it works', '/how-it-works')); if (!W.GG_OPEN) go.appendChild(link('plan', 'Plans', '/plans')); go.appendChild(link('about', 'About', '/about')); go.appendChild(link('help', 'Help', '/help', PAGE === 'help'));
  var h = el('div', 'gg-dr-hist'); h.id = 'ggDrHist'; mid.appendChild(h);
  var foot = el('div', 'gg-dr-foot'); foot.id = 'ggDrFoot'; box.appendChild(foot);
  D.body.appendChild(dim); D.body.appendChild(box);
}
function paintHistory(){
  var h = D.getElementById('ggDrHist'); if (!h) return; h.textContent = '';
  var head = el('div', 'gg-dr-lab'); head.appendChild(el('span', '', 'Conversations'));
  var on = true; try { on = localStorage.getItem('gg.hist') !== '0'; } catch (e){}
  var sv = el('button', 'gg-dr-save', on ? 'Saving: On' : 'Saving: Off'); sv.type = 'button'; sv.setAttribute('aria-pressed', String(on));
  sv.onclick = function(){ if (typeof W.toggleHistory === 'function' && W.S) toggleHistory(); else try { localStorage.setItem('gg.hist', on ? '0' : '1'); } catch (e){} paintHistory(); }; head.appendChild(sv); h.appendChild(head);
  var L = history(); if (!L.length){ h.appendChild(el('p', 'gg-dr-none', 'Your conversations will be listed here.')); return; }
  var d0 = new Date(); d0.setHours(0, 0, 0, 0); var day = d0.getTime(), G = [['Today', day], ['Previous 7 days', day - 6 * 864e5], ['Older', -1]], gi = -1, ul = null;
  L.slice(0, 80).forEach(function(x){
    var g = G.findIndex(function(y){ return x.t >= y[1]; }); if (g < 0) g = 2; if (g !== gi){ gi = g; h.appendChild(el('div', 'gg-dr-day', G[g][0])); ul = el('ul', 'gg-dr-list'); h.appendChild(ul); }
    var li = el('li', current(x) ? 'on' : ''), a = el('a', 'gg-dr-chat'), t = el('b', '', x.title), s = el('small', '', productName(x.c, x.s)), del = el('button', 'gg-dr-del', '×');
    t.setAttribute('data-no-i18n', ''); s.setAttribute('data-no-i18n', ''); a.href = hrefOf(x); a.title = x.title; a.appendChild(t); a.appendChild(s); del.type = 'button'; del.setAttribute('aria-label', T('Delete') + ': ' + x.title);
    a.addEventListener('click', function(e){ if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; close(); if (openHere(x)) e.preventDefault(); }); del.onclick = function(){ remove(x); };
    li.appendChild(a); li.appendChild(del); ul.appendChild(li);
  });
}
function paintFoot(){
  var f = D.getElementById('ggDrFoot'); if (!f) return; f.textContent = '';
  var s = user(), u = s && s.user, r = (s && s.accessRole) || (u && u.accessRole) || '';
  var line = el('div', 'gg-dr-set');
  if (W.ggI18n && ggI18n.LANGS){
    var lb = el('label', 'gg-dr-lang'), se = el('select'); lb.setAttribute('data-no-i18n', ''); lb.appendChild(icon('globe')); se.setAttribute('aria-label', T('Language'));
    Object.keys(ggI18n.LANGS).forEach(function(k){ var o = el('option', '', ggI18n.LANGS[k]); o.value = k; o.lang = k; se.appendChild(o); }); se.value = ggI18n.lang(); se.onchange = function(){ ggI18n.setLang(se.value); }; lb.appendChild(se); line.appendChild(lb);
  }
  if (typeof W.toggleTheme === 'function'){ var th = el('button', 'gg-dr-ic'); th.type = 'button'; th.appendChild(icon('moon')); th.title = T('Light / dark'); th.setAttribute('aria-label', th.title); th.onclick = function(){ var pf = D.getElementById('pfThemeBtn'); if (pf) pf.click(); else W.toggleTheme(); };   /* the profile page has colours of its own */ line.appendChild(th); }
  f.appendChild(line);
  if (r === 'super_admin' || r === 'client_admin') f.appendChild(link('admin', 'Admin', r === 'super_admin' ? '/super-admin' : '/admin'));
  if (u){
    var me = row('button', 'me', u.name || u.email || '', 'gg-dr-me'); me.querySelector('span').setAttribute('data-no-i18n', ''); me.onclick = function(){ close(); if (W.ggTools && ggTools.accountOpen) ggTools.accountOpen(); else location.href = '/profile'; }; f.appendChild(me);
    if (!W.GG_OPEN && typeof W.signOut === 'function'){ var o = row('button', 'out', 'Log out'); o.onclick = function(){ close(); W.signOut(); }; f.appendChild(o); }
  } else if (!W.GG_OPEN){ var si = row('button', 'me', 'Sign in / Register', 'gg-dr-sign'); si.onclick = function(){ close(); if (typeof W.openAuth === 'function') W.openAuth('new'); else location.href = '/?auth=new'; }; f.appendChild(si); }
}
function open(){
  if (isOpen) return; if (!box) build(); paintHistory(); paintFoot(); isOpen = true; before = D.activeElement; dim.hidden = false; box.inert = false;
  void box.offsetWidth; root.classList.add('gg-dr-open'); burger.setAttribute('aria-expanded', 'true'); D.body.style.overflow = 'hidden'; box.querySelector('.gg-dr-x').focus({ preventScroll:true });
}
function close(){
  if (!isOpen) return; isOpen = false; root.classList.remove('gg-dr-open'); burger.setAttribute('aria-expanded', 'false'); box.inert = true; D.body.style.overflow = '';
  setTimeout(function(){ if (!isOpen) dim.hidden = true; }, 240); if (before && before.focus) try { before.focus({ preventScroll:true }); } catch (e){}
}
burger.addEventListener('click', function(){ isOpen ? close() : open(); });
W.addEventListener('keydown', function(e){   /* on window first: the site's own Escape goes back a page (CLAUDE.md) */
  if (!isOpen) return; if (e.key === 'Escape'){ e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
  if (e.key === 'Tab'){ var F = [].filter.call(box.querySelectorAll('a[href],button,select'), function(x){ return x.offsetParent !== null; }), a = F[0], z = F[F.length - 1]; if (e.shiftKey && D.activeElement === a){ e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z){ e.preventDefault(); a.focus(); } }
}, true);
W.openMenu = open; W.closeMenu = close; W.toggleMenu = function(){ isOpen ? close() : open(); };
W.addEventListener('gg-chats-synced', function(){ if (isOpen) paintHistory(); }); W.addEventListener('gg-session', function(){ if (isOpen) paintFoot(); });
W.ggShell = { open:open, close:close, history:history, plain:plain };

/* "Begin research" (home page) is for who is not signed in */
function begin(){ var b = D.getElementById('navBegin'); if (b) b.classList.toggle('nav-begin-signed', !!user()); } begin(); W.addEventListener('gg-session', begin);

/* ---------- the bar on the pages with a question box ---------- */
if (CHAT){
  root.classList.add('gg-chat');
  var ti = D.getElementById('ggTopTitle'), nb = D.getElementById('ggTopNew');
  function title(){ var h = D.getElementById('askTitle') || D.getElementById('wsTitle'); if (ti && h) ti.textContent = h.textContent.trim(); }
  title(); W.addEventListener('load', title); W.addEventListener('gg-lang', function(){ setTimeout(title, 60); });
  if (nb){ nb.hidden = false; nb.addEventListener('click', newChat); }
  /* how high the question box stands, so that the last answer ends above it; and how high the keyboard of an iPhone is (Android makes the page itself smaller) */
  var dock = D.querySelector('.ask-box') || D.querySelector('.ai-input');
  if (dock && W.ResizeObserver) new ResizeObserver(function(){ root.style.setProperty('--gg-dock', Math.ceil(dock.getBoundingClientRect().height) + 'px'); }).observe(dock);
  if (W.visualViewport){ var kb = function(){ var k = Math.round(W.innerHeight - visualViewport.height - visualViewport.offsetTop); root.style.setProperty('--gg-kb', (k > 80 ? k : 0) + 'px'); root.classList.toggle('gg-kb', k > 80); }; visualViewport.addEventListener('resize', kb); visualViewport.addEventListener('scroll', kb); }
  /* the box grows with the question, up to six lines */
  var ta = D.getElementById('aiIn'), phone = W.matchMedia('(max-width:860px)'), rows = function(){ ta.rows = phone.matches ? 1 : 2; }; rows(); if (phone.addEventListener) phone.addEventListener('change', rows);
  var fit = function(){ ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 160) + 'px'; root.classList.toggle('gg-typed', !!ta.value.trim()); };
  ta.addEventListener('input', fit); ta.addEventListener('focus', fit); W.addEventListener('load', function(){ setTimeout(fit, 300); });
  /* a script empties or fills the box without an event: looked at when the conversation changes and when a button was pressed */
  var ms = D.getElementById('aiMsgs'); if (ms) new MutationObserver(function(){ requestAnimationFrame(fit); }).observe(ms, { childList:true }); D.addEventListener('click', function(){ setTimeout(fit, 60); });
}

/* ---------- a question typed before signing in is asked after it ---------- */
W.addEventListener('gg-session', function(ev){
  var s = ev && ev.detail && ev.detail.session, q = ''; if (!s || !s.user || !CHAT) return;
  try { q = sessionStorage.getItem('gg.pendingQ') || ''; } catch (e){} if (!q) return;
  var n = 0, t = setInterval(function(){
    if (D.querySelector('.modal-backdrop.open') && ++n < 60) return; clearInterval(t);
    try { if (sessionStorage.getItem('gg.pendingQ') !== q) return; sessionStorage.removeItem('gg.pendingQ'); } catch (e){}
    var ta = D.getElementById('aiIn'); if (!ta || (W.S && W.S.run)) return; ta.value = q; if (typeof W.askAI === 'function') W.askAI();
  }, 500);
});
})();
