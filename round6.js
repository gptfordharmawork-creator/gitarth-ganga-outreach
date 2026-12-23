/* v43 round 6 (23 Oct 2026), loaded on every page after gg-i18n.js:
   2. FIXED TOP BARS - every panel, popup and drawer gets one top bar that stays in place while only the content
      scrolls: title, then (if there is one) the enlarge button, then X - one line, one height, a solid background
      taken from the window itself (light and night). Where a window has an X, its "Back" link is removed; where it
      has no X, Back stays in the bar. Records (Aagam, Kruti, Parivar) and short notes keep their title in the
      content; there the X alone is pinned at the top right.
   1. QUESTIONS ARE FILLED IN, NOT SENT - on the Kosh page every card, link and chip that carries a question puts it in
      the question box with the cursor there; nothing goes to the AI and nothing is counted until Ask is pressed.
      GG_ASK_NOW lists the places that used to ask at once; set one to true to make that place ask straight away again.
   3. CONVERSATIONS MENU - right-click, long-press (about half a second), the ⋯ button, Enter on ⋯, or Shift+F10 /
      the Menu key on a row: Pin / Unpin, Rename (in place: Enter saves, Esc cancels), Delete (red, asks first).
      Pinned conversations sit under "Pinned" at the top. Pins and names are kept in gg.chats, so they survive a reload. */
(function(){
'use strict';
var W = window, D = document;
function $(id){ return D.getElementById(id); }
function el(tag, cls, html){ var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }

/* =====================================================================
   2. FIXED TOP BARS
   ===================================================================== */
var WIN = '.modal-backdrop > .modal, .menu-backdrop > .menu, .ai-side.rs-drawer';
function solidBg(e){
  while (e && e.nodeType === 1){
    var c = getComputedStyle(e).backgroundColor, m = c.match(/rgba?\(([^)]+)\)/);
    if (m){ var p = m[1].split(',').map(parseFloat); if (p.length < 4 || p[3] >= 0.95) return c; }
    e = e.parentElement;
  }
  return D.documentElement.classList.contains('dark') ? '#0E2841' : '#FAF7F2';
}
function build(m){
  if (m.hasAttribute('data-gg-bar')) return;
  /* the Kosh drawer: its head is made when it first opens */
  if (m.classList.contains('rs-drawer')){
    var h = m.querySelector(':scope > .rs-drawer-head'); if (!h) return;
    var cb = h.querySelector('button');
    if (cb){ cb.className = 'close gg-x'; cb.textContent = '×'; cb.setAttribute('aria-label', 'Close'); cb.title = 'Close'; }
    var t = h.querySelector('b'); if (t) t.classList.add('gg-mbar-title');
    h.classList.add('gg-mbar'); m.setAttribute('data-gg-bar', 'full'); return;
  }
  var kids = Array.prototype.slice.call(m.children);
  function first(sel){ return kids.filter(function(c){ return c.matches(sel); })[0] || null; }
  var x = first('button.close'), exp = first('.gg-max-btn'), theme = first('.m-theme-ico');
  var backs = kids.filter(function(c){ return c.matches('.gg-back, .rn-back'); });
  var title = null;
  for (var i = 0; i < kids.length; i++){
    var c = kids[i];
    if (c === x || c === exp || c === theme || backs.indexOf(c) > -1) continue;
    if (c.matches('h3, h2')) title = c;
    break;
  }
  if (!x && !backs.length){ m.setAttribute('data-gg-bar', 'none'); return; }
  if (!title && !theme){ m.setAttribute('data-gg-bar', 'x'); if (x) x.classList.add('gg-x'); return; }
  var bar = el('div', 'gg-mbar');
  if (x) backs.forEach(function(b){ b.parentNode.removeChild(b); });    /* there is an X: no Back */
  else backs.forEach(function(b){ bar.appendChild(b); });               /* Back is the only way up a level: kept */
  if (theme) bar.appendChild(theme);
  if (title){ title.classList.add('gg-mbar-title'); bar.appendChild(title); }
  else bar.appendChild(el('span', 'gg-mbar-title gg-mbar-sp'));
  if (exp) bar.appendChild(exp);
  if (x){ x.classList.add('gg-x'); bar.appendChild(x); }
  m.insertBefore(bar, m.firstChild);
  m.setAttribute('data-gg-bar', 'full');
}
function tune(m){
  if (!m || !m.getClientRects().length) return;
  var cs = getComputedStyle(m);
  m.style.setProperty('--gg-mbar-bg', solidBg(m));
  m.style.setProperty('--gg-mpl', cs.paddingLeft); m.style.setProperty('--gg-mpr', cs.paddingRight); m.style.setProperty('--gg-mpt', cs.paddingTop);
  var b = m.querySelector(':scope > .gg-mbar'); m.style.setProperty('--gg-mbar-h', (b ? b.offsetHeight : 0) + 'px');
  showTab(m);
}
/* account on a phone: the chosen section is always in view in the sideways row */
function showTab(m){
  var nav = m && m.querySelector('.ac-nav'), on = nav && nav.querySelector('.on'); if (!on || nav.scrollWidth <= nav.clientWidth + 1) return;
  var l = on.offsetLeft - nav.offsetLeft;
  if (l < nav.scrollLeft || l + on.offsetWidth > nav.scrollLeft + nav.clientWidth - 28) nav.scrollLeft = Math.max(0, l - 16);
}
D.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('.ac-nav button'); if (b) setTimeout(function(){ showTab(b.closest('.modal')); }, 30); });
function sweep(){
  D.querySelectorAll(WIN).forEach(function(m){ build(m); });
  D.querySelectorAll('.modal-backdrop.open > .modal, .menu-backdrop.open > .menu, .ai-side.rs-drawer.open').forEach(tune);
}
/* windows open by a class change; some are made later (gg-dash, the drawer head), so look again on every open */
var pend = 0;
function soon(){ if (pend) return; pend = setTimeout(function(){ pend = 0; sweep(); }, 0); }
new MutationObserver(function(list){
  for (var i = 0; i < list.length; i++){
    var t = list[i].target;
    if (t === D.documentElement || (t.classList && (t.classList.contains('modal-backdrop') || t.classList.contains('menu-backdrop') || t.classList.contains('rs-drawer') || t.classList.contains('modal')))){ soon(); return; }
  }
}).observe(D.documentElement, { attributes:true, attributeFilter:['class'], subtree:true });
W.addEventListener('resize', soon);
if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', sweep); else sweep();
setTimeout(sweep, 1200);   /* windows mounted by other scripts after load */
W.ggTopBars = { sweep:sweep };

/* =====================================================================
   1. QUESTIONS ARE FILLED IN, NOT SENT (Kosh page)
   ===================================================================== */
var ASK_NOW = W.GG_ASK_NOW = W.GG_ASK_NOW || {
  cards:false,          /* the preview cards on the home page (hero and the rows under the search bar)           */
  search:false,         /* the site search, "Open in the Kosh" and Teach & learn from another page (?q= / ?qf=) */
  followups:false,      /* "Follow-up questions" chips under an answer                                           */
  overviewMenu:false,   /* ⋯ menu → Vishay overview → Vishay 1-7 / All Vishays (the page builds it, no AI)        */
  overviewList:false,   /* a sub-subject clicked inside a Vishay overview                                        */
  chooseVishay:false,   /* "Which Vishay do you mean?" buttons (the page builds the overview, no AI)              */
  closest:false,        /* "The closest are below" buttons when a question names no sub-subject                   */
  tryChips:false        /* "Try:" questions in an empty chat                                                    */
};
function prefill(q, where){
  var ta = $('aiIn'); if (!ta) return false;
  if (typeof W.showProduct === 'function'){ try { W.showProduct('special'); } catch(e){} }
  ta.value = q;
  if (ASK_NOW[where] && typeof W.askAI === 'function'){ W.askAI(); return true; }
  try { ta.dispatchEvent(new Event('input', { bubbles:true })); } catch(e){}
  var full = D.body.classList.contains('ai-full');
  if (!full){ var r = ta.getBoundingClientRect(); if (r.top < 70 || r.bottom > (W.innerHeight || 800) - 10) ta.scrollIntoView({ block:'center', behavior:'instant' }); }
  try { ta.focus({ preventScroll:true }); } catch(e){ ta.focus(); }
  try { ta.setSelectionRange(q.length, q.length); } catch(e){}
  return true;
}
W.ggPrefill = prefill;

/* the sub-subject a card was about: shown on the Kosh's own card, its Vishay chosen in the subject row */
function heroTopic(no){
  var t = (typeof W.byNo === 'function') ? W.byNo(no) : null; if (!t) return;
  try { if (W.S) W.S.current = t; } catch(e){}
  if (W.koshPlus && koshPlus.paintHero) try { koshPlus.paintHero(t.v); } catch(e){}
  function paint(){
    var card = $('heroCard'); if (!card) return;
    var s = (t.sc || []).filter(function(x){ return /व्युत्पत्ति|स्वरूप|लक्षण/.test(x.t); })[0] || (t.sc || [])[0];
    if (!s && t.lead) s = { t:t.lead.t, s:t.lead.s, g:t.lead.g ? [t.lead.g] : [] };
    var ar = (s && W.ggArrange) ? W.ggArrange(s) : null;   /* v44.3: arranged as every other card is */
    var text = s ? (ar ? ar.text : s.s) : (t.hi || '');
    if (text.length > 150) text = text.slice(0, 150).replace(/\s+\S*$/, '') + '…';
    var tags = s ? [W.ggTypeShow ? W.ggTypeShow(s.t) : s.t].concat((ar ? ar.chips : (s.g || [])).slice(0, 1)) : ['परिचय'];
    card.innerHTML = '<span class="k-dev">' + esc(t.dev) + '</span> <span class="k-no">' + esc(t.no) + '</span>' +
      '<div class="sc-text">' + esc(text) + '</div><div class="sc-granth">' + tags.map(function(g){ return '<span class="sc-ref">' + esc(g) + '</span>'; }).join('') + '</div>';
    card.classList.add('gg-picked'); card.setAttribute('data-no', t.no);
  }
  setTimeout(function(){ if (!t.sc && typeof W.ggPassages === 'function') W.ggPassages(t).then(paint, paint); else paint(); }, 260);
}
W.ggSelectTopic = heroTopic;

/* a question carried in the address: ?qf= (the whole question), ?q= (a search term), ?sel= (the sub-subject) */
function arrival(){
  var p = null; try { p = new URLSearchParams(location.search); } catch(e){ return; }
  var qf = p.get('qf'), q = p.get('q'), sel = p.get('sel');
  if (!qf && !q) return;
  var text = qf || ('What does the Kosh hold on ' + q + '?');
  var tries = 0;
  (function go(){
    if (!$('aiIn') || typeof W.askAI !== 'function'){ if (++tries < 60) setTimeout(go, 100); return; }
    prefill(text, sel ? 'cards' : 'search');
    if (sel) heroTopic(sel);
  })();
}
if (/achaurya\.html/.test(location.pathname) || $('aiIn')){
  if (D.readyState === 'complete') setTimeout(arrival, 450); else W.addEventListener('load', function(){ setTimeout(arrival, 450); });
}

/* =====================================================================
   3. CONVERSATIONS MENU (Kosh page)
   ===================================================================== */
function chats(){ try { return JSON.parse(localStorage.getItem('gg.chats') || '[]'); } catch(e){ return []; } }
function keep(list){
  /* the same rule as the page (the last 40), but a pinned conversation is never dropped */
  var pinned = list.filter(function(c){ return c.pin; }), rest = list.filter(function(c){ return !c.pin; }).slice(-40);
  var ids = {}; pinned.concat(rest).forEach(function(c){ ids[c.id] = 1; });
  try { localStorage.setItem('gg.chats', JSON.stringify(list.filter(function(c){ return ids[c.id]; }))); return true; }
  catch(e){ if (W.ggTools && ggTools.toast) ggTools.toast('Could not save the change in this browser'); return false; }
}
W.ggChatsKeep = keep;
function cur(){ try { return localStorage.getItem('gg.chatCur') || ''; } catch(e){ return ''; } }
function repaint(){ if (W.koshResearch && koshResearch.paintConversations) koshResearch.paintConversations(); }

function paint(host){
  var list = chats().slice().reverse(), id = cur();
  var pins = list.filter(function(c){ return c.pin; }), rest = list.filter(function(c){ return !c.pin; });
  function row(c){
    var d = new Date(c.t);
    return '<li class="gg-cv' + (c.id === id ? ' on' : '') + (c.pin ? ' gg-cv-pin' : '') + '" data-id="' + esc(c.id) + '">' +
      '<button type="button" class="gg-cv-open" onclick="koshResearch.openChat(\'' + esc(c.id) + '\')">' +
        '<b>' + (c.pin ? '<span class="gg-cv-pinmark" aria-hidden="true">📌</span> ' : '') + '<span class="gg-cv-title">' + esc(c.title || 'New conversation') + '</span></b>' +
        '<small>' + (c.msgs ? c.msgs.length : 0) + ' · ' + d.toLocaleDateString(undefined, { day:'numeric', month:'short' }) + '</small></button>' +
      '<button type="button" class="gg-cv-more" aria-haspopup="menu" aria-expanded="false" aria-label="More actions" title="More actions">⋯</button></li>';
  }
  host.innerHTML = '<div class="rs-row"><span class="rs-lbl">Conversations</span>' +
    '<button class="rs-mini" onclick="koshResearch.newChat()">+ New chat</button></div>' +
    (list.length ?
      (pins.length ? '<p class="gg-cv-head">Pinned</p><ul class="rs-convs gg-cv-list gg-cv-pins">' + pins.map(row).join('') + '</ul>' + (rest.length ? '<p class="gg-cv-head">Recent</p>' : '') : '') +
      (rest.length ? '<ul class="rs-convs gg-cv-list">' + rest.map(row).join('') + '</ul>' : '')
      : '<p class="rs-empty">Your conversations will be listed here.</p>');
  wire(host);
}
W.ggPaintConvs = paint;

var MENU = null, MENU_FOR = null, MENU_BTN = null, MENU_T = 0, RENAME = null;
function closeMenu(back){
  if (!MENU) return;
  MENU.remove(); MENU = null;
  if (MENU_BTN) MENU_BTN.setAttribute('aria-expanded', 'false');
  var b = MENU_BTN; MENU_FOR = null; MENU_BTN = null;
  if (back && b && D.contains(b)) b.focus();
}
function openMenu(li, x, y, byKey){
  closeMenu(false);
  var id = li.getAttribute('data-id'), c = chats().filter(function(z){ return z.id === id; })[0]; if (!c) return;
  var more = li.querySelector('.gg-cv-more');
  MENU = el('div', 'gg-cv-menu'); MENU_T = Date.now();
  MENU.setAttribute('role', 'menu'); MENU.setAttribute('aria-label', 'Conversation actions');
  MENU.innerHTML =
    '<button type="button" role="menuitem" data-a="pin">' + (c.pin ? 'Unpin' : 'Pin') + '</button>' +
    '<button type="button" role="menuitem" data-a="rename">Rename</button>' +
    '<button type="button" role="menuitem" data-a="delete" class="gg-cv-del">Delete</button>';
  D.body.appendChild(MENU);
  MENU_FOR = li; MENU_BTN = more; if (more) more.setAttribute('aria-expanded', 'true');
  /* next to the row (or where the pointer is), always inside the screen */
  var r = li.getBoundingClientRect(), mw = MENU.offsetWidth, mh = MENU.offsetHeight, vw = D.documentElement.clientWidth, vh = W.innerHeight;
  var left = (x != null) ? x : r.right - mw - 4, top = (y != null) ? y : r.bottom - 2;
  if (left + mw > vw - 8) left = vw - 8 - mw; if (left < 8) left = 8;
  if (top + mh > vh - 8) top = Math.max(8, ((y != null) ? y : r.top) - mh);
  if (top < 8) top = 8;
  MENU.style.left = Math.round(left) + 'px'; MENU.style.top = Math.round(top) + 'px';
  MENU.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-a]'); if (!b) return;
    e.stopPropagation(); act(b.getAttribute('data-a'), id, li);
  });
  MENU.addEventListener('keydown', function(e){
    var items = Array.prototype.slice.call(MENU.querySelectorAll('[role=menuitem]')), i = items.indexOf(D.activeElement);
    if (e.key === 'ArrowDown'){ e.preventDefault(); items[(i + 1) % items.length].focus(); }
    else if (e.key === 'ArrowUp'){ e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    else if (e.key === 'Home'){ e.preventDefault(); items[0].focus(); }
    else if (e.key === 'End'){ e.preventDefault(); items[items.length - 1].focus(); }
    else if (e.key === 'Tab'){ closeMenu(false); }
  });
  if (byKey) MENU.querySelector('[role=menuitem]').focus();
}
function act(a, id, li){
  closeMenu(false);
  var list = chats(), c = list.filter(function(z){ return z.id === id; })[0]; if (!c) return;
  if (a === 'pin'){
    c.pin = !c.pin; if (c.pin) c.pinT = Date.now(); else delete c.pinT;
    keep(list); repaint();
    var nb = D.querySelector('.gg-cv[data-id="' + id + '"] .gg-cv-more'); if (nb) nb.focus();
    if (W.ggTools && ggTools.toast) ggTools.toast(c.pin ? 'Pinned' : 'Unpinned');
  } else if (a === 'rename'){
    rename(id);
  } else if (a === 'delete'){
    var ask = (W.ggTools && ggTools.dialog) ? ggTools.dialog({ title:'Delete this conversation?', body:'“' + (c.title || 'New conversation') + '” will be removed from this browser. This cannot be undone.', ok:'Delete', cancel:'Cancel', danger:true })
                                            : Promise.resolve(W.confirm('Delete this conversation?'));
    ask.then(function(yes){
      if (!yes){ var b = D.querySelector('.gg-cv[data-id="' + id + '"] .gg-cv-more'); if (b) b.focus(); return; }
      if (id === cur() && typeof W.deleteChat === 'function'){ W.deleteChat(); }
      else { keep(chats().filter(function(z){ return z.id !== id; })); repaint(); }
      if (W.ggTools && ggTools.toast) ggTools.toast('Conversation deleted');
    });
  }
}
function rename(id){
  var li = D.querySelector('.gg-cv[data-id="' + id + '"]'); if (!li) return;
  var c = chats().filter(function(z){ return z.id === id; })[0]; if (!c) return;
  var old = c.title || '';
  var f = el('div', 'gg-cv-edit');
  f.innerHTML = '<input type="text" class="gg-cv-input" maxlength="80" aria-label="Conversation name">';
  var inp = f.querySelector('input'); inp.value = old || 'New conversation';
  li.classList.add('gg-cv-renaming'); li.insertBefore(f, li.firstChild);
  inp.focus(); inp.select();
  var done = false;
  RENAME = { cancel:function(){ finish(false); } };
  function finish(save){
    if (done) return; done = true; RENAME = null;
    var v = inp.value.replace(/\s+/g, ' ').trim();
    if (save && v && v !== old){ var list = chats(), cc = list.filter(function(z){ return z.id === id; })[0]; if (cc){ cc.title = v.slice(0, 80); cc.named = true; keep(list); } }
    repaint();
    var b = D.querySelector('.gg-cv[data-id="' + id + '"] .gg-cv-open'); if (b) b.focus();
  }
  inp.addEventListener('keydown', function(e){
    if (e.key === 'Enter'){ e.preventDefault(); finish(true); }
    else if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); finish(false); }
  });
  inp.addEventListener('blur', function(){ setTimeout(function(){ finish(true); }, 0); });
  inp.addEventListener('click', function(e){ e.stopPropagation(); });
}
function wire(host){
  host.querySelectorAll('.gg-cv').forEach(function(li){
    var more = li.querySelector('.gg-cv-more'), open = li.querySelector('.gg-cv-open');
    more.addEventListener('click', function(e){ e.stopPropagation(); if (MENU && MENU_FOR === li){ closeMenu(true); return; } openMenu(li, null, null, e.detail === 0); });
    li.addEventListener('contextmenu', function(e){ e.preventDefault(); openMenu(li, e.clientX, e.clientY, false); });
    open.addEventListener('keydown', function(e){
      if ((e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu'){ e.preventDefault(); openMenu(li, null, null, true); }
    });
    /* long-press on a phone: about half a second; a move or an early lift is a scroll or a tap */
    var timer = 0, sx = 0, sy = 0, fired = false;
    li.addEventListener('touchstart', function(e){
      var t = e.touches[0]; sx = t.clientX; sy = t.clientY; fired = false; clearTimeout(timer);
      timer = setTimeout(function(){ fired = true; openMenu(li, null, null, false); if (navigator.vibrate) try { navigator.vibrate(10); } catch(x){} }, 500);
    }, { passive:true });
    li.addEventListener('touchmove', function(e){ var t = e.touches[0]; if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10) clearTimeout(timer); }, { passive:true });
    li.addEventListener('touchend', function(e){ clearTimeout(timer); if (fired){ e.preventDefault(); } });
    li.addEventListener('touchcancel', function(){ clearTimeout(timer); });
    li.addEventListener('click', function(e){ if (fired){ e.preventDefault(); e.stopPropagation(); fired = false; } }, true);
  });
}
/* the menu closes on an outside click, Escape, or any scroll */
D.addEventListener('mousedown', function(e){ if (MENU && !MENU.contains(e.target) && !(MENU_BTN && MENU_BTN.contains(e.target))) closeMenu(false); }, true);
D.addEventListener('touchstart', function(e){ if (MENU && !MENU.contains(e.target) && !(MENU_FOR && MENU_FOR.contains(e.target))) closeMenu(false); }, { capture:true, passive:true });
/* on the window, before the drawer's own Escape (which would close the whole drawer) */
W.addEventListener('keydown', function(e){
  if (e.key !== 'Escape') return;
  if (RENAME){ e.preventDefault(); e.stopImmediatePropagation(); RENAME.cancel(); return; }   /* Esc cancels a rename (and leaves the drawer open) */
  if (MENU){ e.preventDefault(); e.stopImmediatePropagation(); closeMenu(true); }
}, true);
/* a scroll that was already on its way when the menu opened (bringing the row into view) does not close it */
D.addEventListener('scroll', function(e){ if (MENU && Date.now() - MENU_T > 200 && !(MENU.contains(e.target))) closeMenu(false); }, true);
W.addEventListener('resize', function(){ closeMenu(false); });
W.ggConvMenu = { open:function(id){ var li = D.querySelector('.gg-cv[data-id="' + id + '"]'); if (li) openMenu(li, null, null, true); }, close:closeMenu, act:act, rename:rename };
/* the list the page painted before this file loaded is painted again with the new rows */
if (D.readyState === 'complete') repaint(); else W.addEventListener('load', repaint);
})();
