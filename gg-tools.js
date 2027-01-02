/* ===========================================================
   GITARTH GANGA — RESEARCHER TOOLS  (gg-tools.js)
   -----------------------------------------------------------
   Works on every page. Loaded after site.js (and, on the Kosh
   workspace, after kosh.js / kosh-research.js). Injects its own
   windows into the page and adds its entries to the ☰ menu.

     §1  Research notes  — papers, provenance stamp on every saved
                           item, export as Word / PDF / HTML /
                           Markdown / plain text
     §2  Cite            — APA · MLA · Chicago · the institute's form
     §3  Dictionary      — core glossary + every Kosh term
     §4  Common misconceptions
     §5  (Ask a scholar - removed in v41.2; see _source/removed)
     §6  Teach & learn   — for university courses (teacher / student)
     §7  Menu entries and the dark-mode switch (moved off the nav)

   Nothing here invents a citation: every stamp records exactly
   which product, sub-subject and granth an item was taken from.
   =========================================================== */
(function(){
var W = window, D = document;
var PRODUCT = 'Arya Yug Vishay Kosh';
var INSTITUTE = 'Gitarth Ganga';
var MAIL = 'mygg@gitarthganga.com';
var KOSH_URL = (location.origin && location.origin !== 'null' ? location.origin : 'https://gitarthganga.com') + '/achaurya';

function $(id){ return D.getElementById(id); }
function el(tag, cls, html){ var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function LANGNAMES(){ return (window.ggI18n && ggI18n.LANGS) || { en:'English' }; }   /* v44.31: the one list is in gg-i18n.js */
function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
/* v44.3 (A4b): what a reference shows comes from the shared ggArrange / ggTypeShow (gg-arrange.js); stored data is not changed */
function arrOf(s){ return W.ggArrange ? W.ggArrange(s) : { text:String(s.s == null ? '' : s.s), chips:(s.g || []).slice() }; }
function typeShown(t){ return W.ggTypeShow ? W.ggTypeShow(t) : t; }
function LSget(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function LSset(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
function session(){ try { return JSON.parse(LSget('gg.session')) || W.GG_GUEST || null; } catch(e){ return W.GG_GUEST || null; } }
function today(){ return new Date().toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' }); }
function stamp(){ return new Date().toISOString(); }
function fmtDate(iso){ try { return new Date(iso).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }); } catch(e){ return ''; } }
function onKosh(){ return typeof W.KOSH !== 'undefined' && typeof W.askAI === 'function'; }
function open(id){ if (typeof W.openModal === 'function') W.openModal(id); else { var m = $(id); if (m){ m.classList.add('open'); D.body.style.overflow = 'hidden'; } } }
function close(id){ if (typeof W.closeModal === 'function') W.closeModal(id); else { var m = $(id); if (m){ m.classList.remove('open'); D.body.style.overflow = ''; } } }
function toast(msg, opts){
  opts = opts || {};
  var t = $('rsToast'); if (!t){ t = el('div', 'rs-toast'); t.id = 'rsToast'; D.body.appendChild(t); }
  t.innerHTML = '<span class="rs-toast-msg"></span>';
  t.querySelector('.rs-toast-msg').textContent = msg;
  if (opts.action){
    var b = el('button', 'rs-toast-act', esc(opts.action.label || 'View'));
    b.onclick = function(e){ e.stopPropagation(); t.classList.remove('on'); opts.action.fn(); };
    t.appendChild(b);
  }
  t.classList.toggle('has-act', !!opts.action);
  t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.remove('on'); }, opts.ms || (opts.action ? 5000 : 2200));
}
/* in-site confirm / prompt — the browser's own boxes break the flow */
function dialog(o){
  return new Promise(function(resolve){
    var m = $('ggDialog'); if (!m) return resolve(null);
    $('ggDlgTitle').textContent = o.title || '';
    $('ggDlgBody').textContent = o.body || '';
    var inp = $('ggDlgInput'); inp.hidden = !o.input; inp.value = o.value || ''; inp.placeholder = o.placeholder || '';
    var sel = $('ggDlgSelect'); sel.hidden = !o.options; sel.innerHTML = (o.options || []).map(function(x){ return '<option value="' + esc(x.v) + '">' + esc(x.l) + '</option>'; }).join('');
    var ok = $('ggDlgOk'); ok.textContent = o.ok || 'OK'; ok.className = 'btn btn-sm ' + (o.danger ? 'btn-danger' : 'btn-solid');
    $('ggDlgCancel').textContent = o.cancel || 'Cancel';
    var done = false;
    function finish(v){ if (done) return; done = true; close('ggDialog'); resolve(v); }
    ok.onclick = function(){ finish(o.input ? inp.value : o.options ? sel.value : true); };
    $('ggDlgCancel').onclick = function(){ finish(null); };
    m.onclick = function(e){ if (e.target === m) finish(null); };
    inp.onkeydown = function(e){ if (e.key === 'Enter') ok.click(); };
    open('ggDialog'); setTimeout(function(){ (o.input ? inp : ok).focus(); }, 60);
  });
}
function iast(s){ try { return typeof W.iastTitle === 'function' ? W.iastTitle(s) : (typeof W.iast === 'function' ? W.iast(s) : ''); } catch(e){ return ''; } }
function vishayLabel(v){ return typeof W.vishayName === 'function' ? W.vishayName(v) : (W.ggVishayShow ? W.ggVishayShow(v) : v); }   /* v44.7 A4c: never the bare stored name */
function download(name, text, mime){
  var a = el('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name;
  D.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 900);
}
function copy(text){ try { navigator.clipboard.writeText(text).then(function(){ toast('Copied'); }); } catch(e){ toast('Select and copy the text'); } }

/* ============================================================
   §0  WHAT EACH PLAN ALLOWS
   Free: ask only. Tiny: + save to research notes, cite.
   Individual and above: everything.
   ============================================================ */
var FEATURE = {
  save:    { min:'basic', label:'Saving to research notes' },
  cite:    { min:'basic', label:'Citations' }
};
var PLAN_RANK = { free:0, basic:1, unlimited:2, tiny:1, individual:2, institutional:2, partner:2 };
function planId(){ var s = session(); return (s && s.plan) || 'free'; }
function dailyLimit(pid){
  var p = String(pid || planId()).toLowerCase();
  if (W.ggPaywall && typeof W.ggPaywall.dailyLimitFor === 'function') return W.ggPaywall.dailyLimitFor(p);
  if (p === 'unlimited' || p === 'individual' || p === 'institutional' || p === 'partner') return Infinity;
  if (p === 'basic' || p === 'tiny') return 10;
  return 3;
}
function quotaLeft(){
  var lim = dailyLimit();
  if (!isFinite(lim)) return Infinity;
  var today = new Date().toISOString().slice(0, 10);
  var q = jget('gg.quota', {});
  var used = (q && q.day === today) ? (+q.n || 0) : 0;
  return Math.max(0, lim - used);
}
function can(f){ if (W.GG_OPEN || W.GG_NEEDS_ACCESS) return true; /* v41 (N5): testing mode - one level for every tester */ var need = FEATURE[f]; return !need || (PLAN_RANK[planId()] || 0) >= (PLAN_RANK[need.min] || 0); }
/* v41 (N5): every page learns whether this copy is in testing mode (an access code is set on the server) */
(function(){ try { var s = sessionStorage.getItem('gg.testing'); if (s === '1'){ W.GG_NEEDS_ACCESS = true; D.documentElement.classList.add('testing'); }
  fetch('/api/health', { cache:'no-store' }).then(function(r){ return r.json(); }).then(function(j){ if (j && j.testing){ W.GG_NEEDS_ACCESS = true; D.documentElement.classList.add('testing'); sessionStorage.setItem('gg.testing', '1'); } else sessionStorage.setItem('gg.testing', '0'); }).catch(function(){}); } catch(e){} })();
function gate(f){
  if (can(f)) return false;
  var need = FEATURE[f], nm = need.min === 'tiny' ? 'Tiny' : 'Individual', cur = (PLAN_INFO[planId()] || PLAN_INFO.free).label;
  dialog({ title:need.label + ' needs the ' + nm + ' plan', body:'You are on the ' + cur + ' plan. ' + need.label + ' is included from the ' + nm + ' plan upwards.', ok:'See plans', cancel:'Not now' })
    .then(function(y){ if (y) location.href = '/#pricing'; });
  return true;
}
function markLocks(root){
  (root || D).querySelectorAll('button,a').forEach(function(b){
    var t = (b.getAttribute('data-gg-lbl') || b.textContent || '').trim(), f = null;
    if (/^Save to research notes$|^Save$/.test(t)) f = 'save';
    else if (/^Cite$/.test(t)) f = 'cite';
    if (!f) return;
    b.classList.toggle('gg-locked', !can(f));
    if (!can(f)) b.title = FEATURE[f].label + ' \u2014 ' + (FEATURE[f].min === 'tiny' ? 'Tiny' : 'Individual') + ' plan';
  });
}

/* ============================================================
   §1  RESEARCH NOTES
   ------------------------------------------------------------
   gg.rnotes = { cur:id, papers:[{ id, title, html, items:[...], t, u }] }
   The old single notebook (gg.notes) becomes the first paper.
   ============================================================ */
/* v43 notes round (22 Oct 2026): the notes live in memory (RN) and are saved to localStorage AND to IndexedDB (the
   browser's larger store). On load the copy with the higher save number wins, so notes too large for localStorage
   still come back after a reload. A save that fails in both places says so in a message - notes are never lost silently. */
var RN = null, RN_DONE = false;
function rnParse(s){ try { var n = typeof s === 'string' ? JSON.parse(s) : s; return (n && n.papers) ? n : null; } catch(e){ return null; } }
function rnIdb(){ return new Promise(function(res, rej){ try { var r = W.indexedDB.open('gg-notes', 1); r.onupgradeneeded = function(){ r.result.createObjectStore('kv'); }; r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ rej(r.error); }; r.onblocked = function(){ rej(new Error('blocked')); }; } catch(e){ rej(e); } }); }
function rnIdbGet(){ return rnIdb().then(function(db){ return new Promise(function(res, rej){ var q = db.transaction('kv', 'readonly').objectStore('kv').get('rnotes'); q.onsuccess = function(){ res(q.result || null); }; q.onerror = function(){ rej(q.error); }; }); }); }
function rnIdbPut(s){ return rnIdb().then(function(db){ return new Promise(function(res, rej){ var tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(s, 'rnotes'); tx.oncomplete = function(){ res(true); }; tx.onerror = function(){ rej(tx.error); }; tx.onabort = function(){ rej(tx.error || new Error('abort')); }; }); }); }
var RN_READY = (function(){
  if (!W.indexedDB) { RN_DONE = true; return Promise.resolve(false); }
  return rnIdbGet().then(function(s){
    var m = s && rnParse(s), cur = rnLoad();
    if (m && (m.seq || 0) > (cur.seq || 0)){ RN = m; setTimeout(function(){ paintMenuCounts(); if ($('rnModal') && $('rnModal').classList.contains('open')) paintNotes(); }, 0); }
    RN_DONE = true; return true;
  }, function(){ RN_DONE = true; return false; });
})();
function rnLoad(){
  if (RN) return RN;
  var n = rnParse(LSget('gg.rnotes'));
  if (!n || !n.papers){
    n = { cur:'', papers:[] };
    var old = null; try { old = JSON.parse(LSget('gg.notes')); } catch(e){}
    if (old && (old.html || (old.items && old.items.length))){
      n.papers.push({ id:'p-earlier', title:old.title || 'Earlier notes', html:old.html || '', items:old.items || [], t:stamp(), u:stamp() });
      n.cur = 'p-earlier';
    }
    RN = n; rnSave(n);
  }
  RN = n;
  return n;
}
var RN_W = { busy:false, dirty:null, waiters:[] };
/* one write to IndexedDB at a time, always of the newest state: many quick saves become one or two writes */
function rnFlush(){
  if (RN_W.busy || !RN_W.dirty) return;
  var job = RN_W.dirty; RN_W.dirty = null; RN_W.busy = true;
  RN_READY.then(function(){ return W.indexedDB ? rnIdbPut(job.s) : Promise.reject(new Error('no IndexedDB')); }).then(function(){
    if (W.GG_RN_STATE && W.GG_RN_STATE.seq === job.seq) W.GG_RN_STATE.indexedDB = true;
    if (!job.lsOk && !rnSave.told){ rnSave.told = true; toast('Your notes have grown large: they are now kept in this browser’s larger storage.'); }
  }, function(){
    if (W.GG_RN_STATE && W.GG_RN_STATE.seq === job.seq) W.GG_RN_STATE.indexedDB = false;
    if (!job.lsOk) toast('Your notes could not be saved — this browser’s storage is full or blocked. Export this set now so nothing is lost.', { ms:12000, action:{ label:'Open notes', fn:function(){ notesOpen(); } } });
  }).then(function(){
    RN_W.busy = false;
    if (RN_W.dirty) rnFlush();
    else { var w = RN_W.waiters; RN_W.waiters = []; w.forEach(function(f){ f(); }); }
  });
}
function rnSaved(){ return new Promise(function(res){ if (!RN_W.busy && !RN_W.dirty) res(); else RN_W.waiters.push(res); }); }
/* leaving the page while large notes are still being written: the browser asks first */
W.addEventListener('beforeunload', function(ev){ if ((RN_W.busy || RN_W.dirty) && W.GG_RN_STATE && W.GG_RN_STATE.localStorage === false){ ev.preventDefault(); ev.returnValue = ''; } });
/* v44.15: "Delete my data from this device" - the notes go from memory and from the larger store too; a write under way ends first */
function rnWipe(){
  RN_W.dirty = null; RN = { cur:'', papers:[] };
  if (!W.indexedDB) return Promise.resolve();
  return RN_READY.then(rnSaved).then(function(){ RN = { cur:'', papers:[] }; return rnIdb(); }).then(function(db){
    return new Promise(function(res, rej){ var tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').clear(); tx.oncomplete = res; tx.onerror = tx.onabort = function(){ rej(tx.error); }; });
  }).catch(function(){ try { W.indexedDB.deleteDatabase('gg-notes'); } catch(e){} });
}
function rnSave(n){
  RN = n; n.seq = (n.seq || 0) + 1;
  var s = JSON.stringify(n), lsOk = true;
  try { localStorage.setItem('gg.rnotes', s); } catch(e){ lsOk = false; }
  W.GG_RN_STATE = { seq:n.seq, letters:s.length, localStorage:lsOk, indexedDB:null };
  RN_W.dirty = { s:s, seq:n.seq, lsOk:lsOk }; rnFlush();
  paintMenuCounts();
}
function rnCur(n){
  n = n || rnLoad();
  var p = null; n.papers.forEach(function(x){ if (x.id === n.cur) p = x; });
  if (!p && n.papers.length){ p = n.papers[n.papers.length - 1]; n.cur = p.id; }
  return p;
}
function rnNewPaper(title){
  var n = rnLoad();
  var p = { id:'p' + Date.now().toString(36), title:title || '', html:'', items:[], t:stamp(), u:stamp() };
  n.papers.push(p); n.cur = p.id; rnSave(n); return p;
}

/* the provenance stamp — what makes a note citable later */
function stampHTML(src){
  if (!src) return '';
  var bits = [esc(src.product || PRODUCT) + ' \u00b7 ' + esc(INSTITUTE)];
  if (src.vishay) bits.push('Vishay ' + esc(src.v || '') + (src.v ? ': ' : '') + '<span class="dev">' + esc(vishayLabel(src.vishay)) + '</span>');
  if (src.dev && src.dev !== src.vishay) bits.push('<span class="dev">' + esc(src.dev) + '</span>' + (src.no ? ' (' + esc(src.no) + ')' : ''));
  else if (src.no) bits[bits.length - 1] += ' (' + esc(src.no) + ')';
  if (src.kind) bits.push(esc(src.kind));
  if (src.granth && src.granth.length) bits.push('Source: ' + esc(src.granth.join('; ')));
  if (src.refs && src.refs.length) bits.push('Kosh references ' + esc(src.refs.join(', ')));
  if (src.question) bits.push('Question: \u201c' + esc(src.question) + '\u201d');
  bits.push('Saved ' + esc(fmtDate(src.date || stamp())));
  return '<p class="rn-stamp" contenteditable="false">' + bits.join(' \u00b7 ') + '</p>';
}
function mdInline(h){
  return String(h)
    .replace(/\*\*([^*\n][^*\n]*?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(>\u2014])\*([^*\s][^*\n]*?)\*(?=[\s).,;:!?<\u2014]|$)/g, '$1<em>$2</em>')
    .replace(/\*\*/g, '');
}
function mdStrip(t){ return String(t).replace(/\*\*([^*\n]+?)\*\*/g, '$1').replace(/(^|[\s(\u2014])\*([^*\s][^*\n]*?)\*(?=[\s).,;:!?\u2014]|$)/g, '$1$2').replace(/\*\*/g, ''); }
function tagChips(tags){ return (tags || []).map(function(x){ return '<span class="rn-tag">' + esc(x) + '</span>'; }).join(''); }
function itemBar(id, tags){
  return '<div class="rn-itembar" contenteditable="false"><span class="rn-tags">' + tagChips(tags) + '</span>' +
    '<button type="button" class="rn-tag-btn" onclick="ggTools.noteTag(\'' + esc(id) + '\')">Tag</button>' +
    '<button type="button" onclick="ggTools.noteMove(\'' + esc(id) + '\')">Move this note \u2192</button><button type="button" class="rn-del" onclick="ggTools.noteDelete(\'' + esc(id) + '\')">Delete this note</button></div>';
}
/* ---------- brief research notes (22 Oct 2026) ---------- */
function fmtDateTime(iso){ try { var d = new Date(iso); return d.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }) + ', ' + d.toLocaleTimeString('en-GB', { hour:'2-digit', minute:'2-digit' }); } catch(e){ return iso || ''; } }
var BRIEF_STATUS = { overview:'Overview built by the page from the names (no AI call)', stopped:'Stopped by the reader \u2014 no answer was completed', 'no answer':'No answer', failed:'Failed \u2014 no answer' };
function briefMeta(e){ return [fmtDateTime(e.at), e.page, e.level ? 'Level: ' + e.level : '', e.mode ? 'Mode: ' + e.mode : '', e.no ? 'Sub-subject ' + e.no + ' ' + e.dev : '', e.more ? 'Explain in more detail' : '',
  e.secs ? e.secs + ' s' : '', e.tokens && (e.tokens.in || e.tokens.out) ? 'Tokens in/out ' + e.tokens.in.toLocaleString('en-IN') + '/' + e.tokens.out.toLocaleString('en-IN') : '',
  (e.cost != null) ? 'Cost about $' + (+e.cost).toFixed(4) : ''].filter(Boolean).join(' \u00b7 '); }   /* round 9: time, tokens, cost */
function briefStatus(e){ var st = e.status || 'answered'; return st === 'answered' ? '' : (BRIEF_STATUS[st] || st) + (e.message ? ': ' + e.message : ''); }
function briefHTML(item){
  var e = item.brief || {}, h = '<h3 class="rn-q">' + esc((e.num ? e.num + '. ' : '') + (e.q || '')) + '</h3>';
  h += '<p class="rn-meta">' + esc(briefMeta(e)) + '</p>';
  var st = briefStatus(e); if (st) h += '<p class="rn-status">' + esc(st) + '</p>';
  if (e.cards && e.cards.length){
    h += '<p class="rn-lab">' + esc(typeShown(e.cards[0].type || 'स्वरूप') + ' cards') + '</p>';
    e.cards.forEach(function(c){
      h += '<blockquote class="dev rn-card">' + esc(c.text) + '</blockquote><p class="rn-cardref">' + esc([c.granth, c.pos].filter(Boolean).join(' \u00b7 ')) + '</p>';
      if (c.full) h += '<p class="rn-lab rn-lab-s">Whole passage (' + c.full.length.toLocaleString('en-IN') + ' letters)</p><blockquote class="dev rn-full">' + esc(c.full) + '</blockquote>';
    });
  }
  if (e.how) h += '<p class="rn-meta2">How the sub-subject was found: ' + esc(e.how) + (e.route && e.route.called ? ' (router called' + (e.route.tokens ? ', tokens ' + e.route.tokens.in + '/' + e.route.tokens.out : '') + ')' : '') + (e.route && e.route.scope ? ' \u00b7 scope: ' + esc(e.route.scope) + (e.route.respect === 'decline' ? ', declined' : '') : '') + '</p>';   /* round 10 */
  if (e.direct) h += '<p class="rn-lab">Direct answer</p><p class="rn-direct">' + mdInline(esc(e.direct)) + '</p>';   /* round 9 */
  if (e.pp && e.pp.length){   /* v44 (13 Nov 2026): each point with its own proof lines and granth */
    h += '<p class="rn-lab">Answer, each point with its proof from the Kosh</p><ol class="rn-points">' + e.pp.map(function(p){
      return '<li>' + mdInline(esc(p.text)) + (p.why ? '<span class="rn-why">' + esc('Why this answers your question: ' + p.why) + '</span>' : '') +
        (p.proofs || []).map(function(x){ return '<blockquote class="dev rn-proof">\u201c' + esc(x.quote) + '\u201d<cite>' + esc(x.label) + '</cite></blockquote>'; }).join('') + '</li>';
    }).join('') + '</ol>';
  } else {   /* a brief saved by v43: as before */
  if (e.points && e.points.length) h += '<p class="rn-lab">Answer</p><ol class="rn-points">' + e.points.map(function(p, i){ return '<li>' + mdInline(esc(p)) + ((e.whys && e.whys[i]) ? '<span class="rn-why">' + esc('Why this answers your question: ' + e.whys[i]) + '</span>' : '') + '</li>'; }).join('') + '</ol>';   /* round 11: the why line */
  if (e.proofs && e.proofs.length) h += '<p class="rn-lab">From the Kosh</p>' + e.proofs.map(function(x){ return '<blockquote class="dev rn-proof">\u201c' + esc(x.quote) + '\u201d<cite>' + esc(x.label) + '</cite></blockquote>'; }).join('');
  }
  if (e.beyond && (e.beyond.text || e.beyond.error)){   /* round 9: the wider section, labelled as not checked */
    var bh = e.beyond.mode === 'web' ? 'Beyond the Kosh \u2014 from a web search, not checked against the books' : 'Beyond the Kosh \u2014 from the AI\u2019s general knowledge, not checked against the books';
    if (e.beyond.checked === false) bh = 'Beyond the Kosh (not checked) \u2014 ' + (e.beyond.mode === 'web' ? 'from a web search' : 'from the AI\u2019s general knowledge');   /* v44: added by the reader's tick-box */
    h += '<p class="rn-lab rn-beyond-h">' + esc(bh) + '</p><div class="rn-beyond">' + (e.beyond.text ? String(e.beyond.text).split(/\n\s*\n/).map(function(p){ return '<p>' + esc(p) + '</p>'; }).join('') : '<p>' + esc('Could not be fetched: ' + e.beyond.error) + '</p>') +
      ((e.beyond.sources || []).length ? '<ul class="rn-src">' + e.beyond.sources.map(function(s, i){ return '<li>[' + (i + 1) + '] <a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.title || s.url) + '</a></li>'; }).join('') + '</ul>' : '') + '</div>';
  }
  if (e.beyondLeftOut) h += '<p class="rn-meta2">Beyond the Kosh was shown with this answer but is not included in this brief.</p>';   /* v44 */
  if (e.differs) h += '<p class="rn-lab">Where the texts differ</p><p>' + esc(e.differs) + '</p>';
  if (e.gaps) h += '<p class="rn-lab">What the Kosh does not cover here</p><p>' + esc(e.gaps) + '</p>';
  if (e.example) h += '<p class="rn-lab">Example, not from the Kosh</p><p>' + esc(e.example) + '</p>';   /* round 10 */
  if (e.dropped && e.dropped.length) h += '<p class="rn-lab">Proofs dropped</p><p>' + esc(e.dropped.join('; ')) + '</p>';
  return '<div class="rn-item rn-brief" data-k="brief" data-id="' + esc(item.id || '') + '">' + h + itemBar(item.id, item.tags) + '</div>';
}
function briefTitle(){ var d = new Date(); return 'Brief notes \u2014 ' + fmtDateTime(d.toISOString()); }
function briefPaper(n, fresh){
  var id = LSget('gg.brief.paper'), p = null;
  if (!fresh) n.papers.forEach(function(x){ if (x.id === id) p = x; });
  if (!p){ p = { id:'b' + Date.now().toString(36), title:briefTitle(), html:'', items:[], t:stamp(), u:stamp(), brief:true }; n.papers.push(p); LSset('gg.brief.paper', p.id); }
  return p;
}
function briefNewSet(){
  return RN_READY.then(function(){ var n = rnLoad(), p = briefPaper(n, true); n.cur = p.id; rnSave(n); toast('A new notes set has started: ' + p.title); if ($('rnModal') && $('rnModal').classList.contains('open')) paintNotes(); return p.id; });
}
function briefSave(e){
  return RN_READY.then(function(){
    var n = rnLoad(), p = briefPaper(n);
    e.num = p.items.filter(function(x){ return x.k === 'brief'; }).length + 1;
    var id = 'nb' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    var item = { id:id, k:'brief', text:'', html:'', brief:e, t:stamp(),
                 src:{ product:PRODUCT, v:e.v || '', vishay:e.vishay || '', dev:e.dev || '', no:e.no || '', kind:'Brief research note', refs:e.no ? [e.no] : [], question:e.q, date:e.at } };
    p.items.push(item); p.html = (p.html || '') + itemHTML(item); p.u = stamp();
    rnSave(n);
    if ($('rnModal') && $('rnModal').classList.contains('open')) paintNotes();
    return id;
  });
}
function briefFind(id){ var hit = null; rnLoad().papers.forEach(function(p){ (p.items || []).forEach(function(x){ if (x.id === id) hit = { p:p, it:x }; }); }); return hit; }
function itemHTML(item){
  if (item.k === 'brief') return briefHTML(item);
  var body = '';
  if (item.k === 'passage'){
    body = '<blockquote class="dev">' + esc(item.text) + '</blockquote>';
  } else if (item.k === 'answer'){
    body = '<div class="rn-answer">' + mdInline(esc(item.text).replace(/\n\n+/g, '</p><p>').replace(/\n/g, '<br>').replace(/^/, '<p>') + '</p>') + '</div>';
  } else {
    body = '<div class="rn-text">' + (item.html || ('<p>' + esc(item.text) + '</p>')) + '</div>';
  }
  return '<div class="rn-item" data-k="' + esc(item.k) + '" data-id="' + esc(item.id || '') + '">' + body + stampHTML(item.src) + itemBar(item.id, item.tags) + '</div>';
}
/* PUBLIC: save something to the current paper.
   item = { k:'passage'|'answer'|'text', text|html, src:{ product, v, vishay, dev, no, kind, granth:[], refs:[], question, date } } */
function saveToNotes(item){
  if (gate('save')) return;
  if (!RN_DONE) return RN_READY.then(function(){ saveToNotes(item); });
  if (item.briefId){ var had = briefFind(item.briefId); if (had){ toast('This answer is already in your notes \u2014 \u201c' + (had.p.title || 'Brief notes') + '\u201d', { ms:6000, action:{ label:'View', fn:function(){ notesOpenPaper(had.p.id); notesOpen(); } } }); return; } }
  var n0 = rnLoad(), p0 = rnCur(n0);
  /* v41 (N3): ask where it goes - keep the current paper, start a new one, or name another - like OneNote or Notion */
  if (p0 && !item._placed && (n0.papers || []).length){
    var others = n0.papers.filter(function(x){ return x.id !== p0.id; }).map(function(x){ return x.title || 'Untitled paper'; });
    return dialog({ title:'Save to which paper?', body:'Keep the name to add it to the current paper. Type a new name to start a new paper' + (others.length ? ', or the name of another paper (' + others.slice(0, 4).join(', ') + (others.length > 4 ? ', \u2026' : '') + ')' : '') + '.', input:true, value:p0.title || 'Untitled paper', placeholder:'Paper name', ok:'Save' })
      .then(function(v){
        if (v === null) return;
        var name = String(v).trim(); item._placed = true;
        var n = rnLoad();
        if (name && name !== (p0.title || 'Untitled paper')){
          var hit = n.papers.filter(function(x){ return (x.title || 'Untitled paper').toLowerCase() === name.toLowerCase(); })[0];
          if (hit) notesOpenPaper(hit.id); else rnNewPaper(name);
        }
        saveToNotes(item);
      });
  }
  var n = rnLoad(), p = rnCur(n);
  if (!p){ p = rnNewPaper(''); n = rnLoad(); p = rnCur(n); }
  item.src = item.src || {}; item.src.date = item.src.date || stamp(); item.src.product = item.src.product || PRODUCT;
  item.id = item.id || ('n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
  var html = itemHTML(item);
  p.items.push({ id:item.id, k:item.k, text:item.text || '', html:item.html || '', src:item.src, t:stamp() });
  p.html = (p.html || '') + html;
  p.u = stamp();
  rnSave(n);
  if ($('rnModal') && $('rnModal').classList.contains('open')) paintNotes();
  toast('Saved to research notes' + (p.title ? ' \u2014 ' + p.title : ''), { ms:5000, action:{ label:'View', fn:function(){ notesOpen(); } } });
}
/* older items (before v32) have no id: give them one, in order, and repaint their bars */
function ensureIds(p){
  var changed = false;
  (p.items || []).forEach(function(it, i){ if (!it.id){ it.id = 'o' + i + '-' + (it.t || '').toString().replace(/\D/g, '').slice(-6); changed = true; } });
  if (!changed && /rn-itembar/.test(p.html || '') && /rn-tag-btn/.test(p.html || '')) return;
  var tmp = el('div', '', p.html || ''), nodes = tmp.querySelectorAll('.rn-item');
  nodes.forEach(function(nd, i){
    var it = p.items[i]; if (!it) return;
    if (!nd.getAttribute('data-id')) nd.setAttribute('data-id', it.id);
    var bar = nd.querySelector('.rn-itembar');
    if (!bar) nd.insertAdjacentHTML('beforeend', itemBar(it.id, it.tags));
    else if (!bar.querySelector('.rn-tag-btn')){ bar.outerHTML = itemBar(it.id, it.tags); }
  });
  p.html = tmp.innerHTML;
}
function noteFind(id){ var n = rnLoad(), p = rnCur(n), it = null; (p ? p.items : []).forEach(function(x){ if (x.id === id) it = x; }); return { n:n, p:p, it:it }; }
function noteRemoveFromDom(id){
  var ed = $('rnEd'); if (!ed) return;
  var nd = ed.querySelector('.rn-item[data-id="' + id + '"]'); if (nd) nd.remove();
}
function noteDelete(id){
  var f = noteFind(id); if (!f.it) return;
  dialog({ title:'Delete this note?', body:'Only this saved item is removed from the paper. The rest of your notes stay.', ok:'Delete', danger:true }).then(function(yes){
    if (!yes) return;
    noteRemoveFromDom(id);
    f.p.items = f.p.items.filter(function(x){ return x.id !== id; });
    f.p.html = $('rnEd').innerHTML; f.p.u = stamp(); rnSave(f.n); paintNotes(); toast('Note deleted');
  });
}
/* D3: tags on a saved item — kept with the item, shown in its bar and in Collections */
function noteTag(id){
  var f = noteFind(id); if (!f.it) return;
  dialog({ title:'Tag this note', body:'Words that group it with others \u2014 e.g. intention, ownership. Separate with commas.', input:true, value:(f.it.tags || []).join(', '), placeholder:'intention, ownership', ok:'Save tags' }).then(function(v){
    if (v === null) return;
    var tags = []; String(v).split(/[,;]/).forEach(function(x){ x = x.trim().replace(/\s+/g, ' ').slice(0, 40); if (x && tags.map(function(y){ return y.toLowerCase(); }).indexOf(x.toLowerCase()) < 0) tags.push(x); });
    f.it.tags = tags;
    var ed = $('rnEd'), nd = ed && ed.querySelector('.rn-item[data-id="' + id + '"]');
    if (nd){ var bar = nd.querySelector('.rn-itembar'); if (bar) bar.outerHTML = itemBar(id, tags); f.p.html = ed.innerHTML; }
    else { var tmp = el('div', '', f.p.html || ''); var x = tmp.querySelector('.rn-item[data-id="' + id + '"]'); if (x){ var b2 = x.querySelector('.rn-itembar'); if (b2) b2.outerHTML = itemBar(id, tags); f.p.html = tmp.innerHTML; } }
    f.p.u = stamp(); rnSave(f.n);
    toast(tags.length ? 'Tagged: ' + tags.join(', ') : 'Tags removed');
  });
}
function noteMove(id){
  var f = noteFind(id); if (!f.it) return;
  var opts = f.n.papers.filter(function(x){ return x.id !== f.p.id; }).map(function(x){ return { v:x.id, l:x.title || 'Untitled paper' }; });
  opts.push({ v:'__new', l:'+ A new paper' });
  dialog({ title:'Move this note to\u2026', body:'Choose the paper it should belong to.', options:opts, ok:'Move' }).then(function(target){
    if (!target) return;
    function finish(targetId){
      var n = rnLoad(), from = null, to = null;
      n.papers.forEach(function(x){ if (x.id === f.p.id) from = x; if (x.id === targetId) to = x; });
      if (!from || !to) return;
      var it = null; from.items = from.items.filter(function(x){ if (x.id === id){ it = x; return false; } return true; });
      if (!it) return;
      noteRemoveFromDom(id); from.html = $('rnEd').innerHTML; from.u = stamp();
      to.items.push(it); to.html = (to.html || '') + itemHTML(it); to.u = stamp();
      rnSave(n); paintNotes();
      toast('Moved to \u201c' + (to.title || 'Untitled paper') + '\u201d', { ms:5000, action:{ label:'Open', fn:function(){ notesOpenPaper(to.id); } } });
    }
    if (target === '__new'){
      dialog({ title:'New paper', body:'Give it a title.', input:true, placeholder:'Title of the new paper', ok:'Create' }).then(function(t){
        if (t === null) return; var p = rnNewPaper((t || '').trim()); var n = rnLoad(); n.cur = f.p.id; rnSave(n); finish(p.id);
      });
    } else finish(target);
  });
}
var HL = { armed:null };
function applyHl(color){ try { D.execCommand('styleWithCSS', false, true); D.execCommand('hiliteColor', false, color || 'transparent'); } catch(e){} }
function hlMark(){ D.querySelectorAll('.notes-hl').forEach(function(b){ b.classList.toggle('on', !!HL.armed && b.getAttribute('data-hl') === HL.armed); }); }
function noteHighlight(color){
  /* v41: a colour can be chosen before or after selecting text. With text selected it is applied at once.
     With nothing selected the colour is armed (shown with a ring); the next selection in the editor gets it.
     Clicking the armed colour again disarms it. */
  var ed = $('rnEd'); if (!ed) return;
  var sel = W.getSelection();
  if (sel && !sel.isCollapsed && ed.contains(sel.anchorNode)){ applyHl(color); ed.focus(); return; }
  HL.armed = (HL.armed === color) ? null : color; hlMark();
  toast(HL.armed ? (color === 'transparent' ? 'Select text to remove its highlight' : 'Highlighter ready \u2014 select the text to colour') : 'Highlighter off');
}
D.addEventListener('mouseup', function(e){
  if (!HL.armed) return; var ed = $('rnEd'); if (!ed || !ed.contains(e.target)) return;
  setTimeout(function(){ var sel = W.getSelection(); if (sel && !sel.isCollapsed && ed.contains(sel.anchorNode)){ ed.focus(); applyHl(HL.armed); } }, 10);
});

function paintNotes(){
  var n = rnLoad(), p = rnCur(n);
  if (p){ var before = p.html; ensureIds(p); if (p.html !== before) rnSave(n); }
  var list = $('rnPapers');
  list.innerHTML = n.papers.slice().reverse().map(function(x){
    return '<li' + (p && x.id === p.id ? ' class="on"' : '') + '><button onclick="ggTools.notesOpenPaper(\'' + x.id + '\')">' +
      '<b>' + esc(x.title || 'Untitled paper') + '</b><small>' + x.items.length + ' saved \u00b7 ' + esc(fmtDate(x.u || x.t)) + '</small></button></li>';
  }).join('') || '<li class="rn-none">No papers yet. Start one.</li>';
  $('rnTitle').value = p ? (p.title || '') : '';
  $('rnEd').innerHTML = p && p.html ? p.html :
    '<p class="rn-hint">' + (onKosh() ? '<button type="button" class="btn btn-ghost btn-sm rn-try" contenteditable="false" onclick="ggTools.sampleNote()">Try it: save a sample passage</button><br><br>' : '') + 'Nothing saved here yet. Under any answer in the Kosh, use <b>Save to research notes</b>; on any passage, use <b>Save</b>. Each saved item arrives with a stamp saying exactly where it came from. Write around them, highlight what matters, and use the small links under each item to move or delete it.</p>';
  $('rnEd').querySelectorAll('.rn-answer').forEach(function(a){ if (/\*/.test(a.innerHTML)) a.innerHTML = mdInline(a.innerHTML); });
  $('rnEd').querySelectorAll('.rn-stamp,.rn-itembar').forEach(function(s){ s.setAttribute('contenteditable', 'false'); });
  var meta = $('rnMeta');
  if (meta) meta.textContent = p ? ((p.items.length || 'No') + ' item' + (p.items.length === 1 ? '' : 's') + ' saved \u00b7 last change ' + fmtDate(p.u || p.t)) : '';
}
function notesOpen(){ paintNotes(); open('rnModal'); if (!RN_DONE) RN_READY.then(function(){ paintNotes(); }); }
function notesOpenPaper(id){ var n = rnLoad(); n.cur = id; rnSave(n); paintNotes(); }
function notesNew(){
  notesPersist(true);
  dialog({ title:'New paper', body:'Give it a title \u2014 you can change it later.', input:true, placeholder:'e.g. Intention and act in adattādāna', ok:'Create' }).then(function(t){
    if (t === null) return; rnNewPaper(t.trim()); paintNotes(); toast('New paper started');
  });
}
function notesPersist(silent){
  var n = rnLoad(), p = rnCur(n); if (!p) return;
  var ed = $('rnEd'); if (!ed) return;
  if (ed.querySelector('.rn-hint')) return;
  p.title = $('rnTitle').value.trim(); p.html = ed.innerHTML; p.u = stamp();
  rnSave(n); if (!silent) toast('Notes saved');
}
function notesEdit(cmd, arg){ try { D.execCommand(cmd, false, arg || null); } catch(e){} $('rnEd').focus(); }
function notesDelete(){
  var n = rnLoad(), p = rnCur(n); if (!p) return;
  dialog({ title:'Delete this paper?', body:'\u201c' + (p.title || 'Untitled paper') + '\u201d and its ' + p.items.length + ' saved item' + (p.items.length === 1 ? '' : 's') + ' will be removed from this device. This cannot be undone.', ok:'Delete paper', danger:true }).then(function(yes){
    if (!yes) return;
    var n2 = rnLoad(); n2.papers = n2.papers.filter(function(x){ return x.id !== p.id; }); n2.cur = n2.papers.length ? n2.papers[n2.papers.length - 1].id : '';
    rnSave(n2); paintNotes(); toast('Paper deleted');
  });
}

/* ---------- exports ---------- */
function sourcesOf(p){
  var seen = {}, out = [];
  (p.items || []).forEach(function(it){
    var s = it.src || {}; var key = [s.dev, s.no, (s.granth || []).join('|'), (s.refs || []).join(',')].join('#');
    if (!key.replace(/#/g, '') || seen[key]) return; seen[key] = 1; out.push(s);
  });
  return out;
}
function paperTitle(p){ return ($('rnTitle') && $('rnTitle').value.trim()) || p.title || 'Research notes'; }
function paperBody(p){
  var html = ($('rnEd') && !$('rnEd').querySelector('.rn-hint')) ? $('rnEd').innerHTML : (p.html || '');
  var tmp = el('div', '', html); tmp.querySelectorAll('.rn-itembar').forEach(function(b){ b.remove(); });
  tmp.querySelectorAll('.rn-answer').forEach(function(a){ a.innerHTML = mdInline(a.innerHTML); }); return tmp.innerHTML;
}
function docHTML(p, forWord){
  var ses = session(), who = ses && ses.user ? ses.user.name + (ses.user.inst ? ', ' + ses.user.inst : '') : '';
  var title = paperTitle(p), srcs = sourcesOf(p);
  var sources = srcs.length ? '<h2 class="rn-h2">Sources</h2><ol class="rn-sources">' + srcs.map(function(s){
      return '<li>' + esc(citePlain(s)) + '</li>'; }).join('') + '</ol>' : '';
  var css =
    'body{max-width:760px;margin:40px auto;padding:0 24px;font:16px/1.65 Georgia,"Noto Serif",serif;color:#1b2a3a;position:relative}' +
    'h1{font:600 26px/1.25 "Segoe UI",Arial,sans-serif;margin:0 0 4px}' +
    '.rn-h2{font:600 18px/1.3 "Segoe UI",Arial,sans-serif;margin:28px 0 8px}' +
    '.rn-byline{font-size:13px;color:#59636E;margin:0 0 22px}' +
    'blockquote{border-left:3px solid #276598;margin:16px 0 6px;padding:8px 16px;background:#f6f9fc;font-size:18px;line-height:1.7}' +
    '.rn-item{margin:0 0 20px}.rn-answer p{margin:0 0 10px}' +
    '.rn-stamp{font-size:11.5px;color:#59636E;margin:2px 0 0;border-bottom:1px dotted #c9d4de;padding-bottom:6px}' +
    '.rn-sources{font-size:13.5px;color:#334;padding-left:20px}.rn-sources li{margin:6px 0}' +
    '.rn-banner{font-size:12px;color:#276598;letter-spacing:.06em;border-bottom:1px solid #276598;padding-bottom:6px;margin-bottom:24px}' +
    '.rn-foot{font-size:11.5px;color:#59636E;border-top:1px solid #c9d4de;margin-top:36px;padding-top:10px}' +
    '.rn-brief{margin:0 0 26px;padding-bottom:14px;border-bottom:1px solid #c9d4de}.rn-q{font:700 19px/1.35 "Segoe UI","Nirmala UI",Arial,sans-serif;color:#10334F;margin:22px 0 4px}' +
    '.rn-meta{font-size:12px;color:#59636E;margin:0 0 8px}.rn-status{color:#8A1C1C;font-style:italic}.rn-lab{font:700 11.5px "Segoe UI",Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#276598;margin:14px 0 4px}' +
    '.rn-cardref{font-size:12px;color:#59636E;margin:0 0 8px}.rn-points li{margin:0 0 6px}.rn-proof cite{display:block;font:normal 12px "Segoe UI",Arial,sans-serif;color:#59636E}' +
    (forWord ? '' :
      '.rn-wm{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-28deg);font:700 54px/1 "Segoe UI",Arial,sans-serif;' +
      'color:rgba(39,101,152,.07);white-space:nowrap;pointer-events:none;z-index:0;letter-spacing:.06em}' +
      '@media print{.rn-wm{position:fixed}@page{margin:22mm}body{margin:0;max-width:none}}');
  var banner = 'Research notes drawn from the ' + PRODUCT + ' \u00b7 ' + INSTITUTE + ', Ahmedabad \u00b7 gitarthganga.com';
  var footer = 'Passages and readings in this document were extracted from the ' + PRODUCT + ' of ' + INSTITUTE + '. ' +
    'Each item carries the sub-subject and granth it was taken from; cite those, not the AI reading. ' +
    'Exported ' + today() + '.';
  var head = forWord
    ? '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>' + esc(title) + '</title>' +
      '<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->' +
      '<style>@page Section1{size:8.5in 11in;margin:1in;mso-footer:f1;mso-header:h1}div.Section1{page:Section1}p.MsoFooter,p.MsoHeader{font:10pt Arial;color:#59636E}' + css + '</style></head><body><div class="Section1">' +
      '<div style="mso-element:header" id="h1"><p class="MsoHeader">' + esc(banner) + '</p></div>'
    : '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>' + css + '</style></head><body>' +
      '<div class="rn-wm">' + PRODUCT + ' \u00b7 ' + INSTITUTE + '</div>';
  var tail = forWord
    ? '<div style="mso-element:footer" id="f1"><p class="MsoFooter">Extracted from the ' + PRODUCT + ' \u00b7 ' + INSTITUTE + ' \u00b7 ' + esc(today()) + '</p></div></div></body></html>'
    : '</body></html>';
  return head +
    '<p class="rn-banner">' + esc(banner) + '</p>' +
    '<h1>' + esc(title) + '</h1>' +
    '<p class="rn-byline">' + (who ? esc(who) + ' \u00b7 ' : '') + esc(today()) + '</p>' +
    paperBody(p) + sources +
    '<p class="rn-foot">' + esc(footer) + '</p>' + tail;
}
function toMarkdown(p){
  var tmp = el('div', '', paperBody(p)), title = paperTitle(p);
  tmp.querySelectorAll('.rn-stamp').forEach(function(s){ s.textContent = '\n_' + s.textContent.trim() + '_\n'; });
  tmp.querySelectorAll('blockquote').forEach(function(b){ b.textContent = '\n> ' + b.textContent.trim() + '\n'; });
  tmp.querySelectorAll('h2,h3').forEach(function(h){ h.textContent = '\n## ' + h.textContent.trim() + '\n'; });
  tmp.querySelectorAll('p').forEach(function(x){ x.textContent = '\n' + x.textContent.trim() + '\n'; });
  tmp.querySelectorAll('li').forEach(function(x){ x.textContent = '\n- ' + x.textContent.trim(); });
  var md = '# ' + title + '\n\n_Research notes drawn from the ' + PRODUCT + ' \u00b7 ' + INSTITUTE + ' \u00b7 ' + today() + '_\n\n' +
    tmp.textContent.replace(/\n{3,}/g, '\n\n').trim();
  var srcs = sourcesOf(p);
  if (srcs.length) md += '\n\n## Sources\n\n' + srcs.map(function(s, i){ return (i + 1) + '. ' + citePlain(s); }).join('\n');
  return md + '\n';
}
function toText(p){
  return toMarkdown(p).replace(/^#+\s*/gm, '').replace(/^> /gm, '    ').replace(/_/g, '');
}
/* the logo, as a data URI, so the print window (about:blank) and the PPT can embed it */
var LOGO = null;
function logoData(){
  if (LOGO) return Promise.resolve(LOGO);
  return fetch('logo-circle.png').then(function(r){ return r.blob(); }).then(function(bl){
    return new Promise(function(res){ var fr = new FileReader(); fr.onload = function(){ LOGO = fr.result; res(LOGO); }; fr.readAsDataURL(bl); });
  }).catch(function(){ return ''; });
}
function fadedLogo(alpha){
  return logoData().then(function(src){
    if (!src) return '';
    return new Promise(function(res){
      var im = new Image(); im.onload = function(){
        var c = D.createElement('canvas'); c.width = 600; c.height = 600; var g = c.getContext('2d');
        g.globalAlpha = alpha; g.drawImage(im, 0, 0, 600, 600); res(c.toDataURL('image/png'));
      }; im.onerror = function(){ res(''); }; im.src = src;
    });
  });
}
function b64bytes(dataUrl){ var b = atob(String(dataUrl).split(',')[1] || ''), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
function loadDocx(){
  if (W.docx) return Promise.resolve();
  return new Promise(function(res, rej){ var sc = D.createElement('script'); sc.src = 'vendor-docx.js'; sc.onload = function(){ res(); }; sc.onerror = rej; D.head.appendChild(sc); });
}
W.ggDocxLoad = loadDocx;   /* v44.16: gg-article.js makes its own Word document */
function exportWord(p){
  toast('Preparing the Word document\u2026');
  Promise.all([loadDocx(), logoData(), fadedLogo(0.07)]).then(function(r){
    var X = W.docx, logo = r[1], wm = r[2], FONT = 'Nirmala UI', BLUE = '276598', GREY = '59636E', NAVY = '10334F';
    var ses = session(), who = ses && ses.user ? ses.user.name : '';
    function run(t, o){ return new X.TextRun(Object.assign({ text:t, font:FONT, size:22 }, o || {})); }
    function para(t, o, ro){ return new X.Paragraph(Object.assign({ children:[run(t, ro)], spacing:{ after:120, line:300 } }, o || {})); }
    var kids = [
      new X.Paragraph({ children:[run(paperTitle(p), { bold:true, size:36, color:NAVY, font:'Segoe UI' })], spacing:{ after:80 } }),
      para((who ? who + ' \u00b7 ' : '') + today(), { spacing:{ after:320 } }, { size:19, color:GREY })
    ];
    function quotePara(t){ return new X.Paragraph({ children:[run(t, { size:24 })], indent:{ left:280 }, spacing:{ before:100, after:60, line:320 },
      border:{ left:{ style:X.BorderStyle.SINGLE, size:18, color:BLUE, space:10 } }, shading:{ type:X.ShadingType.CLEAR, fill:'F3F7FB' } }); }
    function label(t){ return new X.Paragraph({ children:[run(t, { bold:true, size:18, color:BLUE })], spacing:{ before:160, after:60 }, keepNext:true }); }
    (p.items || []).forEach(function(it){
      var src = it.src || {};
      if (it.k === 'brief'){   /* v43 notes round: numbered entry - question, cards, answer, From the Kosh */
        var e = it.brief || {};
        kids.push(new X.Paragraph({ children:[run((e.num ? e.num + '. ' : '') + (e.q || ''), { bold:true, size:26, color:NAVY })], spacing:{ before:280, after:60 }, keepNext:true }));
        kids.push(para(briefMeta(e), { spacing:{ after:80 } }, { size:17, color:GREY }));
        if (briefStatus(e)) kids.push(para(briefStatus(e), { spacing:{ after:80 } }, { size:19, color:'8A1C1C', italics:true }));
        if (e.cards && e.cards.length){
          kids.push(label(typeShown(e.cards[0].type || 'स्वरूप') + ' cards'));
          e.cards.forEach(function(c){ kids.push(quotePara(c.text)); kids.push(para([c.granth, c.pos].filter(Boolean).join(' \u00b7 '), { spacing:{ after:80 } }, { size:17, color:GREY }));
            if (c.full){ kids.push(label('Whole passage (' + c.full.length.toLocaleString('en-IN') + ' letters)')); kids.push(quotePara(c.full)); } });
        }
        if (e.points && e.points.length){ kids.push(label('Answer')); e.points.forEach(function(pt, i){ kids.push(new X.Paragraph({ children:[run((i + 1) + '.  ' + mdStrip(pt))], indent:{ left:360, hanging:360 }, spacing:{ after:100, line:300 } })); }); }
        if (e.proofs && e.proofs.length){ kids.push(label('From the Kosh')); e.proofs.forEach(function(x){ kids.push(quotePara('\u201c' + x.quote + '\u201d')); kids.push(para(x.label, { spacing:{ after:80 } }, { size:17, color:GREY })); }); }
        kids.push(new X.Paragraph({ children:[], spacing:{ after:200 }, border:{ bottom:{ style:X.BorderStyle.SINGLE, size:4, color:'C9D4DE', space:4 } } }));
        return;
      }
      if (it.k === 'passage'){
        kids.push(new X.Paragraph({ children:[run(it.text, { size:25 })], indent:{ left:280 }, spacing:{ before:120, after:80, line:320 },
          border:{ left:{ style:X.BorderStyle.SINGLE, size:18, color:BLUE, space:10 } }, shading:{ type:X.ShadingType.CLEAR, fill:'F3F7FB' } }));
      } else {
        var txt = it.k === 'answer' ? it.text : stripTags(it.html || it.text || '');
        String(txt).split(/\n\n+/).forEach(function(pt){
          if (!pt.trim()) return;
          var runs = String(pt.replace(/\n/g, ' ')).split(/(\*\*[^*]+?\*\*)/).filter(Boolean).map(function(seg){
            var b = /^\*\*[^*]+\*\*$/.test(seg); return run(mdStrip(b ? seg.slice(2, -2) : seg), b ? { bold:true } : null); });
          kids.push(new X.Paragraph({ children:runs, spacing:{ after:120, line:300 } }));
        });
      }
      kids.push(para(stripTags(stampHTML(src)), { spacing:{ after:280 }, border:{ bottom:{ style:X.BorderStyle.DOTTED, size:4, color:'C9D4DE', space:4 } } }, { size:16, color:GREY }));
    });
    var srcs = sourcesOf(p);
    if (srcs.length){
      kids.push(new X.Paragraph({ children:[run('Sources', { bold:true, size:26, color:NAVY, font:'Segoe UI' })], spacing:{ before:240, after:120 } }));
      srcs.forEach(function(x, k){ kids.push(para((k + 1) + '.  ' + citePlain(x), null, { size:19 })); });
    }
    kids.push(para('Extracts and readings drawn from the ' + PRODUCT + ' of ' + INSTITUTE + ', Ahmedabad. Cite the sub-subject and granth each item came from, not the AI reading.', { spacing:{ before:280 } }, { size:16, color:GREY, italics:true }));
    var headerKids = wm ? [new X.Paragraph({ children:[ new X.ImageRun({ type:'png', data:b64bytes(wm), transformation:{ width:420, height:420 },
      floating:{ horizontalPosition:{ relative:X.HorizontalPositionRelativeFrom.PAGE, align:X.HorizontalPositionAlign.CENTER },
                 verticalPosition:{ relative:X.VerticalPositionRelativeFrom.PAGE, align:X.VerticalPositionAlign.CENTER }, behindDocument:true } }) ] })] : [new X.Paragraph({ children:[] })];
    var footKids = [];
    if (logo) footKids.push(new X.ImageRun({ type:'png', data:b64bytes(logo), transformation:{ width:18, height:18 } }));
    footKids.push(run('  \u0917\u0940\u0924\u093e\u0930\u094d\u0925 \u0917\u0902\u0917\u093e', { size:22, bold:true, color:BLUE }));
    var doc = new X.Document({ creator:INSTITUTE, title:paperTitle(p), sections:[{
      properties:{ page:{ margin:{ top:1200, bottom:1200, left:1200, right:1200 } } },
      headers:{ default:new X.Header({ children:headerKids }) },
      footers:{ default:new X.Footer({ children:[ new X.Paragraph({ alignment:X.AlignmentType.CENTER, children:footKids }) ] }) },
      children:kids }] });
    return X.Packer.toBlob(doc).then(function(blob){
      var base = paperTitle(p).replace(/[^\w\u0900-\u097F]+/g, '_').replace(/^_+|_+$/g, '') || 'Research_notes';
      var a = el('a'); a.href = URL.createObjectURL(blob); a.download = base + '.docx'; D.body.appendChild(a); a.click();
      setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast('Word document downloaded');
    });
  }).catch(function(e){ toast('Could not build the Word document \u2014 please try again'); if (W.console) console.error(e); });
}
function printHTML(p, logo){
  var ses = session(), who = ses && ses.user ? ses.user.name + (ses.user.inst ? ', ' + ses.user.inst : '') : '';
  var title = paperTitle(p), srcs = sourcesOf(p);
  var sources = srcs.length ? '<h2 class="h2">Sources</h2><ol class="src">' + srcs.map(function(x){ return '<li>' + esc(citePlain(x)) + '</li>'; }).join('') + '</ol>' : '';
  /* @page margin 0 removes the browser's own header and footer (title, date,
     about:blank, page numbers). The repeating thead/tfoot give every page its
     top and bottom margin; fixed elements repeat on every printed page. */
  return '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title>' +
    '<link href="https://fonts.googleapis.com/css2?family=Jaini&display=block" rel="stylesheet"><style>' +
    '@page{size:A4;margin:0}' +
    'html,body{margin:0;padding:0}' +
    'body{font:12pt/1.6 Georgia,"Noto Serif","Nirmala UI",serif;color:#1b2a3a;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'table.page{width:100%;border-collapse:collapse}table.page td{padding:0 18mm}' +
    '.top{height:16mm}.bot{height:22mm}' +
    'h1{font:600 20pt/1.25 "Segoe UI",Arial,sans-serif;margin:0 0 2mm;color:#10334F}' +
    '.by{font-size:10pt;color:#59636E;margin:0 0 8mm}' +
    '.h2{font:600 13pt/1.3 "Segoe UI",Arial,sans-serif;margin:8mm 0 3mm;color:#10334F}' +
    'blockquote{border-left:2.5pt solid #276598;margin:4mm 0 1.5mm;padding:2mm 4mm;background:#F3F7FB;font-size:13pt;line-height:1.7}' +
    '.rn-item{margin:0 0 6mm}.rn-item blockquote{break-inside:avoid}.rn-stamp{break-before:avoid}.rn-answer p{margin:0 0 2.5mm;orphans:3;widows:3}' +
    '.rn-stamp{font:8.5pt/1.45 "Segoe UI",Arial,sans-serif;color:#59636E;margin:1mm 0 0;border-bottom:.5pt dotted #c9d4de;padding-bottom:2mm}' +
    '.src{font-size:10pt;color:#334;padding-left:6mm}.src li{margin:1.5mm 0}' +
    '.wm{position:fixed;left:50%;top:50%;width:110mm;height:110mm;margin:-55mm 0 0 -55mm;opacity:.06;z-index:-1}' +
    '.ft{position:fixed;left:0;right:0;bottom:6mm;text-align:center;font:400 13pt Jaini,"Nirmala UI",serif;color:#276598}' +
    '.ft img{width:6mm;height:6mm;vertical-align:-1.4mm;margin-right:2mm}' +
    '.note{font-size:8.5pt;color:#59636E;margin-top:8mm;border-top:.5pt solid #c9d4de;padding-top:2.5mm}' +
    '.rn-brief{margin:0 0 7mm;padding-bottom:4mm;border-bottom:.5pt solid #c9d4de}.rn-q{font:700 14pt/1.35 "Segoe UI","Nirmala UI",Arial,sans-serif;color:#10334F;margin:6mm 0 1mm;break-after:avoid}' +
    '.rn-meta{font:8.5pt/1.45 "Segoe UI",Arial,sans-serif;color:#59636E;margin:0 0 2mm}.rn-status{color:#8A1C1C;font-style:italic;margin:0 0 2mm}' +
    '.rn-lab{font:700 8.5pt/1.3 "Segoe UI",Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#276598;margin:3.5mm 0 1mm;break-after:avoid}' +
    '.rn-cardref{font:8.5pt/1.45 "Segoe UI",Arial,sans-serif;color:#59636E;margin:0 0 2mm}.rn-points{margin:0 0 2mm 5mm;padding:0}.rn-points li{margin:0 0 1.8mm}' +
    '.rn-proof cite{display:block;font:normal 8.5pt/1.4 "Segoe UI",Arial,sans-serif;color:#59636E;margin-top:1mm}.rn-card,.rn-full,.rn-proof{break-inside:auto}' +
    '@media screen{body{background:#eef2f6}table.page{max-width:210mm;margin:0 auto;background:#fff}}' +
    '</style></head><body>' +
    (logo ? '<img class="wm" src="' + logo + '" alt="">' : '') +
    '<div class="ft">' + (logo ? '<img src="' + logo + '" alt="">' : '') + '\u0917\u0940\u0924\u093e\u0930\u094d\u0925 \u0917\u0902\u0917\u093e</div>' +
    '<table class="page"><thead><tr><td class="top"></td></tr></thead><tfoot><tr><td class="bot"></td></tr></tfoot><tbody><tr><td>' +
      '<h1>' + esc(title) + '</h1>' +
      '<p class="by">' + (who ? esc(who) + ' \u00b7 ' : '') + esc(today()) + '</p>' +
      paperBody(p) + sources +
      '<p class="note">Extracts and readings drawn from the ' + PRODUCT + ' of ' + INSTITUTE + ', Ahmedabad. Each item carries the sub-subject and granth it was taken from; cite those, not the AI reading.</p>' +
    '</td></tr></tbody></table></body></html>';
}
function exportPDF(p){
  var w = W.open('', '_blank');
  if (!w){ toast('Allow pop-ups for this site to save a PDF'); return; }
  w.document.open(); w.document.write('<p style="font:14px sans-serif;padding:24px">Preparing\u2026</p>'); w.document.close();
  logoData().then(function(logo){
    w.document.open();
    w.document.write(printHTML(p, logo).replace('</body>', '<script>window.onload=function(){var go=function(){setTimeout(function(){window.print();},250);};if(document.fonts&&document.fonts.ready){Promise.race([document.fonts.ready,new Promise(function(r){setTimeout(r,2500);})]).then(go);}else go();};<\/script></body>'));
    w.document.close();
    toast('Choose \u201cSave as PDF\u201d in the print dialog');
  });
}
/* ---------- PowerPoint ---------- */
function loadPptx(){
  if (W.PptxGenJS) return Promise.resolve();
  return new Promise(function(res, rej){
    var sc = D.createElement('script'); sc.src = 'vendor-pptxgen.js'; sc.onload = function(){ res(); }; sc.onerror = rej; D.head.appendChild(sc);
  });
}
function chunks(text, n){
  var out = [], parts = String(text || '').split(/\n\n+/), cur = '';
  parts.forEach(function(pt){
    if ((cur + '\n\n' + pt).length > n && cur){ out.push(cur); cur = pt; }
    else cur = cur ? cur + '\n\n' + pt : pt;
    while (cur.length > n * 1.4){ var cut = cur.lastIndexOf(' ', n); if (cut < n * .5) cut = n; out.push(cur.slice(0, cut)); cur = cur.slice(cut).trim(); }
  });
  if (cur) out.push(cur);
  return out.length ? out : [''];
}
function exportPPT(p){
  toast('Preparing the presentation\u2026');
  Promise.all([loadPptx(), logoData()]).then(function(r){
    var logo = r[1], pres = new W.PptxGenJS();
    pres.layout = 'LAYOUT_WIDE'; pres.title = paperTitle(p); pres.company = INSTITUTE;
    var NAVY = '10334F', BLUE = '276598', GREY = '59636E', FONT = 'Nirmala UI';
    pres.defineSlideMaster({ title:'GG', background:{ color:'FFFFFF' }, objects:[
      { text:{ text:'\u0917\u0940\u0924\u093e\u0930\u094d\u0925 \u0917\u0902\u0917\u093e', options:{ x:0, y:7.0, w:13.333, h:0.35, align:'center', fontFace:'Nirmala UI', fontSize:12, bold:true, color:BLUE } } }
    ].concat(logo ? [{ image:{ data:logo, x:12.55, y:0.3, w:0.48, h:0.48 } }] : []) });
    var ses = session(), who = ses && ses.user ? ses.user.name : '';
    /* title slide */
    var t = pres.addSlide({ masterName:'GG' });
    if (logo) t.addImage({ data:logo, x:5.92, y:1.0, w:1.5, h:1.5 });
    t.addText(paperTitle(p), { x:0.8, y:2.8, w:11.73, h:1.2, align:'center', fontFace:'Segoe UI', fontSize:34, bold:true, color:NAVY, fit:'shrink' });
    t.addText((who ? who + ' \u00b7 ' : '') + today(), { x:0.8, y:4.0, w:11.73, h:0.5, align:'center', fontFace:'Segoe UI', fontSize:15, color:GREY });
    t.addText('Research notes from the ' + PRODUCT, { x:0.8, y:4.55, w:11.73, h:0.45, align:'center', fontFace:'Segoe UI', fontSize:13, italic:true, color:BLUE });
    /* one slide per saved item (long answers continue onto further slides) */
    (p.items || []).forEach(function(it, i){
      var src = it.src || {}, stampTxt = stripTags(stampHTML(src));
      var head = src.dev ? src.dev + (src.no ? '  (' + src.no + ')' : '') : (src.question ? 'Reading: \u201c' + src.question.slice(0, 70) + (src.question.length > 70 ? '\u2026' : '') + '\u201d' : (src.vishay ? vishayLabel(src.vishay) : 'Note ' + (i + 1)));
      var body = it.k === 'passage' ? it.text : mdStrip(it.text || stripTags(it.html || ''));
      var parts = chunks(body, it.k === 'passage' ? 520 : 700);
      parts.forEach(function(part, j){
        var sl = pres.addSlide({ masterName:'GG' });
        sl.addText(head + (parts.length > 1 ? '  \u00b7  ' + (j + 1) + '/' + parts.length : ''), { x:0.6, y:0.35, w:11.6, h:0.6, fontFace:FONT, fontSize:22, bold:true, color:BLUE });
        if (it.k === 'passage'){
          sl.addShape(pres.ShapeType.rect, { x:0.6, y:1.25, w:0.06, h:4.6, fill:{ color:BLUE }, line:{ color:BLUE } });
          sl.addText(part, { x:0.85, y:1.2, w:11.6, h:4.7, fontFace:FONT, fontSize:20, color:'1B2A3A', valign:'top', fit:'shrink', paraSpaceAfter:8 });
        } else {
          sl.addText(part, { x:0.6, y:1.2, w:12.0, h:4.9, fontFace:FONT, fontSize:16, color:'1B2A3A', valign:'top', fit:'shrink', paraSpaceAfter:8 });
        }
        sl.addText(stampTxt, { x:0.6, y:6.2, w:12.1, h:0.6, fontFace:FONT, fontSize:10, color:GREY, valign:'top', fit:'shrink' });
      });
    });
    var srcs = sourcesOf(p);
    if (srcs.length){
      var sS = pres.addSlide({ masterName:'GG' });
      sS.addText('Sources', { x:0.6, y:0.35, w:11.6, h:0.6, fontFace:'Segoe UI', fontSize:22, bold:true, color:NAVY });
      sS.addText(srcs.map(function(x, k){ return { text:(k + 1) + '.  ' + citePlain(x), options:{ breakLine:true } }; }),
        { x:0.6, y:1.2, w:12.1, h:5.6, fontFace:FONT, fontSize:12, color:'1B2A3A', valign:'top', fit:'shrink', paraSpaceAfter:6 });
    }
    var base = paperTitle(p).replace(/[^\w\u0900-\u097F]+/g, '_').replace(/^_+|_+$/g, '') || 'Research_notes';
    return pres.writeFile({ fileName: base + '.pptx' }).then(function(){ toast('PowerPoint downloaded'); });
  }).catch(function(){ toast('Could not build the presentation \u2014 please try again'); });
}
function stripTags(h){ var d = el('div', '', h); return (d.textContent || '').replace(/\s+\n/g, '\n').trim(); }
function notesExport(kind){
  notesPersist(true);
  var p = rnCur(); if (!p || !(p.items || []).length && !$('rnEd').textContent.trim()){ toast('Nothing to export yet'); return; }
  if (kind === 'ppt') exportPPT(p); else if (kind === 'word') exportWord(p); else exportPDF(p);
  var m = $('rnExport'); if (m) m.hidden = true;
}
/* v44 (13 Nov 2026): EXPORT ALL NOTES - every paper in one .html file the reader keeps (the notes live in this browser only).
   It opens in any browser; the notes are also inside it as data (script#gg-notes-data), so they can be brought back later. */
function notesExportAll(){
  try { notesPersist(true); } catch(e){}
  var n = rnLoad(), papers = (n.papers || []).filter(function(p){ return (p.items || []).length || String(p.html || '').replace(/<[^>]*>/g, '').trim(); });
  if (!papers.length){ toast('Nothing to export yet'); return; }
  var d = new Date(), ymd = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  var html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Research notes \u2014 ' + esc(PRODUCT) + ' \u2014 ' + ymd + '</title><style>' +
    'body{font-family:"Noto Sans Devanagari","Noto Sans Gujarati",system-ui,sans-serif;max-width:860px;margin:32px auto;padding:0 16px;line-height:1.65;color:#10334F}' +
    'h1{font-size:26px}h2{font-size:21px;border-top:1px solid #ccd5df;padding-top:18px;margin-top:32px}' +
    'blockquote{margin:8px 0;padding:8px 12px;border-left:3px solid #276598;background:#f4f8fb}cite{display:block;font-size:13px;color:#59636E;font-style:normal}' +
    '.rn-itembar,button{display:none}.rn-meta,.rn-meta2,.rn-stamp{font-size:13px;color:#59636E}</style></head><body>' +
    '<h1>Research notes \u2014 ' + esc(PRODUCT) + '</h1><p>' + esc(INSTITUTE + ' \u00b7 exported ' + today() + ' \u00b7 ' + papers.length + ' paper' + (papers.length === 1 ? '' : 's')) + '</p>' +
    papers.map(function(p){ return '<section><h2>' + esc(p.title || 'Untitled paper') + '</h2>' + (p.html || '') + '</section>'; }).join('') +
    '<script type="application/json" id="gg-notes-data">' + JSON.stringify(n).replace(/</g, '\\u003c') + '<\/script></body></html>';
  download('gg-research-notes-' + ymd + '.html', html, 'text/html;charset=utf-8');
}
function notesToggleExport(){ var m = $('rnExport'); if (m) m.hidden = !m.hidden; }

/* ============================================================
   §2  CITE
   ============================================================ */
function citeSrc(t, s){
  return { product:PRODUCT, v:t.v, vishay:t.vishay, dev:t.dev, no:t.no, kind:s ? s.t : '', granth:s && s.g ? s.g.slice() : [], date:stamp() };
}
function accessed(style){
  var d = new Date();
  var m = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var mla = ['Jan.','Feb.','Mar.','Apr.','May','June','July','Aug.','Sept.','Oct.','Nov.','Dec.'];
  return style === 'mla' ? d.getDate() + ' ' + mla[d.getMonth()] + ' ' + d.getFullYear() : d.getDate() + ' ' + m[d.getMonth()] + ' ' + d.getFullYear();
}
function subLabel(s){ return (s.dev ? s.dev : '') + (s.no ? ' (' + s.no + ')' : ''); }
function vishayPart(s){ return s.vishay ? 'Vishay ' + (s.v ? s.v + ': ' : '') + vishayLabel(s.vishay) : ''; }
function citePlain(s){
  /* v41: the owner's form - "Vishay 1: अचौर्य, sub-subject 1.34 (सूक्ष्मअदत्तादान); quoting <granth>." - no product name, no address, no access date */
  var out = (s.vishay ? vishayPart(s) : PRODUCT) + (s.no ? ', sub-subject ' + s.no : '') + (s.dev ? ' (' + s.dev + ')' : '');
  if (s.granth && s.granth.length) out += '; quoting ' + s.granth.join('; ');
  if (s.refs && s.refs.length) out += '; Kosh references ' + s.refs.join(', ');
  return out + '.';
}
function citeAPA(s){
  var y = new Date().getFullYear();
  return INSTITUTE + '. (' + y + '). ' + (s.dev ? subLabel(s) + ' [Sub-subject entry]. ' : '') + 'In ' + PRODUCT + (s.vishay ? ', ' + vishayPart(s) : '') + '. ' +
    (s.granth && s.granth.length ? 'Quoting ' + s.granth.join('; ') + '. ' : '') + 'Retrieved ' + accessed('plain') + ', from ' + KOSH_URL;
}
function citeMLA(s){
  var y = new Date().getFullYear();
  return INSTITUTE + '. \u201c' + (s.dev ? subLabel(s) : PRODUCT) + '.\u201d ' + PRODUCT + (s.vishay ? ', ' + vishayPart(s) : '') + ', ' + INSTITUTE + ', ' + y + ', ' + KOSH_URL + '. Accessed ' + accessed('mla') + '.' +
    (s.granth && s.granth.length ? ' Quoting ' + s.granth.join('; ') + '.' : '');
}
function citeChicago(s){
  var y = new Date().getFullYear();
  return INSTITUTE + '. \u201c' + (s.dev ? subLabel(s) : PRODUCT) + '.\u201d In ' + PRODUCT + (s.vishay ? ', ' + vishayPart(s) : '') + '. Ahmedabad: ' + INSTITUTE + ', ' + y + '. ' + KOSH_URL + '.' +
    (s.granth && s.granth.length ? ' Quoting ' + s.granth.join('; ') + '.' : '');
}
/* PUBLIC: open the citation window for one source, or for an AI answer (pass refs) */
function openCite(src, isAnswer){
  if (gate('cite')) return;
  var body = $('ctBody'), srcs = [];
  if (isAnswer){
    (src.refs || []).forEach(function(no){ var t = typeof W.byNo === 'function' ? W.byNo(no) : null; if (t) srcs.push(citeSrc(t)); });
    body.innerHTML = '<p class="ct-note">An AI reading is not a citable source. What you cite is the Kosh sub-subject the reading drew on \u2014 and, where a passage was quoted, the granth the Kosh took it from. ' +
      (srcs.length ? 'This answer drew on ' + srcs.length + ' sub-subject' + (srcs.length === 1 ? '' : 's') + ':' : 'This answer did not name a sub-subject; cite the Kosh as a whole:') + '</p>';
    if (!srcs.length) srcs.push({ product:PRODUCT, date:stamp() });
  } else { srcs.push(src); body.innerHTML = ''; }
  srcs.forEach(function(s){
    var block = el('div', 'ct-src');
    block.innerHTML = (s.dev ? '<p class="mini-label"><span class="dev">' + esc(s.dev) + '</span>' + (s.no ? ' \u00b7 ' + esc(s.no) : '') + (s.vishay ? ' \u00b7 ' + esc(vishayPart(s)) : '') + '</p>' : '') +
      (s.granth && s.granth.length ? '<p class="ct-granth">Quoted from: ' + esc(s.granth.join('; ')) + ' \u2014 as recorded in the Kosh. Cite the granth itself for the passage; cite the Kosh for the classification.</p>' : '');
    [['Institute form', citePlain(s)], ['APA', citeAPA(s)], ['MLA', citeMLA(s)], ['Chicago', citeChicago(s)]].forEach(function(row){
      var r = el('div', 'ct-row');
      r.innerHTML = '<span class="ct-style">' + row[0] + '</span><p class="ct-text"></p><button class="rs-mini">Copy</button>';
      r.querySelector('.ct-text').textContent = row[1];
      r.querySelector('button').onclick = function(){ copy(row[1]); };
      block.appendChild(r);
    });
    var add = el('button', 'btn btn-ghost btn-sm', 'Add to research notes as a footnote');
    add.onclick = function(){ saveToNotes({ k:'text', html:'<p class="rn-cite">' + esc(citePlain(s)) + '</p>', text:citePlain(s), src:s }); };
    block.appendChild(add);
    if (W.ggCite){ var cn = el('button', 'btn btn-ghost btn-sm', 'Cite note'); cn.onclick = function(){ ggCite.open([{ cite:citePlain(s), quote:'', url:s.no ? new URL('achaurya#browse/' + s.no.split('.')[0] + '/' + s.no, location.href).href : KOSH_URL }]); }; block.appendChild(cn); }   /* v44.26 */
    body.appendChild(block);
  });
  open('ctModal');
}

/* ============================================================
   §3  DICTIONARY
   ============================================================ */
var DICT = null;
function buildDict(){
  if (DICT) return DICT;
  var list = [];
  (W.GG_GLOSSARY || []).forEach(function(g){ list.push({ dev:g.dev, iast:g.iast, en:g.en, note:g.note || '', from:'glossary' }); });
  if (typeof W.KOSH !== 'undefined'){
    var SYN = /पर्यायवाची|विकल्पवाची/, ETY = /व्युत्पत्ति/, DEF = /स्वरूप|लक्षण|व्याख्या/;
    W.KOSH.forEach(function(t){
      var e = { dev:t.dev, iast:iast(t.dev), en:t.en || '', from:'kosh', t:t, ety:[], syn:[], def:null };
      (t.sc || []).forEach(function(s){
        if (ETY.test(s.t)) e.ety.push(s);
        else if (SYN.test(s.t)) e.syn.push(s);
        else if (!e.def && DEF.test(s.t)) e.def = s;
      });
      list.push(e);
    });
  }
  var seen = {};
  DICT = list.filter(function(e){ var k = e.dev; if (seen[k]) return false; seen[k] = 1; return true; })
             .sort(function(a, b){ return (a.dev || '').localeCompare(b.dev || '', 'hi'); });
  return DICT;
}
function dictSearch(q){
  q = String(q || '').trim();
  var all = buildDict();
  if (!q) return all;
  var lq = q.toLowerCase(), M = W.ggMatch;
  return all.filter(function(e){
    if ((e.dev || '').indexOf(q) > -1) return true;
    if ((e.en || '').toLowerCase().indexOf(lq) > -1) return true;
    if (e.t && ((e.t.sub || []).join(' ') + ' ' + (e.t.fields || '')).toLowerCase().indexOf(lq) > -1) return true;
    if (M){ if (M.has(e.dev, q) || M.has(e.iast, q)) return true; }
    else if ((e.iast || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').indexOf(lq) > -1) return true;
    return false;
  });
}
function dictHistoryHTML(){
  var M = W.ggMatch; if (!M) return '';
  var on = M.histOn(), recent = on ? M.histGet('dict') : [];
  return '<div class="dc-hist"><label class="dc-switch"><input type="checkbox"' + (on ? ' checked' : '') + ' onchange="ggTools.dictHistToggle(this.checked)"> Remember my searches on this device</label>' +
    (on && recent.length ? '<span class="dc-recent">Recent: ' + recent.slice(0, 8).map(function(r){ return '<button type="button" onclick="ggTools.dictPick(' + JSON.stringify(r).replace(/"/g, '&quot;') + ')">' + esc(r) + '</button>'; }).join('') +
      '<button type="button" class="dc-clear" onclick="ggTools.dictHistClear()">clear</button></span>' : '') + '</div>';
}
function paintDict(q, pick){
  var list = dictSearch(q), host = $('dcList'), det = $('dcDetail'), M = W.ggMatch;
  $('dcCount').textContent = list.length + ' term' + (list.length === 1 ? '' : 's') + (q ? ' match' : '');
  var hist = $('dcHist'); if (hist) hist.innerHTML = dictHistoryHTML();
  var dym = '';
  if (q && !list.length && M){
    var names = []; buildDict().forEach(function(e){ names.push(e.dev); if (e.iast) names.push(e.iast); });
    dym = M.chips(q, names, "ggTools.dictPick('%s')", 6);
  }
  host.innerHTML = dym + (list.slice(0, 200).map(function(e, i){
    return '<button class="dc-item' + (pick && pick.dev === e.dev ? ' on' : '') + '" data-i="' + i + '">' +
      '<span class="dev">' + esc(e.dev) + '</span>' + (e.iast ? '<i>' + esc(e.iast) + '</i>' : '') +
      (e.from === 'kosh' ? '<small>Kosh</small>' : '') + '</button>';
  }).join('') || '<p class="rs-empty">No term matches' + (dym ? '' : '. Try the English meaning, or a shorter spelling') + '.</p>');
  host.querySelectorAll('.dc-item').forEach(function(b){ b.onclick = function(){ dictShow(list[+b.getAttribute('data-i')]); }; });
  if (pick) dictShow(pick); else if (list.length && !det.innerHTML) dictShow(list[0]);
}
function dictPick(term){ var q = $('dcQ'); q.value = term; $('dcDetail').innerHTML = ''; var e = buildDict().filter(function(x){ return x.dev === term || x.iast === term; })[0]; paintDict(term, e || null); if (W.ggMatch) W.ggMatch.histAdd('dict', term); }
function dictHistToggle(on){ if (W.ggMatch) W.ggMatch.histSet(on); var h = $('dcHist'); if (h) h.innerHTML = dictHistoryHTML(); toast(on ? 'Searches will be remembered on this device' : 'Search history off and cleared'); }
function dictHistClear(){ if (W.ggMatch) W.ggMatch.histClear(); var h = $('dcHist'); if (h) h.innerHTML = dictHistoryHTML(); }
/* a working English gloss for a Kosh term that has none, from its components */
function glossOf(dev){
  var G = W.GG_GLOSS || {}; var s = String(dev || '').replace(/\s*\{.*\}\s*/g, '').replace(/\s+/g, '');
  var keys = Object.keys(G).sort(function(a, b){ return b.length - a.length; });
  var parts = [], i = 0, guard = 0;
  while (i < s.length && guard++ < 40){
    var hit = null;
    for (var k = 0; k < keys.length; k++){ if (s.indexOf(keys[k], i) === i){ hit = keys[k]; break; } }
    if (hit){ parts.push({ dev:hit, en:G[hit] }); i += hit.length; }
    else { var j = i + 1; while (j < s.length && !keys.some(function(kk){ return s.indexOf(kk, j) === j; })) j++; parts.push({ dev:s.slice(i, j), en:null }); i = j; }
  }
  if (!parts.some(function(p){ return p.en; })) return null;
  return parts;
}
function dictShow(e){
  var det = $('dcDetail'); if (!det || !e) return;
  $('dcList').querySelectorAll('.dc-item').forEach(function(b){ b.classList.toggle('on', b.querySelector('.dev').textContent === e.dev); });
  var h = '<h4 class="dc-dev dev">' + esc(e.dev) + '</h4>' + (e.iast ? '<p class="dc-iast">' + esc(e.iast) + '</p>' : '');
  if (e.en) h += '<p class="dc-en">' + esc(e.en) + '</p>';
  if (e.from === 'kosh' && e.t){
    var t = e.t, nRefs = (t.sc && t.sc.length) || t.scCount || 0;
    /* v43 Batch 2D: where this page has not loaded the sub-subject's passages, the names index knows how many it has */
    if (!nRefs && W.KOSH_NAMES && W.KOSH_NAMES.k){ var ne = W.KOSH_NAMES.k.filter(function(x){ return x.no === t.no; })[0]; if (ne && ne.n) nRefs = ne.n; }
    var hasRefs = nRefs > 0;
    if (!e.en){
      var g = glossOf(t.dev);
      if (g) h += '<p class="dc-en dc-gloss">' + g.map(function(p){ return p.en ? '<span class="dc-gp"><span class="dev">' + esc(p.dev) + '</span> ' + esc(p.en) + '</span>' : '<span class="dc-gp dc-gq"><span class="dev">' + esc(p.dev) + '</span></span>'; }).join('<span class="dc-plus">+</span>') +
                   '</p><p class="dc-meta">Working gloss, built from the parts of the compound \u2014 the institute\u2019s own description is below.</p>';
    }
    h += '<p class="dc-meta">Sub-subject ' + esc(t.no) + ' of <span class="dev">' + esc(vishayLabel(t.vishay)) + '</span> in the ' + PRODUCT +
         (hasRefs ? ' \u00b7 ' + nRefs + ' scriptural references' : ' \u00b7 scriptural references in preparation') + '</p>';
    if (t.hi || t.gu){
      h += '<div class="dc-blk dc-desc"><div class="dc-tabs"><button type="button" class="on" data-l="hi">\u0939\u093f\u0928\u094d\u0926\u0940</button><button type="button" data-l="gu">\u0a97\u0ac1\u0a9c\u0ab0\u0abe\u0aa4\u0ac0</button></div>' +
           '<p class="dc-para dev" data-l="hi">' + esc(t.hi || '') + '</p><p class="dc-para dev" data-l="gu" hidden>' + esc(t.gu || '') + '</p>' +
           '<span class="dc-l">The institute\u2019s description of this sub-subject</span></div>';
    }
    var dA = e.def ? arrOf(e.def) : null;   /* v44.3: arranged as every other card is */
    if (e.def) h += '<div class="dc-blk"><span class="dc-l">' + esc(typeShown(e.def.t)) + '</span><blockquote class="dev">' + esc(dA.text.slice(0, 420)) + (dA.text.length > 420 ? '\u2026' : '') + '</blockquote>' +
                    (e.def.g && e.def.g.length ? '<p class="sh-addr">' + esc(dA.chips.join('; ')) + '</p>' : '') + '</div>';
    if (e.ety.length) h += '<div class="dc-blk"><span class="dc-l">Etymology</span>' + e.ety.slice(0, 3).map(function(s){
      var eA = arrOf(s);
      return '<p class="dc-ety dev">' + esc(eA.text.slice(0, 260)) + '</p>' + (s.g && s.g.length ? '<p class="sh-addr">' + esc(eA.chips.join('; ')) + '</p>' : ''); }).join('') + '</div>';
    if (e.syn.length) h += '<div class="dc-blk"><span class="dc-l">Synonyms</span>' + e.syn.slice(0, 3).map(function(s){
      return '<p class="dc-ety dev">' + esc(s.s.slice(0, 260)) + '</p>'; }).join('') + '</div>';
    h += '<div class="dc-actions">' +
      '<button class="btn btn-solid btn-sm" onclick="ggTools.dictSave(\'' + esc(t.no) + '\')">Save to research notes</button>' +
      (hasRefs && onKosh() ? '<button class="btn btn-ghost btn-sm" onclick="closeModal(\'dcModal\');openTopic(\'' + esc(t.no) + '\')">All ' + (t.sc ? t.sc.length : (t.scCount || 0)) + ' references</button>' +
                             '<button class="btn btn-ghost btn-sm" onclick="ggTools.dictAsk(\'' + esc(t.no) + '\')">Ask the Kosh</button>' : '') +
      (hasRefs && !onKosh() ? '<a class="btn btn-ghost btn-sm" href="achaurya?q=' + encodeURIComponent(t.dev) + '">Open in the Kosh</a>' : '') +
      '</div>';
  } else {
    if (e.note) h += '<p class="dc-meta">' + esc(e.note) + '</p>';
    h += '<p class="dc-meta">Core glossary of the institute. Terms with scriptural references in the Kosh are marked \u201cKosh\u201d in the list.</p>';
    h += '<div class="dc-actions"><button class="btn btn-ghost btn-sm" onclick="ggTools.dictSaveTerm(' + JSON.stringify(e.dev).replace(/"/g, '&quot;') + ')">Save to research notes</button></div>';
  }
  det.innerHTML = h;
  if (W.ggI18n && W.ggI18n.lang() === 'gu'){ var gb = det.querySelector('.dc-tabs [data-l="gu"]'); if (gb) setTimeout(function(){ gb.click(); }, 0); }
  det.querySelectorAll('.dc-tabs button').forEach(function(b){ b.onclick = function(){
    det.querySelectorAll('.dc-tabs button').forEach(function(x){ x.classList.toggle('on', x === b); });
    det.querySelectorAll('.dc-para').forEach(function(x){ x.hidden = x.getAttribute('data-l') !== b.getAttribute('data-l'); });
  }; });
  if (W.ggMatch && $('dcQ') && $('dcQ').value.trim()) W.ggMatch.histAdd('dict', $('dcQ').value.trim());
}
function dictOpen(term){
  buildDict();
  var q = $('dcQ'); q.value = term || '';
  $('dcDetail').innerHTML = '';
  var pick = term ? buildDict().filter(function(e){ return e.dev === term; })[0] : null;
  paintDict(term || '', pick);
  open('dcModal'); setTimeout(function(){ q.focus(); }, 60);
}
function dictAsk(no){ var t = W.byNo && W.byNo(no); if (!t) return; close('dcModal'); var ta = $('aiIn'); if (ta){ ta.value = 'Explain the term ' + t.dev + ' (' + t.no + '): its etymology, definition and how the granths use it.'; ta.focus(); } }
function dictSave(no){
  var t = W.byNo && W.byNo(no); if (!t) return;
  var e = buildDict().filter(function(x){ return x.dev === t.dev; })[0];
  var s = e && (e.def || e.ety[0]);
  saveToNotes({ k:'text', text:t.dev + ' \u2014 ' + (t.en || ''), html:'<p><b class="dev">' + esc(t.dev) + '</b>' + (e && e.iast ? ' <i>' + esc(e.iast) + '</i>' : '') + (t.en ? ' \u2014 ' + esc(t.en) : '') + '</p>' +
    (s ? '<blockquote class="dev">' + esc(s.s.slice(0, 420)) + '</blockquote>' : (t.hi ? '<p class="dev">' + esc(t.hi.slice(0, 600)) + (t.hi.length > 600 ? '\u2026' : '') + '</p>' : '')), src:citeSrc(t, s) });
}
function dictSaveTerm(dev){
  var e = buildDict().filter(function(x){ return x.dev === dev; })[0]; if (!e) return;
  saveToNotes({ k:'text', text:e.dev + ' \u2014 ' + e.en, html:'<p><b class="dev">' + esc(e.dev) + '</b> <i>' + esc(e.iast) + '</i> \u2014 ' + esc(e.en) + '</p>', src:{ product:INSTITUTE + ' core glossary', kind:'Glossary entry' } });
}

/* ============================================================
   §4  COMMON MISCONCEPTIONS
   ============================================================ */
function clarifyList(){ return W.GG_CLARIFICATIONS || []; }
/* PUBLIC: which clarifications does a question touch? (used by the Kosh prompt) */
function clarificationsFor(q){
  var s = String(q || '').toLowerCase(); if (!s) return [];
  return clarifyList().filter(function(c){ return (c.keywords || []).some(function(k){ return s.indexOf(k.toLowerCase()) > -1; }); }).slice(0, 3);
}
function paintMyths(q){
  q = String(q || '').trim().toLowerCase();
  var host = $('myList'), list = clarifyList().filter(function(c){
    return !q || (c.myth + ' ' + c.short + ' ' + c.detail + ' ' + (c.keywords || []).join(' ')).toLowerCase().indexOf(q) > -1; });
  host.innerHTML = list.map(function(c, i){
    return '<details class="my-item"' + (list.length === 1 || (q && i === 0) ? ' open' : '') + '>' +
      '<summary><span class="my-tag">Often said</span><b>' + esc(c.myth) + '</b></summary>' +
      '<div class="my-body"><p class="my-short">' + esc(c.short) + '</p>' +
      c.detail.split(/\n\n+/).map(function(p){ return '<p>' + esc(p) + '</p>'; }).join('') +
      ((c.refs || []).length && typeof W.byNo === 'function' ? '<div class="m-cites">' + c.refs.map(function(n){ var t = W.byNo(n); return t ? '<button class="m-cite" onclick="closeModal(\'myModal\');openTopic(\'' + esc(n) + '\')">' + esc(t.dev) + ' \u00b7 ' + esc(n) + '</button>' : ''; }).join('') + '</div>' : '') +
      '<div class="dc-actions">' +
        (onKosh() ? '<button class="btn btn-solid btn-sm" onclick="ggTools.mythAsk(\'' + c.id + '\')">Ask the Kosh</button>' : '') +
        '<button class="btn btn-ghost btn-sm" onclick="ggTools.mythSave(\'' + c.id + '\')">Save to research notes</button>' +
      '</div></div></details>';
  }).join('') || '<p class="rs-empty">No entry matches. If a claim you have met is missing, tell the institute through Feedback in My research and it will add a clarification.</p>';
}
function mythOpen(){ $('myQ').value = ''; paintMyths(''); open('myModal'); }
function mythById(id){ return clarifyList().filter(function(c){ return c.id === id; })[0]; }
function mythAsk(id){ var c = mythById(id); if (!c) return; close('myModal'); var ta = $('aiIn'); if (ta){ ta.value = 'People say: \u201c' + c.myth + '\u201d What do the references in the Kosh say, and what is the accurate position?'; ta.focus(); } }
function mythSave(id){
  var c = mythById(id); if (!c) return;
  saveToNotes({ k:'text', text:c.myth + ' \u2014 ' + c.short, html:'<p><b>Often said:</b> ' + esc(c.myth) + '</p><p>' + esc(c.short) + '</p>' + c.detail.split(/\n\n+/).map(function(p){ return '<p>' + esc(p) + '</p>'; }).join(''),
    src:{ product:INSTITUTE + ' \u2014 Common misconceptions', kind:'Institute clarification', refs:c.refs || [] } });
}

/* ============================================================
   §6  TEACH & LEARN  (universities)
   ============================================================ */
function roleGet(){
  var direct = LSget('gg.role');
  if (direct === 'student' || direct === 'teacher' || direct === 'researcher') return direct;
  try {
    var ses = JSON.parse(localStorage.getItem('gg.session') || 'null');
    var sr = ses && ses.user && ses.user.role;
    if (sr === 'student' || sr === 'teacher' || sr === 'researcher') return sr;
  } catch(e){}
  return 'student';
}
function roleSet(r){ LSset('gg.role', r); try { var s0 = session(); if (s0 && s0.user){ s0.user.role = r; setSession(s0); } } catch(e){} paintClass(); if (W.koshPlus && W.koshPlus.paintRole) W.koshPlus.paintRole(); toast('Answers will now be written for a ' + r); }
function classStarters(){
  var subj = [];
  if (typeof W.KOSH !== 'undefined') subj = W.KOSH.filter(function(t){ return (t.sc ? t.sc.length : (t.scCount || 0)) && (!W.GG_BOOK_VISHAY || t.v === W.GG_BOOK_VISHAY); });   /* v43: on a Vishay page, from that Vishay */
  var t = subj[Math.floor(Math.random() * subj.length)] || { dev:'\u0905\u091a\u094c\u0930\u094d\u092f', no:'1.1' };
  var T = t.dev + ' (' + t.no + ')';
  return {
    teacher: [
      'Prepare a one-page lesson handout on ' + T + ': the scriptural definition with its granth, a plain translation, one illustration, and three discussion questions.',
      'Give five discussion questions on ' + T + ' for a graduate seminar, each anchored in a quoted passage.',
      'Set a short written assignment on ' + T + ' and list exactly which references from the Kosh the students should read first.',
      'Compare how two granths define ' + T + ', and frame the difference as a seminar problem.'
    ],
    student: [
      'Explain ' + T + ' as if to a first-year student: quote the passage, then say what it means in simple words.',
      'Which terms in ' + T + ' should I learn first, and what does each one mean?',
      'Summarise what the Kosh records under ' + T + ' in five plain sentences, keeping the quoted passage.',
      'What is the difference between the outward act and the intention in ' + T + ', in simple words?'
    ]
  };
}
function paintClass(){
  var r = roleGet(), s = classStarters();
  ['researcher','teacher','student'].forEach(function(k){ var b = $('cl-' + k); if (b) b.classList.toggle('on', r === k); });
  var host = $('clStart');
  var list = r === 'teacher' ? s.teacher : (r === 'student' ? s.student : s.teacher.slice(0, 2).concat(s.student.slice(0, 2)));
  host.innerHTML = list.map(function(q){ return '<button class="eg">' + esc(q) + '</button>'; }).join('');
  host.querySelectorAll('.eg').forEach(function(b){
    b.onclick = function(){
      var q = b.textContent;
      if (onKosh()){ close('clModal'); var ta = $('aiIn'); if (ta){ ta.value = q; ta.focus(); } }
      else location.href = 'achaurya?qf=' + encodeURIComponent(q);
    };
  });
  var note = $('clNote');
  if (note) note.textContent = r === 'teacher'
    ? 'Answers end with a short teaching block: discussion questions and an assignment drawn only from the quoted passages.'
    : r === 'student'
    ? 'Answers keep the quoted passage but explain it in plain English, gloss every technical term and close with a one-line summary.'
    : 'Answers are written for a researcher: passage first, scholarly translation, then the bridge to your field.';
}
function classOpen(){ paintClass(); open('clModal'); }
function readingList(){
  if (typeof W.KOSH === 'undefined'){ toast('Open the Kosh workspace to build a reading list'); return; }
  var by = {};
  W.KOSH.forEach(function(t){ if ((t.sc ? t.sc.length : (t.scCount || 0))) (by[t.vishay] = by[t.vishay] || []).push(t); });
  var html = '<h2>Reading list from the ' + PRODUCT + '</h2>' + Object.keys(by).map(function(v){
    return '<h3><span class="dev">' + esc(vishayLabel(v)) + '</span></h3><ul>' + by[v].map(function(t){
      var gs = {}; (t.sc || []).forEach(function(s){ (s.g || []).forEach(function(g){ gs[g.split(/[,>]/)[0].trim()] = 1; }); });
      return '<li><b class="dev">' + esc(t.dev) + '</b> (' + esc(t.no) + ')' + (t.en ? ' \u2014 ' + esc(t.en) : '') + ': ' + (t.sc ? t.sc.length : (t.scCount || 0)) + ' references' +
        (Object.keys(gs).length ? '; chiefly ' + esc(Object.keys(gs).slice(0, 3).join(', ')) : '') + '</li>'; }).join('') + '</ul>';
  }).join('');
  saveToNotes({ k:'text', text:'Reading list', html:html, src:{ product:PRODUCT, kind:'Reading list of every sub-subject with references' } });
  close('clModal');
}

/* ============================================================
   §6b  NOTICES
   ============================================================ */
function ntxt(x, f){ var L = W.ggI18n ? W.ggI18n.lang() : 'en'; return (L !== 'en' && x[f + '_' + L]) || x[f]; }
function noticesList(){ return (W.GG_NOTICES || []).slice().sort(function(a, b){ return (b.date || '').localeCompare(a.date || ''); }); }
function noticesLatest(){ var l = noticesList(); return l.length ? l[0].date + '#' + l.length : ''; }
function noticesUnseen(){ return noticesLatest() && LSget('gg.notices.seen') !== noticesLatest(); }
function noticesOpen(){
  var l = noticesList();
  function card(x){ return '<div class="nt-item nt-' + x.kind + '"><span class="nt-date">' + esc(fmtDate(x.date)) + '</span><b>' + esc(ntxt(x, 'title')) + '</b><p>' + esc(ntxt(x, 'text')) + '</p></div>'; }
  var soon = l.filter(function(x){ return x.kind === 'soon'; }), iss = l.filter(function(x){ return x.kind === 'issue'; });
  $('ntSoon').innerHTML = soon.map(card).join('') || '<p class="rs-note">Nothing announced right now.</p>';
  $('ntIssue').innerHTML = iss.map(card).join('') || '<p class="rs-note">Nothing known to be broken right now.</p>';
  var nw = l.filter(function(x){ return x.kind === 'new'; }), nwEl = $('ntNew');
  if (nwEl) nwEl.innerHTML = nw.map(card).join('') || '<p class="rs-note">No release notes yet.</p>';
  LSset('gg.notices.seen', noticesLatest()); paintMenuCounts();
  open('ntModal');
}

/* ============================================================
   §7  MENU ENTRIES · DARK MODE IN THE MENU
   ============================================================ */
function paintMenuCounts(){
  var b = $('mNotesLink');
  if (b){ var n = 0; try { rnLoad().papers.forEach(function(p){ n += p.items.length; }); } catch(e){} b.innerHTML = 'Research notes' + (n ? ' <i class="m-count">' + n + '</i>' : ''); }
  var nt = $('mNoticesLink'); if (nt) nt.innerHTML = 'Notices' + (noticesUnseen() ? ' <i class="m-dot" aria-label="new"></i>' : '');
  var mb = $('menuBtn'); if (mb) mb.classList.toggle('has-dot', !!noticesUnseen());
}
function paintThemeBtn(){
  var dark = D.documentElement.classList.contains('dark');
  D.querySelectorAll('.m-theme').forEach(function(b){ b.textContent = dark ? '\u2600 Switch to light mode' : '\u263E Switch to dark mode'; });
  D.querySelectorAll('.m-theme-ico').forEach(function(b){ b.textContent = dark ? '\u2600' : '\u263E'; b.title = dark ? 'Switch to light mode' : 'Switch to dark mode'; });
}
function menuExtras(){
  var menu = D.querySelector('#menu .menu'); if (!menu || menu.querySelector('.m-research')) return;
  function link(id, label, fn){ return '<a href="#"' + (id ? ' id="' + id + '"' : '') + ' onclick="ggTools.fromMenu(\'' + fn[0] + '\',ggTools.' + fn[1] + ');return false;">' + label + '</a>'; }
  var work = el('div', 'm-sec m-research');
  work.innerHTML = '<span class="m-lab">Your work</span><div class="m-links">' +
    (session() && session().user ? link('', W.GG_OPEN ? 'My research' : 'My account', ['acModal', 'accountOpen']) : '') +
    link('mNotesLink', 'Research notes', ['rnModal', 'notesOpen']) +
    link('mNoticesLink', 'Notices', ['ntModal', 'noticesOpen']) + '</div>';
  var tools = el('div', 'm-sec m-tools-sec');
  tools.innerHTML = '<span class="m-lab">Tools</span><div class="m-links">' +
    link('', 'Dictionary', ['dcModal', 'dictOpen']) +
    link('', 'Common misconceptions', ['myModal', 'mythOpen']) +
    link('', 'Teach &amp; learn', ['clModal', 'classOpen']) + '</div>';
  var first = menu.querySelector('.m-sec');
  if (first && first.nextSibling) menu.insertBefore(work, first.nextSibling); else menu.appendChild(work);
  /* chat history (Kosh page) belongs with "your work" */
  var hist = null; menu.querySelectorAll('.m-sec').forEach(function(sec){ if (/Chat history/i.test(sec.textContent) && sec !== work) hist = sec; });
  if (hist) work.parentNode.insertBefore(hist, work.nextSibling);
  (hist || work).parentNode.insertBefore(tools, (hist || work).nextSibling);
  if (!menu.querySelector('.m-lang-sec')){
    var lsec = el('div', 'm-sec m-lang-sec');
    lsec.innerHTML = '<span class="m-lab">Language</span><div class="m-langs" role="group" aria-label="Language" data-no-i18n>' +
      Object.keys(LANGNAMES()).map(function(k){ return [k, LANGNAMES()[k]]; }).map(function(x){ return '<button type="button" class="m-langbtn" data-l="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    lsec.addEventListener('click', function(ev){ var b = ev.target.closest && ev.target.closest('.m-langbtn'); if (b && W.ggI18n){ ggI18n.setLang(b.getAttribute('data-l')); paintLangSec(); } });
    tools.parentNode.insertBefore(lsec, tools.nextSibling);
    var paintLangSec = function(){ var l = W.ggI18n ? ggI18n.lang() : 'en'; lsec.querySelectorAll('.m-langbtn').forEach(function(b){ var on = b.getAttribute('data-l') === l; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); };
    paintLangSec(); W.addEventListener('gg-lang', paintLangSec);
  }
  /* site links get a heading */
  var site = menu.querySelector('.m-sec.m-links');
  if (site && !site.querySelector('.m-lab')){ site.insertAdjacentHTML('afterbegin', '<span class="m-lab">Site</span>'); }
  /* the plan, stated plainly under the name, with a way to manage it */
  var ses0 = session(), acc = menu.querySelector('.m-sec');
  if (ses0 && ses0.user && acc && !acc.querySelector('.m-planline')){
    var pl0 = planOf(ses0);
    acc.insertAdjacentHTML('beforeend', '<p class="m-planline">You are on the <b>' + esc(pl0.label) + '</b> plan. <a href="#" onclick="ggTools.fromMenu(\'acModal\',function(){ggTools.accountOpen(\'subscription\')});return false;">Manage</a></p>' +
      '<button class="btn btn-ghost btn-sm m-acct" onclick="ggTools.fromMenu(\'acModal\',ggTools.accountOpen)">' + (W.GG_OPEN ? 'My research' : 'My account') + '</button>');
  }
  /* dark mode: a small icon at the top, not a section */
  if (!menu.querySelector('.m-theme-ico')){
    var ico = el('button', 'm-theme-ico'); ico.type = 'button'; ico.setAttribute('aria-label', 'Switch light or dark mode');
    ico.onclick = function(){ if (typeof W.toggleTheme === 'function') W.toggleTheme(); paintThemeBtn(); };
    menu.insertBefore(ico, menu.firstChild);
  }
  paintMenuCounts(); paintThemeBtn();
}
/* the nav no longer carries the ☾ button */
D.querySelectorAll('.theme-btn').forEach(function(b){ b.remove(); });
if (typeof W.applyTheme === 'function'){
  var _apply = W.applyTheme;
  W.applyTheme = function(t){ _apply(t); paintThemeBtn(); };
} else {
  W.toggleTheme = function(){ var d = D.documentElement.classList.toggle('dark'); LSset('gg.theme', d ? 'dark' : 'light'); paintThemeBtn(); };
}
if (typeof W.__buildSiteMenu === 'function'){
  var _build = W.__buildSiteMenu;
  W.__buildSiteMenu = function(){ _build.apply(this, arguments); menuExtras(); };
}
/* the Kosh page repaints its own menu; hook that too */
if (typeof W.paintMenu === 'function'){
  var _pm = W.paintMenu;
  W.paintMenu = function(){ _pm.apply(this, arguments); menuExtras(); paintMenuCounts(); };
}


/* ============================================================
   §8  MY ACCOUNT
   ============================================================ */
var PLAN_INFO = (W.ggPaywall && W.ggPaywall.plans) ? W.ggPaywall.plans : {
  free:      { label:'Free',      price:'$0 / \u20b90',            limitLabel:'3 questions/day',         line:'Three questions a day at no cost.' },
  basic:     { label:'Basic',     price:'$1 / \u20b985 a month',   limitLabel:'10 questions/day',        line:'Ten questions a day, with research notes and citations.' },
  unlimited: { label:'Unlimited', price:'$8 / \u20b9699 a month',  limitLabel:'Unlimited questions/day', line:'Unlimited questions every day across all products and features.' }
};
var ACCT_TABS = [
  ['overview', 'Overview'], ['settings', 'Settings'], ['subscription', 'My subscription'], ['activity', 'Activity'],
  ['notices', 'Notices'], ['contribute', 'Contribute knowledge'], ['feedback', 'Feedback'], ['rate', 'Rate the app'],
  ['share', 'Share the app'], ['privacy', 'Privacy policy'], ['help', 'Help & support']
];
function jget(k, d){ try { var v = JSON.parse(LSget(k)); return v == null ? d : v; } catch(e){ return d; } }
function setSession(ses){
  LSset('gg.session', JSON.stringify(ses));
  try { var all = jget('gg.accounts', {}), key = String(ses.user && ses.user.email || '').toLowerCase();
    if (key){ all[key] = Object.assign({}, all[key] || {}, { user:ses.user, plan:ses.plan }); LSset('gg.accounts', JSON.stringify(all)); } } catch(e){}
}
function planOf(ses){
  var raw = (ses && ses.plan) || 'free';
  if (W.ggPaywall && typeof W.ggPaywall.getTierInfo === 'function') return W.ggPaywall.getTierInfo(raw);
  return PLAN_INFO[raw] || PLAN_INFO.free;
}
function accountOpen(tab){
  var ses = session();
  if (!ses || !ses.user){ if (typeof W.openAuth === 'function') W.openAuth('new'); else if (typeof W.openModal === 'function' && $('regModal')) W.openModal('regModal'); return; }
  $('acNav').innerHTML = ACCT_TABS.map(function(t){ return '<button type="button" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('');
  $('acNav').querySelectorAll('button').forEach(function(b){ b.onclick = function(){ accountTab(b.getAttribute('data-t')); }; });
  accountTab(tab || 'overview');
  open('acModal');
}
function accountTab(t){
  if (t === 'manage') t = 'settings';
  var ses = session() || {}, u = ses.user || {}, pl = planOf(ses), body = $('acBody');
  $('acNav').querySelectorAll('button').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-t') === t); });
  var h = '';
  if (t === 'overview'){
    var notes = 0; try { rnLoad().papers.forEach(function(p){ notes += p.items.length; }); } catch(e){}
    var chats = jget('gg.chats', []).concat(jget('gg.asks', [])).length, contrib = jget('gg.contrib', []).length;
    h = (W.GG_OPEN && !u.name ? '<div class="ac-id" hidden><span' : '<div class="ac-id"><span') + ' class="ac-av">' + esc((u.name || '?').trim().charAt(0).toUpperCase()) + '</span><div><b>' + esc(u.name || '') + '</b><span>' + esc(u.email || '') + '</span>' +
        (u.inst || u.field ? '<span>' + esc([u.inst, u.field].filter(Boolean).join(' \u00b7 ')) + '</span>' : '') + '</div></div>' +
      '<div class="ac-plan"><span class="rs-lbl">Current plan</span><p><b>' + esc(pl.label) + '</b> \u00b7 ' + esc(pl.price) + '</p><p class="rs-note">' + esc(pl.line) + '</p>' +
        '<button class="btn btn-ghost btn-sm" onclick="ggTools.accountTab(\'subscription\')">Manage subscription</button></div>' +
      '<div class="ac-role"><span class="rs-lbl">I use Gitarth Ganga as a</span><div class="rs-chips">' + ['researcher','teacher','student'].map(function(r){ return '<button class="rs-chip' + (u.role === r ? ' on' : '') + '" onclick="ggTools.rolePick(\'' + r + '\')">' + r.charAt(0).toUpperCase() + r.slice(1) + '</button>'; }).join('') + '</div></div>' +
      '<div class="ac-stats"><div><b>' + chats + '</b><span>conversations</span></div><div><b>' + notes + '</b><span>saved notes</span></div><div><b>' + contrib + '</b><span>contributions</span></div></div>' +
      (W.ggDash ? W.ggDash.overviewHTML(ses) : '');
  } else if (t === 'subscription'){
    var since = ses.since ? new Date(ses.since).toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' }) : '';
    var free = (ses.plan || 'free') === 'free';
    h = '<h4>My subscription</h4>' +
      '<div class="ac-plan big"><p>You are on the <b>' + esc(pl.label) + '</b> plan' + (free ? '' : ' \u2014 ' + esc(pl.price)) + '.</p><p>' + esc(pl.line) + '</p>' +
        (since ? '<p class="rs-note">Active since ' + esc(since) + '.</p>' : '') + '</div>' +
      '<div class="dc-actions"><a class="btn btn-solid btn-sm" href="/#pricing">' + (free ? 'Preview plans' : 'Change plan (preview)') + '</a>' +
        (free ? '' : '<button class="btn btn-ghost btn-sm ac-danger" onclick="ggTools.planCancel()">Cancel plan</button>') + '</div>' +
      '<p class="rs-note"><strong>Preview only \u2014 online payments are not enabled yet.</strong> No card or payment is collected. When billing starts, upgrading and cancelling will be handled through the payment gateway.</p>';
  } else if (t === 'activity'){
    var ev = [];
    jget('gg.chats', []).forEach(function(c){ ev.push({ t:c.u || c.t || c.updated || 0, k:'Asked the Kosh', d:c.title || c.q || 'Conversation' }); });
    jget('gg.asks', []).forEach(function(c){ var p = typeof PRODUCTS !== 'undefined' && PRODUCTS.filter(function(x){ return x.id === c.in; })[0]; ev.push({ t:(c.msgs.slice(-1)[0] || c).t, k:'Asked a question', d:(p ? p.latin : 'All products') + ': ' + c.title }); });
    try { rnLoad().papers.forEach(function(p){ (p.items || []).forEach(function(it){ ev.push({ t:it.t, k:'Saved to \u201c' + (p.title || 'Untitled paper') + '\u201d', d:(it.src && it.src.dev) || (it.text || '').slice(0, 70) }); }); }); } catch(e){}
    jget('gg.contrib', []).forEach(function(x){ ev.push({ t:x.t, k:'Contributed', d:x.title }); });
    ev = ev.filter(function(e){ return e.t; }).map(function(e){ e.ms = typeof e.t === 'number' ? e.t : Date.parse(e.t); return e; }).filter(function(e){ return e.ms; })
           .sort(function(a, b){ return b.ms - a.ms; }).slice(0, 40);
    var clr = +(LSget('gg.activity.clearedAt') || 0);   /* v43 round 8: "Clear activity" hides what came before; notes and conversations are not touched */
    ev = ev.filter(function(e){ return e.ms > clr; });
    h = '<h4>Activity</h4>' + (ev.length ? '<ul class="ac-list">' + ev.map(function(e){
      return '<li><span class="ac-when">' + esc(new Date(e.ms).toLocaleDateString('en-GB', { day:'numeric', month:'short' })) + '</span><b>' + esc(e.k) + '</b><span class="dev">' + esc(e.d) + '</span></li>'; }).join('') + '</ul>'
      : '<p class="rs-note ac-empty">' + (clr ? 'Your activity history is clear. New questions and saved passages will appear here.' : 'Nothing yet. Questions you ask and passages you save will appear here.') + '</p>') +
      '<p class="rs-note">Kept on this device only.</p>' +
      '<div class="ac-act-foot"><button type="button" class="btn btn-ghost btn-sm ac-danger" id="acClearAct" onclick="ggTools.activityClear()"' + (ev.length ? '' : ' disabled') + '>Clear activity</button></div>';
  } else if (t === 'notices'){
    h = '<h4>Notices</h4>' + noticesList().map(function(x){ return '<div class="nt-item nt-' + x.kind + '"><span class="nt-date">' + esc(fmtDate(x.date)) + ' \u00b7 ' + (x.kind === 'issue' ? 'Known issue' : x.kind === 'new' ? 'What\u2019s new' : 'Coming up') + '</span><b>' + esc(ntxt(x, 'title')) + '</b><p>' + esc(ntxt(x, 'text')) + '</p></div>'; }).join('');
    LSset('gg.notices.seen', noticesLatest()); paintMenuCounts(); paintNameDot();
  } else if (t === 'settings'){
    var dark = D.documentElement.classList.contains('dark'), curL = (W.ggI18n ? W.ggI18n.lang() : 'en');
    h = '<h4>Settings</h4>' +
      '<div class="ac-sec"><span class="rs-lbl">Account details</span>' +
        '<div class="two-up"><div class="field"><label for="acName">Name</label><input id="acName" type="text" value="' + esc(u.name || '') + '"></div>' +
        '<div class="field"><label for="acInst">Institution</label><input id="acInst" type="text" value="' + esc(u.inst || '') + '"></div></div>' +
        '<div class="two-up"><div class="field"><label for="acField">Field of research</label><input id="acField" type="text" value="' + esc(u.field || '') + '"></div>' +
        '<div class="field ac-mail"><label>Email</label><input type="email" value="' + esc(u.email || '') + '" disabled></div></div>' +
        '<div class="dc-actions"><button class="btn btn-solid btn-sm" onclick="ggTools.accountSave()">Save changes</button></div></div>' +
      '<div class="ac-set"><div><b>Language</b><span data-no-i18n>' + (LANGNAMES()[curL] || 'English') + '</span></div><div class="ac-set-btns lang-pick" data-no-i18n>' +
        Object.keys(LANGNAMES()).map(function(k){ return '<button class="btn btn-ghost btn-sm' + (curL === k ? ' on' : '') + '" onclick="ggI18n.setLang(\'' + k + '\');ggTools.accountTab(\'settings\')">' + LANGNAMES()[k] + '</button>'; }).join('') + '</div></div>' +
      '<div class="ac-set"><div><b>Appearance</b><span>' + (dark ? 'Dark' : 'Light') + '</span></div><button class="btn btn-ghost btn-sm" onclick="toggleTheme();ggTools.paintThemeBtn();ggTools.accountTab(\'settings\')">' + (dark ? '\u2600' : '\u263E') + '</button></div>' +
      (typeof W.toggleHistory === 'function' && W.S ? '<div class="ac-set"><div><b>Chat history</b></div><div class="ac-set-btns"><button class="btn btn-ghost btn-sm" onclick="toggleHistory();ggTools.accountTab(\'settings\')">Saving: ' + (W.S.hist ? 'On' : 'Off') + '</button><button class="btn btn-ghost btn-sm" onclick="deleteChat();ggTools.toast(\'Chat deleted\')">Delete chat</button></div></div>' : '') +
      '<div class="ac-set"><div><b>Search history</b></div><button class="btn btn-ghost btn-sm" onclick="ggTools.dictHistToggle(!(window.ggMatch&&ggMatch.histOn()));ggTools.accountTab(\'settings\')">' + (W.ggMatch && W.ggMatch.histOn() ? 'On' : 'Off') + '</button></div>' +
      '<div class="ac-set ac-out"><div><b>Sign out</b><span>' + esc(u.email || '') + '</span></div><button class="btn btn-ghost btn-sm" onclick="if(typeof signOut===\'function\')signOut();else{localStorage.removeItem(\'gg.session\');location.href=\'/\';}">Log out</button></div>' +
      '<div class="ac-zone"><span class="rs-lbl">Your data on this device</span>' +
        '<button class="btn btn-ghost btn-sm ac-danger" onclick="ggTools.accountWipe()">Delete my data from this device</button></div>';
  } else if (t === 'contribute'){
    var mine = jget('gg.contrib', []);
    h = '<h4>Contribute knowledge</h4><p class="rs-note">Share your research paper, book, thesis or article with the institute. Approved work is listed on the site with credit to you.</p>' +
      '<div class="two-up"><div class="field"><label for="ctType">Type</label><select id="ctType"><option>Research paper</option><option>Book</option><option>Thesis</option><option>Article</option><option>Translation</option><option>Other</option></select></div>' +
      '<div class="field"><label for="ctYear">Year</label><input id="ctYear" type="text" inputmode="numeric" placeholder="2026"></div></div>' +
      '<div class="field"><label for="ctTitle">Title</label><input id="ctTitle" type="text"></div>' +
      '<div class="two-up"><div class="field"><label for="ctAuth">Author(s)</label><input id="ctAuth" type="text" value="' + esc(u.name || '') + '"></div>' +
      '<div class="field"><label for="ctLang">Language</label><input id="ctLang" type="text" placeholder="English, Hindi, Gujarati\u2026"></div></div>' +
      '<div class="field"><label for="ctAbs">Abstract or summary</label><textarea id="ctAbs" rows="4"></textarea></div>' +
      '<div class="field"><label for="ctLink">Link to the work <span class="opt">optional \u2014 or attach the file in the email that opens</span></label><input id="ctLink" type="url" placeholder="https://"></div>' +
      '<label class="ac-check"><input type="checkbox" id="ctOk"> I hold the right to share this work. The institute may review it, ask for changes or decline it, and may publish approved work on the site with credit.</label>' +
      '<p class="err" id="ctErr"></p><div class="dc-actions"><button class="btn btn-solid btn-sm" onclick="ggTools.contribSend()">Submit for review</button></div>' +
      (mine.length ? '<span class="rs-lbl ac-sub">Your submissions</span><ul class="ac-list">' + mine.slice().reverse().map(function(x){
        return '<li><span class="ac-when">' + esc(new Date(x.t).toLocaleDateString('en-GB', { day:'numeric', month:'short' })) + '</span><b>' + esc(x.title) + '</b><span class="ac-status">' + esc(x.status || 'Awaiting review') + '</span></li>'; }).join('') + '</ul>' : '');
  } else if (t === 'help'){
    h = '<h4>Help & support</h4><ul class="ac-links">' +
      '<li><a href="help">Read the help pages</a></li>' +
      '<li><a href="mailto:' + MAIL + '?subject=' + encodeURIComponent('Support request') + '">Email support \u2014 ' + MAIL + '</a></li>' +
      '<li><a href="tel:+917926604585">Call +91 79 2660 4585</a></li>' +
      '<li><a href="#" onclick="ggTools.accountTab(\'notices\');return false;">See known issues</a></li></ul>';
  } else if (t === 'feedback'){
    h = '<h4>Feedback</h4><p class="rs-note">What works, what does not, what you would like to see.</p>' +
      '<div class="field"><label for="fbKind">About</label><select id="fbKind"><option>The Kosh answers</option><option>Search</option><option>Research notes</option><option>Design and ease of use</option><option>Something else</option></select></div>' +
      '<div class="field"><label for="fbMsg">Your feedback</label><textarea id="fbMsg" rows="5"></textarea></div>' +
      '<div class="dc-actions"><button class="btn btn-solid btn-sm" onclick="ggTools.feedbackSend()">Send feedback</button></div>';
  } else if (t === 'rate'){
    var r = jget('gg.rating', null);
    h = '<h4>Rate the app</h4><p class="rs-note">How useful has Gitarth Ganga been for your work?</p><div class="ac-stars" id="acStars">' +
      [1,2,3,4,5].map(function(n){ return '<button type="button" data-n="' + n + '" class="' + (r && r.n >= n ? 'on' : '') + '" aria-label="' + n + ' star' + (n > 1 ? 's' : '') + '">\u2605</button>'; }).join('') + '</div>' +
      '<div class="field"><label for="rtMsg">Anything to add? <span class="opt">optional</span></label><textarea id="rtMsg" rows="3">' + esc(r && r.msg || '') + '</textarea></div>' +
      '<div class="dc-actions"><button class="btn btn-solid btn-sm" onclick="ggTools.rateSend()">Submit rating</button></div>';
  } else if (t === 'share'){
    var url = location.origin && location.origin !== 'null' ? location.origin + '/' : 'https://gitarthganga.com/';
    var msg = 'Gitarth Ganga \u2014 Jain scriptural research, with every answer traced to its granth: ' + url;
    h = '<h4>Share the app</h4><p class="rs-note">Tell a colleague or student.</p><div class="ac-share"><input type="text" readonly value="' + esc(url) + '" id="shUrl">' +
      '<button class="btn btn-ghost btn-sm" onclick="ggTools.copyText(document.getElementById(\'shUrl\').value)">Copy link</button></div>' +
      '<div class="dc-actions">' + (navigator.share ? '<button class="btn btn-solid btn-sm" onclick="navigator.share({title:\'Gitarth Ganga\',text:' + esc(JSON.stringify(msg)) + ',url:' + esc(JSON.stringify(url)) + '}).catch(function(){})">Share\u2026</button>' : '') +
      '<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">WhatsApp</a>' +
      '<a class="btn btn-ghost btn-sm" href="mailto:?subject=' + encodeURIComponent('Gitarth Ganga') + '&body=' + encodeURIComponent(msg) + '">Email</a></div>';
  } else if (t === 'privacy'){
    /* Privacy policy updated for Supabase Auth & database (Phase 4). */
    h = '<h4>Privacy policy</h4><p class="rs-note">January 2027</p><div class="ac-policy">' +
      (W.GG_OPEN ? '<p><b>No account.</b> This site can be used without an account at present. It does not ask for an email address or a password. If you made an account earlier, it is held by Supabase, the sign-in service this site uses, but this site does not require it now.</p>' :
      '<p><b>Your account.</b> When you register, your name, email address and password go to Supabase, the sign-in and database service this site uses. The institute never sees your password. Your plan, its currency, the date it began and any receipt email you give are stored there too.</p>') +
      '<p><b>What stays in your browser.</b> Your institution and field, conversations, research notes, search history and settings are stored in this browser. Clearing this site\u2019s data in your browser removes them. It does not close your account.</p>' +
      /* v44.75: what the code does since accounts came back and since the activity log (CLAUDE.md: this text must match the code) */
      (W.GG_OPEN ? '' : '<p><b>What is kept with your account.</b> While you are signed in, your conversations are also saved with your account at Supabase, so that they are there when you sign in on another device. Your research notes and the list of what you have read are saved there when you press Sync to Cloud on your profile page. What you delete on a device is deleted there at the next sync.</p>') +
      '<p><b>What is sent when you ask.</b> Your question, your stated field, the messages of that conversation and the text it matched in the products asked go through this site\u2019s server to OpenRouter, which passes them to the AI companies that search by meaning and write the answer. Your name and email address are not added. Please do not put private details in a question.</p>' +
      '<p><b>The summary.</b> Whether you read as a student, a teacher or a researcher is sent too, so that the summary under a quotation suits you.</p>' +
      '<p><b>A question asked again.</b> So that the same question can be answered at once, this site\u2019s server keeps the replies of the AI for at most one day. They are kept under a code made from the question, without your name, address or account. Questions asked inside a conversation are not kept there.</p>' +
      '<p><b>A record of use.</b> To see how the site is used and to find faults, this site\u2019s server keeps each question with its answer, the product, the page, the time, and the country and city of your internet address. If you are signed in, this is kept with your account and email address; otherwise without a name. Staff of the institute can read it. When you press Cite note, WhatsApp or Share, that is recorded too, but not what you send.</p>' +
      '<p><b>Other languages.</b> A question that is not in English, Hindi or Gujarati is first sent the same way to be translated, and the answer is translated back. If the check for distress cannot read a language itself, it is made on the translation.</p>' +
      '<p><b>If you seem to be in distress.</b> Before a question is sent, this page checks it on your own device for signs that someone is in danger or does not want to live. If it finds one, it shows helpline numbers and sends nothing. The result of the check is not stored or reported to anyone.</p>' +
      (W.GG_OPEN ? '<p><b>What is sent to the institute.</b> Feedback and ratings go to the institute when you press the button, without your name or email address. A contribution goes with the author name you type. Feedback on the Kosh also carries the last question you asked.</p>' +
      '<p><b>When you rate an answer.</b> The question, the sources shown, the beginning of the answer and what you write are sent to the institute, without your name or email address. Nothing is sent unless you press a button under the answer.</p>' :
      '<p><b>What is sent to the institute.</b> Feedback, ratings and contributions are sent with your email address so that someone can read and reply. Feedback on the Kosh also carries the last question you asked.</p>' +
      '<p><b>When you rate an answer.</b> The question, the sources shown, the beginning of the answer and what you write are sent to the institute with your account number, not your name or email address. Nothing is sent unless you press a button under the answer.</p>') +
      '<p><b>When you send a cite note.</b> The letter goes from your own mail or WhatsApp, only when you send it there. This site does not send or keep it.</p>' +
      '<p><b>Asking by voice.</b> Your browser turns the speech into text. Chrome and some other browsers send the sound to their makers, such as Google, for this. This site does not receive or keep the sound.</p>' +
      '<p><b>Visits.</b> The site is hosted by Vercel and loads its fonts from Google, so both receive your internet address, as any website\u2019s host does. Page views may be counted by Vercel Web Analytics; words you search for are removed before counting.</p>' +
      '<p><b>What is not done.</b> No advertising, no sale of your data, no tracking across other sites.</p>' +
      '<p><b>Contributions.</b> Work you submit is reviewed by the institute and published only if approved, with credit to you.</p>' +
      '<p><b>Contact.</b> To see, correct or delete your account, or for any question about your data, write to ' + MAIL + '.</p></div>';
  }
  body.innerHTML = h;
  if (t === 'overview' && W.ggDash) W.ggDash.afterPaint();
  if (t === 'rate') $('acStars').querySelectorAll('button').forEach(function(b){ b.onclick = function(){ var n = +b.getAttribute('data-n'); $('acStars').setAttribute('data-n', n); $('acStars').querySelectorAll('button').forEach(function(x){ x.classList.toggle('on', +x.getAttribute('data-n') <= n); }); }; });
  body.scrollTop = 0;
}
function accountClose(){ close('acModal'); }
function activityClear(){
  dialog({ title:'Clear activity?', body:'Clear your activity history on this browser? Notes and conversations are not deleted.', ok:'Clear', cancel:'Cancel', danger:true }).then(function(y){
    if (!y) return;
    LSset('gg.activity.clearedAt', String(Date.now()));
    accountTab('activity'); toast('Activity cleared');
  });
}
function accountSave(){
  var ses = session(); if (!ses || !ses.user) return;
  ses.user.name = $('acName').value.trim() || ses.user.name; ses.user.inst = $('acInst').value.trim(); ses.user.field = $('acField').value.trim();
  setSession(ses); toast('Account updated');
  setTimeout(function(){ location.reload(); }, 900);
}
function accountWipe(){
  dialog({ title:'Delete your data from this device?', body:W.GG_OPEN ? 'Conversations, research notes, search history and settings stored in this browser will be removed. This cannot be undone.' : 'Conversations, research notes, search history and settings stored in this browser will be removed, and you will be signed out. This cannot be undone.', ok:'Delete', danger:true }).then(function(y){
    if (!y) return;
    wipeStores();
    /* at most 3 seconds for the notes and the sign-out, then the page leaves in any case */
    Promise.race([Promise.all([rnWipe(), wipeSignOut()]), new Promise(function(res){ setTimeout(res, 3000); })]).then(function(){
      wipeStores();
      toast('Your data has been removed'); setTimeout(function(){ wipeStores(); location.href = '/'; }, 900);
    });
  });
}
/* v44.15: everything this site keeps in the browser goes, not a fixed list of names (the list had missed most of the newer ones). Every name
   begins with "gg.". Kept on purpose: gg.quota, today's question count (a date and a number, nothing about the reader). */
function wipeStores(){
  ['localStorage', 'sessionStorage'].forEach(function(w){
    try { var s = W[w]; Object.keys(s).forEach(function(k){ if (/^gg\./.test(k) && k !== 'gg.quota') s.removeItem(k); }); } catch(e){}
  });
}
/* accounts may be held by Supabase (or legacy Firebase): without this the reader stayed signed in there */
function wipeSignOut(){
  return Promise.resolve(W.ggAuth && W.ggAuth.ready).then(function(){ if (W.ggAuth && (W.ggAuth.mode === 'supabase' || W.ggAuth.mode === 'firebase')) return W.ggAuth.signOut(); }).catch(function(){});
}
function planCancel(){
  var ses = session(); if (!ses) return; var pl = planOf(ses);
  dialog({ title:'Cancel the ' + pl.label + ' plan?', body:'You will move to the Free plan: three questions a day in one product. Your research notes and conversations stay. (Preview only \u2014 no billing is active.)', ok:'Cancel plan', cancel:'Keep my plan', danger:true }).then(function(y){
    if (!y) return;
    var from = ses.plan; ses.plan = 'free'; ses.since = Date.now(); setSession(ses);
    var log = jget('gg.planlog', []); log.push({ t:Date.now(), from:from, to:'free' }); LSset('gg.planlog', JSON.stringify(log));
    postKind('plan_event', { action:'plan-cancel', from:from, to:'free', note:'Cancelled from subscription tab (preview)' });
    toast('Plan cancelled \u2014 you are now on Free'); setTimeout(function(){ location.reload(); }, 1200);
  });
}
function ggAuthHdrsAsync(){
  try {
    if (W.ggAuth && typeof W.ggAuth.authHeaders === 'function'){
      var r = W.ggAuth.authHeaders();
      if (r && typeof r.then === 'function'){
        return r.then(function(x){ return Object.assign({ 'Content-Type':'application/json' }, x || {}); }).catch(function(){ return { 'Content-Type':'application/json' }; });
      }
      return Promise.resolve(Object.assign({ 'Content-Type':'application/json' }, r || {}));
    }
  } catch(e){}
  return Promise.resolve({ 'Content-Type':'application/json' });
}
function postKind(k, rec){
  var ses = session() || {};
  var payload = Object.assign({
    type: k,
    k: k,
    t: Date.now(),
    page: location.pathname,
    user: ses.user ? ses.user.email : ''
  }, rec || {});
  try {
    ggAuthHdrsAsync().then(function(headers){
      return fetch('/api/reviews', { method:'POST', headers:headers, body:JSON.stringify(payload) })
        .then(function(res){
          if (res.status === 404){
            return fetch('/api/feedback', { method:'POST', headers:headers, body:JSON.stringify(payload) });
          }
          return res;
        });
    }).catch(function(){});
  } catch(e){}
}
function contribSend(){
  var err = $('ctErr'), title = $('ctTitle').value.trim(), abs = $('ctAbs').value.trim();
  if (title.length < 3){ err.textContent = 'Give the work a title.'; return; }
  if (abs.length < 30){ err.textContent = 'A short abstract (a few sentences) helps the institute review it.'; return; }
  if (!$('ctOk').checked){ err.textContent = 'Please confirm you hold the right to share this work.'; return; }
  err.textContent = '';
  var rec = { type:$('ctType').value, title:title, authors:$('ctAuth').value.trim(), year:$('ctYear').value.trim(), lang:$('ctLang').value.trim(), abstract:abs, link:$('ctLink').value.trim(), status:'Awaiting review', t:Date.now() };
  var all = jget('gg.contrib', []); all.push(rec); LSset('gg.contrib', JSON.stringify(all.slice(-50)));
  postKind('contribution', rec);
  var body = 'Contribution to Gitarth Ganga\n\nType: ' + rec.type + '\nTitle: ' + rec.title + '\nAuthor(s): ' + rec.authors + '\nYear: ' + rec.year + '\nLanguage: ' + rec.lang + '\nLink: ' + (rec.link || '(file attached)') + '\n\nAbstract:\n' + rec.abstract + '\n\n(Attach the file to this email if there is no link.)';
  location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Contribution: ' + title.slice(0, 60)) + '&body=' + encodeURIComponent(body);
  toast('Submitted for review'); accountTab('contribute');
}
function feedbackSend(){
  var m = $('fbMsg').value.trim(); if (m.length < 5){ toast('Write a line or two first'); return; }
  postKind('feedback', { about:$('fbKind').value, text:m });
  var all = jget('gg.feedbacklog', []); all.push({ t:Date.now(), about:$('fbKind').value, text:m }); LSset('gg.feedbacklog', JSON.stringify(all.slice(-50)));
  $('fbMsg').value = ''; toast('Thank you \u2014 your feedback has been sent');
}
function rateSend(){
  var n = +($('acStars').getAttribute('data-n') || (jget('gg.rating', {}) || {}).n || 0); if (!n){ toast('Choose from one to five stars'); return; }
  var rec = { n:n, msg:$('rtMsg').value.trim(), t:Date.now() }; LSset('gg.rating', JSON.stringify(rec)); postKind('rating', rec);
  toast('Thank you for rating Gitarth Ganga');
}
function copyText(t){ copy(t); }
/* clicking your name in the top bar opens My account, not the menu */
D.addEventListener('click', function(e){
  var a = e.target.closest ? e.target.closest('#navAuth.acct') : null; if (!a) return;
  e.preventDefault(); e.stopImmediatePropagation(); accountOpen();
}, true);


/* ============================================================
   §9  TOP BAR: Home · Products · Tools ▾ · How it works · Plans · About
   (the ☰ menu is hidden; its code stays so it can be restored)
   ============================================================ */
var TOOLS = [
  ['rnModal', 'Research notes', 'notesOpen'], ['dcModal', 'Dictionary', 'dictOpen'], ['myModal', 'Common misconceptions', 'mythOpen'],
  ['clModal', 'Teach & learn', 'classOpen'],
  ['coModal', 'Collections', 'collectionsOpen'], ['cpModal', 'Compare sub-subjects', 'compareOpen'], ['bbModal', 'Bibliography', 'biblioOpen']
];
function buildNav(){
  if (D.getElementById('ggBurger')) return;   /* v44.78: the links stand in the side menu (gg-nav.js) */
  var links = D.querySelector('nav .nav-links'); if (!links || D.querySelector('nav .nav-views')) return;
  var onHome = !!D.getElementById('home') && !!D.getElementById('products');
  var pre = onHome ? '' : '/';
  var nv = el('span', 'nav-views');
  nv.innerHTML =
    '<a href="' + pre + '#home" data-v="home">Home</a>' +
    '<a href="' + pre + '#products" data-v="products">Products</a>' +
    '<span class="nav-tools"><button type="button" class="nav-tools-btn" aria-haspopup="true" aria-expanded="false">Tools <span aria-hidden="true">\u25BE</span></button></span>' +
    '<a href="' + pre + '#how" data-v="how">How it works</a>' +
    '<a href="' + pre + '#pricing" data-v="plans">Plans</a>' +
    '<a href="' + pre + '#why" data-v="about">About</a>';
  var oldHome = links.querySelector('.nav-home'); if (oldHome) oldHome.remove();
  links.parentNode.insertBefore(nv, links);
  var menu = el('div', 'nav-tools-menu'); menu.hidden = true; menu.setAttribute('role', 'menu');
  menu.innerHTML = TOOLS.map(function(t){ return '<button type="button" role="menuitem" data-fn="' + t[2] + '">' + esc(t[1]) + '</button>'; }).join('');
  D.body.appendChild(menu);
  var btn = nv.querySelector('.nav-tools-btn');
  function place(){ var r = btn.getBoundingClientRect(); menu.style.top = (r.bottom + 8) + 'px'; menu.style.left = Math.max(8, Math.min(r.left, W.innerWidth - 248)) + 'px'; }
  btn.onclick = function(e){ e.stopPropagation(); var on = menu.hidden; if (on) place(); menu.hidden = !on; btn.setAttribute('aria-expanded', on ? 'true' : 'false'); };
  menu.addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); W.ggTools[b.getAttribute('data-fn')](); });
  function hideMenu(){ if (!menu.hidden){ menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); } }
  /* capture phase, so it runs before the home page's own link handler stops the click */
  D.addEventListener('click', function(e){ if (!menu.contains(e.target) && e.target !== btn && !btn.contains(e.target)) hideMenu(); }, true);
  D.addEventListener('keydown', function(e){ if (e.key === 'Escape') hideMenu(); });
  W.addEventListener('hashchange', hideMenu);
  W.addEventListener('scroll', function(){ if (!menu.hidden) place(); }, { passive:true });
  W.addEventListener('resize', function(){ if (!menu.hidden) place(); });
  var nb = $('navBegin') || links.querySelector('.btn-solid'); if (nb && session() && session().user) nb.classList.add('nav-begin-signed');
}
/* the name button carries a dot when there are unread notices */
function paintNameDot(){ var a = $('navAuth'); if (a) a.classList.toggle('has-dot', !!(a.classList.contains('acct') && noticesUnseen())); }

/* ============================================================
   §10  ROLE — researcher, teacher or student (phase 1 of the role platform)
   ============================================================ */
function roleChosen(){ var s = session(); return s && s.user && s.user.role; }
function rolePick(r){
  var s = session(); if (!s || !s.user) return;
  s.user.role = r; setSession(s); LSset('gg.role', r);
  close('roModal'); toast('You will see Gitarth Ganga as a ' + r);
  if (W.koshPlus && W.koshPlus.paintRole) W.koshPlus.paintRole();
  var acb = $('acBody'); if (acb && $('acModal').classList.contains('open')) accountTab('overview');
}
function roleAsk(){}   /* v44.78: the role is asked in the welcome window, after the language: one window, not two over each other (gg-outlang.js). roModal stays for My account */

/* ============================================================
   §11  ENLARGE any tool window
   ============================================================ */
function addEnlarge(){
  D.querySelectorAll('#ggToolsHost .modal-backdrop').forEach(function(bd){
    if (bd.id === 'ggDialog' || bd.id === 'roModal' || bd.querySelector('.gg-max-btn')) return;
    var m = bd.querySelector('.modal'), x = m && m.querySelector('.close'); if (!x) return;
    var b = el('button', 'gg-max-btn', '\u2922'); b.type = 'button'; b.title = 'Enlarge'; b.setAttribute('aria-label', 'Enlarge');
    b.onclick = function(){ var on = bd.classList.toggle('gg-max'); b.textContent = on ? '\u2921' : '\u2922'; b.title = on ? 'Back to normal size' : 'Enlarge'; };
    x.parentNode.insertBefore(b, x);
  });
}

/* ============================================================
   the windows themselves
   ============================================================ */
function mount(){
  if ($('rnModal')) return;
  var host = el('div'); host.id = 'ggToolsHost';
  host.innerHTML =
  /* research notes */
  '<div class="modal-backdrop gg-sheet" id="rnModal" onclick="if(event.target===this){ggTools.notesPersist(true);closeModal(\'rnModal\')}">' +
   '<div class="modal modal-wide notes-modal rn-modal" role="dialog" aria-modal="true" aria-label="Research notes">' +
    '<button class="close" aria-label="Close" onclick="ggTools.notesPersist(true);closeModal(\'rnModal\')">&times;</button><button class="gg-back" onclick="ggTools.back(\'rnModal\')">\u2190 Back</button>' +
    '<button class="rn-back" onclick="ggTools.notesPersist(true);closeModal(\'rnModal\')">\u2190 Back</button>' +
    '<h3>Research notes</h3>' +
    '<p class="sub">Passages and answers you save collect here, each stamped with the sub-subject and granth it came from. Write around them, then take the paper with you.</p>' +
    '<p class="rn-local">Notes are stored in this browser only: another browser or device will not have them, and clearing this browser\u2019s data removes them. Use Export all notes to keep a copy.</p>' +   /* v44 */
    '<div class="rn-grid">' +
     '<aside class="rn-side"><div class="rs-row"><span class="rs-lbl">Papers</span><button class="rs-mini" onclick="ggTools.notesNew()">+ New paper</button></div>' +
       '<ul class="rs-convs rn-papers" id="rnPapers"></ul></aside>' +
     '<div class="rn-main">' +
      '<input class="notes-title" id="rnTitle" type="text" placeholder="Title of this paper" onchange="ggTools.notesPersist(true)">' +
      '<div class="notes-bar">' +
        '<button onclick="ggTools.notesEdit(\'bold\')" title="Bold"><b>B</b></button>' +
        '<button onclick="ggTools.notesEdit(\'italic\')" title="Italic"><i>I</i></button>' +
        '<button onclick="ggTools.notesEdit(\'formatBlock\',\'BLOCKQUOTE\')" title="Set as quotation">Quote</button>' +
        '<span class="notes-sep"></span>' +
        '<span class="notes-hl-lbl">Highlight</span>' +
        '<button class="notes-hl hl-y" data-hl="#FFF3A3" onclick="ggTools.noteHighlight(\'#FFF3A3\')" title="Yellow highlight" aria-label="Yellow highlight"></button>' +
        '<button class="notes-hl hl-g" data-hl="#CFEFD9" onclick="ggTools.noteHighlight(\'#CFEFD9\')" title="Green highlight" aria-label="Green highlight"></button>' +
        '<button class="notes-hl hl-b" data-hl="#CFE3F7" onclick="ggTools.noteHighlight(\'#CFE3F7\')" title="Blue highlight" aria-label="Blue highlight"></button>' +
        '<button class="notes-hl hl-x" data-hl="transparent" onclick="ggTools.noteHighlight(\'transparent\')" title="Remove highlight" aria-label="Remove highlight">\u2715</button>' +
        '<span class="notes-sp"></span>' +
        '<span class="rn-exportwrap"><button class="rn-exportbtn" onclick="ggTools.notesToggleExport()">Export this set \u25BE</button>' +
          '<div class="rn-export" id="rnExport" hidden>' +
            '<button onclick="ggTools.notesExport(\'word\')">Word (.docx)</button>' +
            '<button onclick="ggTools.notesExport(\'pdf\')">Print or save as PDF</button>' +
            '<button onclick="ggTools.notesExport(\'ppt\')">PowerPoint (.pptx)</button>' +
          '</div></span>' +
        '<button class="rn-exportbtn rn-exportall" onclick="ggTools.notesExportAll()">Export all notes</button>' +   /* v44 */
      '</div>' +
      '<div class="notes-ed rn-ed" id="rnEd" contenteditable="true" spellcheck="true"></div>' +
      '<p class="rn-wmnote">Downloads as PDF, Word or PowerPoint carry the Gitarth Ganga mark on every page and a Sources list built from the stamps.</p>' +
      '<div class="notes-foot"><span class="rs-note" id="rnMeta"></span><span class="notes-sp"></span>' +
        '<button class="btn btn-ghost btn-sm" onclick="ggTools.notesDelete()">Delete paper</button>' +
        '<button class="btn btn-solid btn-sm" data-primary onclick="ggTools.notesPersist()">Save</button></div>' +
     '</div></div></div></div>' +

  /* cite */
  '<div class="modal-backdrop gg-sheet" id="ctModal" onclick="if(event.target===this)closeModal(\'ctModal\')">' +
   '<div class="modal modal-wide" role="dialog" aria-modal="true" aria-label="Cite"><button class="close" aria-label="Close" onclick="closeModal(\'ctModal\')">&times;</button><button class="gg-back" onclick="ggTools.back(\'ctModal\')">\u2190 Back</button>' +
    '<h3>Cite this</h3><p class="sub">Copy a citation in the style your journal asks for. The institute\u2019s own form is the first.</p><div id="ctBody"></div></div></div>' +

  /* dictionary */
  '<div class="modal-backdrop gg-sheet" id="dcModal" onclick="if(event.target===this)closeModal(\'dcModal\')">' +
   '<div class="modal modal-wide dc-modal" role="dialog" aria-modal="true" aria-label="Dictionary"><button class="close" aria-label="Close" onclick="closeModal(\'dcModal\')">&times;</button><button class="gg-back" onclick="ggTools.back(\'dcModal\')">\u2190 Back</button>' +
    '<h3>Dictionary</h3><p class="sub">Terms of Jain scriptural study \u2014 the institute\u2019s glossary together with every term the Kosh records, with its etymology and synonyms where the granths give them.</p>' +
    '<div class="dc-search"><input id="dcQ" type="search" placeholder="Devanagari, Roman or English \u2014 \u0905\u0926\u0924\u094d\u0924\u093e\u0926\u093e\u0928, adatt, theft\u2026" oninput="ggTools.dictFilter(this.value)"><span class="rs-note" id="dcCount"></span></div><div id="dcHist"></div>' +
    '<div class="dc-grid"><div class="dc-list" id="dcList"></div><div class="dc-detail" id="dcDetail"></div></div></div></div>' +

  /* common misconceptions */
  '<div class="modal-backdrop gg-sheet" id="myModal" onclick="if(event.target===this)closeModal(\'myModal\')">' +
   '<div class="modal modal-wide my-modal" role="dialog" aria-modal="true" aria-label="Common misconceptions"><button class="close" aria-label="Close" onclick="closeModal(\'myModal\')">&times;</button><button class="gg-back" onclick="ggTools.back(\'myModal\')">\u2190 Back</button>' +
    '<h3>Common misconceptions</h3><p class="sub">Statements often made about Jainism, and the accurate position. When a question put to the Kosh touches one of these, the AI is given the institute\u2019s clarification so that its answer cannot be reduced to a misleading one-liner.</p>' +
    '<div class="dc-search"><input id="myQ" type="search" placeholder="Search a claim \u2014 god, temple, hindu, santhara\u2026" oninput="ggTools.mythFilter(this.value)"></div>' +
    '<div id="myList"></div>' +
    '<p class="rs-note my-foot">Where a claim you have met is missing, tell the institute through Feedback in My research.</p></div></div>' +

  /* teach & learn */
  '<div class="modal-backdrop gg-sheet" id="clModal" onclick="if(event.target===this)closeModal(\'clModal\')">' +
   '<div class="modal modal-wide" role="dialog" aria-modal="true" aria-label="Teach and learn"><button class="close" aria-label="Close" onclick="closeModal(\'clModal\')">&times;</button><button class="gg-back" onclick="ggTools.back(\'clModal\')">\u2190 Back</button>' +
    '<h3>Teach &amp; learn</h3><p class="sub">For university courses in Jain studies. Choose who the answers are written for; the Kosh keeps quoting the scripture first, and shapes the reading around it.</p>' +
    '<div class="rs-chips cl-roles">' +
      '<button class="rs-chip" id="cl-researcher" onclick="ggTools.roleSet(\'researcher\')">Researcher</button>' +
      '<button class="rs-chip" id="cl-teacher" onclick="ggTools.roleSet(\'teacher\')">Teacher</button>' +
      '<button class="rs-chip" id="cl-student" onclick="ggTools.roleSet(\'student\')">Student</button></div>' +
    '<p class="rs-note" id="clNote"></p>' +
    '<span class="rs-lbl cl-lbl">Starting points</span><div id="clStart"></div>' +
    '<div class="dc-actions cl-actions"><button class="btn btn-ghost btn-sm" onclick="ggTools.readingList()">Save a reading list of every sub-subject to research notes</button>' +
      '<button class="btn btn-ghost btn-sm" onclick="closeModal(\'clModal\');ggTools.dictOpen()">Open the dictionary</button></div>' +
    '<p class="rs-note">For departmental access \u2014 twenty-five seats, library use \u2014 see the Institutional plan, or write to <a href="mailto:' + MAIL + '">' + MAIL + '</a>.</p></div></div>';
  host.insertAdjacentHTML('beforeend',
  '<div class="modal-backdrop" id="ggDialog"><div class="modal gg-dlg" role="alertdialog" aria-modal="true" aria-labelledby="ggDlgTitle">' +
    '<h3 id="ggDlgTitle"></h3><p class="sub" id="ggDlgBody"></p>' +
    '<input id="ggDlgInput" type="text" class="gg-dlg-input" hidden><select id="ggDlgSelect" class="gg-dlg-input" hidden></select>' +
    '<div class="gg-dlg-actions"><button class="btn btn-ghost btn-sm" id="ggDlgCancel">Cancel</button><button class="btn btn-solid btn-sm" id="ggDlgOk">OK</button></div></div></div>' +
  /* notices */
  '<div class="modal-backdrop gg-sheet" id="ntModal" onclick="if(event.target===this)closeModal(\'ntModal\')">' +
   '<div class="modal modal-wide" role="dialog" aria-modal="true" aria-label="Notices"><button class="close" aria-label="Close" onclick="closeModal(\'ntModal\')">&times;</button><button class="gg-back" onclick="ggTools.back(\'ntModal\')">\u2190 Back</button>' +
    '<h3>Notices</h3><p class="sub">What the institute is preparing, and anything on the site that is not yet working as it should.</p>' +
    '<div class="nt-cols"><div><span class="rs-lbl">Coming up</span><div id="ntSoon"></div></div><div><span class="rs-lbl">Known issues</span><div id="ntIssue"></div></div></div>' +
    '<div class="nt-new"><span class="rs-lbl">What\u2019s new on the site</span><div id="ntNew"></div></div></div></div>');
  host.insertAdjacentHTML('beforeend',
  '<div class="modal-backdrop gg-sheet" id="acModal" onclick="if(event.target===this)closeModal(\'acModal\')">' +
   '<div class="modal modal-wide ac-modal" role="dialog" aria-modal="true" aria-label="My account"><button class="close" aria-label="Close" onclick="closeModal(\'acModal\')">&times;</button>' +
    '<button class="gg-back" onclick="ggTools.back(\'acModal\')">\u2190 Back</button><h3>' + (W.GG_OPEN ? 'My research' : 'My account') + '</h3>' +
    '<div class="ac-grid"><div class="ac-nav" id="acNav" role="tablist"></div><div class="ac-body" id="acBody"></div></div></div></div>');
  host.insertAdjacentHTML('beforeend',
  '<div class="modal-backdrop" id="roModal"><div class="modal ro-modal" role="dialog" aria-modal="true" aria-label="How will you use Gitarth Ganga?">' +
    '<button class="close" aria-label="Close" onclick="closeModal(\'roModal\')">&times;</button><h3>How will you use Gitarth Ganga?</h3>' +
    '<p class="sub">The Kosh shapes its answers for you. You can change this any time in My research.</p><div class="ro-cards">' +
    '<button class="ro-card" onclick="ggTools.rolePick(\'researcher\')"><b>Researcher</b><span>Passages first, a scholarly reading, the bridge to your field.</span></button>' +
    '<button class="ro-card" onclick="ggTools.rolePick(\'teacher\')"><b>Teacher</b><span>Answers end with discussion questions and an assignment.</span></button>' +
    '<button class="ro-card" onclick="ggTools.rolePick(\'student\')"><b>Student</b><span>Plain English, every term explained, a one-line summary.</span></button></div></div></div>');
  D.body.appendChild(host);
  D.addEventListener('keydown', function(e){ if (e.key === 'Escape'){ var m = $('rnExport'); if (m) m.hidden = true; } });
}

function sampleNote(){
  var t = typeof W.byNo === 'function' ? W.byNo('1.1') : null; if (!t || !(t.sc ? t.sc.length : (t.scCount || 0))) return;
  saveToNotes({ k:'passage', text:t.sc[0].s, src:citeSrc(t, t.sc[0]) });
}
var FROM_MENU = {};
function fromMenu(id, fn){ FROM_MENU[id] = true; if (typeof W.closeMenu === 'function') W.closeMenu(); fn(); }
function back(id){
  if (id === 'rnModal') notesPersist(true);
  close(id);
  if (FROM_MENU[id] && typeof W.openMenu === 'function'){ FROM_MENU[id] = false; setTimeout(W.openMenu, 120); }
}
/* the button you pressed answers too: Copy -> Copied, Save -> Saved */
D.addEventListener('click', function(e){
  var b = e.target.closest ? e.target.closest('button') : null; if (!b || b.classList.contains('is-done')) return;
  var t = (b.textContent || '').trim(), to = null;
  if (/^Copy$/i.test(t)) to = 'Copied \u2713';
  else if (/^Save( to research notes| answer)?$/i.test(t)) to = 'Saved \u2713';
  else if (/^Copy citation$/i.test(t)) to = 'Copied \u2713';
  if (!to) return;
  setTimeout(function(){
    if (!b.isConnected) return;
    var old = b.innerHTML; b.textContent = to; b.classList.add('is-done');
    setTimeout(function(){ if (b.isConnected){ b.innerHTML = old; b.classList.remove('is-done'); } }, 1800);
  }, 0);
}, true);

var _dcT = null;
W.ggTools = {
  saveToNotes:saveToNotes, notesOpen:notesOpen, notesOpenPaper:notesOpenPaper, notesNew:notesNew, notesPersist:notesPersist,
  notesEdit:notesEdit, notesExport:notesExport, notesExportAll:notesExportAll, notesToggleExport:notesToggleExport, notesDelete:notesDelete,
  openCite:openCite, citeSrc:citeSrc, citePlain:citePlain,
  mdInline:mdInline, mdStrip:mdStrip, fromMenu:fromMenu, back:back, sampleNote:sampleNote, can:can, gate:gate, markLocks:markLocks, rolePick:rolePick,
  accountOpen:accountOpen, activityClear:activityClear, accountTab:accountTab, accountClose:accountClose, accountSave:accountSave, accountWipe:accountWipe, planCancel:planCancel,
  contribSend:contribSend, feedbackSend:feedbackSend, rateSend:rateSend, copyText:copyText,
  dialog:dialog, noteDelete:noteDelete, noteMove:noteMove, noteHighlight:noteHighlight, noticesOpen:noticesOpen, noticesUnseen:noticesUnseen,
  dictPick:dictPick, dictHistToggle:dictHistToggle, dictHistClear:dictHistClear,
  dictOpen:dictOpen, dictFilter:function(q){ clearTimeout(_dcT); _dcT = setTimeout(function(){ $('dcDetail').innerHTML = ''; paintDict(q); }, 120); }, dictAsk:dictAsk, dictSave:dictSave, dictSaveTerm:dictSaveTerm,
  mythOpen:mythOpen, mythFilter:paintMyths, mythAsk:mythAsk, mythSave:mythSave, clarificationsFor:clarificationsFor,
  classOpen:classOpen, roleGet:roleGet, roleSet:roleSet, readingList:readingList,
  menuExtras:menuExtras, paintThemeBtn:paintThemeBtn, toast:toast,
  /* v38: used by gg-dash.js (dashboard, compare, bibliography, collections) */
  noteTag:noteTag, rnLoad:rnLoad, rnSave:rnSave, rnNewPaper:rnNewPaper, itemHTML:itemHTML,
  briefSave:briefSave, briefNewSet:briefNewSet, briefFind:briefFind, notesReady:function(){ return RN_READY; },
  notesSaved:rnSaved,
  notesPrintHTML:function(){ var p = rnCur(); return logoData().then(function(logo){ return printHTML(p, logo); }); },   /* the print layout, for checks */
  citeAPA:citeAPA, citeMLA:citeMLA, citeChicago:citeChicago, vishayLabel:vishayLabel, fmtDate:fmtDate, session:session,
  consts:{ PRODUCT:PRODUCT, INSTITUTE:INSTITUTE, KOSH_URL:KOSH_URL, FEATURE:FEATURE, PLAN_INFO:PLAN_INFO },
  collectionsOpen:function(){ if (W.ggDash) W.ggDash.collectionsOpen(); },
  compareOpen:function(){ if (W.ggDash) W.ggDash.compareOpen(); },
  biblioOpen:function(){ if (W.ggDash) W.ggDash.biblioOpen(); }
};

function fitNav(){
  var n = D.querySelector('nav'); if (!n) return;
  if (W.innerWidth <= 1100 && getComputedStyle(n).position === 'fixed') D.body.style.setProperty('padding-top', Math.ceil(n.getBoundingClientRect().height) + 'px', 'important');
  else D.body.style.removeProperty('padding-top');
}
W.addEventListener('resize', fitNav);
D.body.classList.toggle('gg-signed-in', !!(session() && session().user));
mount(); menuExtras(); paintThemeBtn(); buildNav(); fitNav(); setTimeout(fitNav, 600); setTimeout(fitNav, 1600); addEnlarge(); paintNameDot(); roleAsk(); setTimeout(function(){ markLocks(); }, 1200);
/* deep links: achaurya.html?open=notes|dictionary|myths|class */
(function(){
  var o = null; try { o = new URLSearchParams(location.search).get('open'); } catch(e){}
  var map = { account:function(){ accountOpen(); }, notes:notesOpen, dictionary:dictOpen, myths:mythOpen, 'class':classOpen, notices:noticesOpen };
  if (o && map[o]) setTimeout(function(){ map[o](); }, 500);
})();
})();
