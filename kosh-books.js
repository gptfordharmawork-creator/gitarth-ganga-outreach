/* ===========================================================
   KOSH BOOKS  —  kosh-books.js  (v43 TEST)
   -----------------------------------------------------------
   The printed Arya Yug books are plug-in data (books/parts.js
   lists them; see "How to add or change a Part" in
   CHANGELOG-v43.md). This file runs right after kosh-data.js and
   books/parts.js, before kosh.js.

   - Vishay 1 stays EXACTLY as kosh-data.js has it (the website's
     hand-prepared data). No book record ever replaces a Vishay 1
     record.
   - A Vishay page (achaurya.html?v=N, or ?no=N.M) loads only the
     list files of the Parts that hold Vishay N. Other pages load
     no Part file; they show counts from books/parts.js.
   - A list file holds the sub-subjects WITHOUT their passages.
     The passages of one sub-subject are loaded only when it is
     opened or asked about (ggPassages), from small files
     books/partN/<no>-<k>.js.
   - Vishays 2-4 already exist in kosh-data.js (names and the
     short Hindi/Gujarati descriptions, no passages). The Part 1
     list adds the book's data to those same records; their names,
     descriptions and any institute field stay as they are.
   - Book records keep the printed परिचय box in t.parichay
     (hidden, AI context only), never in t.sc.
   All files use the same packing as kosh-data.js.
   =========================================================== */
(function(){
  var W = window, B = W.KOSH_BOOKS || { parts:[], names:{} };
  var KEY = 'gitarth-ganga-arya-yug-vishay-kosh-2026';
  var STAMP = B.stamp || '';
  function unpack(blob){
    var s = atob(blob), n = s.length, b = new Uint8Array(n);
    for (var i = 0; i < n; i++) b[i] = s.charCodeAt(i) ^ KEY.charCodeAt(i % KEY.length);
    var d = JSON.parse(new TextDecoder('utf-8').decode(b));
    /* real-engine round 7 (1 Nov 2026): markers left by the font decoder ("⟦?ि-order⟧") are dropped as the passages load - in memory
       only; the data files keep them (website-v43/needs-institute-markers.csv lists every one for the institute) */
    var MK = /\u27e6[^\u27e7]*\u27e7/g;
    function strip(o){ if (typeof o === 'string') return o.replace(MK, ''); if (o && typeof o === 'object'){ Object.keys(o).forEach(function(k){ o[k] = strip(o[k]); }); } return o; }
    (d.sc || []).forEach(function(x){ if (typeof x.s === 'string') x.s = x.s.replace(MK, ''); });
    if (d.parichay) d.parichay = strip(d.parichay);
    return d;
  }

  /* --- v43 cards round (19 Oct 2026): 158 Vishay 1 passages (117 स्वरूप, 36 परिचय, 5 others, in 41 sub-subjects)
     end with the words "Read less", left over from the institute's old web pages. They were shown as plain text
     (with the closing quote after them) and sent to the AI. They are removed here, in memory, as the page loads;
     kosh-data.js itself is not changed. Nothing else in a passage is touched. --- */
  W.ggCleanPassage = function(s){ return String(s == null ? '' : s).replace(/\s*\n\s*Read less\s*$/, ''); };
  if (typeof KOSH !== 'undefined') KOSH.forEach(function(t){
    (t.sc || []).forEach(function(x){ if (x && typeof x.s === 'string' && /Read less\s*$/.test(x.s)) x.s = W.ggCleanPassage(x.s); });
  });

  /* --- one fold for every long passage card: its first lines, and the whole text on one click. Both controls are
     real buttons (mouse, keyboard, touch); aria-expanded says which state it is in. The quote marks open and close
     once, around whatever is shown. --- */
  function escH(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
  var FOLD_AT = 700, FOLD_SHOW = 500;
  W.ggFoldHTML = function(text, opt){
    opt = opt || {};
    var s = String(text || ''), q = opt.quotes ? ['“', '”'] : ['', ''], cls = opt.cls || 'gg-fold-text';
    if (s.length <= FOLD_AT) return '<div class="' + cls + '">' + escH(q[0] + s + q[1]) + '</div>';
    var cut = s.lastIndexOf(' ', FOLD_SHOW); if (cut < FOLD_SHOW * 0.6) cut = FOLD_SHOW;
    return '<div class="gg-fold">' +
      '<div class="' + cls + ' gg-fold-part">' + escH(q[0] + s.slice(0, cut).replace(/\s+$/, '') + '…' + q[1]) + '</div>' +
      '<div class="' + cls + ' gg-fold-all" hidden>' + escH(q[0] + s + q[1]) + '</div>' +
      '<button type="button" class="gg-fold-btn" aria-expanded="false">' +
        '<span class="gg-fold-more">Read the whole passage (' + s.length + ' letters)</span>' +
        '<span class="gg-fold-less" hidden>Read less</span></button></div>';
  };
  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.gg-fold-btn') : null; if (!b) return;
    var f = b.closest('.gg-fold'); if (!f) return;
    e.preventDefault(); e.stopPropagation();
    var open = b.getAttribute('aria-expanded') !== 'true';
    f.querySelector('.gg-fold-part').hidden = open; f.querySelector('.gg-fold-all').hidden = !open;
    b.querySelector('.gg-fold-more').hidden = open; b.querySelector('.gg-fold-less').hidden = !open;
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open){ var r = f.getBoundingClientRect(); if (r.top < 0 && f.scrollIntoView) f.scrollIntoView({ block:'nearest' }); }
  }, true);

  /* --- sub-subject names in an answer, marked as WHOLE words only: a name is marked only where no Devanagari
     letter or vowel sign touches it on either side, so जिन is not marked inside जिनेश्वरसूरि. One pass, longest
     name first, so a name inside a longer name is never marked twice. Takes and returns escaped HTML. --- */
  var NAME_RX = null, NAME_N = -1;
  W.ggMarkNames = function(html){
    if (typeof KOSH === 'undefined' || !html) return html;
    if (!NAME_RX || NAME_N !== KOSH.length){
      var seen = {}, L = [];
      KOSH.forEach(function(t){ var d = t && t.dev && String(t.dev).trim(); if (d && d.length > 1 && !seen[d]){ seen[d] = 1; L.push(d); } });
      L.sort(function(a, b){ return b.length - a.length; });
      NAME_RX = L.length ? new RegExp('(^|[^ऀ-ॣ०-ॿ])(' + L.map(function(d){ return d.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')(?![ऀ-ॣ०-ॿ])', 'g') : null;
      NAME_N = KOSH.length;
    }
    if (!NAME_RX) return html;
    return String(html).replace(NAME_RX, function(m, pre, name){ return pre + '<span class="dev">' + name + '</span>'; });
  };

  /* --- totals per Vishay, from the parts list (no Part file needed) --- */
  var BYV = {};
  B.parts.forEach(function(p){
    Object.keys(p.counts || {}).forEach(function(v){
      var x = BYV[v] || (BYV[v] = { subs:0, refs:0, parts:[] });
      x.subs += p.counts[v][0]; x.refs += p.counts[v][1]; x.parts.push(p);
    });
  });
  /* the v42 registry shape, kept so the pages that read it need no change: KOSH_PARTS[v] = {subs, refs, ...} */
  var PARTS = {};
  Object.keys(BYV).forEach(function(v){
    var nm = (B.names || {})[v] || {};
    PARTS[v] = { subs:BYV[v].subs, refs:BYV[v].refs, latin:nm.latin || null, show:nm.show || null, name:nm.book || null,
                 label:BYV[v].parts.map(function(p){ return p.book; }).join(' + '),
                 files:BYV[v].parts.map(function(p){ return p.file; }) };
  });
  W.KOSH_PARTS = PARTS;
  W.ggBookName = function(bookVishayName){
    var names = B.names || {};
    for (var v in names) if (names[v].book === bookVishayName) return names[v].show || null;
    return null;
  };
  /* "later volume" notes printed in a Part's contents, with where the subject is printed now */
  W.ggLaterNote = function(no){
    for (var i = 0; i < B.parts.length; i++){
      var l = (B.parts[i].later || []).filter(function(x){ return x.no === no; })[0];
      if (l) return l.note;
    }
    return '';
  };

  /* --- which Vishay is this page for? ?v=N, or the Vishay of ?no=N.M --- */
  var qs = new URLSearchParams(location.search);
  var v = +(qs.get('v') || 0);
  if (!v && /^\d+\.\d+$/.test(qs.get('no') || '')) v = +qs.get('no').split('.')[0];
  W.GG_BOOK_VISHAY = (v && BYV[v]) ? v : null;
  W.GG_BOOK_TIMES = { start: (W.performance && performance.now) ? performance.now() : 0 };

  /* --- a list file calls this: add its sub-subjects to KOSH --- */
  W.ggBookList = function(part, blob){
    if (typeof KOSH === 'undefined'){ console.error('[Kosh] Part ' + part + ' list loaded before kosh-data.js.'); return; }
    var d = unpack(blob), have = {};
    KOSH.forEach(function(t){ have[t.no] = t; });
    var KEEP = ['dev', 'vishay', 'en', 'fields', 'sub', 'tags', 'app', 'hi', 'gu'];   /* the website's own fields win */
    d.k.forEach(function(r){
      r.part = part;
      if (r.v === 1) return;                       /* owner's rule: Vishay 1 is never replaced by book data */
      var old = have[r.no];
      if (old){
        if (old.v === 1) return;
        Object.keys(r).forEach(function(k){
          var o = old[k], empty = o == null || o === '' || (Array.isArray(o) && !o.length);
          if (KEEP.indexOf(k) < 0 || empty) old[k] = r[k];
        });
        delete old.sc; delete old.granths;         /* the website had no passages here; they come from the book, on demand */
      } else {
        KOSH.push(r); have[r.no] = r;
      }
    });
    d.v.forEach(function(x){
      if (x.v === 1) return;
      var p = PARTS[x.v] || {}, cur = VISHAY_LIST.filter(function(y){ return y.v === x.v; })[0];
      if (cur){ cur.count = KOSH.filter(function(t){ return t.v === x.v; }).length; return; }
      VISHAY_LIST.push({ v:x.v, dev:x.dev, latin:p.latin || null, count:p.subs || x.count });
    });
    VISHAY_LIST.sort(function(a, b){ return a.v - b.v; });
    if (W.performance && performance.now) W.GG_BOOK_TIMES['part' + part] = performance.now();
    console.info('[Kosh] Arya Yug Part ' + part + ' list loaded: ' + d.k.length + ' sub-subjects (passages load when opened).');
  };

  /* --- passages of one sub-subject, loaded on demand --- */
  var pending = {};
  W.ggBookPassages = function(part, no, k, n, blob){
    var key = part + '|' + no, p = pending[key]; if (!p) return;
    p.got[k] = unpack(blob);
    if (Object.keys(p.got).length < n) return;
    var t = p.t, sc = [], first = p.got[1] || {};
    for (var i = 1; i <= n; i++) sc = sc.concat(p.got[i].sc || []);
    t.sc = sc;
    t.granths = first.granths || [];
    if (first.parichay) t.parichay = first.parichay;
    delete pending[key];
    clearTimeout(p.timer);
    try { document.dispatchEvent(new CustomEvent('gg:passages', { detail:t })); } catch(e){}
    p.ok.forEach(function(f){ f(t); });
  };
  W.ggPassages = function(t){
    if (!t || t.sc || !t.part) return Promise.resolve(t);
    var key = t.part + '|' + t.no;
    return new Promise(function(ok, fail){
      var p = pending[key];
      if (p){ p.ok.push(ok); p.fail.push(fail); return; }
      p = pending[key] = { t:t, got:{}, ok:[ok], fail:[fail] };
      p.timer = setTimeout(function(){
        delete pending[key];
        p.fail.forEach(function(f){ f(new Error('passages ' + t.no + ' did not load')); });
      }, 45000);
      for (var k = 1; k <= (t.files || 1); k++){
        var s = document.createElement('script');
        s.src = 'books/part' + t.part + '/' + t.no + '-' + k + '.js' + (STAMP ? '?v=' + STAMP : '');
        s.onerror = function(){ clearTimeout(p.timer); delete pending[key]; p.fail.forEach(function(f){ f(new Error('passages ' + t.no + ' missing')); }); };
        document.head.appendChild(s);
      }
    });
  };
  W.ggEnsurePassages = function(list){
    return Promise.all((list || []).filter(Boolean).map(W.ggPassages));
  };

  /* --- this page's Vishay: its Parts' list files, before kosh.js runs (synchronous on purpose) --- */
  if (W.GG_BOOK_VISHAY && typeof KOSH !== 'undefined'){
    BYV[W.GG_BOOK_VISHAY].parts.forEach(function(p){
      document.write('<script src="' + p.file + (STAMP ? '?v=' + STAMP : '') + '"><\/script>');
    });
  }

  /* --- this page's worked example ("How it works") comes from this Vishay, not from अचौर्य --- */
  document.addEventListener('DOMContentLoaded', function(){
    var bv = W.GG_BOOK_VISHAY; if (!bv || typeof KOSH === 'undefined') return;
    var t = KOSH.filter(function(x){ return x.v === bv && x.lead; })[0];
    var eq = document.querySelector('.eg-q'), ea = document.querySelector('.eg-a');
    if (!t || !eq || !ea) return;
    eq.textContent = '“What does the Kosh record under ' + t.dev + '?”';
    ea.innerHTML = '';
    var d = document.createElement('span'); d.className = 'dev'; d.textContent = t.dev;
    var n = document.createElement('span'); n.className = 'eg-no'; n.textContent = t.no;
    ea.appendChild(d); ea.appendChild(document.createTextNode(' ')); ea.appendChild(n);
    ea.appendChild(document.createTextNode(' — ' + t.lead.s.slice(0, 120) + '…'));
  });

  /* --- a Vishay whose sub-subjects have no English names yet: English questions cannot reach it --- */
  document.addEventListener('DOMContentLoaded', function(){
    var bv = W.GG_BOOK_VISHAY; if (!bv || typeof KOSH === 'undefined') return;
    var hasEn = KOSH.some(function(t){ return t.v === bv && t.en; });
    if (hasEn || W.KOSH_EN) return;   /* round 10: English questions reach every sub-subject through the draft meanings (books/english.js) */
    var scope = document.getElementById('aiScope'); if (!scope || document.getElementById('ggEnNote')) return;
    var p = document.createElement('p');
    p.id = 'ggEnNote'; p.className = 'gg-en-note';
    p.textContent = 'English questions cannot reach this subject yet: its sub-subjects have no English names until the institute supplies them. Ask in Hindi or Gujarati, or name the sub-subject.';
    scope.parentNode.insertBefore(p, scope.nextSibling);
  });
})();
