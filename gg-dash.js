/* ===========================================================
   GITARTH GANGA — RESEARCHER DASHBOARD  (gg-dash.js)   v38
   -----------------------------------------------------------
   Works on every page, loaded after gg-tools.js. Nothing here
   needs a server: everything is read from what the browser
   already stores (gg.chats, gg.rnotes, gg.quota, gg.read).

     D1  Continue where you left off   (My account › Overview)
     D2  Coverage map of the sub-subjects  (Overview)
     D3  Collections — saved items grouped by tag  (Tools)
     D4  Plan meter — questions used today, what the plan includes  (Overview)
     D7  Compare two sub-subjects side by side  (Tools)
     D8  Bibliography across every paper  (Tools)

   The Kosh data (kosh-data.js, ~2 MB) is only loaded here when a
   view actually needs it, so the home page stays light.

   gg.read = { "<sub-subject no>": <ms when last opened> } — written
   by openTopic() in kosh.js. Advisory only, like everything else
   kept in the browser (see the plan meter's own wording).
   =========================================================== */
(function(){
var W = window, D = document;
var T = function(){ return W.ggTools || {}; };
function $(id){ return D.getElementById(id); }
function esc(t){ return String(t == null ? '' : t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function LSget(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function LSset(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
function jget(k, d){ try { var v = JSON.parse(LSget(k)); return v == null ? d : v; } catch(e){ return d; } }
function open(id){ if (typeof W.openModal === 'function') W.openModal(id); else { var m = $(id); if (m){ m.classList.add('open'); D.body.style.overflow = 'hidden'; } } }
function toast(m, o){ if (T().toast) T().toast(m, o); }
function fmtDate(x){ return T().fmtDate ? T().fmtDate(x) : ''; }
function onKosh(){ return typeof W.openTopic === 'function'; }
var KOSH_PAGE = 'achaurya.html';

/* ---------- reading record (D1, D2) ---------- */
function readLog(){ return jget('gg.read', {}); }
function markRead(no){ if (!no) return; var r = readLog(); r[no] = Date.now(); var keys = Object.keys(r); if (keys.length > 400){ keys.sort(function(a, b){ return r[a] - r[b]; }).slice(0, keys.length - 400).forEach(function(k){ delete r[k]; }); } LSset('gg.read', JSON.stringify(r)); }

/* ---------- Kosh data on demand ---------- */
var loading = null;
function withKosh(fn){
  if (W.KOSH && W.VISHAY_LIST && W.KOSH_NAMES){ fn(); return; }
  if (!loading){
    function load(src, ok){ return new Promise(function(res){ if (ok){ res(); return; } var s = D.createElement('script'); s.src = src; s.onload = res; s.onerror = res; D.head.appendChild(s); }); }
    /* v43 Batch 2D: the names index too - it knows every sub-subject of all seven Vishays and how many passages each has */
    loading = Promise.all([load('kosh-data.js?v=v44.49-2027-01-01', W.KOSH && W.VISHAY_LIST), load('books/names.js?v=v44.49-2027-01-01', W.KOSH_NAMES)]);
  }
  loading.then(fn);
}
function byNo(no){ return (W.KOSH || []).filter(function(t){ return t.no === no; })[0]; }
function vLabel(t){ return (T().vishayLabel ? T().vishayLabel(t.vishay) : t.vishay); }

/* ---------- what is saved where ---------- */
function allItems(){
  var out = [], n = T().rnLoad ? T().rnLoad() : { papers:[] };
  n.papers.forEach(function(p){ (p.items || []).forEach(function(it){ out.push({ it:it, p:p }); }); });
  return out;
}
function savedNos(){ var s = {}; allItems().forEach(function(x){ var no = x.it.src && x.it.src.no; if (no) s[no] = (s[no] || 0) + 1; }); return s; }

/* ============================================================
   D1 · D4 · D2 — the Overview additions
   ============================================================ */
function overviewHTML(ses){
  var h = '';
  /* D1 — continue where you left off */
  var chats = jget('gg.chats', []).concat(jget('gg.asks', [])).sort(function(a, b){ return (lastT(b)) - (lastT(a)); });
  var lastChat = chats[0] || null;
  var papers = (T().rnLoad ? T().rnLoad().papers : []).slice().sort(function(a, b){ return Date.parse(b.u || b.t || 0) - Date.parse(a.u || a.t || 0); });
  var lastPaper = papers[0] || null;
  var r = readLog(), lastNo = Object.keys(r).sort(function(a, b){ return r[b] - r[a]; })[0] || null;
  var cards = [];
  if (lastChat) cards.push(card('Last conversation', lastChat.title || 'Untitled conversation', fmtDate(new Date(lastT(lastChat)).toISOString()), 'in' in lastChat ? 'location.href=\'ask.html?' + (lastChat.in ? 'in=' + encodeURIComponent(lastChat.in) + '&amp;' : '') + 'chat=' + encodeURIComponent(lastChat.id) + '\'' : onKosh() ? 'ggDash.openChat(\'' + esc(lastChat.id) + '\')' : 'location.href=\'' + KOSH_PAGE + '?chat=' + encodeURIComponent(lastChat.id) + '\''));
  if (lastPaper) cards.push(card('Last paper', lastPaper.title || 'Untitled paper', (lastPaper.items || []).length + ' saved \u00b7 ' + fmtDate(lastPaper.u || lastPaper.t), 'ggTools.accountClose();ggTools.notesOpenPaper(\'' + esc(lastPaper.id) + '\');ggTools.notesOpen()'));
  if (lastNo) cards.push(card('Last sub-subject', '<span class="dev" id="ggLastDev">' + esc(lastNo) + '</span>', 'Opened ' + fmtDate(new Date(r[lastNo]).toISOString()), onKosh() ? 'ggTools.accountClose();openTopic(\'' + esc(lastNo) + '\')' : 'location.href=\'' + KOSH_PAGE + '?no=' + encodeURIComponent(lastNo) + '\''));
  h += '<div class="ac-sec dash-sec"><span class="rs-lbl">Continue where you left off</span>' +
    (cards.length ? '<div class="dash-cont">' + cards.join('') + '</div>' : '<p class="rs-note">Nothing yet. Your last conversation, paper and sub-subject will appear here once you have used the Kosh.</p>') + '</div>';

  /* D4 — plan meter */
  var plan = (ses && ses.plan) || 'free', quota = plan === 'free' ? 3 : 0;
  var day = new Date().toISOString().slice(0, 10), q = jget('gg.quota', {}), used = (q.day === day ? (q.used || 0) : 0);
  var F = T().consts ? T().consts.FEATURE : {}, can = T().can || function(){ return true; };
  var feats = Object.keys(F).map(function(k){ return '<li class="' + (can(k) ? 'ok' : 'no') + '">' + esc(F[k].label) + '</li>'; }).join('');
  var products = (plan === 'individual' || plan === 'institutional' || plan === 'partner') ? 'Every product' : 'One product';
  if (!W.GG_OPEN) h += '<div class="ac-sec dash-sec"><span class="rs-lbl">Your plan today</span><div class="dash-meter">' +
    (quota ? '<div class="dash-bar"><i style="width:' + Math.min(100, Math.round(used / quota * 100)) + '%"></i></div><p><b>' + Math.min(used, quota) + ' of ' + quota + '</b> questions used today \u00b7 resets at midnight (UTC)</p>'
           : '<p><b>Unlimited questions</b> on this plan.</p>') +
    '<ul class="dash-feats"><li class="ok">' + products + ' of the Kosh with the AI assistant</li>' + feats + '</ul>' +
    '<p class="rs-note">This count is kept on this device and is a guide to your allowance, not the institute\u2019s record.</p></div></div>';

  /* D2 — coverage map (filled after the data loads) */
  h += '<div class="ac-sec dash-sec"><span class="rs-lbl">Your coverage of the Kosh</span><div id="ggCover" class="dash-cover"><p class="rs-note">Loading the map\u2026</p></div></div>';
  return h;
}
function lastT(c){ var m = (c.msgs || []).slice(-1)[0]; return (m && m.t) || c.u || c.t || 0; }
function card(k, b, s, onclick){ return '<button type="button" class="dash-card" onclick="' + onclick + '"><span>' + esc(k) + '</span><b>' + b + '</b><small>' + esc(s) + '</small></button>'; }
function afterPaint(){
  withKosh(function(){
    var host = $('ggCover'); if (!host) return;
    var r = readLog(), s = savedNos(), K = W.KOSH || [], V = W.VISHAY_LIST || [];
    /* v43 Batch 2D: every sub-subject of all seven Vishays from the names index (n = its passages), not only those loaded here */
    var KN = W.KOSH_NAMES;
    if (KN && KN.k && KN.vishay){
      K = KN.k.map(function(e){ var t = byNo(e.no), n = (t && t.sc) ? t.sc.filter(function(x){ return x.t !== 'परिचय'; }).length : (e.n || 0); return { no:e.no, dev:e.d, en:e.en || '', v:e.v, scCount:n }; });   /* Vishay 1: its passages without the परिचय box */
      V = KN.vishay.slice().sort(function(a, b){ return a.v - b.v; }).map(function(x){ return { v:x.v, dev:x.show, count:K.filter(function(t){ return t.v === x.v; }).length }; });
    }
    var nd = $('ggLastDev'); if (nd){ var t0 = byNo(nd.textContent); if (t0) nd.innerHTML = esc(t0.dev) + ' <small>' + esc(t0.no) + '</small>'; }
    var read = 0, saved = 0;
    var grid = V.map(function(v){
      var cells = K.filter(function(t){ return t.v === v.v; }).map(function(t){
        var hasRefs = (t.sc ? t.sc.length : (t.scCount || 0)) > 0, cls = 'dc';
        if (s[t.no]){ cls += ' saved'; saved++; } else if (r[t.no]){ cls += ' read'; read++; }
        if (!hasRefs) cls += ' prep';
        var go = (onKosh() && byNo(t.no)) ? 'ggTools.accountClose();openTopic(\'' + esc(t.no) + '\')' : 'location.href=\'' + KOSH_PAGE + '?no=' + encodeURIComponent(t.no) + '\'';
        return '<button type="button" class="' + cls + '" title="' + esc(t.dev + ' \u00b7 ' + t.no + (t.en ? ' \u00b7 ' + t.en : '') + (hasRefs ? '' : ' \u00b7 references in preparation')) + '" onclick="' + go + '"><span class="dev">' + esc(t.dev) + '</span></button>';
      }).join('');
      return '<div class="dash-vrow"><span class="dash-vlab"><span class="dev">' + esc(W.ggVishayShow ? W.ggVishayShow(v.dev) : v.dev) + '</span> <small>' + v.count + '</small></span><div class="dash-cells">' + cells + '</div></div>';
    }).join('');
    host.innerHTML = '<p class="rs-note dash-legend"><i class="dc saved"></i> saved a passage &nbsp; <i class="dc read"></i> opened &nbsp; <i class="dc"></i> not yet &nbsp; <i class="dc prep"></i> references in preparation</p>' + grid +
      '<p class="rs-note">' + (read + saved) + ' of ' + K.length + ' sub-subjects looked at; ' + saved + ' with a saved passage. Click any cell to open it.</p>';
  });
}
function openChat(id){ if (typeof W.ggResearchOpenChat === 'function') { W.ggResearchOpenChat(id); if (T().accountClose) T().accountClose(); } else location.href = KOSH_PAGE + '?chat=' + encodeURIComponent(id); }

/* ============================================================
   D3 — Collections: saved items grouped by tag
   ============================================================ */
function collectionsOpen(){
  mount();
  var items = allItems(), byTag = {}, untagged = 0;
  items.forEach(function(x){ var tags = x.it.tags || []; if (!tags.length) untagged++; tags.forEach(function(tg){ (byTag[tg] = byTag[tg] || []).push(x); }); });
  var tags = Object.keys(byTag).sort(function(a, b){ return byTag[b].length - byTag[a].length || a.localeCompare(b); });
  var body = $('coBody');
  if (!items.length){ body.innerHTML = '<p class="rs-note">Nothing saved yet. Save a passage or an answer in the Kosh, then use <b>Tag</b> under it in Research notes.</p>'; open('coModal'); return; }
  if (!tags.length){ body.innerHTML = '<p class="rs-note">You have ' + items.length + ' saved item' + (items.length === 1 ? '' : 's') + ' but no tags yet. Open <b>Research notes</b> and use <b>Tag</b> under any saved item \u2014 e.g. <i>intention</i>, <i>ownership</i> \u2014 and it will appear here grouped with the others.</p>'; open('coModal'); return; }
  body.innerHTML = '<div class="co-tags">' + tags.map(function(tg, i){ return '<button type="button" class="pill' + (i === 0 ? ' coral' : '') + '" data-tag="' + esc(tg) + '">' + esc(tg) + ' <small>' + byTag[tg].length + '</small></button>'; }).join('') + '</div>' +
    '<div id="coList"></div>' + (untagged ? '<p class="rs-note">' + untagged + ' saved item' + (untagged === 1 ? ' has' : 's have') + ' no tag yet.</p>' : '');
  function show(tg){
    body.querySelectorAll('.co-tags .pill').forEach(function(b){ b.classList.toggle('coral', b.getAttribute('data-tag') === tg); });
    var list = byTag[tg] || [];
    $('coList').innerHTML = '<div class="co-head"><h4><span class="dev">' + esc(tg) + '</span> \u00b7 ' + list.length + '</h4>' +
      '<button class="btn btn-ghost btn-sm" onclick="ggDash.collectionExport(\'' + esc(tg).replace(/'/g, '&#39;') + '\')">Make this a paper</button></div>' +
      list.map(function(x){
        var src = x.it.src || {};
        return '<div class="co-item"><div class="co-text ' + (x.it.k === 'passage' ? 'dev' : '') + '">' + (x.it.k === 'text' && x.it.html ? x.it.html : '<p>' + esc((x.it.text || '').slice(0, 320)) + ((x.it.text || '').length > 320 ? '\u2026' : '') + '</p>') + '</div>' +
          '<p class="rs-note">' + (src.dev ? '<span class="dev">' + esc(src.dev) + '</span>' + (src.no ? ' (' + esc(src.no) + ')' : '') + ' \u00b7 ' : '') + 'in \u201c' + esc(x.p.title || 'Untitled paper') + '\u201d \u00b7 ' + esc(fmtDate(x.it.t)) +
          ' \u00b7 <button type="button" class="co-link" onclick="ggDash.openPaper(\'' + esc(x.p.id) + '\')">Open paper</button></p></div>';
      }).join('');
  }
  body.querySelectorAll('.co-tags .pill').forEach(function(b){ b.onclick = function(){ show(b.getAttribute('data-tag')); }; });
  show(tags[0]);
  open('coModal');
}
function openPaper(id){ if (typeof W.closeModal === 'function') W.closeModal('coModal'); T().notesOpenPaper(id); T().notesOpen(); }
function collectionExport(tg){
  var list = allItems().filter(function(x){ return (x.it.tags || []).indexOf(tg) >= 0; }); if (!list.length) return;
  var p = T().rnNewPaper('Collection: ' + tg), n = T().rnLoad();
  var tgt = n.papers.filter(function(x){ return x.id === p.id; })[0];
  list.forEach(function(x){
    var copy = JSON.parse(JSON.stringify(x.it)); copy.id = 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    tgt.items.push(copy); tgt.html = (tgt.html || '') + T().itemHTML(copy);
  });
  tgt.u = new Date().toISOString(); T().rnSave(n);
  toast('Paper \u201cCollection: ' + tg + '\u201d created with ' + list.length + ' item' + (list.length === 1 ? '' : 's'), { ms:6000, action:{ label:'Open', fn:function(){ openPaper(tgt.id); } } });
}

/* ============================================================
   D7 — Compare two sub-subjects
   ============================================================ */
function compareOpen(a, b){
  mount(); open('cpModal');
  $('cpBody').innerHTML = '<p class="rs-note">Loading the Kosh\u2026</p>';
  withKosh(function(){
    var K = W.KOSH || [];
    var opts = K.map(function(t){ return '<option value="' + esc(t.no) + '">' + esc(t.no + ' \u00b7 ' + t.dev + (t.en ? ' \u2014 ' + t.en : '')) + '</option>'; }).join('');
    var r = readLog(), recent = Object.keys(r).sort(function(x, y){ return r[y] - r[x]; });
    a = a || recent[0] || (K[0] && K[0].no); b = b || recent.filter(function(x){ return x !== a; })[0] || (K[1] && K[1].no);
    $('cpBody').innerHTML = '<div class="cp-pick"><label>First <select id="cpA" class="dev">' + opts + '</select></label><label>Second <select id="cpB" class="dev">' + opts + '</select></label></div><div id="cpOut"></div>';
    $('cpA').value = a; $('cpB').value = b;
    $('cpA').onchange = $('cpB').onchange = paint;
    paint();
  });
  function paint(){
    var ta = byNo($('cpA').value), tb = byNo($('cpB').value), out = $('cpOut'); if (!ta || !tb) return;
    var ga = ta.granths || [], gb = tb.granths || [], shared = ga.filter(function(g){ return gb.indexOf(g) >= 0; });
    function col(t){
      var sc = t.sc || [], types = t.scTypes || {}, scn = t.sc ? t.sc.length : (t.scCount || 0);
      return '<div class="cp-col"><span class="rs-lbl">Vishay ' + t.v + ' \u00b7 <span class="dev">' + esc(vLabel(t)) + '</span></span>' +
        '<h4 class="dev">' + esc(t.dev) + ' <small>' + esc(t.no) + '</small></h4>' + (t.en ? '<p class="cp-en">' + esc(t.en) + '</p>' : '') +
        (t.fields || (t.sub || []).length ? '<p class="cp-tags">' + (t.fields ? '<span class="k-tag">' + esc(t.fields) + '</span>' : '') + (t.sub || []).map(function(s){ return '<span class="k-tag plain">' + esc(s) + '</span>'; }).join('') + '</p>' : '') +
        (t.hi ? '<p class="cp-desc dev">' + esc(t.hi.slice(0, 420)) + (t.hi.length > 420 ? '\u2026' : '') + '</p>' : '') +
        (scn ? '<p><b>' + scn + '</b> reference' + (scn === 1 ? '' : 's') + ' from <b>' + (t.granths ? t.granths.length : (t.granthN || 0)) + '</b> granths</p>' +
          '<ul class="cp-types">' + Object.keys(types).map(function(k){ return '<li><span class="dev">' + esc(W.ggTypeShow ? W.ggTypeShow(k) : k) + '</span> <b>' + types[k] + '</b></li>'; }).join('') + '</ul>'
          : '<p class="rs-note cp-prep">References in preparation \u2014 the institute\u2019s researchers are entering them. The classification above is complete; the quotations are not yet in the database.</p>') +
        '<p><button type="button" class="btn btn-ghost btn-sm" onclick="' + (onKosh() ? 'closeModal(\'cpModal\');openTopic(\'' + esc(t.no) + '\')' : 'location.href=\'' + KOSH_PAGE + '?no=' + encodeURIComponent(t.no) + '\'') + '">Open in the Kosh</button></p></div>';
    }
    out.innerHTML = '<div class="cp-grid">' + col(ta) + col(tb) + '</div>' +
      '<div class="cp-shared"><span class="rs-lbl">Granths both draw on</span>' +
        (shared.length ? '<ul class="dev">' + shared.map(function(g){ return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>'
          : (ga.length && gb.length ? '<p class="rs-note">No granth is cited under both.</p>' : '<p class="rs-note">Shared sources can be shown once both sub-subjects have references.</p>')) +
        (ga.length && gb.length ? '<p class="rs-note">' + ga.length + ' granths under the first, ' + gb.length + ' under the second, ' + shared.length + ' in common.</p>' : '') + '</div>';
  }
}

/* ============================================================
   D8 — Bibliography across every paper
   ============================================================ */
var BB_STYLE = 'inst';
function biblioOpen(){ mount(); paintBiblio(); open('bbModal'); }
function biblioEntries(){
  var by = {}, C = T().consts || {};
  allItems().forEach(function(x){
    var s = x.it.src || {}; (s.granth || []).forEach(function(g){
      var e = by[g] || (by[g] = { g:g, subs:{}, papers:{} });
      if (s.no) e.subs[s.no] = s.dev || s.no;
      e.papers[x.p.id] = x.p.title || 'Untitled paper';
    });
  });
  return Object.keys(by).sort(function(a, b){ return a.localeCompare(b); }).map(function(k){ return by[k]; });
}
function biblioLine(e, style){
  var C = T().consts || {}, subs = Object.keys(e.subs).sort(), subTxt = subs.map(function(no){ return e.subs[no] + ' (' + no + ')'; }).join('; ');
  var fake = { dev:'', no:'', vishay:'', granth:[e.g], refs:[] };
  if (style === 'apa') return (T().citeAPA ? T().citeAPA(fake) : e.g) + (subTxt ? ' Under: ' + subTxt + '.' : '');
  if (style === 'mla') return (T().citeMLA ? T().citeMLA(fake) : e.g) + (subTxt ? ' Under: ' + subTxt + '.' : '');
  if (style === 'chi') return (T().citeChicago ? T().citeChicago(fake) : e.g) + (subTxt ? ' Under: ' + subTxt + '.' : '');
  return e.g + '. Quoted in ' + (C.PRODUCT || 'Arya Yug Vishay Kosh') + ', ' + (C.INSTITUTE || 'Gitarth Ganga') + (subTxt ? ', under ' + subTxt : '') + '. ' + (C.KOSH_URL || '') + '.';
}
function paintBiblio(){
  var list = biblioEntries(), body = $('bbBody');
  var styles = [['inst', 'Institute form'], ['apa', 'APA'], ['mla', 'MLA'], ['chi', 'Chicago']];
  if (!list.length){ body.innerHTML = '<p class="rs-note">No granths cited yet. Every passage you save to research notes carries the granth it came from; the list of all of them, across all your papers, appears here.</p>'; return; }
  body.innerHTML = '<div class="bb-bar"><div class="rs-chips">' + styles.map(function(s){ return '<button class="rs-chip' + (BB_STYLE === s[0] ? ' on' : '') + '" onclick="ggDash.biblioStyle(\'' + s[0] + '\')">' + s[1] + '</button>'; }).join('') + '</div>' +
    '<div class="dc-actions"><button class="btn btn-ghost btn-sm" onclick="ggDash.biblioCopy()">Copy all</button><button class="btn btn-solid btn-sm" onclick="ggDash.biblioToPaper()">Save as a paper</button></div></div>' +
    '<p class="rs-note">' + list.length + ' granth' + (list.length === 1 ? '' : 's') + ' cited across your papers, in alphabetical order. Each line names the sub-subjects under which you saved it.</p>' +
    '<ol class="bb-list dev" id="bbList">' + list.map(function(e){ return '<li>' + esc(biblioLine(e, BB_STYLE)) + '<small>' + Object.keys(e.papers).map(function(k){ return '\u201c' + esc(e.papers[k]) + '\u201d'; }).join(', ') + '</small></li>'; }).join('') + '</ol>';
}
function biblioStyle(s){ BB_STYLE = s; paintBiblio(); }
function biblioText(){ return biblioEntries().map(function(e){ return biblioLine(e, BB_STYLE); }).join('\n'); }
function biblioCopy(){ var t = biblioText(); if (T().copyText) T().copyText(t); else { try { navigator.clipboard.writeText(t); } catch(e){} } toast('Bibliography copied'); }
function biblioToPaper(){
  var list = biblioEntries(); if (!list.length) return;
  var C = T().consts || {}, name = { inst:'Institute form', apa:'APA', mla:'MLA', chi:'Chicago' }[BB_STYLE];
  var html = '<h3>Bibliography (' + esc(name) + ')</h3><ol class="dev">' + list.map(function(e){ return '<li>' + esc(biblioLine(e, BB_STYLE)) + '</li>'; }).join('') + '</ol>';
  var p = T().rnNewPaper('Bibliography \u2014 ' + name), n = T().rnLoad(), tgt = n.papers.filter(function(x){ return x.id === p.id; })[0];
  var it = { id:'n' + Date.now().toString(36), k:'text', text:'Bibliography', html:html, src:{ product:C.PRODUCT, kind:'Bibliography of every granth cited across ' + list.length + ' entries (' + name + ')', date:new Date().toISOString() }, t:new Date().toISOString() };
  tgt.items.push(it); tgt.html = T().itemHTML(it); tgt.u = it.t; T().rnSave(n);
  toast('Saved as a paper \u2014 export it from Research notes', { ms:6000, action:{ label:'Open', fn:function(){ if (typeof W.closeModal === 'function') W.closeModal('bbModal'); openPaper(tgt.id); } } });
}

/* ---------- windows ---------- */
function mount(){
  if ($('cpModal')) return;
  /* mount inside gg-tools' own host so the windows share its stacking context
     (a body>* rule gives every other top-level element z-index:1, under the nav) */
  var host = $('ggToolsHost') || D.body.appendChild(D.createElement('div')); if (!host.id) host.id = 'ggDashHost';
  var tmp = D.createElement('div');
  function sheet(id, label, title, sub, bodyId){
    return '<div class="modal-backdrop gg-sheet" id="' + id + '" onclick="if(event.target===this)closeModal(\'' + id + '\')">' +
      '<div class="modal modal-wide" role="dialog" aria-modal="true" aria-label="' + label + '"><button class="close" aria-label="Close" onclick="closeModal(\'' + id + '\')">&times;</button>' +
      '<button class="gg-back" onclick="closeModal(\'' + id + '\')">\u2190 Back</button><h3>' + title + '</h3><p class="sub">' + sub + '</p><div id="' + bodyId + '" class="dash-body"></div></div></div>';
  }
  tmp.innerHTML =
    sheet('cpModal', 'Compare sub-subjects', 'Compare two sub-subjects', 'Side by side: classification, description, how many references each carries, and the granths both draw on.', 'cpBody') +
    sheet('bbModal', 'Bibliography', 'Bibliography', 'Every granth cited across all your research-notes papers, formatted in the style you choose. Nothing is invented: each line comes from the stamp on a saved item.', 'bbBody') +
    sheet('coModal', 'Collections', 'Collections', 'Saved passages and answers grouped by the tags you gave them, across every paper.', 'coBody');
  while (tmp.firstChild) host.appendChild(tmp.firstChild);
}

/* ---------- arriving with ?no= or ?chat= (from Overview on another page) ---------- */
function deepLinks(){
  if (!onKosh()) return;
  var q = null; try { q = new URLSearchParams(location.search); } catch(e){ return; }
  var no = q.get('no'), chat = q.get('chat');
  if (no){ var tries = 0, tm = setInterval(function(){ if (W.KOSH && typeof W.openTopic === 'function'){ clearInterval(tm); W.openTopic(no); } else if (++tries > 40) clearInterval(tm); }, 150); }
  if (chat){ var t2 = 0, tm2 = setInterval(function(){ if (typeof W.ggResearchOpenChat === 'function'){ clearInterval(tm2); W.ggResearchOpenChat(chat); } else if (++t2 > 40) clearInterval(tm2); }, 150); }
}
if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', deepLinks); else deepLinks();

W.ggDash = { overviewHTML:overviewHTML, afterPaint:afterPaint, markRead:markRead, openChat:openChat,
  collectionsOpen:collectionsOpen, collectionExport:collectionExport, openPaper:openPaper,
  compareOpen:compareOpen, biblioOpen:biblioOpen, biblioStyle:biblioStyle, biblioCopy:biblioCopy, biblioToPaper:biblioToPaper };
})();
