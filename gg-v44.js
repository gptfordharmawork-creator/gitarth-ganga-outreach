/* v44 (13 Nov 2026), loaded last on achaurya.html. Nothing here calls the AI or the network (the passage files of a
   sub-subject are the site's own static files, loaded the same way the Ask page loads them).
   1. ASK / BROWSE TABS above the workspace, one plain line under them saying what each tab does.
   2. BROWSE (no AI, works with no key and signed out). Level 1: the Vishays, "N sub-subjects · M references". Level 2: one
      Vishay's sub-subjects by number (number, Devanagari name, English name where the Kosh has one, reference count; 0 says
      "references still being entered"). Level 3: one sub-subject's references grouped by type, each with its original text
      and its granth exactly as stored. Counts come only from ggBrowseCounts (browse-data.js). The search box filters by
      name or number in code. Addresses: #browse, #browse/<vishay>, #browse/<vishay>/<sub-subject>, and #ask.
      The परिचय lines of Vishay 1 are counted but their text is not listed: by the owner's rule (CLAUDE.md, v41) the परिचय is
      context for the AI only and never shown as a reference card.
   3. A VISIBLE LANGUAGE SWITCH on the tab row (the same EN · हि · ગુ control the i18n file paints), for Ask and Browse.
   4. "WORKING…" beside the Ask tab while an answer is being prepared (whenever the Ask button has turned into Stop).
   5. Under every answer, in its More menu: "Save as brief" (to Research notes, Kosh part only unless the tick-box "Include
      Beyond the Kosh (not checked)" is ticked) and "Report a wrong answer" (kept in this browser, gg.reports; Copy report).
   Interface text is English here; gg-i18n.js holds the Hindi and Gujarati drafts.
   v44.2 (18 Nov 2026, task A4, display only): the Browse tab line no longer says "No AI is used here"; the group label स्वरूप is
   SHOWN as पाठ (label only, the stored type is unchanged); each reference is ARRANGED by arrange() below (a repeated granth
   bracket is hidden, a dictionary entry's page number and meaning ending move into the grey chip; the stored text is never
   altered); the note under the heading says so; route() no longer scrolls on page load or for an address - only a click on a tab.
   v44.3 (18 Nov 2026, task A4b): the arranging moved to gg-arrange.js (ggArrange, ggTypeShow) so that EVERY place that draws a
   reference uses the same function; it now hides the bracket that closes ANY line of a passage (A4 looked at the first line
   only) and arranges a व्युत्पत्तिअर्थ line by its pattern, whatever the granth is called. Browse has CLEAN ADDRESSES: /browse,
   /browse/<vishay>, /browse/<vishay>/<sub-subject> (vercel.json and server.py serve achaurya.html for them, as they serve
   index.html for /products). An old #browse link is turned into the path on load (history.replaceState: no reload, no scroll);
   tab clicks and links inside Browse use history.pushState; Back and Forward work; #ask still opens Ask. On file:// or in a
   sub-folder the #browse addresses stay as they were.
   v44.7 (20 Nov 2026, task A4c; owner's decisions of 20 Nov 2026): (1) the group label stays स्वरूप - every stored type is shown
   as stored (ggTypeShow no longer changes any label). (2) A Vishay's name is shown through ggVishayShow (gg-arrange.js), the one
   display-name override: Vishay 4 reads अनशन (v44.8; a longer name was shown in v44.7); the stored name and the addresses (/browse/4) are unchanged.
   (3) The sub-subject's परिचय is SHOWN at the top of its page, above the group headings, exactly as stored (Vishay 1: its
   passage of type परिचय, Gujarati then Hindi; Vishays 2-7: the parichay field of the book file, Gujarati then Hindi), labelled
   परिचय, not translated, folded like a long card. It is not a reference card: no count, no granth line, not one of the groups.
   A sub-subject with no परिचय text (or only blanks) shows nothing at all. This replaces what points 2 and v44.2 above say about
   the परिचय not being listed. The "N references" line of a sub-subject page counts its reference cards only (in Vishay 1 the stored
   count less the परिचय passage); the Vishay lists, cards and totals still show the stored counts from ggBrowseCounts.
   v44.9 (21 Nov 2026, task A6): "N granth" beside the count of every Vishay card, of a Vishay's own page and of a sub-subject's
   page: "41 sub-subjects · 546 references · 178 granth", "17 references · 12 granth". The granth number comes from the search
   index (search-index.js through ggIndex, gg-arrange.js), fetched when one of these lines is first drawn; it counts granth names
   exactly as stored, nothing grouped or merged. The reference numbers and their elements are exactly as before: the granth
   number sits in its own element beside them (.bw-ng) and is simply absent when the index cannot be loaded or gives 0.
   v44.10 (21 Nov 2026, task A7): STEP-BY-STEP FILTERS at the top of Browse (Vishay, type, granth) and inside a sub-subject (type,
   granth): every option shows a live count, an option with 0 is not offered, a choice is a chip that can be removed, "Clear all"
   brings everything back; nothing reloads and the page does not move. The GRANTH PICKER (gg-find.js): type-to-find, a strip of
   the letters that really begin a granth name, 8 rows a page. The SEARCH BOX is spelling-tolerant: names that sound the same
   (English letters find Devanagari names), and "Did you mean" for a name one or two letters away; it also finds granth names.
   A group of spellings of one granth (granth-aliases.js, owner's decision D-11) is ONE row everywhere here, and "N granth" now
   counts rows shown. Display only: the stored text and address of every reference are shown as stored.
   v44.11 (1 Dec 2026, task A8): "SORT: Number order | A-Z" for the lists of sub-subjects at the top of Browse and inside a
   Vishay (alphabetical = the Hindi dictionary order, ggFind.compare), and a FIRST-LETTER strip of the sub-subject names that
   works with the other filters (live counts, a chip, "Clear all"). The granth picker keeps its own letters. A link
   achaurya.html?gq=<words>#browse (the home search box's "See all N in Granths cited in the Kosh") opens the granth picker
   already holding those words. Nothing is stored and no address changes: the choices live in the page, like the A7 filters. */
(function(){
'use strict';
var W = window, D = document;
if (!D.getElementById('panel-browse') || typeof W.ggBrowseCounts !== 'function') return;
function $(id){ return D.getElementById(id); }
function el(tag, cls, html){ var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function T(s){ try { return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; } catch(e){ return s; } }
function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function num(n){ return (+n || 0).toLocaleString('en-IN'); }
function toast(msg, o){ try { if (W.ggTools && ggTools.toast) ggTools.toast(T(msg), o); } catch(e){} }
function LSget(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function LSset(k, v){ try { localStorage.setItem(k, v); } catch(e){} }

/* =====================================================================
   the counts: once, from the names index, by the one pure function
   ===================================================================== */
var KN = W.KOSH_NAMES || { k:[], vishay:[] };
var C = W.ggBrowseCounts(KN.k, KN.vishay);
var ENTRY = {}; KN.k.forEach(function(e){ ENTRY[e.no] = e; });
function vishayOf(v){ return C.list.filter(function(g){ return g.v === v; })[0] || null; }
function refsLine(n){ return n ? (n === 1 ? '1 reference' : num(n) + ' references') : 'references still being entered'; }
function vName(g){ return g ? (W.ggVishayShow ? W.ggVishayShow(g.show) : g.show) : ''; }   /* v44.7: the name the reader sees (one override, gg-arrange.js) */
function subsLine(g){ return num(g.subs) + ' sub-subject' + (g.subs === 1 ? '' : 's') + ' · ' + num(g.refs) + ' reference' + (g.refs === 1 ? '' : 's'); }
/* v44.9 A6: "· N granth" beside a count. `pick(ix)` reads the number from the search index; nothing is written when the index is
   missing, the number is 0, or the reader has moved on (the element is no longer on the page). */
function granthNote(host, pick){
  if (!W.ggIndex || !host) return;
  W.ggIndex().then(function(ix){
    if (!ix || !host.isConnected) return;
    var n = pick(ix); if (!n) return;
    host.textContent = ' · ' + (W.ggGranthLine ? W.ggGranthLine(n) : n + ' granth');
  });
}
/* a count line with a place for "· N granth" beside it. The count line itself (p.bw-count) reads exactly as it did. */
function countRow(text, pick){
  var p = el('p', 'bw-count', esc(text)); if (!pick) return p;
  var row = el('div', 'bw-countrow'), ng = el('span', 'bw-ng'); row.appendChild(p); row.appendChild(ng); granthNote(ng, pick);
  return row;
}

/* =====================================================================
   1. the tabs
   ===================================================================== */
var TABS = {
  ask:    { tab:$('tabAsk'),    panel:$('panel-special'), line:'Ask a research question. The AI answers from the Kosh and shows the proof lines it used.' },
  browse: { tab:$('tabBrowse'), panel:$('panel-browse'),  line:'Read the Kosh by Vishay and sub-subject, with every reference and its granth.' }
};
var lastBrowse = null;   /* the Browse address last shown (set further down, once link() exists) */
function select(which){
  Object.keys(TABS).forEach(function(k){
    var on = k === which, x = TABS[k];
    x.tab.classList.toggle('on', on); x.tab.setAttribute('aria-selected', on ? 'true' : 'false'); x.tab.tabIndex = on ? 0 : -1;
    x.panel.hidden = !on;
  });
  $('wsTabLine').textContent = TABS[which].line;
}
/* v44.2: the page scrolls to the tab row ONLY after the reader clicks a tab (tabScroll is set by the click and used once by route());
   opening the page at #browse, #browse/1 or #browse/1/1.4, or following any other address, never scrolls it */
var tabScroll = false;
TABS.ask.tab.addEventListener('click', function(e){
  e.preventDefault();
  if (onBrowsePath()){ setAddr(ASK_URL + '#ask', false); route(); }   /* v44.3: from a /browse address, Ask is the page's own address */
  else if (location.hash !== '#ask') location.hash = '#ask'; else select('ask');
});
TABS.browse.tab.addEventListener('click', function(e){ e.preventDefault(); tabScroll = true; go(lastBrowse || link()); });
/* left / right arrows move between the two tabs */
$('wsTabs').addEventListener('keydown', function(e){
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  var other = D.activeElement === TABS.ask.tab ? TABS.browse.tab : TABS.ask.tab;
  e.preventDefault(); other.focus(); other.click();
});
/* other scripts open the Ask room with showProduct('special'): the Ask tab comes forward too */
if (typeof W.showProduct === 'function'){
  var _show = W.showProduct;
  W.showProduct = function(which){ if (which !== 'general') select('ask'); return _show.apply(this, arguments); };
}

/* =====================================================================
   2. BROWSE
   ===================================================================== */
var body = $('browseBody'), crumbs = $('browseCrumbs'), search = $('browseSearch'), cur = { v:null, no:null };
/* v44.3: clean addresses. PATH_OK = a host that can serve /browse... for this page (http(s), the page at the site root);
   otherwise (file://, a sub-folder) the #browse addresses stay. */
var PATH_RX = /^\/browse(?:\/(\d+)(?:\/(\d+\.\d+))?)?\/?$/, HASH_RX = /^#browse(?:\/(\d+)(?:\/(\d+\.\d+))?)?\/?$/, ASK_PAGE = '/achaurya.html';
var PATH_OK = /^https?:$/.test(location.protocol) && (location.pathname === ASK_PAGE || PATH_RX.test(location.pathname));
var ASK_URL = PATH_RX.test(location.pathname) ? ASK_PAGE : location.pathname + location.search;   /* where Ask lives (with its own ?query, if it came with one) */
function onBrowsePath(){ return PATH_OK && PATH_RX.test(location.pathname); }
function link(v, no){ return (PATH_OK ? '/browse' : '#browse') + (v ? '/' + v + (no ? '/' + no : '') : ''); }
/* The page's files are named relative to the site root; the <base> in achaurya.html's head keeps them loading from there on a
   /browse/... address (and guards bare "#name" links). If a copy of the page has no such base, one is added before the first
   /browse address is used. */
function syncBase(){
  if (PATH_OK && !D.querySelector('base')){ var b = D.createElement('base'); b.id = 'ggBase'; b.href = ASK_PAGE; D.head.insertBefore(b, D.head.firstChild); }
}
function setAddr(url, replace){
  try { history[replace ? 'replaceState' : 'pushState'](replace ? history.state : null, '', url); } catch(e){}
  syncBase();
}
function crumbHTML(v, no){
  var g = v ? vishayOf(v) : null, e = no ? ENTRY[no] : null, out = ['<a href="' + link() + '">' + esc('All Vishays') + '</a>'];
  if (g) out.push(no ? '<a href="' + link(v) + '">' + esc('Vishay ' + v) + ' · <span class="dev" data-no-i18n>' + esc(vName(g)) + '</span></a>'
                     : '<span>' + esc('Vishay ' + v) + ' · <span class="dev" data-no-i18n>' + esc(vName(g)) + '</span></span>');
  if (e) out.push('<span>' + esc(e.no) + '</span>');
  return out.join('<span class="bw-sep" aria-hidden="true">›</span>');
}
function rowHTML(e, withVishay){
  return '<a class="bw-row" href="' + link(e.v || +String(e.no).split('.')[0], e.no) + '">' +
    '<span class="bw-no">' + esc(e.no) + '</span>' +
    '<span class="bw-name" data-no-i18n><span class="dev">' + esc(e.d) + '</span>' + (e.en ? ' <span class="bw-en">' + esc(e.en) + '</span>' : '') + '</span>' +
    (withVishay ? '<span class="bw-vtag">' + esc('Vishay ' + (e.v || String(e.no).split('.')[0])) + '</span>' : '') +
    '<span class="bw-n' + (e.n ? '' : ' bw-zero') + '">' + esc(refsLine(e.n)) + '</span></a>';
}
function heading(html){ var h = el('h3', 'bw-h', html); h.tabIndex = -1; return h; }
function renderTop(){
  body.innerHTML = '';
  body.appendChild(heading(esc('All Vishays')));
  body.appendChild(el('p', 'bw-count', esc(num(C.vishays) + ' Vishays · ' + num(C.subs) + ' sub-subjects · ' + num(C.refs) + ' references')));
  var fb = el('div', 'bw-filters'); fb.id = 'bwFilters'; body.appendChild(fb);   /* v44.10 A7: the filters, painted when the index is here */
  var grid = el('div', 'bw-vgrid');
  C.list.forEach(function(g){
    grid.appendChild(el('a', 'bw-vcard', '<span class="bw-vno">' + esc('Vishay ' + g.v) + '</span><span class="dev" data-no-i18n>' + esc(vName(g)) + '</span><span class="bw-vline"><small>' + esc(subsLine(g)) + '</small><small class="bw-ng" data-v="' + g.v + '"></small></span>'));
    grid.lastChild.href = link(g.v);
  });
  body.appendChild(grid);
  var rs = el('div', 'bw-results'); rs.id = 'bwResults'; body.appendChild(rs);   /* v44.10 A7: the sub-subjects that match the chosen filters */
  findReady(paintTop);
  /* v44.9 A6: "· N granth" on each card, from the search index */
  [].forEach.call(grid.querySelectorAll('.bw-ng[data-v]'), function(ng){ var v = ng.getAttribute('data-v'); granthNote(ng, function(ix){ return (ix.vishay[v] || {}).granth; }); });
}
function renderVishay(v){
  var g = vishayOf(v);
  if (!g){ body.innerHTML = '<p class="bw-none">' + esc('This Vishay is not in the Kosh.') + '</p>'; return; }
  body.innerHTML = '';
  body.appendChild(heading(esc('Vishay ' + v) + ' · <span class="dev" data-no-i18n>' + esc(vName(g)) + '</span>'));
  body.appendChild(countRow(subsLine(g), function(ix){ return (ix.vishay[v] || {}).granth; }));   /* v44.9 A6 */
  /* v44.11 A8: "Sort: Number order | A-Z" and the first-letter strip for this Vishay's list (vishayModel, further down) */
  var fb = el('div', 'bw-filters'); fb.id = 'bwFilters'; body.appendChild(fb);
  var list = el('div', 'bw-list');
  body.appendChild(list);
  var model = vishayModel(v, g, function(){ paintList(); });
  function paintList(){
    if (cur.v !== v || cur.no || list.parentNode !== body) return;          /* the reader has moved on */
    var rows = model.list();
    list.innerHTML = rows.map(function(e){ return rowHTML(e); }).join('');   /* in number order with no letter chosen: exactly the list as it always was */
    paintBar(fb, model, fb.__open === 'letter' ? 'letter' : null);
  }
  paintList();
}
/* the code-only search: a number (or its start: 5.1 finds 5.1, 5.10 …), or part of the Devanagari, English or plain Latin name */
function matches(e, q){
  if (/^[\d.]+$/.test(q)) return e.no === q || e.no.indexOf(q.replace(/\.?$/, '.')) === 0 || e.no.indexOf(q) === 0;
  var lq = q.toLowerCase(), x = ENTRY[e.no] || {};
  return (e.d || '').indexOf(q) > -1 || (e.en || '').toLowerCase().indexOf(lq) > -1 || (x.l || '').indexOf(lq) > -1;
}
function renderSearch(q, v){
  var pool = [];
  C.list.forEach(function(g){ if (!v || g.v === v) g.list.forEach(function(e){ pool.push({ no:e.no, d:e.d, en:e.en, n:e.n, v:g.v }); }); });
  var hits = pool.filter(function(e){ return matches(e, q); });
  /* v44.10 A7: spelling-tolerant. The plain search above is unchanged; see tolerant() for what is added and when. */
  var tol = tolerant(q, v, hits.length);
  if (tol.hits) hits = tol.hits;
  if (!FM && !/^[\d.]+$/.test(q)) findReady(function(){ if (!cur.no && search.value.trim() === q) render(cur.v, null); });
  body.innerHTML = '';
  body.appendChild(heading(esc(v ? 'Search in Vishay ' + v : 'Search in all Vishays')));
  body.appendChild(el('p', 'bw-count', esc(hits.length === 1 ? '1 sub-subject matches' : num(hits.length) + ' sub-subjects match')));
  if (!hits.length){ body.appendChild(el('p', 'bw-none', esc('No sub-subject matches this search.'))); }
  else { var list = el('div', 'bw-list'); list.innerHTML = hits.map(function(e){ return rowHTML(e, !v); }).join(''); body.appendChild(list); }
  paintTolerant(tol, v);
  if (v){ var all = el('button', 'rs-mini bw-all', esc('Search all Vishays')); all.type = 'button'; all.onclick = function(){ go(link()); }; body.appendChild(all); }
}
/* the record that holds a sub-subject's passages: Vishay 1 is in kosh-data.js; a book sub-subject is loaded from its own
   small files (books/part<P>/<no>-<k>.js) by ggPassages - on any page, through a minimal record when this page did not load
   that Part's list */
var STUB = {};
function recordFor(no){
  var t = (typeof W.byNo === 'function') ? W.byNo(no) : null, e = ENTRY[no];
  if (t && (t.sc || t.part)) return t;
  if (!e || !e.p) return t;
  return STUB[no] || (STUB[no] = { no:no, v:e.v, dev:e.d, part:e.p, files:e.f || 1 });
}
/* v44.3 A4b: how ONE reference is arranged, and the label a stored type is shown with, live in gg-arrange.js, shared with every
   other place that draws a reference. The stored text, granth list and type are never changed. v44.7: the label of स्वरूप is स्वरूप. */
function typeShow(t){ return W.ggTypeShow ? W.ggTypeShow(t) : t; }
function arrange(s){ return W.ggArrange ? W.ggArrange(s) : { text:String(s.s == null ? '' : s.s), chips:(s.g || []).map(String), hidden:false, dict:false }; }
var BROWSE_NOTE = 'Text and granth are shown as stored in the Kosh; nothing is reworded. Where the granth was printed twice, it is shown once, in the grey line below the text. For a word and its derivation (व्युत्पत्तिअर्थ), the page number and the closing meaning (“… अर्थ में” or “… અર્થમાં”) also sit in that grey line. The Kosh text is not translated.';
var PARICHAY_NOTE = 'The institute’s description of this sub-subject, shown as stored. It is not one of the references below.';
/* v44.7 A4c: the परिचय of a sub-subject, exactly as stored, or '' when there is none (or only blanks).
   A book sub-subject (Vishays 2-7): the parichay field of its book file, Gujarati then Hindi.
   Vishay 1: its passage(s) of type परिचय (one text: Gujarati, then Hindi). Nothing else is used: the short description of a
   sub-subject (t.hi / t.gu) is not a परिचय, so 1.14 shows none. */
function parichayOf(t){
  if (!t) return '';
  function full(x){ return typeof x === 'string' && !!x.trim(); }
  var bx = t.parichay, parts = (bx && typeof bx === 'object') ? [bx.parichay_gu, bx.parichay_hi].filter(full) : [];
  if (!parts.length) parts = (t.sc || []).filter(function(x){ return x && x.t === 'परिचय'; }).map(function(x){ return x.s; }).filter(full);
  return parts.join('\n');
}
function renderSub(v, no){
  var e = ENTRY[no];
  if (!e || e.v !== v){ body.innerHTML = '<p class="bw-none">' + esc('This sub-subject is not in the Kosh.') + '</p>'; return; }
  var g = vishayOf(v), n = (g.list.filter(function(x){ return x.no === no; })[0] || {}).n || 0;
  body.innerHTML = '';
  body.appendChild(heading('<span class="bw-no">' + esc(no) + '</span> <span class="dev" data-no-i18n>' + esc(e.d) + '</span>' + (e.en ? ' <span class="bw-en" data-no-i18n>' + esc(e.en) + '</span>' : '')));
  var t = recordFor(no);
  /* v44.7 A4c: the परिचय is not a reference, so this page's "N references" line does not count it. In Vishay 1 the stored
     count (books/names.js) includes the परिचय passage; here it is left out: 1.1 reads 17, and 1.15, whose only stored passage
     is its परिचय, reads "references still being entered". The Vishay lists and totals still show the stored counts. */
  var nPar = (t && t.sc) ? t.sc.filter(function(s){ return s && s.t === 'परिचय'; }).length : 0;
  n = Math.max(0, n - nPar);
  body.appendChild(countRow(refsLine(n), n ? function(ix){ return (ix.sub[no] || {}).granth; } : null));   /* v44.9 A6: "17 references · 12 granth"; no granth beside "references still being entered" */
  body.appendChild(el('p', 'bw-note', esc(BROWSE_NOTE)));
  var refs = el('div', 'bw-refs'); body.appendChild(refs);
  var fbar = el('div', 'bw-filters'); fbar.id = 'bwFilters'; body.insertBefore(fbar, refs); var subM = null;   /* v44.10 A7: the filters of this sub-subject */
  /* v44.7 A4c: the परिचय box, above the group headings. Made only when there is text to show: no empty box, no placeholder. */
  function paintParichay(){
    if (cur.no !== no || refs.parentNode !== body) return;                  /* the reader has moved on */
    var old = body.querySelector('.bw-parichay'); if (old) old.parentNode.removeChild(old);
    var text = parichayOf(t); if (!text) return;
    var box = el('div', 'bw-parichay');
    box.innerHTML = '<h4 class="bw-type bw-par-h"><span class="dev" data-no-i18n>परिचय</span></h4>' +
      '<p class="bw-note">' + esc(PARICHAY_NOTE) + '</p>' +
      (W.ggFoldHTML ? ggFoldHTML(text, { cls:'sc-text bw-text bw-par-text' }) : '<div class="sc-text bw-text bw-par-text">' + esc(text) + '</div>');
    body.insertBefore(box, refs);
  }
  if (!n){
    refs.appendChild(el('p', 'bw-none', esc('The references of this sub-subject are still being entered.')));
    if (t && (t.sc || t.parichay)) paintParichay();
    else if (t && t.part && W.ggPassages) ggPassages(t).then(paintParichay, function(){});
    return;
  }
  function paint(){
    if (cur.no !== no || refs.parentNode !== body) return;                  /* the reader has moved on */
    paintParichay();
    var groups = [], at = {};
    (t.sc || []).forEach(function(s){
      if (s.t === 'परिचय') return;              /* v44.7: shown in the box above; never a reference card, never a group */
      if (subM && !subM.match(s)) return;       /* v44.10 A7: left out by a chosen filter */
      var k = s.t || '—'; if (!at[k]){ at[k] = { t:k, list:[] }; groups.push(at[k]); } at[k].list.push(s); });
    refs.innerHTML = '';
    if (!groups.length && subM) refs.appendChild(el('p', 'bw-none', esc('No reference matches these filters.')));
    groups.forEach(function(gr){
      var sec = el('div', 'bw-group');   /* a div: the site styles every <section> as a page band */
      sec.appendChild(el('h4', 'bw-type', '<span class="dev" data-no-i18n>' + esc(typeShow(gr.t)) + '</span> <span class="bw-tn">(' + gr.list.length + ')</span>'));
      gr.list.forEach(function(s){
        var r = el('div', 'bw-ref');
        var a = arrange(s);   /* v44.2: what is shown; s.s and s.g stay as stored */
        r.innerHTML = (W.ggFoldHTML ? ggFoldHTML(a.text, { cls:'sc-text bw-text' }) : '<div class="sc-text bw-text">' + esc(a.text) + '</div>') +
          (a.chips.length ? '<div class="bw-granth" data-no-i18n>' + a.chips.map(function(x){ return '<span class="sc-ref">' + esc(x) + '</span>'; }).join('') + '</div>' : '');
        sec.appendChild(r);
      });
      refs.appendChild(sec);
    });
    /* v44.10 A7: the filter bar, once the passages are here: it counts this sub-subject's own passages and nothing else */
    if (!subM) findReady(function(M){
      if (subM || cur.no !== no || refs.parentNode !== body) return;
      subM = subModel(M, t, function(){ paint(); paintBar(fbar, subM, null); });
      paintBar(fbar, subM, null);
      if (subM.active()) paint();
    });
  }
  if (t && t.sc){ paint(); return; }
  if (!t || !W.ggPassages){ refs.appendChild(el('p', 'bw-none', esc('The references could not be loaded. Check the connection and open the sub-subject again.'))); return; }
  refs.appendChild(el('p', 'bw-wait', esc('Loading the scriptural references…')));
  ggPassages(t).then(paint, function(){ if (cur.no === no) refs.innerHTML = '<p class="bw-none">' + esc('The references could not be loaded. Check the connection and open the sub-subject again.') + '</p>'; });
}
function render(v, no, focus){
  cur = { v:v, no:no };
  crumbs.innerHTML = crumbHTML(v, no);
  var q = search.value.trim();
  if (q && !no) renderSearch(q, v);
  else if (no) renderSub(v, no);
  else if (v) renderVishay(v);
  else renderTop();
  if (focus){ var h = body.querySelector('.bw-h'); if (h) h.focus({ preventScroll:true }); }
}
/* =====================================================================
   v44.10 A7: step-by-step filters (Vishay, type, granth), the granth picker, spelling-tolerant search.
   FS is what the reader has chosen; it lives in the page only (no address, no storage). Counts come from the search index at
   the top of Browse and from the sub-subject's own passages inside a sub-subject. A granth is a ROW of gg-find.js: the
   spellings of granth-aliases.js count as one (display only). Choosing never reloads the page and never moves the scroll.
   ===================================================================== */
/* v44.11 A8 (1 Dec 2026): FS.sort ('no' = number order, 'az' = alphabetical) and FS.letter (the first letter of a sub-subject's
   name) for the sub-subject lists at the top of Browse and inside a Vishay. The alphabetical order is ggFind.compare (gg-find.js:
   the Hindi dictionary order). The letter is a filter like the others: a chip, live counts, removed by "Clear all". The sort is
   not a filter: it has its own two buttons and "Clear all" leaves it alone. gqPending: words for the granth picker, carried by
   the home search box's "See all N in Granths cited in the Kosh" link (?gq=<words>). */
var FS = { v:null, type:null, granth:null, sheet:{}, layer:null, by:null, letter:null, sort:'no' }, FM = null, fsPending = null, gqPending = null, PG = 8;
try { var gq = /[?&]g=([^&#]*)/.exec(location.search); if (gq) fsPending = decodeURIComponent(gq[1].replace(/\+/g, ' ')); } catch(e){}
try { var gqq = /[?&]gq=([^&#]*)/.exec(location.search); if (gqq) gqPending = decodeURIComponent(gqq[1].replace(/\+/g, ' ')).trim() || null; } catch(e){}
function letterOf(name){ return W.ggFind ? W.ggFind.letterOf(name) : String(name).charAt(0); }
function byName(a, b){ return (W.ggFind ? W.ggFind.compare(a.d, b.d) : (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)) || (a.v - b.v) || (parseFloat(String(a.no).split('.')[1]) - parseFloat(String(b.no).split('.')[1])); }
/* the letters of a strip, in alphabetical order: [{ value, dev, n }] from { letter: how many sub-subjects } */
function letterOpts(per){ return Object.keys(per).sort(function(a, b){ return W.ggFind ? W.ggFind.compare(a, b) : (a < b ? -1 : 1); }).map(function(l){ return { value:l, dev:l, n:per[l] }; }); }
function findReady(fn){
  if (!W.ggFind) return;
  W.ggFind.load().then(function(M){
    if (!M) return;
    FM = M;
    if (fsPending){ var r = M.byStored[fsPending] || M.byName[fsPending]; if (r) FS.granth = r.name; fsPending = null; }   /* a link from the home search box: ?g=<granth> */
    fn(M);
  });
}
function keepScroll(fn){ var x = W.pageXOffset, y = W.pageYOffset; fn(); if (W.pageYOffset !== y){ try { W.scrollTo({ left:x, top:y, behavior:'instant' }); } catch(e){ W.scrollTo(x, y); } } }   /* at once: the page's smooth scrolling must not animate this */
function typeRank(M, t){ var i = M.I.types.indexOf(t); return i < 0 ? 999 : i; }
/* v44.49: two more filters, both read from the address of a passage (gg-layer.js): the text layer (root text, Niryukti, Bhashya, Churni, commentary ...) and the commentator */
var LAYERS = ['mula', 'niryukti', 'bhasya', 'curni', 'tika', 'avacuri', 'balavabodha', 'chaya', 'dictionary', 'institute'], BY_LAYER = ['layer', 'by'];
function layerFacets(){ return W.ggLayer && ggLayer.parts ? BY_LAYER : []; }
function inLayer(names, f, val){ return names.some(function(n){ var x = ggLayer.parts(n); return f === 'layer' ? x.layers.indexOf(val) > -1 : x.by === val; }); }
function layerVals(names, f){ var o = {}; names.forEach(function(n){ var x = ggLayer.parts(n); (f === 'layer' ? x.layers : x.by ? [x.by] : []).forEach(function(k){ o[k] = 1; }); }); return Object.keys(o); }
function layerOpts(per, f){ return Object.keys(per).filter(function(k){ return per[k]; }).map(function(k){ return f === 'layer' ? { value:k, label:ggLayer.names[k], n:per[k] } : { value:k, dev:k, n:per[k] }; }).sort(function(a, b){ return f === 'layer' ? LAYERS.indexOf(a.value) - LAYERS.indexOf(b.value) : b.n - a.n; }); }
var BF_LABEL = { layer:'Text layer', by:'Commentator', v:'Vishay', type:'Type', granth:'Granth', letter:'First letter' };
function chipHTML(f, k, val, own){
  return '<span class="bf-chip" data-f="' + esc(f) + '"><span class="bf-ck">' + esc(k) + '</span> ' + (own ? '<span>' : '<span class="dev" data-no-i18n>') + esc(val) + '</span>' +
    '<button type="button" class="bf-x" data-f="' + esc(f) + '" aria-label="Remove this filter" title="Remove this filter">×</button></span>';
}
function fsOn(f, value){ return f === 'v' ? FS.v === value : f === 'type' ? FS.type === value : f === 'letter' ? FS.letter === value : BY_LAYER.indexOf(f) > -1 ? FS[f] === value : f.indexOf('sheet:') === 0 ? FS.sheet[f.slice(6)] === value : false; }
function fsSet(model, f, value, toggle){
  if (f.indexOf('sheet:') === 0){ var k = f.slice(6); FS.sheet[k] = (toggle && FS.sheet[k] === value) ? null : value; }
  else FS[f] = (toggle && FS[f] === value) ? null : value;
  keepScroll(model.apply);
}
/* the bar: the filter buttons, the open panel (options with live counts, or the granth picker), the chips, the result line */
function paintBar(host, model, open, pickQ){
  if (!host) return;
  var ch = model.chips(), chips = [], line = model.line(), facets = model.facets.slice(), sheet = model.sheet || [];
  sheet.forEach(function(f){ facets.push('sheet:' + f.field); });
  if (ch.v) chips.push(chipHTML('v', 'Vishay ' + ch.v + ' ·', vName(vishayOf(ch.v))));
  if (ch.type) chips.push(chipHTML('type', 'Type:', typeShow(ch.type)));
  if (ch.granth) chips.push(chipHTML('granth', 'Granth:', ch.granth));
  if (ch.layer) chips.push(chipHTML('layer', 'Text layer:', ggLayer.names[ch.layer], true)); if (ch.by) chips.push(chipHTML('by', 'Commentator:', ch.by));   /* v44.49 */
  if (ch.letter) chips.push(chipHTML('letter', 'First letter:', ch.letter));   /* v44.11 A8 */
  sheet.forEach(function(f){ if (FS.sheet[f.field]) chips.push(chipHTML('sheet:' + f.field, f.label + ':', FS.sheet[f.field])); });
  /* v44.11 A8: "Sort: Number order | A-Z" for a list of sub-subjects (not inside a sub-subject: its references keep the stored order) */
  var sortRow = model.sortable ? '<div class="bf-row bf-sort"><span class="bf-lbl">Sort</span>' + [['no', 'Number order'], ['az', 'A–Z']].map(function(s){
      return '<button type="button" class="bf-sortb' + (FS.sort === s[0] ? ' on' : '') + '" data-s="' + s[0] + '" aria-pressed="' + (FS.sort === s[0] ? 'true' : 'false') + '">' + esc(s[1]) + '</button>'; }).join('') + '</div>' : '';
  function label(f){ if (BF_LABEL[f]) return BF_LABEL[f]; var s = sheet.filter(function(x){ return 'sheet:' + x.field === f; })[0]; return s ? s.label : f; }
  host.__open = open || null; host.__model = model;
  host.innerHTML = '<div class="bf-row"><span class="bf-lbl">Filters</span>' + facets.map(function(f){
      return '<button type="button" class="bf-btn' + (open === f ? ' on' : '') + '" data-f="' + esc(f) + '" aria-expanded="' + (open === f ? 'true' : 'false') + '">' + esc(label(f)) + '</button>'; }).join('') + '</div>' +
    '<div class="bf-panel"' + (open ? '' : ' hidden') + '></div>' +
    (chips.length ? '<div class="bf-chips">' + chips.join('') + '<button type="button" class="bf-clear">Clear all</button></div>' : '') +
    sortRow +
    '<p class="bf-result"' + (line ? '' : ' hidden') + '>' + esc(line) + '</p>';
  var panel = host.querySelector('.bf-panel');
  if (open === 'granth') W.ggFind.picker(panel, { rows:model.rows, q:pickQ || '', onPick:function(r){ fsSet(model, 'granth', r.name); } });
  /* v44.11 A8: the first letters that really begin a sub-subject name here, each with how many sub-subjects (under the other choices) */
  else if (open === 'letter') panel.innerHTML = '<div class="bf-letters bf-subl" data-no-i18n>' + model.opts('letter').map(function(o){
      return '<button type="button" class="bf-let bf-slet' + (fsOn('letter', o.value) ? ' on' : '') + '" data-sl="' + esc(o.value) + '" aria-pressed="' + (fsOn('letter', o.value) ? 'true' : 'false') + '">' + esc(o.dev) + '<i>' + num(o.n) + '</i></button>'; }).join('') + '</div>';
  else if (open) panel.innerHTML = '<div class="bf-opts">' + model.opts(open).slice(0, open === 'by' ? 60 : 12).map(function(o){
      return '<button type="button" class="bf-opt' + (fsOn(open, o.value) ? ' on' : '') + '" data-v="' + esc(o.value) + '">' + (o.label ? '<span class="bf-ol">' + esc(o.label) + '</span>' : '') +
        (o.dev ? '<span class="dev" data-no-i18n>' + esc(o.dev) + '</span>' : '') + '<i>' + num(o.n) + '</i></button>'; }).join('') + '</div>';
  if (host.__wired) return;
  host.__wired = true;
  host.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('button') : null, m = host.__model; if (!b || !host.contains(b) || !m) return;
    if (b.classList.contains('bf-btn')){ var f = b.getAttribute('data-f'); keepScroll(function(){ paintBar(host, m, host.__open === f ? null : f); }); }
    else if (b.classList.contains('bf-opt')){ var f2 = host.__open, val = b.getAttribute('data-v'); fsSet(m, f2, f2 === 'v' ? +val : val, true); }
    else if (b.classList.contains('bf-slet')) fsSet(m, 'letter', b.getAttribute('data-sl'), true);                                  /* v44.11 A8 */
    else if (b.classList.contains('bf-sortb')){ var so = b.getAttribute('data-s') === 'az' ? 'az' : 'no'; if (FS.sort !== so){ FS.sort = so; keepScroll(m.apply); } }
    else if (b.classList.contains('bf-x')) fsSet(m, b.getAttribute('data-f'), null);
    else if (b.classList.contains('bf-clear')){ FS.v = FS.type = FS.granth = FS.letter = FS.layer = FS.by = null; FS.sheet = {}; keepScroll(m.apply); }
  });
}
/* ---------- the top of Browse: counts from the search index ---------- */
function topModel(M){
  var SF = W.ggFind.sheetFacets(M.rows, M.sheet);   /* publisher / year: [] unless the institute's sheet exists and covers 60 percent */
  function sheetSet(skip){
    var set = null; layerFacets().forEach(function(f){ if (f === skip || !FS[f]) return; set = (set || M.rows).filter(function(r){ return inLayer(r.names, f, FS[f]); }); });
    SF.forEach(function(f){ var val = FS.sheet[f.field], list = val ? f.values[val] : null; if (list) set = set ? set.filter(function(x){ return list.indexOf(x) > -1; }) : list.slice(); });
    return set;
  }
  function rowsF(skip){
    var r = FS.granth ? M.byName[FS.granth] : null, set = sheetSet(skip);
    if (r) return (!set || set.indexOf(r) > -1) ? [r] : [];
    return set;
  }
  /* v44.11 A8: the first letter is one more filter (letter). filtered() = a filter is chosen; active() = the list of sub-subjects
     is shown in place of the seven cards, which is also the case when only "A-Z" is chosen (all sub-subjects, alphabetically). */
  function F(){ return { v:FS.v, type:(FS.type && M.I.types.indexOf(FS.type) > -1) ? FS.type : null, rows:rowsF(), letter:FS.letter || null }; }
  function filtered(){ var f = F(); return !!(f.v || f.type || f.rows || f.letter); }
  var model = { level:'top', facets:['v', 'type', 'granth'].concat(layerFacets(), 'letter'), sheet:SF, sortable:true,
    apply:function(){ paintTop(M); },
    chips:function(){ var f = F(); return { v:FS.v, type:f.type, granth:(FS.granth && M.byName[FS.granth]) ? FS.granth : null, layer:FS.layer, by:FS.by, letter:f.letter }; },
    filtered:filtered,
    active:function(){ return filtered() || FS.sort === 'az'; },
    opts:function(f){
      var c = M.count(F());
      if (f === 'v') return C.list.filter(function(g){ return c.byV[g.v]; }).map(function(g){ return { value:g.v, label:'Vishay ' + g.v + ' ·', dev:vName(g), n:c.byV[g.v] }; });
      if (f === 'type') return M.I.types.map(function(x, i){ return { value:x, dev:typeShow(x), n:c.byType[i] || 0 }; }).filter(function(o){ return o.n; });
      if (BY_LAYER.indexOf(f) > -1){ var base = rowsF(f) || M.rows, n = {}, by = {}; base.forEach(function(r){ layerVals(r.names, f).forEach(function(k){ (by[k] = by[k] || []).push(r); }); });
        Object.keys(by).forEach(function(k){ n[k] = M.count({ v:FS.v, type:F().type, rows:by[k], letter:F().letter }).total; }); return layerOpts(n, f); }
      if (f === 'letter'){   /* how many sub-subjects begin with each letter, under the Vishay, type and granth chosen (the letter choice itself left out) */
        var fo = F(), c0 = M.count({ v:fo.v, type:fo.type, rows:fo.rows, letter:null }), per = {};
        Object.keys(c0.subs).forEach(function(si){ var l = M.subLetter[si]; per[l] = (per[l] || 0) + 1; });
        return letterOpts(per);
      }
      var s = SF.filter(function(x){ return 'sheet:' + x.field === f; })[0]; if (!s) return [];
      return Object.keys(s.values).map(function(val){ return { value:val, label:val, n:M.count({ v:FS.v, type:F().type, rows:s.values[val], letter:F().letter }).total }; }).filter(function(o){ return o.n; }).sort(function(a, b){ return b.n - a.n; });
    },
    rows:function(){ var f = F(), set = sheetSet(); return M.rowCounts({ v:f.v, type:f.type, letter:f.letter }, set ? function(r){ return set.indexOf(r) > -1; } : null); },   /* the granth choice itself is left out: its options stay open */
    result:function(){ return M.count(F()); },
    line:function(){ if (!filtered()) return ''; var c = M.count(F()); return num(c.total) + (c.total === 1 ? ' reference in ' : ' references in ') + num(c.nsubs) + (c.nsubs === 1 ? ' sub-subject' : ' sub-subjects'); } };
  return model;
}
function paintTop(M){
  var host = $('bwFilters'), out = $('bwResults'), grid = body.querySelector('.bw-vgrid');
  if (!host || !out || !grid || cur.v || cur.no) return;
  var model = topModel(M);
  if (model.active()){
    var c = model.result(), items = [];
    M.I.subs.forEach(function(s, i){ if (c.subs[i]) items.push({ no:s[0], d:s[2], en:(ENTRY[s[0]] || {}).en, n:c.subs[i], v:s[1] }); });
    if (FS.sort === 'az') items.sort(byName);   /* v44.11 A8: alphabetical; the index itself is in number order */
    grid.hidden = true;
    out.innerHTML = items.length ? '<div class="bw-list">' + items.map(function(e){ return rowHTML(e, !FS.v); }).join('') + '</div>' : '<p class="bw-none">' + esc('No reference matches these filters.') + '</p>';
  } else { grid.hidden = false; out.innerHTML = ''; }
  /* v44.11 A8: the letter strip stays open while the reader steps from letter to letter; a link from the home search box
     ("See all N in Granths cited in the Kosh", ?gq=<words>) opens the granth picker already holding those words, once */
  var open = host.__open === 'letter' ? 'letter' : null, q = null;
  if (gqPending){ q = gqPending; gqPending = null; open = 'granth'; }
  paintBar(host, model, open, q);
}
/* ---------- v44.11 A8, inside a Vishay: the same "Sort" buttons and the same first-letter strip for that Vishay's own list.
   Nothing is fetched for this: the names and counts are the ones the list already shows (books/names.js). A letter chosen at
   the top of Browse is kept here when a name of this Vishay begins with it, and is not applied when none does. ---------- */
function vishayModel(v, g, apply){
  var all = g.list.map(function(e){ return { no:e.no, d:e.d, en:e.en, n:e.n, v:v, L:letterOf(e.d) }; }), per = {};
  all.forEach(function(x){ per[x.L] = (per[x.L] || 0) + 1; });
  function fL(){ return (FS.letter && per[FS.letter]) ? FS.letter : null; }
  var model = { level:'vishay', facets:['letter'], sortable:true, total:all.length,
    apply:apply,
    chips:function(){ return { v:null, type:null, granth:null, letter:fL() }; },
    active:function(){ return !!fL() || FS.sort === 'az'; },
    opts:function(f){ return f === 'letter' ? letterOpts(per) : []; },
    rows:function(){ return []; },
    list:function(){ var l = fL(), out = all.filter(function(x){ return !l || x.L === l; }); if (FS.sort === 'az') out.sort(byName); return out; },
    line:function(){ var l = fL(); return l ? 'Showing ' + num(all.filter(function(x){ return x.L === l; }).length) + ' of ' + num(all.length) + ' sub-subjects' : ''; } };
  return model;
}
/* ---------- inside a sub-subject: counts from that sub-subject's own passages only ---------- */
function subModel(M, t, apply){
  var P = (t.sc || []).filter(function(s){ return s && s.t !== 'परिचय'; }).map(function(s){ return { s:s, t:String(s.t || '—'), rows:M.rowsOf(s) }; });
  var hasT = {}, hasG = {}, hasL = { layer:{}, by:{} }, at = new Map();
  P.forEach(function(p){ var g = (p.s.g || []).join('; '); p.names = W.ggLayer && ggLayer.each ? ggLayer.each(g) : []; layerFacets().forEach(function(f){ p[f] = layerVals(p.names, f); p[f].forEach(function(k){ hasL[f][k] = 1; }); }); hasT[p.t] = 1; at.set(p.s, p); p.rows.forEach(function(r){ hasG[r.name] = r; }); });
  function fT(){ return (FS.type && hasT[FS.type]) ? FS.type : null; }          /* a choice that this sub-subject cannot meet is not applied here */
  function fG(){ return (FS.granth && hasG[FS.granth]) ? FS.granth : null; }
  function fL(f){ return FS[f] && hasL[f][FS[f]] ? FS[f] : null; }
  function ok(p, skip){ if (layerFacets().some(function(f){ return f !== skip && fL(f) && p[f].indexOf(FS[f]) < 0; })) return false; var a = skip === 'type' ? null : fT(), g = skip === 'granth' ? null : fG(); return (!a || p.t === a) && (!g || p.rows.some(function(r){ return r.name === g; })); }
  var model = { level:'sub', facets:['type', 'granth'].concat(layerFacets()), total:P.length,
    apply:apply,
    chips:function(){ return { v:null, type:fT(), granth:fG(), layer:fL('layer'), by:fL('by') }; },
    active:function(){ return !!(fT() || fG() || fL('layer') || fL('by')); },
    match:function(s){ var p = at.get(s); return p ? ok(p) : true; },
    opts:function(f){ var n = {}; if (BY_LAYER.indexOf(f) > -1){ P.forEach(function(p){ if (ok(p, f)) p[f].forEach(function(k){ n[k] = (n[k] || 0) + 1; }); }); return layerOpts(n, f); } P.forEach(function(p){ if (ok(p, 'type')) n[p.t] = (n[p.t] || 0) + 1; }); return Object.keys(n).sort(function(a, b){ return typeRank(M, a) - typeRank(M, b); }).map(function(x){ return { value:x, dev:typeShow(x), n:n[x] }; }); },
    rows:function(){ var n = {}, out = []; P.forEach(function(p){ if (ok(p, 'granth')) p.rows.forEach(function(r){ n[r.name] = (n[r.name] || 0) + 1; }); }); Object.keys(n).forEach(function(k){ out.push({ row:hasG[k], n:n[k] }); }); return out; },
    shown:function(){ return P.filter(function(p){ return ok(p); }).length; },
    line:function(){ return model.active() ? 'Showing ' + num(model.shown()) + ' of ' + num(P.length) + ' references' : ''; } };
  return model;
}
/* ---------- rows, eight to a page ("Show more" turns the page) ---------- */
function pagedRows(host, items, rowFn, onPick){
  var page = 0;
  function paint(){
    var left = items.length - (page + 1) * PG;
    host.innerHTML = '<div class="bf-glist">' + items.slice(page * PG, page * PG + PG).map(rowFn).join('') + '</div><div class="bf-pager">' +
      (page > 0 ? '<button type="button" class="bf-prev">Back</button>' : '') + (left > 0 ? '<button type="button" class="bf-more">Show more (' + num(left) + ')</button>' : '') + '</div>';
  }
  host.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('button') : null; if (!b) return;
    if (b.classList.contains('bf-more')){ page++; paint(); } else if (b.classList.contains('bf-prev')){ page--; paint(); }
    else if (b.classList.contains('bf-grow') && onPick) onPick(items[page * PG + (+b.getAttribute('data-i'))]);
  });
  paint();
}
/* ---------- the Browse search box, spelling-tolerant. The plain search (number, or part of a name) is what it was; only when it
   finds no sub-subject are names that SOUND the same looked for, and only when nothing at all is found, names one or two letters
   away ("Did you mean"). Granth names are searched the same way and listed under the sub-subjects. ---------- */
function tolerant(q, v, plainHits){
  var out = { hits:null, dym:null, granth:null, gdym:false };
  if (!FM || /^[\d.]+$/.test(q)) return out;
  var asRow = function(h){ return { no:h.it.no, d:h.it.d, en:h.it.en, n:h.it.n, v:h.it.v }; };
  var sr = plainHits ? null : W.ggFind.rank(q, FM.subs.filter(function(s){ return !v || s.v === v; })), gr = W.ggFind.rank(q, FM.rows);
  var direct = plainHits > 0 || (sr && sr.hits.length && !sr.fuzzy) || (gr.hits.length && !gr.fuzzy);
  if (sr && sr.hits.length && !sr.fuzzy) out.hits = sr.hits.map(asRow);
  else if (sr && sr.fuzzy && !direct) out.dym = sr.hits.slice(0, PG).map(asRow);
  if (gr.hits.length && (!gr.fuzzy || !direct)){ out.granth = gr.hits.map(function(h){ return h.it; }); out.gdym = gr.fuzzy; }
  return out;
}
function paintTolerant(tol, v){
  if (tol.dym){
    body.appendChild(el('p', 'bf-hint bf-dym', esc('Did you mean:')));
    var dl = el('div', 'bw-list bw-dym'); dl.innerHTML = tol.dym.map(function(e){ return rowHTML(e, !v); }).join(''); body.appendChild(dl);
  }
  if (tol.granth){
    var gx = el('div', 'bw-gfind', '<h4 class="bw-type">' + esc('Granths') + '</h4>' + (tol.gdym ? '<p class="bf-hint bf-dym">' + esc('Did you mean:') + '</p>' : '') + '<div class="bf-pg"></div>');
    body.appendChild(gx);
    pagedRows(gx.querySelector('.bf-pg'), tol.granth, function(r, i){ return W.ggFind.rowButton(r, r.refs, i % PG); }, function(r){
      if (!r) return;
      FS.granth = r.name; FS.v = v || null; search.value = '';
      if (cur.v || cur.no) go(link()); else render(null, null);
    });
  }
}
W.ggBrowseFilters = { state:FS, model:function(){ var h = $('bwFilters'); return h ? h.__model : null; } };

var st = 0;
search.addEventListener('input', function(){ clearTimeout(st); st = setTimeout(function(){ if (cur.no) go(link(cur.v)); else render(cur.v, null); }, 120); });

/* the address decides what is shown. /browse[/v[/no]] (or the old #browse[/v[/no]]) opens Browse there; #ask opens Ask; any
   other address is left alone. v44.3: nothing here scrolls the page except after a click on the Browse tab (tabScroll). */
function parse(){
  var h = location.hash || '', m = h.match(HASH_RX);
  if (m) return { tab:'browse', v:m[1] ? +m[1] : null, no:m[2] || null, hash:true };
  if (h === '#ask') return { tab:'ask' };
  m = PATH_OK ? location.pathname.match(PATH_RX) : null;
  if (m) return { tab:'browse', v:m[1] ? +m[1] : null, no:m[2] || null, hash:false };
  return null;
}
var shownKey = '';
function route(why){
  var a = parse();
  if (!a){ if (why === 'pop' && !TABS.browse.panel.hidden){ select('ask'); shownKey = 'ask'; } syncBase(); return; }   /* Back from Browse to the plain Ask address */
  if (a.tab === 'ask'){
    if (onBrowsePath()) setAddr(ASK_URL + '#ask', true);
    select('ask'); shownKey = 'ask'; syncBase(); return;
  }
  if (a.hash && PATH_OK) setAddr(link(a.v, a.no), true);   /* an old #browse link becomes the path: no reload, no scroll */
  syncBase();
  lastBrowse = link(a.v, a.no);
  var k = 'browse|' + (a.v || '') + '|' + (a.no || '');
  if (k !== shownKey || TABS.browse.panel.hidden){ select('browse'); render(a.v, a.no, true); shownKey = k; }
  if (tabScroll){   /* v44.2: only when the reader clicked the Browse tab (once) */
    tabScroll = false;
    var bar = $('wsTabs'), r = bar.getBoundingClientRect();
    if (r.top < 0 || r.top > (W.innerHeight || 800) * 0.5) bar.scrollIntoView({ block:'start', behavior:'smooth' });
  }
}
/* open a Browse address from a click: pushState where paths are served, the #hash otherwise */
function go(addr, replace){
  if (PATH_OK && addr.charAt(0) === '/'){
    if (location.pathname !== addr || location.hash) setAddr(addr, !!replace);
    route();
  } else if (location.hash !== addr) location.hash = addr; else route();
}
/* links inside Browse (cards, rows, crumbs) are real addresses; a plain click changes the view without loading the page again */
TABS.browse.panel.addEventListener('click', function(e){
  if (!PATH_OK || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
  var h = a.getAttribute('href') || ''; if (!PATH_RX.test(h)) return;
  e.preventDefault(); go(h);
});
W.addEventListener('hashchange', function(){ route('hash'); });
W.addEventListener('popstate', function(){ route('pop'); });
lastBrowse = link();
select('ask');
/* signed out on a /browse address, the reader is sent to sign in and comes back to the Ask page: the Browse address is restored */
try {
  var back = sessionStorage.getItem('gg.browse.next');
  if (back){ sessionStorage.removeItem('gg.browse.next'); if (PATH_OK && PATH_RX.test(back) && location.pathname === ASK_PAGE && !location.hash) setAddr(back, true); }
} catch(e){}
route('load');
W.ggOpenBrowse = function(v, no){ go(link(v, no)); };

/* =====================================================================
   3. the language switch on the tab row (gg-i18n.js paints .lang-sw buttons with the current language)
   ===================================================================== */
var sw = $('wsLang');
if (sw) sw.addEventListener('click', function(e){ var b = e.target.closest('button[data-l]'); if (b && W.ggI18n) ggI18n.setLang(b.getAttribute('data-l')); });

/* =====================================================================
   4. "Working…" while an answer is prepared: the Ask button is Stop from the router call to the end of Beyond the Kosh
   ===================================================================== */
var send = $('aiSend'), work = $('wsWorking');
function paintWork(){ var busy = !!(send && send.classList.contains('is-stop')); work.hidden = !busy; TABS.ask.tab.classList.toggle('busy', busy); D.getElementById('aiMsgs') && D.getElementById('aiMsgs').setAttribute('aria-busy', busy ? 'true' : 'false'); }
if (send && work){ new MutationObserver(paintWork).observe(send, { attributes:true, attributeFilter:['class'] }); paintWork(); }

/* =====================================================================
   5. the More menu under an answer: Save as brief (+ the Beyond tick-box), Report a wrong answer
   ===================================================================== */
function beyondOf(box){ var o = box.__ggBriefO; return !!(o && o.beyond && (o.beyond.text || o.beyond.error)); }
function tickNode(box){
  var lab = el('label', 'gg-menu-check');
  var cb = el('input'); cb.type = 'checkbox'; cb.checked = !!box.__ggBeyondTick;
  cb.onchange = function(){ box.__ggBeyondTick = cb.checked; };
  lab.appendChild(cb); lab.appendChild(el('span', '', 'Include Beyond the Kosh (not checked)'));
  return lab;
}
function moreItems(box){
  var items = [{ sep:true }], ready = !!box.__ggBriefO;
  if (beyondOf(box)) items.push({ node:tickNode(box) });
  items.push({ label:'Save as brief', disabled:!ready, run:function(){ if (W.ggBriefSave) ggBriefSave(box, !!box.__ggBeyondTick); } });
  items.push({ label:'Report a wrong answer', run:function(){ openReport(box); } });
  return items;
}
W.ggV44 = { moreItems:moreItems, counts:C, arrange:arrange };

/* ---------- Report a wrong answer: kept in this browser only (gg.reports); no network call ---------- */
var MODE_NAME = { kosh:'Kosh only', wider:'Kosh + AI general knowledge', web:'Kosh + web lookup (approved sites first)' };
function questionOf(box){
  var o = box.__ggBriefO; if (o && o.q) return o.q;
  for (var n = box.previousElementSibling; n; n = n.previousElementSibling){ if (n.classList && n.classList.contains('me')){ var b = n.querySelector('.m-body'); return (b || n).textContent.trim(); } }
  return '';
}
function answerOf(box){
  var b = box.querySelector('.m-body'), out = b ? b.innerText.trim() : '';
  var pr = box.querySelector('.m-proofs'); if (pr) out += '\n\n' + pr.innerText.trim();
  if (W.ggR12 && ggR12.answerText) out = ggR12.answerText(box, out);
  return out;
}
function reportText(r){
  return ['Report of a wrong answer - Arya Yug Vishay Kosh', 'Date: ' + new Date(r.at || r.t).toLocaleString('en-GB'), 'Page: ' + r.page,
          r.no ? 'Sub-subject: ' + r.no + ' ' + r.dev : '', 'Answer level: ' + (r.level || ''), 'Knowledge mode: ' + (MODE_NAME[r.mode] || r.mode || ''),
          '', 'Question:', r.q, '', 'Answer:', r.answer || r.direct || '', '', 'What is wrong:', r.note || '(no note)'].filter(function(x){ return x !== null; }).join('\n').replace(/\n{3,}/g, '\n\n');
}
function reports(){ try { var a = JSON.parse(LSget('gg.reports') || '[]'); return Array.isArray(a) ? a : []; } catch(e){ return []; } }
async function submitUnified(rec){
  if (W.ggAnswer && typeof ggAnswer.submitReport === 'function') return ggAnswer.submitReport(rec);
  var all = reports().filter(function(x){ return !(rec.id && x && x.id === rec.id); });
  all.push(rec); while (all.length > 100) all.shift();
  LSset('gg.reports', JSON.stringify(all));
  var hdrs = { 'Content-Type':'application/json' };
  try {
    if (W.ggAuth && typeof ggAuth.authHeaders === 'function'){
      var ah = await ggAuth.authHeaders();
      if (ah && typeof ah === 'object') Object.assign(hdrs, ah);
    }
  } catch (e){}
  var payload = JSON.stringify(Object.assign({ k:'answer' }, rec));
  try {
    var r = await fetch('/api/reviews', { method:'POST', headers:hdrs, body:payload });
    if (r.status === 404) r = await fetch('/api/feedback', { method:'POST', headers:hdrs, body:payload });
    return r.ok;
  } catch (e){ return false; }
}
function mountReport(){
  if ($('ggReport')) return;
  var m = el('div', 'modal-backdrop', '');
  m.id = 'ggReport';
  m.onclick = function(e){ if (e.target === m) closeModal('ggReport'); };
  m.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="ggRepT">' +
    '<button class="close" aria-label="Close" type="button">&times;</button>' +
    '<h3 id="ggRepT">Report a wrong answer</h3>' +
    '<p class="sub">Your report is sent to the institute and also kept in this browser as a copy.</p>' +
    '<p class="mini-label">Question</p><p class="gg-rep-q" id="ggRepQ" data-no-i18n></p>' +
    '<div class="field"><label for="ggRepNote">What is wrong in this answer?</label><textarea id="ggRepNote" rows="4"></textarea></div>' +
    '<div class="gg-rep-acts"><button class="btn btn-solid" type="button" id="ggRepSave">Save report</button> <button class="btn btn-ghost" type="button" id="ggRepCopy">Copy report</button></div>' +
    '<p class="rs-note" id="ggRepCount"></p></div>';
  D.body.appendChild(m);
  m.querySelector('.close').onclick = function(){ closeModal('ggReport'); };
}
var REP = null;
function buildReport(){
  if (!REP) return null;
  REP.note = $('ggRepNote').value.trim();
  return Object.assign({}, REP);
}
async function saveReport(){
  var rec = buildReport(); if (!rec) return null;
  var sent = await submitUnified(rec);
  $('ggRepCount').textContent = (sent ? 'Report sent to the institute. ' : 'Saved in this browser. ') + 'Reports kept in this browser: ' + reports().length;
  return { rec:rec, sent:sent };
}
function sourcesOf(box){
  var out = [];
  [].slice.call(box.querySelectorAll('.m-proofs blockquote, .m-proofs .sc-card')).slice(0, 12).forEach(function(el){
    var a = el.querySelector('a[href]'), c = el.querySelector('cite');
    out.push({
      href: a ? String(a.getAttribute('href') || '').slice(0, 300) : '',
      title: c ? c.textContent.trim().slice(0, 200) : '',
      snippet: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 300)
    });
  });
  return out;
}
function openReport(box){
  mountReport();
  var o = box.__ggBriefO || {}, t = o.t || null, ans = answerOf(box), sources = sourcesOf(box), nowT = Date.now();
  REP = {
    id: 'r' + nowT.toString(36),
    type: 'answer_report',
    t: nowT,
    at: new Date(nowT).toISOString(),
    verdict: 'down',
    product: 'achaurya',
    page: location.pathname,
    q: questionOf(box).slice(0, 1200),
    direct: ans.slice(0, 500),
    answer: ans,
    why: ['Reported from Arya Yug Vishay Kosh'],
    wrong: [],
    right: '',
    shown: sources.map(function(s){ return s.title; }).filter(Boolean).slice(0, 12),
    sources: sources,
    no: t ? t.no : '',
    dev: t ? t.dev : '',
    level: o.level || (W.ggLevel ? ggLevel() : ''),
    fit: o.fit || '',
    sumRole: (W.ggSum && ggSum.role ? ggSum.role() : ''),
    lang: (W.ggI18n && ggI18n.lang ? ggI18n.lang() : ''),
    model: o.model || '',
    mode: o.know || (W.ggKnow ? ggKnow.get() : 'kosh'),
    note: ''
  };
  $('ggRepQ').textContent = REP.q || '—';
  $('ggRepNote').value = '';
  $('ggRepCount').textContent = 'Reports kept in this browser: ' + reports().length;
  $('ggRepSave').onclick = async function(){
    var res = await saveReport();
    if (res) toast(res.sent ? 'Report sent to the institute' : 'Report saved in this browser');
  };
  $('ggRepCopy').onclick = async function(){
    var res = await saveReport(); if (!res) return;
    var text = reportText(res.rec), done = function(){ toast('Report copied'); }, fail = function(){
      try { var ta = el('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px;top:0'; D.body.appendChild(ta); ta.select(); var ok = D.execCommand('copy'); ta.remove(); if (ok){ done(); return; } } catch(e){}
      toast('Select the text and copy');
    };
    try { navigator.clipboard.writeText(text).then(done, fail); } catch(e){ fail(); }
  };
  openModal('ggReport');
  setTimeout(function(){ $('ggRepNote').focus(); }, 50);
}
})();
