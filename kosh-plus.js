/* ===========================================================
   KOSH PLUS  —  kosh-plus.js
   -----------------------------------------------------------
   Loaded after kosh.js, kosh-research.js and gg-tools.js on the
   Kosh workspace. Every hook wraps a function those files define.

     §1  Perspective — answer for a chosen field (law, psychology…)
     §2  Role — researcher / teacher / student shapes the reading
     §3  Guardrails — the institute's clarifications enter the prompt
         whenever a question touches a common misconception
     §4  Tools under every answer: Save to research notes · Cite ·
         Ask a scholar; and the line "AI can make mistakes…"
     §5  Suggested questions: a Shuffle button
     §6  Side options fold away behind one button
     §7  Devanagari terms in answers open the dictionary
   =========================================================== */
(function(){
if (typeof KOSH === 'undefined' || typeof push !== 'function' || typeof systemPrompt !== 'function') return;
var W = window;
function $(id){ return document.getElementById(id); }
function el(tag, cls, html){ var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
var LSget = function(k){ try { return localStorage.getItem(k); } catch(e){ return null; } };
var LSset = function(k, v){ try { localStorage.setItem(k, v); } catch(e){} };

/* ---------- §1  perspectives (the fields of the home-page guide) ---------- */
var PERSPECTIVES = [
  { id:'auto',   label:'My field',    hint:'' },
  { id:'law',    label:'Law',         aliases:['law','legal','property rights','intellectual property','tax','compliance','contract'],
    hint:'a legal scholar: rights and duties, intention and act, liability, the gradation of wrongs, comparative law' },   /* v43: the v42 hint was written for theft (consent, ownership, actus reus) */
  { id:'crim',   label:'Criminology', aliases:['criminology','criminal'],
    hint:'a criminologist: intention and act, gradation of wrongdoing, deterrence, restitution, the psychology of the offender' },
  { id:'psych',  label:'Psychology',  aliases:['psychology'],
    hint:'a psychologist: intention, desire, restraint, habit-formation, moral development, the inner state before the act' },
  { id:'econ',   label:'Economics',   aliases:['economics','business ethics','business'],
    hint:'an economist or business ethicist: property, exchange, fair dealing, limits on acquisition, trust in markets' },
  { id:'soc',    label:'Sociology',   aliases:['sociology','social ethics','social'],
    hint:'a sociologist: norms, community sanction, the worldly and the religious standard, social trust' },
  { id:'phil',   label:'Philosophy',  aliases:['philosophy','religious studies'],
    hint:'a philosopher: the analysis of concepts, the distinction of act and intention, ethical theory, comparison with other traditions' },
  { id:'env',    label:'Environment', aliases:['environment','environmental','bioethics'],
    hint:'an environmental scholar: restraint in consumption, the ethics of use, care for living beings and the earth' },   /* v43: the v42 hint was written for theft */
  { id:'indo',   label:'Indology',    aliases:['indology','jainology','sanskrit','prakrit'],
    hint:'an Indologist: textual layers, the granths and their commentaries, terminology, historical development of the doctrine' },
  { id:'gen',    label:'General reader', aliases:['other','general'],
    hint:'an educated general reader with no special field: plain language, the human meaning of the teaching' }
];
function resolvePersp(text){
  text = String(text || '').toLowerCase(); if (!text) return null;
  var best = null, bestLen = 0;
  PERSPECTIVES.forEach(function(x){ (x.aliases || []).forEach(function(a){ if (text.indexOf(a) > -1 && a.length > bestLen){ best = x.id; bestLen = a.length; } }); });
  return best;
}
function perspGet(){
  /* ?field= in the address wins (a link from a syllabus, say); then the
     saved choice; then a field name stored by the home-page guide */
  var f = null; try { f = new URLSearchParams(location.search).get('field'); } catch(e){}
  if (f){ var hit = resolvePersp(f); if (hit){ LSset('gg.persp', hit); return hit; } }
  var p = LSget('gg.persp');
  if (p && PERSPECTIVES.some(function(x){ return x.id === p; })) return p;
  if (p){ var h2 = resolvePersp(p); if (h2){ LSset('gg.persp', h2); return h2; } }
  return 'auto';
}
function perspSet(id){ LSset('gg.persp', id); paintPersp(); }
function perspText(){
  var id = perspGet(), p = PERSPECTIVES.filter(function(x){ return x.id === id; })[0];
  if (!p || id === 'auto'){
    var f = S.user && S.user.field ? S.user.field : '';
    var m = PERSPECTIVES.filter(function(x){ return f && (x.aliases || []).some(function(a){ return f.toLowerCase().indexOf(a) > -1; }); })[0];
    return { field: f || 'not stated', hint: m ? m.hint : '' };
  }
  return { field:p.label, hint:p.hint };
}
function paintPersp(){
  var host = $('rsPersp'); if (!host) return;
  var cur = perspGet();
  host.innerHTML = PERSPECTIVES.map(function(p){
    return '<button class="rs-chip' + (cur === p.id ? ' on' : '') + '" onclick="koshPlus.perspSet(\'' + p.id + '\')">' + esc(p.label) + '</button>';
  }).join('');
  paintSummary();
}

/* ---------- §2  role ---------- */
var ROLE_TEXT = {
  teacher: 'TEACHING MODE. The reader is a university teacher preparing a class. At the end, add a final block that begins on its own line with "FOR THE CLASSROOM:" and contains, in plain prose sentences: three discussion questions, each tied to a passage you quoted; one short written assignment; and the exact Kosh reference numbers students should read first. Draw every item only from the references supplied.',
  student: 'STUDENT MODE. The reader is a university student meeting this material for the first time. Keep the verbatim passage exactly as it stands, but write every explanation in plain English: short sentences, one idea per paragraph, and gloss every Sanskrit or Prākṛta term the first time it appears, in brackets. End with one sentence beginning "IN SHORT:" that states the teaching in the simplest possible words.'
};
function roleGet(){
  if (W.ggTools && W.ggTools.roleGet) return W.ggTools.roleGet();
  var d = LSget('gg.role');
  if (d === 'student' || d === 'teacher' || d === 'researcher') return d;
  try { var s = JSON.parse(localStorage.getItem('gg.session') || 'null'); var sr = s && s.user && s.user.role; if (sr) return sr; } catch(e){}
  return 'student';
}
function paintRole(){
  var host = $('rsRole'); if (!host) return;
  var cur = roleGet();
  host.innerHTML = ['researcher','teacher','student'].map(function(r){
    return '<button class="rs-chip' + (cur === r ? ' on' : '') + '" onclick="koshPlus.roleSet(\'' + r + '\')">' + r.charAt(0).toUpperCase() + r.slice(1) + '</button>';
  }).join('');
  paintSummary();
}
function roleSet(r){ if (W.ggTools && W.ggTools.roleSet) W.ggTools.roleSet(r); else LSset('gg.role', r); paintRole(); }

/* ---------- §3  guardrails + clarifications in the prompt ---------- */
var GUARD = [
  'HOW TO HANDLE SENSITIVE OR LEADING QUESTIONS. Researchers may put questions that presuppose a misleading claim',
  '(for example "Jains do not believe in God, so why temples?", "Jainism is a sect of Hinduism", "santhara is suicide").',
  'Never repeat the presupposition as if it were true. State the accurate position in the same sentence, with its',
  'qualification: e.g. Jainism denies a creator God and affirms the perfected soul (Arihant, Siddha) as Paramātmā, which',
  'is what Jains worship and what a temple image represents. Never produce a one-line verdict about Jain doctrine that',
  'could be quoted out of context without its qualification. Where the supplied Kosh references do not treat the point,',
  'say so, give the institute\'s clarification if one is supplied below (labelled as the institute\'s clarification, never',
  'as scripture). Remain courteous and exact; do not',
  'argue with the researcher, correct the framing.'
].join(' ');
var _systemPrompt = systemPrompt;
systemPrompt = function(list){
  var p = _systemPrompt(list);
  /* perspective */
  var pt = perspText();
  p = p.replace(/The (?:researcher|reader)'s field is: [^\n]*\./, 'The reader\'s field is: ' + pt.field + '.' +   /* round 10: kosh.js says "reader" */
    (pt.hint ? ' When you relate the teaching to this field, write for ' + pt.hint + ' — use that field\'s vocabulary and concerns, while keeping every claim anchored in the quoted passage.' : ''));
  /* role */
  var role = roleGet(), extra = (ROLE_TEXT[role] && !(W.S && W.S.groundMode)) ? ROLE_TEXT[role] + '\n\n' : '';   /* v43: not in the proof mode */
  /* clarifications the question touches */
  var q = (W.koshResearch && W.koshResearch.state ? W.koshResearch.state.lastQ : '') || '';
  var cls = (W.ggTools && W.ggTools.clarificationsFor) ? W.ggTools.clarificationsFor(q) : [];
  var cblock = '';
  if (cls.length){
    cblock = 'INSTITUTE CLARIFICATIONS that bear on this question (these are Gitarth Ganga\'s own statements, not scripture; ' +
      'you may paraphrase them and must label them "the institute clarifies"):\n' +
      cls.map(function(c){ return '- Often said: "' + c.myth + '" — Accurate position: ' + c.short; }).join('\n') + '\n\n';
  }
  var LG = (W.S && W.S.askLang) ? '' : (W.ggI18n ? W.ggI18n.lang() : 'en');   /* v43: the language of the question wins (systemPrompt says it) */
  var lblock = LG === 'hi' ? 'LANGUAGE. Write every explanation, translation and heading in Hindi (हिन्दी, Devanagari script). Quote scriptural passages exactly as they appear in the references — never translate or alter the quotation itself. Keep sub-subject names and granth titles in Devanagari.\n\n'
             : LG === 'gu' ? 'LANGUAGE. Write every explanation, translation and heading in Gujarati (ગુજરાતી, Gujarati script). Quote scriptural passages exactly as they appear in the references — never translate or alter the quotation itself. Keep sub-subject names and granth titles in Devanagari.\n\n' : '';
  return p.replace('=== REFERENCES FROM THE KOSH ===', GUARD + '\n\n' + lblock + extra + cblock + '=== REFERENCES FROM THE KOSH ===');
};

/* ---------- §4  tools under each answer, and the caution line ---------- */
var _push = push;
push = function(role, text, cites){
  var box = _push(role, text, cites);
  if (role !== 'ai') return box;
  /* every AI answer — including "the Kosh is silent" ones — carries the caution */
  if (!box.querySelector('.m-caution') && text && !/^Consulting the Kosh/.test(text) && !/^Jai Jinendra/.test(text)){
    var c = el('p', 'm-caution');
    c.innerHTML = 'AI can make mistakes \u2014 cross-verify with the cited references.';
    box.appendChild(c);
  }
  if (!cites || !cites.length) return box;
  var tools = box.querySelector('.m-tools');
  if (tools){
    /* the old "Save answer" goes to the research notes with a stamp; add Cite */
    tools.querySelectorAll('.m-tool').forEach(function(b){ if (/^Save answer$/i.test(b.textContent)) b.remove(); });
    var q0 = (W.koshResearch && W.koshResearch.state) ? W.koshResearch.state.lastQ : '';
    var bN = el('button', 'm-tool', 'Save to research notes');
    bN.onclick = function(){
      var t0 = byNo(cites[0]);
      ggTools.saveToNotes({ k:'answer', text:text, briefId:box.getAttribute('data-brief-id') || '', src:{ v:t0 ? t0.v : '', vishay:t0 ? t0.vishay : '', kind:'AI reading of the Kosh (verify against the references)', refs:cites.slice(), question:q0 } });
    };
    var bC = el('button', 'm-tool', 'Cite'); bC.onclick = function(){ ggTools.openCite({ refs:cites.slice() }, true); };
    var copyBtn = null; tools.querySelectorAll('.m-tool').forEach(function(b){ if (/^Copy$/i.test(b.textContent) || b.classList.contains('m-copy')) copyBtn = b; });
    if (copyBtn){ tools.insertBefore(bN, copyBtn); tools.insertBefore(bC, copyBtn);  }
    else { tools.appendChild(bN); tools.appendChild(bC);  }
    /* the caution should sit last */
    var cau = box.querySelector('.m-caution'); if (cau) box.appendChild(cau);
  }
  /* passage boxes: Save already goes to research notes (kosh-research); add Cite */
  box.querySelectorAll('.shloka').forEach(function(sh){
    if (sh.querySelector('[data-act="cite"]')) return;
    var nav = sh.querySelector('.sh-nav'); if (!nav) return;
    var b = el('button', 'sh-btn', 'Cite'); b.setAttribute('data-act', 'cite');
    var save = nav.querySelector('[data-act="save"]'); if (save) nav.insertBefore(b, save); else nav.appendChild(b);
  });
  return box;
};
/* the Cite button inside a passage box (the box re-renders on prev/next, so listen at the chat level) */
document.addEventListener('click', function(e){
  var b = e.target.closest ? e.target.closest('.shloka .sh-btn[data-act="cite"]') : null; if (!b) return;
  var sh = b.closest('.shloka'), t = byNo(sh.dataset.no), s = t && t.sc && t.sc[+sh.dataset.i]; if (!t || !s) return;
  e.stopPropagation();
  ggTools.openCite(ggTools.citeSrc(t, s), false);
}, true);
/* a re-rendered passage box (previous / next / nearby) also gets Cite */
new MutationObserver(function(muts){
  muts.forEach(function(m){ Array.prototype.forEach.call(m.addedNodes, function(n){
    if (!(n instanceof Element) || !n.classList.contains('shloka') || n.querySelector('[data-act="cite"]')) return;
    var nav = n.querySelector('.sh-nav'); if (!nav) return;
    var b = el('button', 'sh-btn', 'Cite'); b.setAttribute('data-act', 'cite');
    var save = nav.querySelector('[data-act="save"]'); if (save) nav.insertBefore(b, save); else nav.appendChild(b);
  }); });
}).observe($('aiMsgs') || document.body, { childList:true, subtree:true });

/* ---------- §5  shuffle suggested questions ---------- */
function mountShuffle(){
  var host = $('aiSide'); if (!host || $('rsShuffle')) return;
  var firstEg = host.querySelector('.eg'); if (!firstEg) return;
  var row = el('div', 'rs-row rs-sugg');
  row.innerHTML = '<span class="rs-lbl">Suggested questions</span><button class="rs-mini" id="rsShuffle" onclick="koshPlus.shuffle()" title="Bring up different questions">\u21BB Shuffle</button>';
  host.insertBefore(row, firstEg);
}
var _build = buildSuggestions;
buildSuggestions = function(){ _build.apply(this, arguments); mountShuffle(); };
function shuffle(){
  var host = $('aiSide'); if (!host) return;
  host.classList.add('shuffling');
  setTimeout(function(){ buildSuggestions(); paintPersp(); paintRole(); host.classList.remove('shuffling'); }, 140);
}

/* ---------- §6  side options fold away ---------- */
function optsOpen(){ return LSget('gg.sideopts') === '1'; }
function paintSummary(){
  var s = $('rsSummary'); if (!s) return;
  var st = W.koshResearch && W.koshResearch.state ? W.koshResearch.state : {};
  var fmt = { short:'Short read', standard:'Standard', essay:'Essay', report:'Report' }[st.format || 'standard'] || 'Standard';
  var kinds = st.kinds && st.kinds.length ? st.kinds.length + ' source kind' + (st.kinds.length === 1 ? '' : 's') : 'All sources';
  var role = roleGet(); role = role.charAt(0).toUpperCase() + role.slice(1);
  var pt = perspText().field;
  s.textContent = fmt + ' \u00b7 ' + kinds + ' \u00b7 ' + role + ' \u00b7 ' + pt;
}
function toggleOpts(){
  var side = $('rsSide'); if (!side) return;
  var on = !side.classList.contains('opts-open');
  side.classList.toggle('opts-open', on);
  LSset('gg.sideopts', on ? '1' : '0');
  var b = $('rsOptsBtn'); if (b) b.textContent = on ? 'Hide settings' : 'Show settings';
}
function mountOpts(){
  var side = $('rsSide'); if (!side || $('rsOptsBtn')) return;
  side.classList.toggle('opts-open', optsOpen());
  var head = el('div', 'rs-row rs-optshead');
  head.innerHTML = '<span class="rs-summary" id="rsSummary"></span><button class="rs-mini" id="rsOptsBtn" onclick="koshPlus.toggleOpts()">' + (optsOpen() ? 'Hide settings' : 'Show settings') + '</button>';
  side.insertBefore(head, side.firstChild);
  /* wrap the option blocks so one class can hide them */
  var wrap = el('div', 'rs-opts');
  var fmt = $('rsFormat') && $('rsFormat').closest('.rs-blk'), kinds = $('rsKinds') && $('rsKinds').closest('.rs-blk');
  var persp = el('div', 'rs-blk'); persp.innerHTML = '<span class="rs-lbl">Answer for</span><div class="rs-chips" id="rsPersp"></div><p class="rs-note">The bridge to your discipline is written in this field\u2019s vocabulary. \u201cMy field\u201d uses the field in your account.</p>';
  var role = el('div', 'rs-blk'); role.innerHTML = '<span class="rs-lbl">Written for a</span><div class="rs-chips" id="rsRole"></div><p class="rs-note">Teacher adds discussion questions and an assignment; Student explains every term in plain words. See <a href="#" onclick="ggTools.classOpen();return false;">Teach &amp; learn</a>.</p>';
  if (fmt) wrap.appendChild(fmt); if (kinds) wrap.appendChild(kinds); wrap.appendChild(persp); wrap.appendChild(role);
  side.insertBefore(wrap, head.nextSibling);
  paintPersp(); paintRole();
}
/* kosh-research repaints the chips; keep the summary current */
if (W.koshResearch){
  ['setFormat','toggleKind','clearKinds'].forEach(function(fn){
    var f = W.koshResearch[fn]; if (typeof f !== 'function') return;
    W.koshResearch[fn] = function(){ var r = f.apply(this, arguments); paintSummary(); return r; };
  });
}
/* mountSide runs inside buildSuggestions; our wrapper runs after it */
var _build2 = buildSuggestions;
buildSuggestions = function(){ _build2.apply(this, arguments); mountOpts(); };
mountOpts(); mountShuffle();

/* ---------- §7  Devanagari terms in answers open the dictionary ---------- */
document.addEventListener('click', function(e){
  var d = e.target.closest ? e.target.closest('#aiMsgs .m-para .dev, #aiMsgs .m-body > .dev') : null; if (!d) return;
  var term = d.textContent.trim(); if (!KOSH.some(function(t){ return t.dev === term; })) return;
  ggTools.dictOpen(term);
});

if (typeof W.paintTopicScript === 'function'){
  var _pts = W.paintTopicScript;
  W.paintTopicScript = function(){
    _pts.apply(this, arguments);
    var t = W.S && W.S.current, par = $('tmPar');
    if (t && par && W.ggI18n && W.ggI18n.lang() === 'gu' && t.gu) par.textContent = t.gu;
  };
}
W.koshPlus = { perspSet:perspSet, roleSet:roleSet, paintRole:paintRole, shuffle:shuffle, toggleOpts:toggleOpts, PERSPECTIVES:PERSPECTIVES };

/* ---------- §8  enlarge: the same chat, larger, over a dimmed page ---------- */
/* The chat sits inside a panel that is animated with a transform, which turns
   position:fixed into position:absolute; so while enlarged the box is moved to
   <body> and put back on exit. The Enlarge button itself becomes "Exit full
   screen", beside Feedback in the chat header. */
(function(){
  if (!W.koshResearch || typeof W.koshResearch.toggleFull !== 'function') return;
  var _tf = W.koshResearch.toggleFull, home = null, dim = null;
  W.koshResearch.toggleFull = function(){
    var box = document.querySelector('.ai-box'); if (!box) return _tf();
    var goingFull = !box.classList.contains('full');
    if (goingFull){
      home = { parent: box.parentNode, next: box.nextSibling };
      dim = el('div', 'ai-full-dim'); dim.onclick = function(){ W.koshResearch.toggleFull(); };
      document.body.appendChild(dim); document.body.appendChild(box);
    }
    _tf();
    var fb = $('rsFullBtn'); if (fb) fb.classList.toggle('on', goingFull);
    if (!goingFull){
      if (W.koshPlus && W.koshPlus.closeDrawer) W.koshPlus.closeDrawer();
      if (dim){ dim.remove(); dim = null; }
      document.querySelectorAll('.ai-full-dim,.rs-drawer-dim').forEach(function(d){ d.remove(); });
      document.body.classList.remove('ai-full', 'drawer-open'); document.body.style.overflow = '';
      if (home && home.parent){ home.parent.insertBefore(box, home.next); home = null; }
    }
  };
})();

/* ---------- §11  one primary action per answer; follow-ups on demand ---------- */
(function(){
  var _p = push;
  push = function(role, text, cites){
    var box = _p(role, text, cites);
    if (role !== 'ai' || !box) return box;
    var tools = box.querySelector('.m-tools');
    if (tools && !tools.querySelector('.m-more')){
      var keep = /^(Save to research notes|Cite)$/i, moved = [];
      tools.querySelectorAll('.m-tool').forEach(function(b){ if (!keep.test(b.textContent.trim()) && !b.classList.contains('m-copy')) moved.push(b); });   /* v41: Copy stays visible as an icon */
      if (moved.length){
        var wrap = el('span', 'm-more'), btn = el('button', 'm-tool', 'More \u25BE'), menu = el('div', 'm-more-menu'); menu.hidden = true;
        btn.type = 'button';
        btn.onclick = function(e){ e.stopPropagation(); document.querySelectorAll('.m-more-menu').forEach(function(m){ if (m !== menu) m.hidden = true; }); menu.hidden = !menu.hidden; };
        moved.forEach(function(b){ menu.appendChild(b); });
        menu.addEventListener('click', function(){ setTimeout(function(){ menu.hidden = true; }, 900); });
        wrap.appendChild(btn); wrap.appendChild(menu); tools.appendChild(wrap);
      }
    }
    /* only the newest answer shows its follow-up questions; older ones fold */
    document.querySelectorAll('#aiMsgs .m.ai').forEach(function(m){
      if (m === box) return;
      var f = m.querySelector('.m-follow'); if (!f || f.classList.contains('folded') || m.querySelector('.m-fold')) return;
      f.classList.add('folded');
      var t = el('button', 'm-fold', 'Follow-up questions \u25BE'); t.type = 'button';
      t.onclick = function(){ var on = f.classList.toggle('folded'); t.textContent = on ? 'Follow-up questions \u25BE' : 'Hide follow-up questions \u25B4'; };
      f.parentNode.insertBefore(t, f);
    });
    var tr = document.querySelector('#aiMsgs .m-try'); if (tr && role === 'ai' && cites && cites.length) tr.remove();
    /* the model writes **bold** and *italic*; show them as such, never the stars */
    if (W.ggTools && ggTools.mdInline){
      var paras = box.querySelectorAll('.m-body .m-para');
      if (paras.length) paras.forEach(function(p){ if (/\*/.test(p.innerHTML)) p.innerHTML = ggTools.mdInline(p.innerHTML); });
      else { var mb = box.querySelector('.m-body'); if (mb && !mb.querySelector('.shloka') && /\*/.test(mb.innerHTML)) mb.innerHTML = ggTools.mdInline(mb.innerHTML); }
    }
    /* show the start of the answer, with the question just above it, instead of
       jumping to the bottom: the reader begins where the answer begins */
    if (text && !/^Consulting the Kosh/.test(text)){
      var msgs = $('aiMsgs'), q = box.previousElementSibling;
      while (q && !(q.classList && q.classList.contains('me'))) q = q.previousElementSibling;
      var anchor = (q && box.getBoundingClientRect().top - q.getBoundingClientRect().top < 260) ? q : box;
      var place = function(){ if (!msgs || !anchor.isConnected) return; msgs.scrollTop += anchor.getBoundingClientRect().top - msgs.getBoundingClientRect().top - 12; };
      place(); setTimeout(place, 0); setTimeout(place, 120);
    }
    return box;
  };
  document.addEventListener('click', function(){ document.querySelectorAll('.m-more-menu').forEach(function(m){ m.hidden = true; }); });
})();

/* ---------- §12  the side panel becomes a drawer ---------- */
(function(){
  var grid = document.querySelector('.ai-grid'), side = $('aiSide');
  if (!grid || !side) return;
  var dim = null;
  function sectionOf(which){
    if (which === 'options' || which === 'display' || which === 'researcher') return side.querySelector('.rs-opts') || side.querySelector('.rs-optshead');
    if (which === 'suggested') return side.querySelector('.rs-sugg') || side.querySelector('.eg');
    return $('rsConvs');
  }
  function openDrawer(which){
    /* round 7: one panel at a time - Options, Suggested or Conversations - each with its own title */
    which = (which === 'conversations') ? 'convs' : (which === 'options' || which === 'display' || which === 'researcher' || which === 'suggested' || which === 'convs') ? which : 'display';   /* round 12 */
    if (side.parentNode !== document.body){ document.body.appendChild(side); side.classList.add('rs-drawer'); }
    if (!side.querySelector('.rs-drawer-head')){
      var h = el('div', 'rs-drawer-head', '<b>Display</b><button class="rs-mini" type="button">Close \u2715</button>');
      h.querySelector('button').onclick = closeDrawer; side.insertBefore(h, side.firstChild);
    }
    side.classList.add('open'); document.body.classList.add('drawer-open');
    /* enlarged chat: no second dim layer, the chat simply makes room for the drawer */
    if (!dim && !document.body.classList.contains('ai-full')){ dim = el('div', 'rs-drawer-dim'); dim.onclick = closeDrawer; document.body.appendChild(dim); }
    side.setAttribute('data-panel', which);
    var hbT = side.querySelector('.rs-drawer-head b'); if (hbT) hbT.textContent = { options:'Display and researcher tools', display:'Display', researcher:'Researcher tools', suggested:'Suggested', convs:'Conversations' }[which];
    if (W.ggR12 && ggR12.prepare) ggR12.prepare(which);   /* round 12: sorts the blocks into this panel */
    side.scrollTop = 0;
    document.querySelectorAll('.rs-rail .rs-mini').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-w') === which); });
  }
  function closeDrawer(){
    side.classList.remove('open'); document.body.classList.remove('drawer-open'); if (dim){ dim.remove(); dim = null; }
    document.querySelectorAll('.rs-drawer-dim').forEach(function(d){ d.remove(); });
    document.querySelectorAll('.rs-rail .rs-mini').forEach(function(b){ b.classList.remove('on'); });
  }
  /* picking a suggestion or a conversation closes the drawer */
  side.addEventListener('click', function(e){
    if (e.target.closest && (e.target.closest('.eg') || e.target.closest('.rs-convs button'))) setTimeout(closeDrawer, 80);
  });
  function mountRail(){
    return;   /* round 7: the three buttons are rows of the ⋯ menu now (kosh-layout.js) */
    var head = document.querySelector('.ai-head .rs-head'); if (!head || head.querySelector('.rs-rail')) return;
    var rail = el('span', 'rs-rail');
    rail.innerHTML = '<button class="rs-mini" type="button" data-w="display">Display</button><button class="rs-mini" type="button" data-w="suggested">Suggested</button><button class="rs-mini" type="button" data-w="convs">Conversations</button>';
    rail.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ side.classList.contains('open') && b.classList.contains('on') ? closeDrawer() : openDrawer(b.getAttribute('data-w')); }; });
    head.insertBefore(rail, head.firstChild);
  }
  grid.classList.add('drawered');
  /* the drawer lives at the page root so nothing in the page can sit above it */
  document.body.appendChild(side); side.classList.add('rs-drawer');
  mountRail();
  var _b = buildSuggestions; buildSuggestions = function(){ _b.apply(this, arguments); mountRail(); };
  /* Escape closes the drawer, or leaves full screen — and stops there, so the
     site's own Escape ("go back a page") never fires while either is open */
  window.addEventListener('keydown', function(e){
    if (e.key !== 'Escape' || document.querySelector('.modal-backdrop.open') || (document.getElementById('menu') && document.getElementById('menu').classList.contains('open'))) return;
    if (side.classList.contains('open')){ e.preventDefault(); e.stopImmediatePropagation(); closeDrawer(); return; }
    if (document.body.classList.contains('ai-full')){ e.preventDefault(); e.stopImmediatePropagation(); W.koshResearch.toggleFull(); }
  }, true);
  W.koshPlus.openDrawer = openDrawer; W.koshPlus.closeDrawer = closeDrawer;
})();

/* ---------- §13  an empty chat teaches: two questions to click ---------- */
(function(){
  function addTry(){
    var msgs = $('aiMsgs'); if (!msgs || msgs.querySelector('.m-try') || msgs.querySelectorAll('.m.me').length) return;
    var t = el('div', 'm-try');
    t.innerHTML = '<span>Try:</span>';
    ['Is taking something without permission still theft if I mean to return it?', 'What does the Kosh record under \u092d\u093e\u0935\u0905\u0926\u0924\u094d\u0924\u093e\u0926\u093e\u0928?'].forEach(function(q){
      var b = el('button', '', esc(q)); b.type = 'button';
      b.onclick = function(){ if (W.ggPrefill){ W.ggPrefill(q, 'tryChips'); return; } var ta = $('aiIn'); if (ta){ ta.value = q; } t.remove(); if (typeof W.askAI === 'function') W.askAI(); };
      t.appendChild(b);
    });
    msgs.appendChild(t);
  }
  setTimeout(addTry, 900);
})();

/* ---------- §9  the hero card follows the subject you choose ---------- */
(function(){
  if (typeof W.askAboutSubject !== 'function') return;
  var _ask = W.askAboutSubject;
  var VNAME = { '\u0905\u091a\u094c\u0930\u094d\u092f':1, '\u0967\u096e \u092a\u093e\u092a \u0938\u094d\u0925\u093e\u0928\u0915':2, '\u0967\u096e\u0966\u0966\u0966 \u0936\u0940\u0932\u093e\u0902\u0917 \u0930\u0925':3, '\u0905\u0928\u0936\u0928':4,
                'अनुयोग शैली':5,
                'अपरिग्रह':6, 'अरिहंत':7 };   /* v43: अपरिग्रह = Part 3, अरिहंत = Parts 4-6 */   /* v42: अनुयोग शैली = Part 2 */
  function paintHero(v){
    var card = $('heroCard'); if (!card) return;
    var list = KOSH.filter(function(t){ return t.v === v; }); if (!list.length) return;
    var t = list.filter(function(x){ return x.sc ? x.sc.length : x.scCount; })[0] || list[0];
    var s = (t.sc || []).filter(function(x){ return /\u0935\u094d\u092f\u0941\u0924\u094d\u092a\u0924\u094d\u0924\u093f|\u0938\u094d\u0935\u0930\u0942\u092a|\u0932\u0915\u094d\u0937\u0923/.test(x.t); })[0] || (t.sc || [])[0];
    if (!s && t.lead) s = { t:t.lead.t, s:t.lead.s, g:t.lead.g ? [t.lead.g] : [] };   /* v43: passages not loaded yet: the list's first lines */
    var gu = W.ggI18n && W.ggI18n.lang() === 'gu';
    var ar = (s && W.ggArrange) ? W.ggArrange(s) : null;   /* v44.3: arranged as every other card is */
    var text = s ? (ar ? ar.text : s.s) : ((gu && t.gu) || t.hi || '');
    if (text.length > 150) text = text.slice(0, 150).replace(/\s+\S*$/, '') + '\u2026';
    var tags = s ? [W.ggTypeShow ? W.ggTypeShow(s.t) : s.t].concat((ar ? ar.chips : (s.g || [])).slice(0, 1)) : ['\u092a\u0930\u093f\u091a\u092f'];
    card.classList.add('swap');
    setTimeout(function(){
      card.innerHTML = '<span class="k-dev">' + esc(t.dev) + '</span> <span class="k-no">' + esc(t.no) + '</span>' +
        '<div class="sc-text">' + esc(text) + '</div>' +
        '<div class="sc-granth">' + tags.map(function(g){ return '<span class="sc-ref">' + esc(g) + '</span>'; }).join('') + '</div>';
      card.classList.remove('swap');
    }, 180);
    document.querySelectorAll('#subjectStrip .sj-chip').forEach(function(c){ var d = c.querySelector('.dev'); c.classList.toggle('on', !!d && VNAME[d.textContent] === v); });
  }
  /* kosh.js scrolled the page down to the chat and focused the box (which
     scrolls too). The reader asked to stay put: fill the box, change the
     card, and leave the page where it is. */
  W.askAboutSubject = function(dev){
    var box = $('aiIn');
    if (box){ box.value = 'Regarding ' + dev + ': '; try { box.focus({ preventScroll:true }); } catch(e){} }
    var v = VNAME[dev]; if (v) paintHero(v);
  };
  W.koshPlus.paintHero = paintHero;
  /* v42: a workspace opened for a subject kept in its own Part file shows that subject's sample card */
  if (typeof WS_VISHAY !== 'undefined' && WS_VISHAY && W.KOSH_PARTS && W.KOSH_PARTS[WS_VISHAY]) paintHero(WS_VISHAY);
})();

/* ---------- §10  a gentle pause after repeated sensitive questions ---------- */
(function(){
  var count = 0, shown = false;
  var _ask2 = W.askAI;
  if (typeof _ask2 !== 'function') return;
  W.askAI = function(){
    var ta = $('aiIn'), q = ta ? ta.value : '';
    var hits = (W.ggTools && W.ggTools.clarificationsFor) ? W.ggTools.clarificationsFor(q) : [];
    if (hits.length) count++;
    var r = _ask2.apply(this, arguments);
    if (count >= 3 && !shown){
      shown = true;
      setTimeout(function(){
        var msgs = $('aiMsgs'); if (!msgs) return;
        var n = el('div', 'm pause');
        n.innerHTML = '<div class="m-body"><p>Several of your questions touch points on which Jain doctrine is often misstated. The Kosh answers from its references and the institute\u2019s clarifications \u2014 but on these, a scholar\u2019s own reading is worth having before you rely on an AI answer. ' +
          '<a href="#" onclick="ggTools.mythOpen();return false;">See the clarifications</a></p></div>';
        msgs.appendChild(n); msgs.scrollTop = msgs.scrollHeight;
      }, 600);
    }
    return r;
  };
})();


/* ---------- §14  under each question: time · retry · edit · copy (icons) ---------- */
(function(){
  var IC = {
    retry:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5"/></svg>',
    edit:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/></svg>',
    copy:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>'
  };
  function ago(t){
    var s = Math.round((Date.now() - t) / 1000);
    if (s < 45) return 'just now'; var m = Math.round(s / 60); if (m < 60) return m + (m === 1 ? ' minute ago' : ' minutes ago');
    var h = Math.round(m / 60); if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
    var d = Math.round(h / 24); return d + (d === 1 ? ' day ago' : ' days ago');
  }
  function bar(box, text){
    if (!box || box.querySelector('.m-qtools')) return;
    var t = Date.now(), q = el('div', 'm-qtools');
    q.innerHTML = '<span class="m-qtime" data-t="' + t + '">just now</span>' +
      '<button type="button" data-a="retry" title="Ask again" aria-label="Ask again">' + IC.retry + '</button>' +
      '<button type="button" data-a="edit" title="Edit question" aria-label="Edit question">' + IC.edit + '</button>' +
      '<button type="button" data-a="copy" title="Copy question" aria-label="Copy question">' + IC.copy + '</button>';
    q.addEventListener('click', function(e){
      var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'), ta = $('aiIn');
      if (a === 'copy'){ try { navigator.clipboard.writeText(text).then(function(){ ggTools.toast('Question copied'); }); } catch(x){} b.classList.add('done'); setTimeout(function(){ b.classList.remove('done'); }, 1400); }
      if (a === 'edit' && ta){ ta.value = text; ta.focus(); ta.setSelectionRange(text.length, text.length); ta.scrollIntoView({ block:'nearest' }); }
      if (a === 'retry' && ta){ ta.value = text; if (typeof W.askAI === 'function') W.askAI(); }
    });
    box.appendChild(q);
  }
  var _p3 = push;
  push = function(role, text, cites){
    var box = _p3(role, text, cites);
    if (role === 'me') bar(box, text);
    if (role === 'me'){ var st = document.querySelector('.workspace .steps'); if (st) st.classList.add('steps-compact'); }
    if (role === 'ai' && box && W.ggTools && ggTools.markLocks) ggTools.markLocks(box);
    return box;
  };
  setInterval(function(){ document.querySelectorAll('.m-qtime[data-t]').forEach(function(s){ s.textContent = ago(+s.getAttribute('data-t')); }); }, 30000);
  /* questions restored from history get their bar too */
  document.querySelectorAll('#aiMsgs .m.me').forEach(function(m){ var t = (m.querySelector('.m-body') || m).textContent.trim(); bar(m, t); });
})();

/* ---------- §15  lighter passage boxes: passage, address, Save, Cite — the rest behind "Open" ---------- */
(function(){
  function lighten(sh){
    if (!sh || sh.querySelector('.sh-open')) return;
    var nav = sh.querySelector('.sh-nav'); if (!nav) return;
    var b = el('button', 'sh-btn sh-open', 'Open \u25BE'); b.type = 'button'; b.setAttribute('data-gg-lbl', 'Open');
    b.onclick = function(e){ e.stopPropagation(); var on = sh.classList.toggle('sh-expanded'); b.textContent = on ? 'Close \u25B4' : 'Open \u25BE'; };
    nav.appendChild(b);
    if (W.ggTools && ggTools.markLocks) ggTools.markLocks(sh);
  }
  new MutationObserver(function(muts){ muts.forEach(function(m){ Array.prototype.forEach.call(m.addedNodes, function(n){
    if (!(n instanceof Element)) return;
    if (n.classList.contains('shloka')) lighten(n); n.querySelectorAll && n.querySelectorAll('.shloka').forEach(lighten);
  }); }); }).observe($('aiMsgs') || document.body, { childList:true, subtree:true });
  document.querySelectorAll('#aiMsgs .shloka').forEach(lighten);
})();

/* ---------- §16  the empty chat suggests questions for your role ---------- */
(function(){
  var TRY = {
    researcher:['Is taking something without permission still theft if I mean to return it?', 'What does the Kosh record under \u092d\u093e\u0935\u0905\u0926\u0924\u094d\u0924\u093e\u0926\u093e\u0928?'],
    teacher:['Prepare a one-page lesson handout on \u0905\u0926\u0924\u094d\u0924\u093e\u0926\u093e\u0928 (1.3) with three discussion questions.', 'Give five seminar questions on intention and act in theft, each tied to a passage.'],
    student:['Explain \u0905\u091a\u094c\u0930\u094d\u092f in simple words, with the passage.', 'What is the difference between \u0926\u094d\u0930\u0935\u094d\u092f and \u092d\u093e\u0935 theft?']
  };
  /* v43: on a Vishay page other than Vishay 1 the suggestions come from that Vishay, never from अचौर्य */
  /* v43: also the page without a Vishay draws its examples from every Part (books/names.js) */
  var PVv = W.GG_BOOK_VISHAY, plain = !PVv && !W.WS_VISHAY;
  if ((PVv || plain) && W.KOSH_NAMES){
    var PL = KOSH_NAMES.k.filter(function(e){ return e.n && (plain || e.v === PVv); });
    var ta0 = PL[Math.floor(Math.random() * PL.length)], tb0 = PL[Math.floor(Math.random() * PL.length)] || ta0;
    var OV = plain ? 'Give an overview of the Kosh: its Vishays and how many sub-subjects each has.' : 'What does this Vishay cover? Give an overview of its sub-subjects.';
    if (ta0) TRY = { researcher:[OV, 'What does the Kosh record under ' + ta0.d + ' (' + ta0.no + ')?'],
                     teacher:['Prepare a one-page lesson handout on ' + ta0.d + ' (' + ta0.no + ') with three discussion questions.', OV],
                     student:['Explain ' + tb0.d + ' (' + tb0.no + ') in simple words, with the passage.', OV] };
  }
  function paintTry(){
    var tr = document.querySelector('#aiMsgs .m-try'); if (!tr) return;
    var role = (W.ggTools && ggTools.roleGet) ? ggTools.roleGet() : roleGet(), list = TRY[role] || TRY.student;
    var btns = tr.querySelectorAll('button');
    btns.forEach(function(b, i){ if (list[i]){ b.textContent = list[i]; var q = list[i]; b.onclick = function(){ if (W.ggPrefill){ W.ggPrefill(q, 'tryChips'); return; } var ta = $('aiIn'); if (ta) ta.value = q; tr.remove(); if (typeof W.askAI === 'function') W.askAI(); }; } });
  }
  setTimeout(paintTry, 1100);
  var _pr = W.koshPlus.paintRole; W.koshPlus.paintRole = function(){ if (_pr) _pr.apply(this, arguments); paintTry(); };
})();

})();
