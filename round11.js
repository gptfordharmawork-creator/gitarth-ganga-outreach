/* v43 round 11 (28 Oct 2026), loaded on achaurya.html after round10.js:
   A. "WHY THIS POINT ANSWERS YOUR QUESTION": one short line (at most 25 words) under each point of the checked answer,
      written by the engine in the same JSON as the point (kosh.js systemPrompt / groundCheck / showGrounded). With the
      switch Off the engine is not asked for it at all. Options: On / Off, remembered per browser (gg.why), "Reset to
      default". The server setting WHY_LINE (test copy's limits.config: 1; live default 0) allows the line at all.
   B. APPROVED SOURCES for the Beyond-the-Kosh web section: books/sources.json (restore from sources.default.json);
      the first search pass is limited to those domains (OpenRouter include_domains; the server adds them when the page
      sends approved: true, or always when SOURCES_FILE_ONLY=1); fewer than two Jain-relevant results -> the general
      search as before (round9.js). Every approved link shows its tier, tradition and use; "verify" sources are an
      "Original texts" line, never quoted. Options: Approved sites First / Only / Off (gg.sources), default First. */
(function(){
'use strict';
var W = window, D = document;
if (typeof askAI !== 'function' || !D.getElementById('aiIn')) return;
function $(id){ return D.getElementById(id); }
function el(tag, cls, html){ var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function LSget(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function LSset(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
function LSdel(k){ try { localStorage.removeItem(k); } catch(e){} }
function T(s){ try { return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; } catch(e){ return s; } }
function escH(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

var TXT = W.GG_R11_TEXT = {
  why: 'Why this answers your question:',
  whyOpt: 'Ask the AI for “why this answers” lines',   /* round 12: the Display panel has the switch that only hides the lines */
  whyNote: 'On: the AI writes one short line under each point saying how it answers your question. Off: it is not asked.',
  reset: 'Reset to default',
  dflt: 'Default: {d}',
  off: 'Switched off by the institute for this copy.',
  srcOpt: 'Approved sites',
  srcNote: 'First: the web search looks in the approved sites first, then everywhere if fewer than two Jain-relevant results are found. Only: the approved sites alone. Off: the general search.',
  srcCount: '{n} approved sites, from {f}.',
  srcBad: 'The approved-sites file (books/sources.json) could not be read; the shipped list (sources.default.json) is in use.',
  srcForced: 'The institute has set this copy to approved sites only.',
  verify: 'Original texts, for verification:',
  useAnswer: 'for the answer',
  useVerify: 'original text, for verification',
  passFallback: 'The approved sites were searched first; fewer than two Jain-relevant results were found there, so the general search followed.',
  passApproved: 'From the approved sites.'
};

/* =====================================================================
   A. the why line: the switch
   ===================================================================== */
var WHY = { cap:false };
var Y = W.ggWhy = {
  cap: function(){ return WHY.cap; },
  on: function(){ if (!WHY.cap) return false; var v = LSget('gg.why'); return v !== 'off'; },   /* default On where the server allows it */
  set: function(v){ LSset('gg.why', v === 'off' ? 'off' : 'on'); paintWhy(); },
  reset: function(){ LSdel('gg.why'); paintWhy(); },
  learn: function(b){ WHY.cap = !!b; paintWhy(); },
  isDefault: function(){ return LSget('gg.why') == null; },
  text: TXT
};
function mountWhy(){
  var side = $('rsSide'); if (!side || $('rsWhy')) return;
  var opts = side.querySelector('.rs-opts'); if (!opts) return;
  var blk = el('div', 'rs-blk rs-why'); blk.id = 'rsWhyBlk';
  blk.innerHTML = '<span class="rs-lbl">' + escH(T(TXT.whyOpt)) + '</span><div class="rs-chips" id="rsWhy" role="radiogroup" aria-label="' + escH(T(TXT.whyOpt)) + '"></div><p class="rs-note" id="rsWhyLine"></p>';
  var know = $('rsKnowBlk');
  if (know && know.parentNode === opts) opts.insertBefore(blk, know.nextSibling); else opts.appendChild(blk);
  paintWhy();
}
function paintWhy(){
  var host = $('rsWhy'), line = $('rsWhyLine'); if (!host) return;
  var cur = Y.on() ? 'on' : 'off'; host.innerHTML = '';
  [['on', 'On'], ['off', 'Off']].forEach(function(p){
    var b = el('button', 'rs-chip' + (p[0] === cur ? ' on' : '') + (!WHY.cap ? ' off' : ''), escH(T(p[1]))); b.type = 'button';
    b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', p[0] === cur ? 'true' : 'false'); b.setAttribute('data-v', p[0]);
    if (!WHY.cap){ b.disabled = true; b.title = T(TXT.off); }
    b.onclick = function(){ Y.set(p[0]); };
    host.appendChild(b);
  });
  var r = el('button', 'rs-mini rs-why-reset', escH(T(TXT.reset))); r.type = 'button'; r.disabled = !WHY.cap || Y.isDefault(); r.onclick = function(){ Y.reset(); };
  host.appendChild(r);
  line.textContent = (WHY.cap ? T(TXT.whyNote) + ' ' + T(TXT.dflt).replace('{d}', T('On')) : T(TXT.off));
}

/* =====================================================================
   B. the approved sites
   ===================================================================== */
var SRC = { sites:[], from:'', malformed:false, only:false, webCap:false, ready:null };
var BUILT_IN = { sites:[] };   /* filled from the shipped file when it loads; empty until then */
function validSite(x){
  return x && typeof x === 'object' && typeof x.domain === 'string' && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(x.domain) && typeof x.name === 'string' &&
         (x.use === 'answer' || x.use === 'verify') && (x.quote === 'link only' || x.quote === 'short quote') && (x.path == null || (typeof x.path === 'string' && x.path.charAt(0) === '/'));
}
function parseList(text){
  var o; try { o = JSON.parse(String(text || '')); } catch(e){ return null; }
  if (!o || typeof o !== 'object' || !Array.isArray(o.sites) || !o.sites.length || !o.sites.every(validSite)) return null;
  return o.sites.map(function(x){ return { domain:x.domain.toLowerCase().replace(/^www\./, ''), path:x.path || '', name:x.name, tier:String(x.tier || ''), label:String(x.label || ''), tradition:String(x.tradition || ''), use:x.use, quote:x.quote, note:String(x.note || '') }; });
}
function fetchText(url){ return fetch(url, { cache:'no-store' }).then(function(r){ return r.ok ? r.text() : null; }, function(){ return null; }); }
function load(){
  if (location.protocol === 'file:'){ SRC.ready = Promise.resolve(SRC); return SRC.ready; }
  SRC.ready = fetchText('books/sources.json').then(function(t){
    var s = t != null ? parseList(t) : null;
    if (s){ SRC.sites = s; SRC.from = 'sources.json'; SRC.malformed = false; return SRC; }
    SRC.malformed = (t != null);   /* present but unreadable; a missing file is not "malformed", only absent */
    return fetchText('books/sources.default.json').then(function(d){ var s2 = d != null ? parseList(d) : null; if (s2){ SRC.sites = s2; SRC.from = 'sources.default.json'; } else { SRC.sites = BUILT_IN.sites; SRC.from = 'none'; } return SRC; });
  }).then(function(){ paintSrc(); return SRC; });
  return SRC.ready;
}
var R = W.ggSrc = {
  state: SRC,
  ready: function(){ return SRC.ready || load(); },
  sites: function(){ return SRC.sites; },
  domains: function(){ return SRC.sites.map(function(s){ return s.domain + s.path; }); },
  pref: function(){
    if (!SRC.webCap) return 'off';
    if (SRC.only) return 'only';
    var v = LSget('gg.sources'); return (v === 'only' || v === 'off') ? v : 'first';
  },
  set: function(v){ if (v !== 'first' && v !== 'only' && v !== 'off') return; LSset('gg.sources', v); paintSrc(); },
  match: function(url){
    var h, p; try { var u = new URL(url); h = u.hostname.toLowerCase().replace(/^www\./, ''); p = u.pathname; } catch(e){ return null; }
    for (var i = 0; i < SRC.sites.length; i++){ var s = SRC.sites[i]; if ((h === s.domain || h.slice(-(s.domain.length + 1)) === '.' + s.domain) && (!s.path || p.indexOf(s.path) === 0)) return s; }
    return null;
  },
  useLabel: function(s){ return T(s && s.use === 'verify' ? TXT.useVerify : TXT.useAnswer); },
  learn: function(j){ if (!j) return; if ('only' in j) SRC.only = !!j.only; if ('web' in j) SRC.webCap = !!j.web; paintSrc(); },
  applyText: function(text, from){ var s = parseList(text); if (s){ SRC.sites = s; SRC.from = from || 'sources.json'; SRC.malformed = false; } else SRC.malformed = true; paintSrc(); return !!s; },
  text: TXT
};
function learnHealth(j){
  if (!j) return;
  SRC.webCap = !!j.wider && !!j.web;
  if (j.sources){ SRC.only = !!j.sources.only; }
  WHY.cap = !!j.why;
  paintSrc(); paintWhy();
}
if (W.GG_KNOW_CAP) learnHealth(Object.assign({ why:W.GG_WHY_CAP, sources:W.GG_SRC_CAP }, W.GG_KNOW_CAP));   /* tests without a server */
if (location.protocol !== 'file:'){
  try { fetch('/api/health', { cache:'no-store' }).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){ if (j && ('wider' in j)) learnHealth(j); }, function(){}); } catch(e){}
}
load();
function mountSrc(){
  var side = $('rsSide'); if (!side || $('rsApSites')) return;
  var opts = side.querySelector('.rs-opts'); if (!opts) return;
  var blk = el('div', 'rs-blk rs-src'); blk.id = 'rsApBlk';
  blk.innerHTML = '<span class="rs-lbl">' + escH(T(TXT.srcOpt)) + '</span><div class="rs-chips" id="rsApSites" role="radiogroup" aria-label="' + escH(T(TXT.srcOpt)) + '"></div><p class="rs-note" id="rsApLine"></p><p class="rs-note rs-src-bad" id="rsApBad" hidden></p>';
  var know = $('rsKnowBlk');
  if (know && know.parentNode === opts) opts.insertBefore(blk, know.nextSibling); else opts.appendChild(blk);
  paintSrc();
}
function paintSrc(){
  var host = $('rsApSites'), line = $('rsApLine'), bad = $('rsApBad'); if (!host) return;
  var cur = R.pref(); host.innerHTML = '';
  [['first', 'First'], ['only', 'Only'], ['off', 'Off']].forEach(function(p){
    var dis = !SRC.webCap || SRC.only;
    var b = el('button', 'rs-chip' + (p[0] === cur ? ' on' : '') + (dis ? ' off' : ''), escH(T(p[1]))); b.type = 'button';
    b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', p[0] === cur ? 'true' : 'false'); b.setAttribute('data-v', p[0]);
    if (dis){ b.disabled = true; b.title = T(SRC.only ? TXT.srcForced : TXT.off); }
    b.onclick = function(){ R.set(p[0]); };
    host.appendChild(b);
  });
  var n = SRC.sites.length;
  line.textContent = (!SRC.webCap ? T('Web search is switched off on this server.') + ' ' : SRC.only ? T(TXT.srcForced) + ' ' : '') + T(TXT.srcNote) + (n && !W.GG_PREVIEW ? ' ' + T(TXT.srcCount).replace('{n}', n).replace('{f}', SRC.from) : '');
  bad.hidden = !SRC.malformed || !!W.GG_PREVIEW; bad.textContent = (SRC.malformed && !W.GG_PREVIEW) ? T(TXT.srcBad) : '';   /* the clean preview does not show the file names */
}

/* the Original-texts line and the pass note under a web section (called by round9.js render) */
W.ggVerifyLine = function(verify){
  if (!verify || !verify.length) return null;
  var p = el('p', 'm-src-verify'); p.innerHTML = '<b>' + escH(T(TXT.verify)) + '</b> ';
  verify.forEach(function(s, i){
    var a = el('a', null, escH((s.ap && s.ap.name) || s.host)); a.href = s.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.title = s.title || '';
    if (i) p.appendChild(D.createTextNode(' · ')); p.appendChild(a);
    if (s.title && s.title !== s.host) p.appendChild(D.createTextNode(' (' + s.title.slice(0, 80) + ')'));
  });
  return p;
};
W.ggPassLine = function(pass){
  if (pass === 'approved+general') return el('p', 'm-src-pass', escH(T(TXT.passFallback)));
  if (pass === 'approved') return el('p', 'm-src-pass', escH(T(TXT.passApproved)));
  return null;
};
/* the labels after an approved link */
W.ggApprovedLabel = function(s){
  if (!s || !s.ap) return '';
  var a = s.ap, h = '<span class="m-src-tier">' + escH(a.tier + (a.label ? ' · ' + a.label : '')) + '</span>';
  if (a.tradition) h += '<span class="m-src-trad">' + escH(a.tradition) + '</span>';
  h += '<span class="m-src-use">' + escH(R.useLabel(a)) + '</span>';
  return h;
};

function mounts(){ mountWhy(); mountSrc(); }
if (typeof buildSuggestions === 'function'){ var _b11 = buildSuggestions; buildSuggestions = function(){ _b11.apply(this, arguments); mounts(); }; }
mounts(); W.addEventListener('load', function(){ mounts(); setTimeout(mounts, 900); setTimeout(mounts, 2600); });
W.addEventListener('gg-lang', function(){ setTimeout(function(){ paintWhy(); paintSrc(); var b = $('rsWhyBlk'); if (b) b.querySelector('.rs-lbl').textContent = T(TXT.whyOpt); var c = $('rsApBlk'); if (c) c.querySelector('.rs-lbl').textContent = T(TXT.srcOpt); }, 30); });
})();
