/* v43 round 12 (29 Oct 2026): copy for "Beyond the Kosh", and the two panels Display and Researcher tools (they replace "Options").
   1. COPY IN "BEYOND THE KOSH": one copy control in that section copies only that section as plain text - the label line, the
      text, then the numbered sources as "[n] Title, Site, URL". The label always travels with the text. The copy icon of the
      answer copies the Kosh part and, when the section is visible, the section with its label.
   2. DISPLAY: switches that only hide or show what is on screen (instant, nothing asked again, nothing regenerated; notes and
      exports still keep everything). RESEARCHER TOOLS: the settings that change what is asked of the AI. Every setting keeps its
      stored key, so saved choices still work. Display keys: gg.show.kosh / why / related (absent = On),
      gg.followups (as before). Each panel has "Reset to defaults".
   v44 (13 Nov 2026): the Display switch "Show “Beyond the Kosh”" is removed (the scholars asked for it to go). It only hid the
      section on screen; Beyond the Kosh itself still runs as the Knowledge setting says, with its warning note and copy button.
      The "Brief-notes label" switch goes too: the label it hid belonged to the automatic brief mode, removed in v44.
   The page is told it is the clean PREVIEW build by window.GG_PREVIEW (set by the build). */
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
function toast(msg){ try { if (W.ggTools && ggTools.toast) ggTools.toast(T(msg)); } catch(e){} }

var TXT = W.GG_R12_TEXT = {
  copySec: 'Copy this section',
  copied: 'Copied',
  copyFail: 'Select the text and copy',
  display: 'Display',
  researcher: 'Researcher tools',
  resetAll: 'Reset to defaults',
  dispReset: 'Display settings were reset to defaults.',
  resReset: 'Researcher tools were reset to defaults.',
  dispResetNote: 'Puts every Display switch back On. The interface language is not changed.',
  resResetNote: 'Puts every setting in this panel back to its default.',
  hidden: 'Proofs hidden',
  show: 'Show',
  koshOpt: 'Show “From the Kosh”',
  koshNote: 'The proofs under each answer. Off only hides them on screen; they stay in your notes and exports.',
  whyOpt: 'Show “why this answers” lines',
  whyNote: 'The short line under each point. Off only hides the lines; whether the AI is asked for them is set in Researcher tools.',
  relatedOpt: 'Related reading chips',
  relatedNote: 'The “Read next” chips under an answer. Off only hides them.',
  followNote: 'The follow-up questions under each answer. Off only hides them.',
  langNote: 'The language of the menus and labels. Answers follow the language of your question.',
  on: 'On', off: 'Off'
};
var PREVIEW = !!W.GG_PREVIEW;

/* =====================================================================
   1. COPY IN "BEYOND THE KOSH"
   ===================================================================== */
function host(u){ try { return new URL(u).hostname.replace(/^www\./, ''); } catch(e){ return ''; } }
/* the section as plain text: label line, text, numbered sources */
function beyondText(sec){
  if (!sec) return '';
  var h = sec.querySelector('.m-beyond-h'), label = h ? h.textContent.replace(/\s+/g, ' ').trim() : '';
  if (!label) label = T(sec.getAttribute('data-mode') === 'web' ? 'Beyond the Kosh — from a web search, not checked against the books' : 'Beyond the Kosh — from the AI’s general knowledge, not checked against the books');
  var paras = Array.prototype.map.call(sec.querySelectorAll('.m-beyond-body .m-para'), function(p){ return p.textContent.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
  var src = Array.prototype.map.call(sec.querySelectorAll('.m-beyond-src li'), function(li){
    var a = li.querySelector('a[href]'); if (!a) return '';
    var n = li.querySelector('.m-src-n'), num = n ? n.textContent.replace(/[^\d]/g, '') : '';
    var url = a.getAttribute('href') || '', title = a.textContent.replace(/\s+/g, ' ').trim();
    return '[' + (num || '?') + '] ' + [title, host(url), url].filter(Boolean).join(', ');
  }).filter(Boolean);
  return [label, paras.join('\n\n'), src.join('\n')].filter(Boolean).join('\n\n');
}
function visible(e){ return !!e && W.getComputedStyle(e).display !== 'none'; }
/* the answer's copy icon: the Kosh part, then the Beyond section with its label when that section is visible */
function answerText(box, base){
  var sec = box && box.querySelector('.m-beyond');
  if (sec && visible(sec)){ var b = beyondText(sec); if (b) return (base ? base + '\n\n' : '') + b; }
  return base;
}
function writeClip(text, ok){
  var done = function(){ toast(TXT.copied); if (ok) ok(); }, fail = function(){
    try { var ta = el('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0'; D.body.appendChild(ta); ta.select(); var r = D.execCommand('copy'); ta.remove(); if (r){ done(); return; } } catch(e){}
    toast(TXT.copyFail);
  };
  try { navigator.clipboard.writeText(text).then(done, fail); } catch(e){ fail(); }
}
function copyBeyond(sec){ writeClip(beyondText(sec)); }
W.ggR12 = { beyondText:beyondText, answerText:answerText, copyBeyond:copyBeyond, text:TXT, t:T, copyTitle:function(){ return T(TXT.copySec); } };

/* =====================================================================
   2. DISPLAY: switches that only hide or show what is on screen
   ===================================================================== */
var ROOT = D.documentElement;
var DISP = [
  { id:'kosh',       key:'gg.show.kosh',       cls:'gg-hide-proofs',     opt:'koshOpt',       note:'koshNote' },
  { id:'why',        key:'gg.show.why',        cls:'gg-hide-why',        opt:'whyOpt',        note:'whyNote' },
  { id:'related',    key:'gg.show.related',    cls:'gg-hide-related',    opt:'relatedOpt',    note:'relatedNote' }
];
function dget(d){ return LSget(d.key) !== 'off'; }
function paintClasses(){ DISP.forEach(function(d){ ROOT.classList.toggle(d.cls, !dget(d)); }); }
var Dp = W.ggDisp = {
  keys: DISP.map(function(d){ return d.key; }),
  on: function(id){ var d = DISP.filter(function(x){ return x.id === id; })[0]; return d ? dget(d) : true; },
  set: function(id, v){ var d = DISP.filter(function(x){ return x.id === id; })[0]; if (!d) return; if (v === 'on' || v === true) LSdel(d.key); else LSset(d.key, 'off'); paintClasses(); paintBlocks(); try { W.dispatchEvent(new Event('gg-disp')); } catch(e){} },
  reset: function(){ DISP.forEach(function(d){ LSdel(d.key); }); LSdel('gg.followups'); paintClasses(); paintBlocks(); try { W.dispatchEvent(new Event('gg-disp')); W.dispatchEvent(new Event('gg-followups')); } catch(e){} paintFollowBlk(); toast(TXT.dispReset); }
};
paintClasses();
function followBlkRepaint(){ var b = D.querySelector('.rs-follow-opt'); if (!b) return; var on = LSget('gg.followups') !== 'off'; b.querySelectorAll('.rs-chips button').forEach(function(x){ var is = (x.getAttribute('data-f') === 'on') === on; x.classList.toggle('on', is); x.setAttribute('aria-pressed', is ? 'true' : 'false'); }); }
function paintFollowBlk(){ ROOT.classList.toggle('gg-nofollow', LSget('gg.followups') === 'off'); followBlkRepaint(); }

/* "Proofs hidden · Show" in place of the proofs: one small line after each proofs block, visible only while the switch is Off */
function decorate(){
  Array.prototype.forEach.call(D.querySelectorAll('#aiMsgs .m-proofs'), function(p){
    var nx = p.nextElementSibling; if (nx && nx.classList.contains('m-proofs-hidden')) return;
    var line = el('p', 'm-proofs-hidden', '<span>' + escH(T(TXT.hidden)) + '</span> · <button type="button" class="m-proofs-show">' + escH(T(TXT.show)) + '</button>');
    line.querySelector('button').onclick = function(){ Dp.set('kosh', 'on'); };
    p.parentNode.insertBefore(line, p.nextSibling);
  });
}
function relabel(){
  Array.prototype.forEach.call(D.querySelectorAll('#aiMsgs .m-proofs-hidden'), function(l){ var s = l.querySelector('span'), b = l.querySelector('button'); if (s) s.textContent = T(TXT.hidden); if (b) b.textContent = T(TXT.show); });
  Array.prototype.forEach.call(D.querySelectorAll('#aiMsgs .m-beyond-copy'), function(b){ b.title = T(TXT.copySec); b.setAttribute('aria-label', T(TXT.copySec)); });
}
var pend = 0;
function soon(){ if (pend) return; pend = 1; (W.requestAnimationFrame || setTimeout)(function(){ pend = 0; decorate(); }); }
var msgs = $('aiMsgs');
if (msgs) new MutationObserver(soon).observe(msgs, { childList:true, subtree:true });
decorate();
W.addEventListener('gg-lang', function(){ setTimeout(function(){ relabel(); paintBlocks(); }, 60); });

/* ---------- the blocks ---------- */
function chipBlock(cls, label, note, get, set){
  var b = el('div', 'rs-blk rs-disp ' + cls, '<span class="rs-lbl"></span><div class="rs-chips" role="radiogroup"></div><p class="rs-note"></p>');
  var chips = b.querySelector('.rs-chips');
  [['on', 'on'], ['off', 'off']].forEach(function(p){
    var x = el('button', 'rs-chip', ''); x.type = 'button'; x.setAttribute('data-v', p[0]); x.setAttribute('role', 'radio');
    x.onclick = function(){ set(p[0]); };
    chips.appendChild(x);
  });
  b.paint = function(){
    b.querySelector('.rs-lbl').textContent = T(label); b.querySelector('.rs-note').textContent = T(note);
    var cur = get() ? 'on' : 'off';
    chips.querySelectorAll('button').forEach(function(x){ var v = x.getAttribute('data-v'); x.textContent = T(v === 'on' ? TXT.on : TXT.off); x.classList.toggle('on', v === cur); x.setAttribute('aria-checked', v === cur ? 'true' : 'false'); x.setAttribute('aria-pressed', v === cur ? 'true' : 'false'); });
    chips.setAttribute('aria-label', T(label));
  };
  b.paint(); return b;
}
var BLK = {};
function paintBlocks(){ Object.keys(BLK).forEach(function(k){ if (BLK[k].paint) BLK[k].paint(); }); resetNotes(); }
function ensureDisplayBlocks(){
  DISP.forEach(function(d){
    if (BLK[d.id] && BLK[d.id].isConnected) return;
    BLK[d.id] = chipBlock('rs-disp-' + d.id, TXT[d.opt], TXT[d.note], function(){ return dget(d); }, function(v){ Dp.set(d.id, v); });
  });
}
/* a plain line under the older switches that had none */
function addNote(blk, text, cls){
  if (!blk || blk.querySelector('.' + cls)) return;
  var p = el('p', 'rs-note ' + cls, ''); p.setAttribute('data-r12t', text); p.textContent = T(text); blk.appendChild(p);
}
function resetBlock(grp){
  var id = grp === 'display' ? 'rsDispReset' : 'rsResReset';
  var b = $(id); if (b) return b;
  b = el('div', 'rs-blk rs-reset-blk', '<button type="button" class="rs-mini rs-reset-btn"></button><p class="rs-note"></p>'); b.id = id; b.setAttribute('data-grp', grp);
  b.querySelector('button').onclick = function(){ if (grp === 'display') Dp.reset(); else resetResearcher(); };
  return b;
}
function resetNotes(){
  [['rsDispReset', 'dispResetNote'], ['rsResReset', 'resResetNote']].forEach(function(p){ var b = $(p[0]); if (!b) return; b.querySelector('button').textContent = T(TXT.resetAll); b.querySelector('.rs-note').textContent = T(TXT[p[1]]); });
  Array.prototype.forEach.call(D.querySelectorAll('[data-r12t]'), function(p){ p.textContent = T(p.getAttribute('data-r12t')); });
}

/* Researcher tools: every setting back to its default */
function resetResearcher(){
  try { if (W.ggKnow){ ggKnow.set(ggKnow.cap && ggKnow.cap.web ? 'web' : ggKnow.cap && ggKnow.cap.wider ? 'wider' : 'kosh'); } } catch(e){}   /* real-engine round 7: web search is the default where allowed */
  try { if (W.ggSrc) ggSrc.set('first'); } catch(e){}
  try { if (W.ggWhy) ggWhy.reset(); } catch(e){}
  try { if (W.koshResearch){ koshResearch.setFormat('standard'); koshResearch.clearKinds(); } } catch(e){}
  try { if (W.koshPlus){ koshPlus.perspSet('auto'); koshPlus.roleSet('researcher'); } } catch(e){}
  try { if (W.ggBrief) ggBrief.set('off'); else LSset('gg.brief', 'off'); } catch(e){}
  LSset('gg.brief.full', 'off');
  var f = D.querySelector('.rs-brief-full'); if (f) f.querySelectorAll('.rs-chips button').forEach(function(x){ var on = x.getAttribute('data-v') === 'off'; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  toast(TXT.resReset);
}

/* ---------- which block belongs to which panel; the order inside each ---------- */
function blk(x){ return x ? (x.closest ? x.closest('.rs-blk') : null) : null; }
function prepare(which){
  var side = $('rsSide'), opts = side && side.querySelector('.rs-opts'); if (!opts) return;
  ensureDisplayBlocks();
  var lang = opts.querySelector('.rs-lang-opt'), follow = opts.querySelector('.rs-follow-opt');
  var know = $('rsKnowBlk'), ap = $('rsApBlk'), why = $('rsWhyBlk');
  var fmt = blk($('rsFormat')), kinds = blk($('rsKinds')), persp = blk($('rsPersp')), role = blk($('rsRole'));
  var briefOn = opts.querySelector('.rs-brief-opt'), briefFull = opts.querySelector('.rs-brief-full'), briefActs = opts.querySelector('.rs-brief-acts');
  addNote(lang, TXT.langNote, 'rs-r12-lang'); addNote(follow, TXT.followNote, 'rs-r12-follow');
  var dispList = [lang, BLK.kosh, BLK.why, follow, BLK.related, resetBlock('display')].filter(Boolean);
  var resList = [know, ap, kinds, persp, role, fmt, why, briefOn, briefFull, briefActs, resetBlock('researcher')].filter(Boolean);
  dispList.forEach(function(b){ b.setAttribute('data-grp', 'display'); });
  resList.forEach(function(b){ b.setAttribute('data-grp', 'researcher'); });
  /* only the blocks that are out of place are moved (nothing already right is touched) */
  var want = dispList.concat(resList);
  want.forEach(function(b, i){ if (opts.children[i] !== b) opts.insertBefore(b, opts.children[i] || null); });
  /* anything else added later to the old block stays in Researcher tools */
  Array.prototype.forEach.call(opts.children, function(c){ if (!c.getAttribute('data-grp')) c.setAttribute('data-grp', 'researcher'); });
  paintBlocks(); paintFollowBlk();
  
}
W.ggR12.prepare = prepare;
/* blocks that other scripts mount late join the right panel at once */
(function(){
  var s = $('rsSide'); if (!s) return;
  var t = 0; new MutationObserver(function(){ if (t) return; t = setTimeout(function(){ t = 0; var o = s.querySelector('.rs-opts'); if (o && Array.prototype.some.call(o.children, function(c){ return !c.getAttribute('data-grp'); })) prepare(); }, 120); }).observe(s, { childList:true, subtree:true });
})();
D.addEventListener('click', function(){ setTimeout(followBlkRepaint, 30); }, true);
W.addEventListener('gg-followups', followBlkRepaint);
})();
