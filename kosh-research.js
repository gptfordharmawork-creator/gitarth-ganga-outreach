/* ===========================================================
   KOSH RESEARCH TOOLS  —  kosh-research.js
   -----------------------------------------------------------
   Loaded after kosh.js on achaurya.html. Adds the researcher's
   tools around the existing Ask-the-Kosh chat without rewriting
   it: every hook below wraps a function kosh.js already defines.

     §1  Follow-up questions after each answer
     §2  Simplify / regenerate an answer
     §3  Source preview (and a slot for the full-book PDF)
     §5  Conversations: history list + new chat
     §6  Answer formats: short read · standard · essay · report
     §7  Source filter: Āgama · Ṭīkā · Bhāṣya · Cūrṇi · Prakaraṇa …
     §8  Shlokas set apart in their own box, translation beneath
     §9  Previous / next reference, and neighbours in the granth
     §11 Notes: save passages and answers, write up the article
     §12 How many sub-subjects cite the same passage
     §13 Feedback on the research process
     §14 Enlarge the chat

   Nothing here invents a citation. Every passage shown comes
   from the Kosh data as parsed from the institute's documents.
   =========================================================== */
(function(){
if (typeof KOSH === 'undefined' || typeof push !== 'function') return;

var DEV = /[\u0900-\u097F]/;
var R = { format: LS.get('gg.fmt') || 'standard', oneShot: null, kinds: null, lastQ: '' };

function $(id){ return document.getElementById(id); }
function el(tag, cls, html){ var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function devRatio(s){ var d = (s.match(/[\u0900-\u097F]/g) || []).length; var l = s.replace(/\s/g, '').length || 1; return d / l; }
function norm(s){ return String(s || '').replace(/[\s\u0964\u0965.,;:'"()\[\]{}\-–—|]/g, '').toLowerCase(); }

/* ---------- §12  citation index: passage -> sub-subjects that cite it ---------- */
var CITE = { byText:{}, byAddr:{} };
KOSH.forEach(function(t){
  (t.sc || []).forEach(function(s){
    var k = norm(s.s).slice(0, 80);
    if (k){ (CITE.byText[k] = CITE.byText[k] || {})[t.no] = 1; }
    (s.g || []).forEach(function(g){ (CITE.byAddr[g] = CITE.byAddr[g] || {})[t.no] = 1; });
  });
});
/* v43: book sub-subjects load their passages when opened; add them to the index as they arrive */
document.addEventListener('gg:passages', function(e){
  var t = e.detail; if (!t) return;
  (t.sc || []).forEach(function(s){
    var k = norm(s.s).slice(0, 80);
    if (k){ (CITE.byText[k] = CITE.byText[k] || {})[t.no] = 1; }
    (s.g || []).forEach(function(g){ (CITE.byAddr[g] = CITE.byAddr[g] || {})[t.no] = 1; });
  });
});
function citedIn(s){
  var set = {};
  var k = norm(s.s).slice(0, 80);
  Object.keys(CITE.byText[k] || {}).forEach(function(n){ set[n] = 1; });
  (s.g || []).forEach(function(g){ Object.keys(CITE.byAddr[g] || {}).forEach(function(n){ set[n] = 1; }); });
  return Object.keys(set).sort();
}

/* ---------- §7  what kind of source is a granth address? ---------- */
var KINDS = [
  { id:'aagam',    label:'Āgama / Sūtra',  hi:'\u0906\u0917\u092e \u00b7 \u0938\u0942\u0924\u094d\u0930', test:/\u0938\u0942\u0924\u094d\u0930|\u0938\u0941\u0924\u094d\u0924|\u092a\u094d\u0930\u0915\u0940\u0930\u094d\u0923\u0915|\u0906\u0917\u092e|\u0928\u093f\u0930\u094d\u092f\u0941\u0915\u094d\u0924\u093f/ },
  { id:'tika',     label:'Ṭīkā',           hi:'\u091f\u0940\u0915\u093e',   test:/\u091f\u0940\u0915\u093e|\u0935\u0943\u0924\u094d\u0924\u093f|\u0905\u0935\u091a\u0942\u0930\u093f|\u0926\u0940\u092a\u093f\u0915\u093e/ },
  { id:'bhashya',  label:'Bhāṣya',         hi:'\u092d\u093e\u0937\u094d\u092f', test:/\u092d\u093e\u0937\u094d\u092f/ },
  { id:'churni',   label:'Cūrṇi',          hi:'\u091a\u0942\u0930\u094d\u0923\u093f', test:/\u091a\u0942\u0930\u094d\u0923\u093f/ },
  { id:'prakaran', label:'Prakaraṇa / Grantha', hi:'\u092a\u094d\u0930\u0915\u0930\u0923 \u00b7 \u0917\u094d\u0930\u0902\u0925', test:/\u092a\u094d\u0930\u0915\u0930\u0923|\u0938\u0902\u0917\u094d\u0930\u0939|\u0938\u093e\u0930|\u0926\u094d\u0935\u093e\u0924\u094d\u0930\u093f\u0902\u0936|\u0915\u0925\u093e|\u092a\u0930\u094d\u0935|\u0905\u0937\u094d\u091f\u0915|\u092a\u094d\u0930\u091c\u094d\u091e\u092a\u094d\u0924\u093f/ },
  { id:'kosh',     label:'Dictionary / Kośa', hi:'\u0915\u094b\u0936', test:/\u0936\u092c\u094d\u0926\u0930\u0924\u094d\u0928|\u0915\u094b\u0936|\u0915\u094b\u0937|\u0938\u092e\u093e\u0938\u0935\u093f\u0917\u094d\u0930\u0939|\u0905\u092d\u093f\u0927\u093e\u0928/ }
];
function kindOf(g){
  g = String(g || '');
  /* a ṭīkā on a sūtra is a ṭīkā: check commentary kinds before the base text */
  var order = ['tika','bhashya','churni','kosh','prakaran','aagam'];
  for (var i = 0; i < order.length; i++){
    var k = KINDS.filter(function(x){ return x.id === order[i]; })[0];
    if (k.test.test(g)) return k.id;
  }
  return 'other';
}
function kindsOfEntry(s){
  var ks = {};
  (s.g || []).forEach(function(g){ ks[kindOf(g)] = 1; });
  if (!Object.keys(ks).length) ks.other = 1;
  return Object.keys(ks);
}
function entryPasses(s){
  if (!R.kinds || !R.kinds.length) return true;
  return kindsOfEntry(s).some(function(k){ return R.kinds.indexOf(k) > -1; });
}
function kindLabel(id){ var k = KINDS.filter(function(x){ return x.id === id; })[0]; return k ? k.label : 'Other'; }

/* the context handed to the assistant respects the source filter */
var _contextBlock = contextBlock;
contextBlock = function(list){
  if (!R.kinds || !R.kinds.length) return _contextBlock(list);
  var filtered = list.map(function(t){
    var c = {}; for (var k in t) c[k] = t[k];
    c.sc = (t.sc || []).filter(entryPasses);
    return c;
  });
  var kept = filtered.reduce(function(a, t){ return a + (t.sc ? t.sc.length : (t.scCount || 0)); }, 0);
  var note = '\nSOURCE FILTER: the researcher asked for ' + R.kinds.map(kindLabel).join(', ') +
             ' sources only. ' + (kept ? 'Quote only from the references listed.' :
             'No reference of that kind exists for these sub-subjects: say so plainly and do not quote anything else.') + '\n';
  return note + _contextBlock(filtered);
};

/* ---------- §6 + §2  the prompt honours the chosen format and one-shot modes ---------- */
var FORMATS = {
  short:    { label:'Short read', words:'Write 90-150 words: the passage, one sentence of translation, one sentence of relevance. Nothing more.' },
  standard: { label:'Standard',   words:'Write 220-380 words.' },
  essay:    { label:'Essay',      words:'Write 550-800 words as a connected scholarly essay: open with the passage, develop its translation and meaning, bring in every relevant reference and illustration, and close with its bearing on the researcher\'s field.' },
  report:   { label:'Report',     words:'Write 500-750 words as a research report in plain-text sections, each introduced by a short label on its own line followed by a colon — Question, Scriptural sources, Translation, Analysis, Relevance to the field, References consulted. No markdown symbols.' }
};
var _systemPrompt = systemPrompt;
systemPrompt = function(list){
  var p = _systemPrompt(list);
  var f = FORMATS[R.format] || FORMATS.standard;
  p = p.replace(/Write 220-380 words\./, f.words);
  if (R.oneShot === 'simple'){
    p = p.replace('=== REFERENCES FROM THE KOSH ===',
      'SIMPLIFIED VERSION REQUESTED. This overrides every length instruction above. Keep the verbatim passage ' +
      'exactly as it stands, then give at most 90 words in total: one or two short sentences saying what the ' +
      'passage means in everyday English, and one sentence on why it matters. No section labels, no technical ' +
      'terms without a gloss, no field bridge unless it fits in that limit.\n\n=== REFERENCES FROM THE KOSH ===');
  }
  return p;
};

/* ---------- §5  conversations ---------- */
function chatsLoad(){ try { return JSON.parse(LS.get('gg.chats') || '[]'); } catch(e){ return []; } }
function chatsSave(list){ if (window.ggChatsKeep) return window.ggChatsKeep(list); LS.set('gg.chats', JSON.stringify(list.slice(-40))); }
function curId(){ return LS.get('gg.chatCur') || ''; }
function curChat(){ var id = curId(); return chatsLoad().filter(function(c){ return c.id === id; })[0] || null; }
function newChat(silent){
  var c = { id:'c' + Date.now().toString(36), title:'', t:Date.now(), msgs:[] };
  var list = chatsLoad(); list.push(c); chatsSave(list);
  LS.set('gg.chatCur', c.id);
  if (!silent){
    chat.length = 0;
    var m = $('aiMsgs'); if (m) m.innerHTML = '';
    if (S.ai && typeof greet === 'function') greet();
    paintConversations();
    var ta = $('aiIn'); if (ta) ta.focus();
  }
  return c;
}
/* the old single log becomes the first conversation */
(function migrate(){
  var old = histLoad();
  if (old.length && !chatsLoad().length){
    var c = { id:'c-earlier', title:old[0].q.slice(0, 60), t:old[0].t || Date.now(), msgs:old };
    chatsSave([c]); LS.set('gg.chatCur', c.id); LS.del('gg.chatlog');
  }
  if (!curId() && chatsLoad().length) LS.set('gg.chatCur', chatsLoad().slice(-1)[0].id);
})();

histSave = function(q, a, cites){
  if (!S.hist) return; if (window.ggLang && ggLang.said) q = ggLang.said(q);   /* v44.78: as typed */
  var list = chatsLoad(), id = curId(), c = list.filter(function(x){ return x.id === id; })[0];
  if (!c){ c = newChat(true); list = chatsLoad(); c = list.filter(function(x){ return x.id === c.id; })[0]; }
  c.msgs.push({ q:q, a:a, c:cites || [], t:Date.now() });
  if (!c.title) c.title = q.slice(0, 60);
  if (c.msgs.length > 60) c.msgs = c.msgs.slice(-60);
  chatsSave(list);
  paintConversations();
};
histRestore = function(){
  var c = curChat(); if (!c || !c.msgs.length) return false;
  c.msgs.forEach(function(e){ push('me', e.q); push('ai', e.a, e.c); });
  var l = c.msgs[c.msgs.length - 1]; S.prevQ = l.q; S.lastOv = null; S.lastFind = null; S.lastResult = null; S.lastVerseHits = []; S.lastRefs = (l.c || []).slice(0, 4).filter(function(n){ return KN_BY[n]; }).map(function(n){ return entryRec(KN_BY[n]); }); S.lastMulti = Math.max(1, S.lastRefs.length);   /* v44.45: a follow-up in a conversation opened again knows what it was about */
  return true;
};
function openChat(id){
  if (!chatsLoad().some(function(c){ return c.id === id; })) return;
  LS.set('gg.chatCur', id);
  chat.length = 0;
  var m = $('aiMsgs'); if (m) m.innerHTML = '';
  if (typeof greet === 'function') greet();
  histRestore();
  paintConversations();
}
deleteChat = function(){
  var list = chatsLoad().filter(function(c){ return c.id !== curId(); });
  chatsSave(list); LS.del('gg.chatCur');
  chat.length = 0;
  var m = $('aiMsgs'); if (m) m.innerHTML = '';
  if (S.ai) greet();
  paintConversations();
  if (typeof closeMenu === 'function') closeMenu();
};
function paintConversations(){
  var host = $('rsConvs'); if (!host) return;
  if (window.ggPaintConvs) return window.ggPaintConvs(host);   /* round 6: Pin / Rename / Delete menu */
  var list = chatsLoad().slice().reverse(), id = curId();
  host.innerHTML = '<div class="rs-row"><span class="rs-lbl">Conversations</span>' +
    '<button class="rs-mini" onclick="koshResearch.newChat()">+ New chat</button></div>' +
    (list.length ? '<ul class="rs-convs">' + list.map(function(c){
      var d = new Date(c.t);
      return '<li' + (c.id === id ? ' class="on"' : '') + '><button onclick="koshResearch.openChat(\'' + c.id + '\')">' +
        '<b>' + esc(c.title || 'New conversation') + '</b><small>' + c.msgs.length + ' · ' +
        d.toLocaleDateString(undefined, { day:'numeric', month:'short' }) + '</small></button></li>';
    }).join('') + '</ul>' : '<p class="rs-empty">Your conversations will be listed here.</p>');
}

/* ---------- §8 + §9 + §12 + §3  passages set apart ---------- */
function findEntry(paragraph, topics){
  var best = null, bestScore = 0, key = norm(paragraph);
  if (key.length < 12) return null;
  var shingles = {};
  for (var i = 0; i + 12 <= key.length; i += 4) shingles[key.substr(i, 12)] = 1;
  topics.forEach(function(t){
    (t.sc || []).forEach(function(s, idx){
      if (s.t === 'परिचय') return;   /* v41.2: the book's परिचय box is context for the AI, never drawn as a passage card */
      var k = norm(s.s), score = 0;
      for (var sh in shingles) if (k.indexOf(sh) > -1) score++;
      if (score > bestScore){ bestScore = score; best = { t:t, s:s, i:idx }; }
    });
  });
  return bestScore >= 2 ? best : null;
}
function addrOf(s){ return (s.g || []).join('; '); }
/* v44.3 (A4b): what a card shows comes from the shared ggArrange / ggTypeShow (gg-arrange.js); the stored passage is not changed */
function arrOf(s){ return window.ggArrange ? ggArrange(s) : { text:String(s.s == null ? '' : s.s), chips:(s.g || []).slice() }; }
function typeShown(t){ return window.ggTypeShow ? ggTypeShow(t) : t; }
function shlokaBox(hit, quoteText){
  var t = hit.t, s = hit.s, cited = citedIn(s), kinds = kindsOfEntry(s).map(kindLabel);
  var box = el('div', 'shloka');
  box.innerHTML =
    '<div class="sh-head"><span class="sh-type">' + esc(typeShown(s.t)) + '</span>' +
      (kinds.length ? '<span class="sh-kind">' + esc(kinds.join(' · ')) + '</span>' : '') +
      '<span class="sh-cited" title="Sub-subjects in the Kosh that cite this passage">cited in ' + cited.length +
        ' sub-subject' + (cited.length === 1 ? '' : 's') + '</span></div>' +
    '<blockquote class="sh-text dev"></blockquote>' +
    (s.g && s.g.length ? '<p class="sh-addr">' + esc(typeof ggCardAddr === 'function' ? ggCardAddr(s, quoteText || s.s) : addrOf(s)) + '</p>' : '') +
    '<div class="sh-nav">' +
      '<button class="sh-btn" data-act="prev" title="Previous reference in this sub-subject">&#8592; previous</button>' +
      '<button class="sh-btn" data-act="next" title="Next reference in this sub-subject">next &#8594;</button>' +
      '<span class="sh-pos">' + (quotable(t).indexOf(s) + 1) + ' / ' + quotable(t).length + ' in <span class="dev">' + esc(t.dev) + '</span> ' + esc(t.no) + '</span>' +
      '<span class="sh-sp"></span>' +
      '<button class="sh-btn" data-act="src">Source</button>' +
      '<button class="sh-btn" data-act="near">Nearby</button>' +
      '<button class="sh-btn" data-act="save">Save</button>' +
    '</div>' +
    '<div class="sh-near" hidden></div>';
  box.querySelector('.sh-text').innerHTML = ggFoldHTML(typeof ggCardText === 'function' ? ggCardText(s, quoteText || s.s) : (quoteText || s.s), { quotes:true, cls:'sh-q' });   /* v43 */
  box.dataset.no = t.no; box.dataset.i = hit.i;
  box.addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('.sh-btn') : null; if (!b) return;
    var act = b.getAttribute('data-act'), cur = { t:byNo(box.dataset.no), i:+box.dataset.i };
    cur.s = cur.t.sc[cur.i];
    if (act === 'prev' || act === 'next'){
      var Q = quotable(cur.t), j = Q.indexOf(cur.s) + (act === 'next' ? 1 : -1);   /* v43: passages only, never the परिचय */
      if (j < 0 || j >= Q.length) return;
      var nb = shlokaBox({ t:cur.t, s:Q[j], i:cur.t.sc.indexOf(Q[j]) });
      box.parentNode.replaceChild(nb, box);
    } else if (act === 'src'){ openSource(cur); }
    else if (act === 'near'){ toggleNearby(box, cur); }
    else if (act === 'save'){ saveNote('passage', cur); }
  });
  return box;
}
/* neighbouring verses of the same granth, as far as the Kosh holds them */
function parseAddr(g){
  var m = String(g).match(/^(.*?)(?:,\s*)?(\u0936\u094d\u0932\u094b\u0915|\u0917\u093e\u0925\u093e|\u0938\u0942\u0924\u094d\u0930)\s*(\d+)(?:\s*[-\u2013]\s*(\d+))?\s*$/);
  if (!m) return null;
  return { granth:m[1].replace(/[,\s]+$/, ''), unit:m[2], from:+m[3], to:+(m[4] || m[3]) };
}
function nearby(cur){
  var out = [];
  (cur.s.g || []).forEach(function(g){
    var a = parseAddr(g); if (!a) return;
    KOSH.forEach(function(t){
      (t.sc || []).forEach(function(s, i){
        if (s === cur.s) return;
        (s.g || []).forEach(function(g2){
          var b = parseAddr(g2);
          if (!b || b.granth !== a.granth || b.unit !== a.unit) return;
          var dist = Math.min(Math.abs(b.from - a.to), Math.abs(a.from - b.to));
          if (dist <= 6) out.push({ t:t, s:s, i:i, g:g2, d:dist, n:b.from });
        });
      });
    });
  });
  var seen = {}; out = out.filter(function(x){ var k = x.t.no + ':' + x.i; if (seen[k]) return false; seen[k] = 1; return true; });
  return out.sort(function(a, b){ return a.n - b.n; }).slice(0, 6);
}
function toggleNearby(box, cur){
  var host = box.querySelector('.sh-near');
  if (!host.hidden){ host.hidden = true; return; }
  var list = nearby(cur);
  host.innerHTML = list.length
    ? '<p class="sh-near-h">Neighbouring verses of this granth held in the Kosh</p>' + list.map(function(x){
        return '<button class="sh-near-i" data-no="' + esc(x.t.no) + '" data-i="' + x.i + '">' +
          '<span class="dev">' + esc(x.s.s.slice(0, 120)) + (x.s.s.length > 120 ? '\u2026' : '') + '</span>' +
          '<small>' + esc(x.g) + ' \u00b7 <span class="dev">' + esc(x.t.dev) + '</span></small></button>';
      }).join('')
    : '<p class="sh-near-h">The Kosh holds no other verse of this granth within six of this one. ' +
      'The previous/next buttons move through the other references of this sub-subject instead.</p>';
  host.hidden = false;
  host.querySelectorAll('.sh-near-i').forEach(function(b){
    b.onclick = function(){
      var t = byNo(b.getAttribute('data-no')), i = +b.getAttribute('data-i');
      var nb = shlokaBox({ t:t, s:t.sc[i], i:i });
      box.parentNode.replaceChild(nb, box);
    };
  });
}

/* §3  source preview */
var PDF_LINKS = {
  /* granth name (as it begins in the address) -> URL of the scanned volume.
     Fill in as the institute uploads them; until then the button says so. */
};
function pdfFor(s){
  var gs = (s.g || []).map(function(g){ return g.split(/[,>]/)[0].trim(); });
  for (var i = 0; i < gs.length; i++) for (var k in PDF_LINKS) if (gs[i].indexOf(k) === 0) return PDF_LINKS[k];
  return null;
}
function openSource(cur){
  var m = $('rsSrc'); if (!m) return;
  var s = cur.s, t = cur.t, cited = citedIn(s), pdf = pdfFor(s), ar = arrOf(s);   /* v44.3: arranged as every other card is */
  $('rsSrcBody').innerHTML =
    '<p class="mini-label"><span class="dev">' + esc(t.dev) + '</span> \u00b7 ' + esc(t.no) + ' \u00b7 ' + esc(typeShown(s.t)) + '</p>' +
    '<blockquote class="src-text dev">' + esc(ar.text) + '</blockquote>' +
    (s.g && s.g.length ? '<h4>Where it stands</h4><ul class="src-addr">' + s.g.map(function(g, gi){
        return '<li>' + esc(ar.chips[gi] == null ? g : ar.chips[gi]) + ' <span class="sh-kind">' + esc(kindLabel(kindOf(g))) + '</span></li>'; }).join('') + '</ul>' : '') +
    '<h4>Cited by ' + cited.length + ' sub-subject' + (cited.length === 1 ? '' : 's') + '</h4>' +
    '<div class="m-cites">' + cited.map(function(n){ var x = byNo(n); return x ?
        '<button class="m-cite" onclick="closeModal(\'rsSrc\');openTopic(\'' + esc(n) + '\')">' + esc(x.dev) + ' \u00b7 ' + esc(n) + '</button>' : ''; }).join('') + '</div>' +
    '<div class="src-actions">' +
      (pdf ? '<a class="btn btn-solid btn-sm" href="' + esc(pdf) + '" target="_blank" rel="noopener">Open the full volume (PDF)</a>'
           : '<span class="src-nopdf">The scanned volume is not online yet. ' +
             '<a href="mailto:mygg@gitarthganga.com?subject=' + encodeURIComponent('Request: scan of ' + ((s.g || [])[0] || t.dev)) + '">Request it</a></span>') +
      '<button class="btn btn-ghost btn-sm" onclick="koshResearch.saveCur()">Save to notes</button>' +
    '</div>';
  R.cur = cur;
  openModal('rsSrc');
}

/* ---------- §1  follow-ups from the cited sub-subjects ---------- */
function followUps(cites, q){
  /* v43 grounding: follow-up questions come only from the names index and the chosen sub-subject's own references -
     never from the reader's field or other outside topics (an answer can only use the Kosh text) */
  var t = (cites || []).map(byNo).filter(Boolean)[0]; if (!t) return [];
  var N = (window.KOSH_NAMES ? KOSH_NAMES.k : []), qs = [];
  /* names that contain this one or are contained in it (द्वार / अंतरद्वार), this Vishay first, then those with passages */
  var rel = N.filter(function(e){ return e.no !== t.no && e.d.length > 1 && (t.dev.indexOf(e.d) > -1 || e.d.indexOf(t.dev) > -1); })
             .sort(function(a, b){ return (b.v === t.v) - (a.v === t.v) || (b.n || 0) - (a.n || 0); });
  if (rel[0]) qs.push('How does ' + rel[0].d + ' (' + rel[0].no + ') differ from ' + t.dev + ' (' + t.no + ')?');
  var gs = {}; (t.sc || []).forEach(function(s){ (s.g || []).forEach(function(g){ gs[g.split(/[,>]/)[0].trim()] = 1; }); });
  var gl = Object.keys(gs);
  if (gl.length) qs.push('What does ' + gl[0] + ' say about ' + t.dev + ' (' + t.no + ')?');
  if ((t.sc || []).some(function(s){ return s.t === 'स्वरूप'; }))
    qs.push('Give the full स्वरूप of ' + t.dev + ' (' + t.no + ') with every granth that states it.');
  if (qs.length < 3 && rel[1]) qs.push('How does ' + rel[1].d + ' (' + rel[1].no + ') differ from ' + t.dev + ' (' + t.no + ')?');
  return qs.slice(0, 3);
}
function ask(q){
  var ta = $('aiIn'); if (!ta) return;
  ta.value = q; askAI();
}
function reAsk(q, mode){
  R.oneShot = mode || null;
  ask(q);
}

/* ---------- §11  notes ---------- */
function notesLoad(){ try { return JSON.parse(LS.get('gg.notes') || '{"title":"","html":"","items":[]}'); } catch(e){ return { title:'', html:'', items:[] }; } }
function notesSave(n){ LS.set('gg.notes', JSON.stringify(n)); paintNotesCount(); }
function saveNote(kind, x){
  /* v31: everything goes to the Research notes (gg-tools.js), stamped with
     the sub-subject and granth it came from. The old single notebook stays
     as a fallback if that file has not loaded. */
  if (window.ggTools && typeof ggTools.saveToNotes === 'function'){
    if (kind === 'passage'){
      ggTools.saveToNotes({ k:'passage', text:x.s.s, src:ggTools.citeSrc(x.t, x.s) });
    } else if (kind === 'answer'){
      var t0 = x.cites && x.cites.length ? byNo(x.cites[0]) : null;
      ggTools.saveToNotes({ k:'answer', text:x.text, src:{ v:t0 ? t0.v : '', vishay:t0 ? t0.vishay : '',
        kind:'AI reading of the Kosh (verify against the references)', refs:(x.cites || []).slice(), question:R.lastQ } });
    }
    return;
  }
  var n = notesLoad(), html = '';
  if (kind === 'passage'){
    html = '<blockquote class="dev">' + esc(x.s.s) + '</blockquote><p class="cite">' + esc(addrOf(x.s)) +
           ' \u2014 ' + esc(x.t.dev) + ' (' + esc(x.t.no) + ')</p>';
  } else if (kind === 'answer'){
    html = '<p>' + esc(x.text).replace(/\n\n+/g, '</p><p>').replace(/\n/g, '<br>') + '</p>' +
           (x.cites && x.cites.length ? '<p class="cite">Kosh references: ' + esc(x.cites.join(', ')) + '</p>' : '');
  }
  n.items.push({ k:kind, html:html, t:Date.now() });
  n.html = (n.html || '') + '\n' + html;
  notesSave(n);
  toast('Saved to your notes');
}
function openNotes(){
  if (window.ggTools && typeof ggTools.notesOpen === 'function'){ ggTools.notesOpen(); return; }
  if (!$('rsNotesTitle')) return;
  var n = notesLoad();
  $('rsNotesTitle').value = n.title || '';
  $('rsNotesEd').innerHTML = n.html || '<p>Your saved passages and answers will collect here. Write around them: this box is an editor.</p>';
  openModal('rsNotes');
}
function notesEdit(cmd, arg){
  try { document.execCommand(cmd, false, arg || null); } catch(e){}
  $('rsNotesEd').focus();
}
function notesPersist(){
  var n = notesLoad();
  n.title = $('rsNotesTitle').value; n.html = $('rsNotesEd').innerHTML;
  notesSave(n); toast('Notes saved');
}
function notesExport(kind){
  var n = notesLoad(), title = ($('rsNotesTitle').value || n.title || 'Research notes').trim();
  var body = $('rsNotesEd').innerHTML, blob, name;
  if (kind === 'html'){
    blob = new Blob(['<!doctype html><meta charset="utf-8"><title>' + esc(title) + '</title>' +
      '<style>body{max-width:760px;margin:40px auto;font:16px/1.6 Georgia,serif;color:#1b2a3a}blockquote{border-left:3px solid #276598;margin:16px 0;padding:8px 16px;background:#f6f9fc}.cite{font-size:13px;color:#5a6b7d}</style>' +
      '<h1>' + esc(title) + '</h1>' + body], { type:'text/html' });
    name = title.replace(/[^\w\u0900-\u097F]+/g, '_') + '.html';
  } else {
    var tmp = el('div', '', body), md = '# ' + title + '\n\n';
    tmp.querySelectorAll('blockquote').forEach(function(b){ b.textContent = '\n> ' + b.textContent.trim() + '\n'; });
    tmp.querySelectorAll('h2,h3').forEach(function(h){ h.textContent = '\n## ' + h.textContent.trim() + '\n'; });
    md += tmp.textContent.replace(/\n{3,}/g, '\n\n');
    blob = new Blob([md], { type:'text/markdown' });
    name = title.replace(/[^\w\u0900-\u097F]+/g, '_') + '.md';
  }
  var a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 800);
}
function notesClear(){
  if (!confirm('Clear all saved notes on this device?')) return;
  notesSave({ title:'', html:'', items:[] }); $('rsNotesEd').innerHTML = ''; $('rsNotesTitle').value = '';
}
function paintNotesCount(){
  var b = $('rsNotesBtn'); if (!b) return;
  var n = notesLoad().items.length; b.textContent = 'Notes' + (n ? ' \u00b7 ' + n : '');
}

/* ---------- §13  feedback ---------- */
function sendFeedback(){
  var kind = $('fbKind').value, text = $('fbText').value.trim(), err = $('fbErr');
  if (text.length < 10){ err.textContent = 'A sentence or two, please, so we can act on it.'; return; }
  err.textContent = '';
  var rec = { k:kind, text:text, t:Date.now(), user:S.user ? S.user.email : '', page:location.pathname, q:R.lastQ };
  try { var all = JSON.parse(LS.get('gg.feedback') || '[]'); all.push(rec); LS.set('gg.feedback', JSON.stringify(all.slice(-50))); } catch(e){}
  try { fetch('/api/feedback', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(rec) }).catch(function(){}); } catch(e){}
  var body = 'Kind: ' + kind + '\nFrom: ' + (S.user ? S.user.name + ' <' + S.user.email + '>' : 'a researcher') +
             (R.lastQ ? '\nLast question asked: ' + R.lastQ : '') + '\n\n' + text;
  location.href = 'mailto:mygg@gitarthganga.com?subject=' + encodeURIComponent('Kosh feedback: ' + kind) + '&body=' + encodeURIComponent(body);
  $('fbText').value = ''; closeModal('rsFeedback'); toast('Thank you \u2014 your note has been recorded');
}

/* ---------- §14  enlarge ---------- */
function toggleFull(){
  var box = document.querySelector('.ai-box'); if (!box) return;
  var on = box.classList.toggle('full');
  document.body.classList.toggle('ai-full', on);
  var b = $('rsFullBtn'); if (b) b.textContent = on ? 'Exit full screen' : 'Enlarge';
  var m = $('aiMsgs'); if (m) m.scrollTop = m.scrollHeight;
}
document.addEventListener('keydown', function(e){
  if (e.key === 'Escape' && document.body.classList.contains('ai-full') && !document.querySelector('.modal-backdrop.open')) toggleFull();
});

/* ---------- toast ---------- */
function toast(msg, opts){
  if (window.ggTools && typeof ggTools.toast === 'function') return ggTools.toast(msg, opts);
  var t = $('rsToast'); if (!t){ t = el('div', 'rs-toast'); t.id = 'rsToast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.remove('on'); }, 1800);
}

/* ---------- the answer bubble, enhanced ---------- */
var _push = push;
push = function(role, text, cites){
  if (role === 'me') R.lastQ = text;
  var box = _push(role, text, cites);
  if (role !== 'ai' || !cites || !cites.length) return box;
  var body = box.querySelector('.m-body'); if (!body) return box;

  /* §8 — set the passages apart. Paragraphs that are mostly Devanagari are
     matched back to the Kosh entry they were copied from; the text right
     after each one is the translation, and stays beneath it. */
  var topics = cites.map(byNo).filter(Boolean);
  if (typeof retrieve === 'function' && R.lastQ){ retrieve(R.lastQ, 6).forEach(function(t){ if (topics.indexOf(t) === -1) topics.push(t); }); }
  var paras = text.split(/\n\s*\n/);
  var frag = document.createDocumentFragment(), boxed = 0;
  paras.forEach(function(p){
    var lines = p.split('\n'), quoteLines = [], rest = [];
    lines.forEach(function(l){
      var s = l.replace(/^["\u201c\u201d\u2018\u2019]+|["\u201c\u201d\u2018\u2019]+$/g, '').trim();
      if (s.length > 20 && devRatio(s) > .55) quoteLines.push(s); else rest.push(l);
    });
    var q = quoteLines.join(' ');
    var hit = q ? findEntry(q, topics) : null;
    if (hit && !window.GG_NO_BOX){   /* v43: a checked answer's points stay text; their proofs are under "From the Kosh" */
      var lead = rest.filter(function(l){ return l.trim(); });
      if (lead.length) frag.appendChild(el('p', 'm-para', esc(lead.join(' '))));
      frag.appendChild(shlokaBox(hit, q)); boxed++;
    } else {
      var pp = el('p', 'm-para'); pp.innerHTML = ggMarkNames(esc(p).replace(/\n/g, '<br>'));   /* v43: whole words only */
      frag.appendChild(pp);
    }
  });
  if (boxed){ body.innerHTML = ''; body.appendChild(frag); }

  /* §2 + §11 — tools on the answer */
  var tools = el('div', 'm-tools');
  var q0 = R.lastQ;
  var bS = el('button', 'm-tool', 'Simplify');    bS.onclick = function(){ reAsk(q0, 'simple'); };
  var bR = el('button', 'm-tool', 'Regenerate');  bR.onclick = function(){ reAsk(q0, null); };
  var bN = el('button', 'm-tool', 'Save answer'); bN.onclick = function(){ saveNote('answer', { text:text, cites:cites }); };
  var bC = el('button', 'm-tool m-copy', '\u2398'); bC.title = 'Copy the answer'; bC.setAttribute('aria-label', 'Copy the answer'); bC.onclick = function(){ try { navigator.clipboard.writeText(text).then(function(){ toast('Copied to clipboard'); }, function(){ toast('Select the text and copy'); }); } catch(e){ toast('Select the text and copy'); } };
  tools.appendChild(bS); tools.appendChild(bR); tools.appendChild(bN); tools.appendChild(bC);
  box.appendChild(tools);

  /* §1 — follow-ups */
  var fu = followUps(cites, q0);
  if (fu.length){
    var row = el('div', 'm-follow', '<span class="m-follow-l">Follow up</span>');
    fu.forEach(function(f){ var b = el('button', 'm-fq', esc(f)); b.onclick = function(){ if (window.ggPrefill) window.ggPrefill(f, 'followups'); else ask(f); }; row.appendChild(b); });
    box.appendChild(row);
  }
  var msgs = $('aiMsgs'); if (msgs) msgs.scrollTop = msgs.scrollHeight;
  return box;
};

/* the one-shot mode lasts for exactly one answer */
var _askAI = askAI;
askAI = async function(){
  try { await _askAI.apply(this, arguments); }
  finally { R.oneShot = null; }
};

/* ---------- §6 + §7 + §5 + §14  the controls ---------- */
function setFormat(f){ R.format = FORMATS[f] ? f : 'standard'; LS.set('gg.fmt', R.format); paintControls(); }
function toggleKind(id){
  R.kinds = R.kinds || [];
  var i = R.kinds.indexOf(id);
  if (i > -1) R.kinds.splice(i, 1); else R.kinds.push(id);
  if (!R.kinds.length) R.kinds = null;
  paintControls();
}
function paintControls(){
  var f = $('rsFormat');
  if (f) f.innerHTML = Object.keys(FORMATS).map(function(k){
    return '<button class="rs-chip' + (R.format === k ? ' on' : '') + '" onclick="koshResearch.setFormat(\'' + k + '\')">' + FORMATS[k].label + '</button>';
  }).join('');
  var s = $('rsKinds');
  if (s){
    var counts = {}; KOSH.forEach(function(t){ (t.sc || []).forEach(function(x){ kindsOfEntry(x).forEach(function(k){ counts[k] = (counts[k] || 0) + 1; }); }); });
    s.innerHTML = '<button class="rs-chip' + (!R.kinds ? ' on' : '') + '" onclick="koshResearch.clearKinds()">All sources</button>' +
      KINDS.filter(function(k){ return counts[k.id]; }).map(function(k){
        return '<button class="rs-chip' + (R.kinds && R.kinds.indexOf(k.id) > -1 ? ' on' : '') + '" onclick="koshResearch.toggleKind(\'' + k.id + '\')">' +
          k.label + ' <span class="dev">' + k.hi + '</span> <i>' + counts[k.id] + '</i></button>';
      }).join('');
  }
}
function mountSide(){
  var side = $('aiSide'); if (!side || $('rsSide')) return;
  var panel = el('div', 'rs-side'); panel.id = 'rsSide';
  panel.innerHTML =
    '<div class="rs-blk"><span class="rs-lbl">Answer as</span><div class="rs-chips" id="rsFormat"></div></div>' +
    '<div class="rs-blk"><span class="rs-lbl">Draw only from</span><div class="rs-chips" id="rsKinds"></div>' +
      '<p class="rs-note">Kinds are read from each reference\u2019s granth address. A commentary on a sūtra counts as a ṭīkā.</p></div>' +
    '<div class="rs-blk" id="rsConvs"></div>';
  side.insertBefore(panel, side.firstChild);
  paintControls(); paintConversations();
}
function mountHead(){
  var head = document.querySelector('.ai-head'); if (!head || $('rsFullBtn')) return;
  var tools = el('div', 'rs-head');
  tools.innerHTML =
    '<button class="rs-mini" onclick="openModal(\'rsFeedback\')">Feedback</button>' +
    '<button class="rs-mini" id="rsFullBtn" onclick="koshResearch.toggleFull()">Enlarge</button>';
  head.appendChild(tools);
  paintNotesCount();
}
var _buildSuggestions = buildSuggestions;
buildSuggestions = function(){ _buildSuggestions.apply(this, arguments); mountSide(); mountHead(); };
mountSide(); mountHead();

/* ---------- a question carried in from the home-page search ---------- */
(function(){
  var q = null; try { q = new URLSearchParams(location.search).get('q'); } catch(e){}
  if (!q) return;
  /* The Kosh has no list to filter; the question goes to the chat. Asked
     straight away when the room is open, otherwise left in the box. */
  /* round 6 (23 Oct 2026): round6.js fills the box and puts the cursor there; nothing is sent until Ask */
  return;
})();

window.koshResearch = {
  newChat:newChat, openChat:openChat, setFormat:setFormat, toggleKind:toggleKind, paintConversations:paintConversations,
  clearKinds:function(){ R.kinds = null; paintControls(); },
  openNotes:openNotes, notesEdit:notesEdit, notesPersist:notesPersist, notesExport:notesExport, notesClear:notesClear,
  saveCur:function(){ if (R.cur) saveNote('passage', R.cur); },
  sendFeedback:sendFeedback, toggleFull:toggleFull, ask:ask, reAsk:reAsk,
  kindOf:kindOf, citedIn:citedIn, nearby:nearby, findEntry:findEntry, shlokaBox:shlokaBox, PDF_LINKS:PDF_LINKS, state:R
};
/* v44.78: the conversation in use comes back when the page is loaded again. kosh.js paints the panel before this file is loaded, with the older histRestore, which
   reads a list that is no longer kept: the conversation was stored but never shown. Not when the address brings a question or names a conversation. */
window.addEventListener('load', function(){
  if (!S.hist || document.querySelector('#aiMsgs .m.me') || S.run) return; var p = new URLSearchParams(location.search);
  if (p.get('new')){ newChat(); try { history.replaceState(null, '', location.pathname); } catch (e){} return; }
  if (['qf', 'q', 'chat', 'sel', 'no', 'ask'].some(function(k){ return p.get(k); })) return;
  if (S.user && curChat() && curChat().msgs.length){ histRestore(); paintConversations(); }
});
window.ggResearchOpenChat = openChat;   /* v38: D1 "Continue" opens a conversation by id */
})();
