/* ===========================================================
   KOSH LAYOUT  —  kosh-layout.js  (v43: layout Option A, 21 Oct 2026; UI round, 22 Oct 2026)
   -----------------------------------------------------------
   Loaded last on achaurya.html.
   - Toolbar above the input: Copy answer and the language switch only. While an answer is prepared the red Stop
     that replaces Ask is the only Stop; "Reading the Kosh… N s" stays in the answer area.
   - Answer level pill next to Ask (Min / Moderate / Max, like a model picker): a pop-up above it lists the three
     levels with a line each and a tick on the current one. The page sends only the level name; the server picks
     the engines. Remembered in this browser (gg.level), default Min. The remaining count shows when a level is
     nearly used up.
   - "⋯" menu at the top right of the panel: Vishay overview (Vishay 1-7, All), Enlarge, Feedback, and in the test
     copy only the Test engine and Compare tools (added by kosh-testbar.js). Opens downward, never clipped; closes on
     an outside click and Escape.
   - Under each answer: proofs, note, one row (sub-subject chip, More ▾ with Explain in more detail, Save to research
     notes, Cite, Simplify, Regenerate), and the follow-up questions, folded behind a small arrow. Options has
     "Show follow-up questions from the Kosh: On / Off" (gg.followups).
   Every control is a real button: mouse, keyboard, touch. Nothing here changes what an answer says.
   =========================================================== */
(function(){
  var W = window, D = document;
  if (typeof askAI !== 'function' || !D.getElementById('aiIn')) return;
  function el(tag, cls, html){ var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function btn(cls, html, title){ var b = el('button', cls, html); b.type = 'button'; if (title) b.title = title; return b; }
  function LSget(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
  function LSset(k, v){ try { localStorage.setItem(k, v); } catch(e){} }

  /* ---------- a drop-down menu: items are made each time it opens, so their labels and state are current ----------
     items: [{ label, run, disabled }] | { heading } | { node } | { sep } */
  var openMenus = [];
  function closeAll(except){ openMenus.slice().forEach(function(m){ if (m !== except) m.close(); }); }
  function menu(button, itemsFn, place){
    var wrap = el('span', 'gg-menu'), box = el('div', 'gg-menu-box'); box.hidden = true; box.setAttribute('role', 'menu');
    button.setAttribute('aria-haspopup', 'menu'); button.setAttribute('aria-expanded', 'false');
    var api = { box:box, button:button };
    function build(){
      box.innerHTML = '';
      itemsFn().forEach(function(it){
        if (it.heading){ box.appendChild(el('span', 'gg-menu-h', it.heading)); return; }
        if (it.sep){ box.appendChild(el('span', 'gg-menu-sep')); return; }
        if (it.node){ box.appendChild(it.node); return; }
        var b = btn('gg-menu-item', it.label); b.setAttribute('role', 'menuitem');
        if (it.disabled){ b.disabled = true; b.setAttribute('aria-disabled', 'true'); }
        b.onclick = function(e){ e.stopPropagation(); api.close(); it.run(); };
        box.appendChild(b);
      });
    }
    api.close = function(){ if (box.hidden) return; box.hidden = true; if (api.onclose) api.onclose(); button.setAttribute('aria-expanded', 'false'); openMenus = openMenus.filter(function(m){ return m !== api; }); };
    api.open = function(){
      closeAll(api); build(); box.hidden = false; button.setAttribute('aria-expanded', 'true'); openMenus.push(api);
      if (place) place(box, button);
      var f = box.querySelector('button:not([disabled]), select'); if (f) f.focus();
    };
    button.onclick = function(e){ e.stopPropagation(); box.hidden ? api.open() : api.close(); };
    box.addEventListener('click', function(e){ e.stopPropagation(); });
    /* Escape closes only this menu: the site's own Escape (go back a page) must not see it */
    wrap.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && !box.hidden){ e.preventDefault(); e.stopPropagation(); api.close(); button.focus(); return; }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !box.hidden){
        var its = Array.prototype.filter.call(box.querySelectorAll('button, select'), function(x){ return !x.disabled && !x.closest('[hidden]'); });
        var i = its.indexOf(D.activeElement); if (i < 0) return;
        e.preventDefault(); its[(i + (e.key === 'ArrowDown' ? 1 : its.length - 1)) % its.length].focus();
      }
      /* round 7: Right opens and Left closes a group row (Vishay overview) */
      if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !box.hidden){
        var a = D.activeElement, grp = a && a.closest && a.closest('.gg-menu-group'); if (!grp) return;
        var head = grp.querySelector('.gg-menu-grouphead'), open = head.getAttribute('aria-expanded') === 'true';
        if ((e.key === 'ArrowRight' && !open) || (e.key === 'ArrowLeft' && open)){ e.preventDefault(); head.click(); if (e.key === 'ArrowLeft') head.focus(); }
        else if (e.key === 'ArrowRight' && open && a === head){ e.preventDefault(); var f1 = grp.querySelector('.gg-menu-item'); if (f1) f1.focus(); }
        else if (e.key === 'ArrowLeft' && a !== head){ e.preventDefault(); head.focus(); }
      }
    });
    wrap.appendChild(button); wrap.appendChild(box);
    wrap.api = api;
    return wrap;
  }
  D.addEventListener('click', function(){ closeAll(null); });
  W.addEventListener('resize', function(){ closeAll(null); });
  /* a menu that drops down from the top of the panel: keep it inside the panel on a narrow screen */
  function dropDown(box, button){
    box.style.left = ''; box.style.right = '';
    var panel = D.querySelector('.ai-box') || D.body, pr = panel.getBoundingClientRect(), br = button.getBoundingClientRect();
    var w = Math.min(300, pr.width - 16); box.style.width = w + 'px';
    if (br.right - w < pr.left + 8){ box.style.left = (pr.left + 8 - br.left) + 'px'; box.style.right = 'auto'; }
    else { box.style.right = '0'; box.style.left = 'auto'; }
    box.style.maxHeight = Math.max(200, Math.min(460, pr.bottom - br.bottom - 16)) + 'px';
  }

  /* ---------- 22 Oct 2026 (notes round): no bar above the input any more - the language moved to Options, Copy to each
     answer's row. The caution line stays, once, under the input. ---------- */
  var input = D.querySelector('.ai-input'); if (!input) return;
  var caution = el('p', 'ai-caution', 'AI can make mistakes — cross-verify with the cited references.');
  input.parentNode.insertBefore(caution, input.nextSibling);
  /* v44 (13 Nov 2026): no "Brief notes: saving" label - the automatic brief mode is gone (round7.js) */
  /* round 6 (23 Oct 2026): the ⋯ menu's Vishay overview fills the question box; Ask sends it (GG_ASK_NOW.overviewMenu) */
  function ask(q){ if (W.ggPrefill){ W.ggPrefill(q, 'overviewMenu'); return; } var ta = D.getElementById('aiIn'); ta.value = q; askAI(); }
  function toastMsg(t, o){ if (W.ggTools && ggTools.toast) ggTools.toast((W.ggI18n && ggI18n.t) ? ggI18n.t(t) : t, o); }   /* round 12: in the page language */
  /* the text of one answer, for the copy icon: its points, then the proofs under "From the Kosh" */
  function answerText(box){
    var body = box.querySelector('.m-body'), out = body ? body.innerText.trim() : '';
    var pr = box.querySelector('.m-proofs'); if (pr) out += '\n\n' + pr.innerText.trim();
    if (W.ggR12 && ggR12.answerText) out = ggR12.answerText(box, out);   /* round 12: plus the Beyond section with its label, when it is visible */
    return out;
  }
  function copyAnswer(box){
    var text = answerText(box);
    var done = function(){ toastMsg('Copied'); }, fail = function(){ toastMsg('Select the text and copy'); };
    try { navigator.clipboard.writeText(text).then(done, fail); } catch(e){ fail(); }
  }

  /* ---------- answer level: Min / Moderate / Max ---------- */
  var LV = [
    { id:'min',      label:'Min',      d:'Fast, for simple questions' },
    { id:'moderate', label:'Moderate', d:'Balanced detail and speed' },
    { id:'max',      label:'Max',      d:'Most careful, fullest answers; fewer per hour' }
  ];
  function getLevel(){ var v = LSget('gg.level'); return LV.some(function(x){ return x.id === v; }) ? v : 'min'; }
  W.ggLevel = getLevel;
  var LEFT = {}, LIMIT = {};
  W.ggLevelLeft = function(level, n){ LEFT[level] = n; paintLevel(); };
  function nearlyUsed(id){ var n = LEFT[id]; if (n == null) return false; var lim = LIMIT[id]; return lim ? n <= Math.max(1, Math.ceil(lim * 0.2)) : n <= 3; }
  var send = D.getElementById('aiSend');
  var grp = el('span', 'ai-send-grp'); send.parentNode.insertBefore(grp, send);
  var pill = btn('lvl-pill', '', 'Answer level'); pill.setAttribute('aria-haspopup', 'menu'); pill.setAttribute('aria-expanded', 'false');
  var pop = el('div', 'lvl-pop'); pop.hidden = true; pop.setAttribute('role', 'menu'); pop.setAttribute('aria-label', 'Answer level');
  var lvWrap = el('span', 'lvl-wrap'); lvWrap.appendChild(pill); lvWrap.appendChild(pop);
  grp.appendChild(lvWrap); grp.appendChild(send);
  var lvApi = { close:function(){ if (pop.hidden) return; pop.hidden = true; pill.setAttribute('aria-expanded', 'false'); openMenus = openMenus.filter(function(m){ return m !== lvApi; }); } };
  function paintLevel(){
    var cur = getLevel(), x = LV.filter(function(l){ return l.id === cur; })[0];
    pill.innerHTML = '<span class="lvl-cur">' + x.label + '</span>' + (nearlyUsed(cur) ? '<span class="lvl-left">' + LEFT[cur] + ' left</span>' : '') + '<span class="lvl-caret" aria-hidden="true">▾</span>';
    pill.setAttribute('aria-label', 'Answer level: ' + x.label + (nearlyUsed(cur) ? ', ' + LEFT[cur] + ' left this hour' : ''));
  }
  function buildPop(){
    var cur = getLevel(); pop.innerHTML = '';
    LV.forEach(function(x){
      var b = btn('lvl-item' + (x.id === cur ? ' on' : ''), '<span class="lvl-tick" aria-hidden="true">' + (x.id === cur ? '✓' : '') + '</span><span class="lvl-txt"><b>' + x.label + '</b><small>' + x.d + '</small>' +
        (LEFT[x.id] != null && nearlyUsed(x.id) ? '<small class="lvl-n">' + LEFT[x.id] + ' left this hour</small>' : '') + '</span>');
      b.setAttribute('role', 'menuitemradio'); b.setAttribute('aria-checked', x.id === cur ? 'true' : 'false'); b.setAttribute('data-lv', x.id);
      b.onclick = function(e){ e.stopPropagation(); LSset('gg.level', x.id); paintLevel(); lvApi.close(); pill.focus(); };
      pop.appendChild(b);
    });
  }
  pill.onclick = function(e){
    e.stopPropagation();
    if (!pop.hidden){ lvApi.close(); return; }
    closeAll(lvApi); buildPop(); pop.hidden = false; pill.setAttribute('aria-expanded', 'true'); openMenus.push(lvApi);
    var on = pop.querySelector('.lvl-item.on') || pop.querySelector('.lvl-item'); if (on) on.focus();
  };
  pop.addEventListener('click', function(e){ e.stopPropagation(); });
  lvWrap.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && !pop.hidden){ e.preventDefault(); e.stopPropagation(); lvApi.close(); pill.focus(); return; }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !pop.hidden){
      var its = Array.prototype.slice.call(pop.querySelectorAll('.lvl-item')), i = its.indexOf(D.activeElement); if (i < 0) return;
      e.preventDefault(); its[(i + (e.key === 'ArrowDown' ? 1 : its.length - 1)) % its.length].focus();
    }
  });
  paintLevel();
  /* the hourly limits per level, from the server (names and numbers only, never engines) */
  if (location.protocol !== 'file:'){
    try { fetch('/api/health', { cache:'no-store' }).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){ if (j && j.limits && j.limits.levels){ LIMIT = j.limits.levels; paintLevel(); } }, function(){}); } catch(e){}
  }

  /* ---------- the "⋯" menu at the top right of the panel ---------- */
  var testNodes = [];
  W.koshLayout = W.koshLayout || {};
  var holder = el('div', 'gg-test-holder'); holder.hidden = true; (D.querySelector('.ai-box') || D.body).appendChild(holder);
  /* the section stays in the page (hidden) while the menu is closed, so its controls can always be found */
  W.koshLayout.addTestSection = function(node){ testNodes.push(node); if (!node.parentNode) holder.appendChild(node); };
  function headButtons(head){
    var fb = null, en = null;
    head.querySelectorAll('button.rs-mini').forEach(function(b){ if (b.closest('.gg-menu')) return; var t = b.textContent.trim(); if (b.getAttribute('data-gg-role') === 'fb' || /^Feedback$/i.test(t) || /rsFeedback/.test(b.getAttribute('onclick') || '')){   /* round 7: found by what it does, not by its English word (it stayed visible in Hindi and Gujarati) */ fb = b; b.setAttribute('data-gg-role', 'fb'); } else if (b.id === 'rsFullBtn'){ en = b; } });
    return { fb:fb, en:en };
  }
  /* round 7 (24 Oct 2026): one "Vishay overview" row with an arrow (closed each time the menu opens); Options, Suggested and
     Conversations are rows of this menu and each opens its own panel; Enlarge and + (new conversation) are icons in the top row */
  function groupNode(label, rows){
    var g = el('div', 'gg-menu-group'), h = btn('gg-menu-item gg-menu-grouphead', '<span>' + label + '</span><span class="gg-menu-arrow" aria-hidden="true">▸</span>');
    h.setAttribute('role', 'menuitem'); h.setAttribute('aria-expanded', 'false'); h.setAttribute('aria-haspopup', 'true');
    var sub = el('div', 'gg-menu-sub'); sub.hidden = true; sub.setAttribute('role', 'group');
    rows.forEach(function(r){ var b = btn('gg-menu-item gg-menu-subitem', r.label); b.setAttribute('role', 'menuitem'); b.onclick = function(e){ e.stopPropagation(); closeAll(null); r.run(); }; sub.appendChild(b); });
    h.onclick = function(e){ e.stopPropagation(); var open = sub.hidden; sub.hidden = !open; h.setAttribute('aria-expanded', open ? 'true' : 'false'); h.querySelector('.gg-menu-arrow').textContent = open ? '▾' : '▸'; };
    g.appendChild(h); g.appendChild(sub); return g;
  }
  function openPanel(which){
    var side = D.getElementById('aiSide'); if (!W.koshPlus || !koshPlus.openDrawer) return;
    if (side && side.classList.contains('open') && side.getAttribute('data-panel') === which) koshPlus.closeDrawer(); else koshPlus.openDrawer(which);
  }
  function headItems(){
    var head = D.querySelector('.ai-head .rs-head'), hb = head ? headButtons(head) : {};
    var vs = (W.KOSH_NAMES && KOSH_NAMES.vishay || []).slice().sort(function(a, b){ return a.v - b.v; });
    /* v44.7 A4c: the Vishay name the reader sees (the one display-name override, gg-arrange.js) */
    var rows = vs.map(function(x){ return { label:'Vishay ' + x.v + ' · <span class="dev">' + (W.ggVishayShow ? W.ggVishayShow(x.show) : x.show) + '</span>', run:function(){ ask('Vishay ' + x.v); } }; });
    rows.push({ label:'All Vishays', run:function(){ ask('all vishays'); } });
    var items = [{ node:groupNode('Vishay overview', rows) }, { sep:true }];
    items.push({ label:'Display', run:function(){ openPanel('display'); } });   /* round 12: Options is now two panels */
    items.push({ label:'Researcher tools', run:function(){ openPanel('researcher'); } });
    items.push({ label:'Suggested', run:function(){ openPanel('suggested'); } });
    items.push({ label:'Conversations', run:function(){ openPanel('convs'); } });
    items.push({ sep:true });
    items.push({ label:'Feedback', run:function(){ if (hb.fb) hb.fb.click(); else if (W.openModal) openModal('rsFeedback'); } });
    testNodes.forEach(function(n){ items.push({ sep:true }); items.push({ node:n }); });
    return items;
  }
  /* the two icon buttons beside ⋯: + (new conversation) and Enlarge */
  function newConversation(){
    var list = []; try { list = JSON.parse(LSget('gg.chats') || '[]'); } catch(e){}
    var id = LSget('gg.chatCur'), c = list.filter(function(x){ return x.id === id; })[0], ta = D.getElementById('aiIn');
    /* an empty conversation is reused, not stacked */
    if (c && !(c.msgs && c.msgs.length) && !D.querySelector('#aiMsgs .m.me')){ if (ta) ta.focus(); toastMsg('This is already a new conversation'); return; }
    if (W.koshResearch && koshResearch.newChat) koshResearch.newChat();
    if (ta) ta.focus();
  }
  function paintEnlarge(b){
    var full = D.body.classList.contains('ai-full'), t = full ? 'Exit full screen' : 'Enlarge';
    var tt = (W.ggI18n && ggI18n.t) ? ggI18n.t(t) : t;   /* the tooltip in the page language */
    b.textContent = full ? '⤡' : '⤢'; b.setAttribute('aria-label', tt); b.title = tt; b.setAttribute('aria-pressed', full ? 'true' : 'false');
  }
  function foldHead(){
    var head = D.querySelector('.ai-head .rs-head'); if (!head) return;
    var hb = headButtons(head);
    if (hb.fb) hb.fb.hidden = true;
    if (hb.en) hb.en.hidden = true;
    if (head.querySelector('.rs-dots')) return;
    var dots = btn('rs-mini rs-dots', '⋯', 'More: Vishay overview, Display, Researcher tools, Suggested, Conversations, Feedback'); dots.setAttribute('aria-label', 'More');
    var plus = btn('rs-mini rs-icon rs-newchat', '+', 'New conversation'); plus.setAttribute('aria-label', 'New conversation'); plus.onclick = function(){ newConversation(); };
    var enl = btn('rs-mini rs-icon rs-enlarge', '\u2922', 'Enlarge');
    enl.onclick = function(){ if (hb.en) hb.en.click(); else if (W.koshResearch && koshResearch.toggleFull) koshResearch.toggleFull(); setTimeout(function(){ paintEnlarge(enl); }, 30); };
    paintEnlarge(enl); W.addEventListener('gg-lang', function(){ setTimeout(function(){ paintEnlarge(enl); }, 30); });
    new MutationObserver(function(){ paintEnlarge(enl); }).observe(D.body, { attributes:true, attributeFilter:['class'] });
    var m = menu(dots, headItems, dropDown);
    m.api.onclose = function(){ testNodes.forEach(function(n){ holder.appendChild(n); }); };   /* back to the hidden holder */
    head.appendChild(plus); head.appendChild(enl);
    head.appendChild(m);
  }
  foldHead();
  new MutationObserver(function(){ foldHead(); }).observe(D.querySelector('.ai-box') || D.body, { childList:true, subtree:true });

  /* ---------- follow-up questions: On / Off in Options, folded behind an arrow ---------- */
  function followOn(){ return LSget('gg.followups') !== 'off'; }
  function paintFollow(){ D.documentElement.classList.toggle('gg-nofollow', !followOn()); }
  paintFollow();
  function mountFollowOpt(){
    var opts = D.querySelector('.rs-opts'); if (!opts || opts.querySelector('.rs-follow-opt')) return;
    var blk = el('div', 'rs-blk rs-follow-opt', '<span class="rs-lbl">Show follow-up questions from the Kosh</span><div class="rs-chips" role="group"></div>');
    var chips = blk.querySelector('.rs-chips');
    [['on', 'On'], ['off', 'Off']].forEach(function(p){
      var b = btn('rs-chip', p[1]); b.setAttribute('data-f', p[0]);
      b.onclick = function(){ LSset('gg.followups', p[0]); paintFollow(); paintChips(); };
      chips.appendChild(b);
    });
    function paintChips(){ var on = followOn(); chips.querySelectorAll('button').forEach(function(b){ var x = (b.getAttribute('data-f') === 'on') === on; b.classList.toggle('on', x); b.setAttribute('aria-pressed', x ? 'true' : 'false'); }); }
    paintChips();
    opts.appendChild(blk);
    mountMoreOpts(opts);
  }
  function chipRow(cls, label, pairs, get, set){
    var blk = el('div', 'rs-blk ' + cls, '<span class="rs-lbl">' + label + '</span><div class="rs-chips" role="group"></div>'), row = blk.querySelector('.rs-chips');
    pairs.forEach(function(p){ var b = btn('rs-chip', p[1]); b.setAttribute('data-v', p[0]); if (p[2]) b.setAttribute('data-no-i18n', ''); b.onclick = function(){ set(p[0]); paint(); }; row.appendChild(b); });
    function paint(){ var cur = get(); row.querySelectorAll('button').forEach(function(b){ var on = b.getAttribute('data-v') === cur; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    paint(); blk.paint = paint; return blk;
  }
  function mountMoreOpts(opts){
    if (opts.querySelector('.rs-lang-opt')) return;
    /* the interface language (the header switch is gone) */
    var lang = chipRow('rs-lang-opt', 'Interface language', Object.keys((W.ggI18n && ggI18n.LANGS) || { en:'English' }).map(function(k){ return [k, ggI18n.LANGS[k], 1]; }),
      function(){ return (W.ggI18n && ggI18n.lang()) || 'en'; }, function(v){ if (W.ggI18n) ggI18n.setLang(v); });
    W.addEventListener('gg-lang', function(){ lang.paint(); });
    opts.insertBefore(lang, opts.firstChild);
    /* brief research notes: v44 - no "save every answer automatically" switch; a brief is saved from an answer's More menu */
    var full = chipRow('rs-brief-full', 'Include the whole passage in saved cards', [['on', 'On'], ['off', 'Off']],
      function(){ return LSget('gg.brief.full') === 'on' ? 'on' : 'off'; }, function(v){ LSset('gg.brief.full', v); });
    var acts = el('div', 'rs-blk rs-brief-acts');
    var bNew = btn('rs-mini', 'Start a new notes set'); bNew.onclick = function(){ if (W.ggTools && ggTools.briefNewSet) ggTools.briefNewSet(); };
    var bOpen = btn('rs-mini', 'Open research notes'); bOpen.onclick = function(){ if (W.ggTools && ggTools.notesOpen) ggTools.notesOpen(); };
    acts.appendChild(bNew); acts.appendChild(bOpen);
    opts.appendChild(full); opts.appendChild(acts);
  }
  if (typeof W.buildSuggestions === 'function'){ var _bs = W.buildSuggestions; W.buildSuggestions = function(){ var r = _bs.apply(this, arguments); mountFollowOpt(); return r; }; }
  mountFollowOpt(); setTimeout(mountFollowOpt, 800); setTimeout(mountFollowOpt, 2500);
  D.addEventListener('click', function(){ setTimeout(mountFollowOpt, 50); }, true);
  function tidyFollow(f){
    f.setAttribute('data-tidy', '1');
    var lab = f.querySelector('.m-follow-l'), chips = Array.prototype.slice.call(f.querySelectorAll('.m-fq'));
    var wrap = el('div', 'm-follow-chips'); wrap.hidden = true; chips.forEach(function(c){ wrap.appendChild(c); });
    var tog = btn('m-fold m-follow-tog', '<span class="m-follow-t">Follow-up questions</span> <span class="m-follow-a" aria-hidden="true">▸</span>');
    tog.setAttribute('aria-expanded', 'false');
    tog.onclick = function(){ var open = wrap.hidden; wrap.hidden = !open; tog.setAttribute('aria-expanded', open ? 'true' : 'false'); tog.querySelector('.m-follow-a').textContent = open ? '▾' : '▸'; };
    if (lab) lab.parentNode.replaceChild(tog, lab); else f.insertBefore(tog, f.firstChild);
    f.appendChild(wrap);
    f.classList.remove('folded');
  }

  /* ---------- under each answer ---------- */
  function moreItems(box){
    var items = [], detail = box.querySelector(':scope > .m-detail button');
    if (detail) items.push({ label:'Explain in more detail', disabled: !!(S.run || detail.disabled), run:function(){ detail.click(); } });
    var tools = box.querySelector(':scope > .m-tools');
    if (tools) Array.prototype.forEach.call(tools.querySelectorAll('.m-tool'), function(b){
      /* by structure, not wording (labels are translated): skip the Copy button (it lives in the toolbar), the old "More"
         button of kosh-plus (its menu's own items are taken), and anything already inside one of our menus */
      if (b.classList.contains('m-copy') || (b.closest('.m-more') && !b.closest('.m-more-menu')) || b.closest('.gg-menu')) return;
      items.push({ label:b.innerHTML, run:function(){ b.click(); } });
    });
    if (W.ggV44 && ggV44.moreItems) items = items.concat(ggV44.moreItems(box));   /* v44: Save as brief (+ Beyond tick-box), Report a wrong answer */
    return items;
  }
  function tidy(box){
    var caut = box.querySelector(':scope > .m-caution'); if (caut) caut.remove();   /* said once, under the input */
    var tools = box.querySelector(':scope > .m-tools'), detail = box.querySelector(':scope > .m-detail');
    if (detail) detail.hidden = true;   /* its button is pressed from the More menu */
    if (tools) tools.hidden = true;     /* the original buttons stay in the page; the More menu presses them */
    if ((tools || detail) && !box.querySelector(':scope > .m-row')){
      var row = el('div', 'm-row');
      var cites = box.querySelector(':scope > .m-cites:not(.m-choose):not(.m-ov-list)');
      if (cites){ Array.prototype.slice.call(cites.children).forEach(function(c){ row.appendChild(c); }); cites.remove(); }
      if (tools){   /* the one copy control: an icon in this row (22 Oct 2026) */
        var cp = btn('m-tool m-copy-ico', '⎘', (W.ggI18n && ggI18n.t) ? ggI18n.t('Copy answer') : 'Copy answer'); cp.setAttribute('aria-label', cp.title);
        cp.onclick = function(e){ e.stopPropagation(); copyAnswer(box); };
        row.appendChild(cp);
      }
      var more = btn('m-tool m-more-btn', 'More ▾', 'Explain in more detail, save, cite, simplify or regenerate this answer');
      var right = el('span', 'm-right'); right.appendChild(menu(more, function(){ return moreItems(box); }, placeNear));
      row.appendChild(right);
      var follow = box.querySelector(':scope > .m-follow');
      if (follow) box.insertBefore(row, follow); else box.appendChild(row);
    }
    var f = box.querySelector(':scope > .m-follow'); if (f && !f.getAttribute('data-tidy')) tidyFollow(f);
    var fold = box.querySelector(':scope > .m-fold:not(.m-follow-tog)'); if (fold) fold.remove();   /* the older fold button, now replaced by the arrow */
  }
  /* the More menu opens below its button; when the answer area has no room below, the area scrolls to make room; if it
     still does not fit, it opens on the side with more room and scrolls inside itself */
  function placeNear(b, button){
    b.style.left = 'auto'; b.style.right = '0'; b.style.maxHeight = ''; b.style.overflowY = '';
    var msgs = D.getElementById('aiMsgs'); if (!msgs) return;
    var h = b.offsetHeight, mr = msgs.getBoundingClientRect(), br = button.getBoundingClientRect();
    var below = mr.bottom - br.bottom - 8;
    if (h > below){ var room = msgs.scrollHeight - msgs.clientHeight - msgs.scrollTop; msgs.scrollTop += Math.min(room, h - below + 8); br = button.getBoundingClientRect(); below = mr.bottom - br.bottom - 8; }
    var above = br.top - mr.top - 8;
    if (h <= below || below >= above){ b.style.bottom = 'auto'; b.style.top = 'calc(100% + 4px)'; if (h > below){ b.style.maxHeight = Math.max(120, below) + 'px'; b.style.overflowY = 'auto'; } }
    else { b.style.top = 'auto'; b.style.bottom = 'calc(100% + 4px)'; if (h > above){ b.style.maxHeight = Math.max(120, above) + 'px'; b.style.overflowY = 'auto'; } }
  }
  function tidyAll(){ D.querySelectorAll('#aiMsgs .m.ai').forEach(tidy); }

  /* ---------- brief research notes (22 Oct 2026): every completed answer saved as one note entry ----------
     the question as typed, date and time, the page and level, the sub-subject, the स्वरूप cards as shown (text, granth,
     position; the whole passage when that setting is On), every point of the answer, and "From the Kosh" with the labels.
     Stopped, failed and no-answer replies are saved too, marked as such. Kept in Research notes (gg-tools.js). */
  var LVNAME = { min:'Min', moderate:'Moderate', max:'Max' };
  function pageLabel(){ var v = (typeof pageVishay === 'function') ? pageVishay() : null; return v ? 'Vishay ' + v + ' page (' + ((typeof vishayShow === 'function' && vishayShow(v)) || '') + ')' : 'All subjects page'; }
  function cardsFor(box){
    var host = D.getElementById('aiMsgs'); if (!host) return null;
    var n = box ? box.previousElementSibling : host.lastElementChild;
    while (n){ if (n.classList && n.classList.contains('me')) return null; if (n.classList && n.classList.contains('m-cards')) return n; n = n.previousElementSibling; }
    return null;
  }
  /* v44 (13 Nov 2026): a brief is saved only when the reader asks - "Save as brief" in the answer's More menu (gg-v44.js).
     Every finished answer keeps what a brief needs on its own box (box.__ggBriefO); nothing is written until the reader
     saves. Only the test-only question runner still saves every answer (ggBrief.on() is true only while it runs, round7.js).
     A v44 brief also holds the knowledge mode (know, mode) and each point with its own proof lines and granth (pp). The
     Beyond part goes in only when the tick-box is ticked, marked checked:false ("not checked"); otherwise beyondLeftOut
     says it was shown but left out. The v43 fields stay as they were, so v43 briefs and exports read the same. */
  var KNOW = { kosh:'Kosh only', wider:'Kosh + AI general knowledge', web:'Kosh + web lookup (approved sites first)' };
  function briefEntry(o, withBeyond){
    var full = LSget('gg.brief.full') === 'on', t = o.t || null, box = o.box || null;
    var noAI = o.status === 'overview' || (!t && o.status === 'no answer' && !o.beyond && !(o.route && o.route.called));
    var hasBeyond = !!(o.beyond && (o.beyond.text || o.beyond.error));
    var e = { q:o.q || '', at:new Date().toISOString(), status:o.status || 'answered', message:o.message || '', page:pageLabel(),
              level: noAI ? 'no AI call (built by the page)' : (LVNAME[o.level] || o.level || ''), more:!!o.more,
              no:t ? t.no : '', dev:t ? t.dev : '', v:t ? t.v : '', vishay:t ? (t.vishay || '') : '', cards:[], points:[], whys:[], proofs:[],
              /* round 9 */ direct:o.direct || '', differs:o.differs || '', gaps:o.gaps || '', fit:o.fit || '', tokens:o.tokens || null, cost:(o.cost == null ? null : o.cost), secs:o.secs || null,
              beyond: (withBeyond && o.beyond) ? { mode:o.beyond.mode, text:o.beyond.text || '', sources:(o.beyond.sources || []).slice(0, 10).map(function(s){ return { url:s.url, title:s.title, host:s.host || '', type:s.type || '', n:s.n || 0, approved:!!s.approved, tier:(s.ap && s.ap.tier) || '', tradition:(s.ap && s.ap.tradition) || '', use:(s.ap && s.ap.use) || '' }; }), error:o.beyond.error || '', noSource:!!o.beyond.noSource, refused:o.beyond.refused || '', terms:o.beyond.terms || [],
                                 /* round 11 */ pass:o.beyond.pass || '', passes:o.beyond.passes || 0, approvedKept:o.beyond.approvedKept || 0, verify:(o.beyond.verify || []).slice(0, 6),
                                 /* v44 */ checked:false } : null,
              /* round 10 */ how:o.how || '', refused:o.refused || '', audience:o.audience || '', example:o.example || '', dropped:(o.dropped || []).slice(0, 12),
              route: o.route ? { how:o.route.how || '', subs:(o.route.subs || []).slice(), scope:o.route.scope || '', respect:o.route.respect || '', terms:(o.route.terms || []).slice(0, 6), called:!!o.route.called, tokens:o.route.tokens || null, cost:(o.route.cost == null ? null : o.route.cost), en:(o.route.en || []).slice(0, 5), error:o.route.error || '' } : null,
              /* v44 */ know:o.know || '', mode:KNOW[o.know] || '', beyondLeftOut: hasBeyond && !withBeyond, pp:[] };
    var cb = (t && !o.more) ? cardsFor(box) : null;
    if (cb){
      Array.prototype.forEach.call(cb.querySelectorAll('.shloka'), function(c){
        var all = c.querySelector('.gg-fold-all'), part = c.querySelector('.gg-fold-part'), single = c.querySelector('.sh-q');
        var shownEl = (all && !all.hidden) ? all : (part || single), shown = shownEl ? shownEl.textContent.replace(/^“|”$/g, '').trim() : '';
        var tt = (typeof byNo === 'function') ? byNo(c.getAttribute('data-no')) : null, s = tt && tt.sc ? tt.sc[+c.getAttribute('data-i')] : null;
        var card = { type:((c.querySelector('.sh-type') || {}).textContent || '').trim(), text:shown, granth:((c.querySelector('.sh-addr') || {}).textContent || '').trim(),
                     pos:((c.querySelector('.sh-pos') || {}).textContent || '').trim(), no:c.getAttribute('data-no') || '', letters: s ? s.s.length : shown.length };
        if (full && s) card.full = s.s;
        e.cards.push(card);
      });
    }
    (o.points || []).forEach(function(p){
      e.points.push(p.text); e.whys.push(p.why || '');   /* round 11 */
      var mine = [];   /* v44: this point's own proof lines, with their granth label */
      (p.proofs || []).forEach(function(x){
        var lab = x.kind === 'parichay' ? 'परिचय — the institute’s description of this sub-subject' : x.label;
        mine.push({ quote:x.quote, label:lab, kind:x.kind || 'passage' });
        if (e.proofs.some(function(y){ return y.quote === x.quote; })) return;
        e.proofs.push({ quote:x.quote, label:lab, kind:x.kind || 'passage' });
      });
      e.pp.push({ text:p.text, why:p.why || '', proofs:mine });
    });
    e.proofs.sort(function(a, b){ return (a.kind === 'parichay' ? 0 : 1) - (b.kind === 'parichay' ? 0 : 1); });
    if (o.status === 'overview' && box){
      Array.prototype.forEach.call(box.querySelectorAll('.m-ov-group'), function(g){
        var names = Array.prototype.filter.call(g.querySelectorAll('.m-cite'), function(x){ return !x.classList.contains('m-ov-all'); }).map(function(x){ return x.textContent.replace(/\s+/g, ' ').trim(); });
        e.points.push(g.querySelector('.m-ov-head').textContent.trim() + ': ' + names.join('; '));
      });
    }
    return e;
  }
  function saveEntry(e, box){
    return ggTools.briefSave(e).then(function(id){
      if (!id) return null;
      if (box){ box.setAttribute('data-brief-id', id); if (!box.querySelector('.m-brief-note')){ var nt = el('p', 'm-verify m-brief-note', 'Saved to notes'); box.appendChild(nt); } }
      else toastMsg('Saved to notes');
      return id;
    }, function(){ toastMsg('This answer could not be saved to your brief notes. Export your notes so nothing is lost.', { ms:9000 }); return null; });
  }
  W.ggBriefDone = function(o){
    o.know = W.ggKnow ? ggKnow.get() : 'kosh';   /* the knowledge mode this answer was made in */
    if (o.box) o.box.__ggBriefO = o;
    if (!(W.ggBrief && ggBrief.on()) || !W.ggTools || !ggTools.briefSave) return;
    saveEntry(briefEntry(o, true), o.box || null);
  };
  /* "Save as brief" (gg-v44.js): withBeyond = the tick-box "Include Beyond the Kosh (not checked)" */
  W.ggBriefSave = function(box, withBeyond){
    var o = box && box.__ggBriefO;
    if (!o || !W.ggTools || !ggTools.briefSave){ toastMsg('The answer is still being prepared. Save it when it is complete.'); return; }
    var open = function(){ if (ggTools.notesOpen) ggTools.notesOpen(); };
    if (box.getAttribute('data-brief-id')){ toastMsg('This answer is already saved as a brief', { action:{ label:'View', fn:open } }); return; }
    saveEntry(briefEntry(o, !!withBeyond), box).then(function(id){ if (id) toastMsg('Saved as a brief in Research notes', { ms:5000, action:{ label:'View', fn:open } }); });
  };
  new MutationObserver(function(){ tidyAll(); }).observe(D.getElementById('aiMsgs'), { childList:true, subtree:true });
  tidyAll();
  W.koshLayout.tidy = tidyAll; W.koshLayout.foldHead = foldHead; W.koshLayout.level = getLevel;
})();
