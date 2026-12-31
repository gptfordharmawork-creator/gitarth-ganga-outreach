/* ===========================================================
   OMNI SEARCH  —  omni.js  (home page)
   -----------------------------------------------------------
   One box that looks across all four products, for a researcher
   who does not yet know which Kosh or Sūchi holds their topic.
   The data files are large, so they are fetched only when the
   box is first used. Results link straight into the product
   with the query carried along (?q=).
   =========================================================== */
(function(){
var box = document.getElementById('omniQ'), out = document.getElementById('omniOut');
if (!box || !out) return;
var VER = (document.querySelector('script[src*="site.js"]') || {}).src || '';
VER = (VER.match(/\?v=[^&"']+/) || [''])[0];
var FILES = ['aagam-data.js', 'kruti-data.js', 'pariv-data.js', 'kosh-data.js', 'books/names.js'];   /* v43: the printed Parts' names */
var loading = null, ready = false;
/* v44.9 A6 (21 Nov 2026): the reference count of a result line. Until now the line read `sc.length` or `scCount` from kosh-data.js;
   that file holds the passages of Vishay 1 only - the 118 sub-subjects of Vishays 2, 3 and 4 are in it as names without passages
   and without a count, so each of them read "0 refs". The count now comes from the search index (search-index.js, fetched with
   the catalogues when the box is first used), and from books/names.js if the index could not be loaded. */
var IDX = null, NAMES_N = null, FINDM = null;   /* v44.10 A7: FINDM = the granth rows and names of gg-find.js */
function refsOf(r){
  var x = IDX && r.no ? IDX.sub[r.no] : null; if (x) return x.refs;
  if (r.sc) return r.sc.length;
  if (r.scCount) return r.scCount;
  if (!NAMES_N && window.KOSH_NAMES){ NAMES_N = {}; KOSH_NAMES.k.forEach(function(e){ NAMES_N[e.no] = +e.n || 0; }); }
  return (NAMES_N && r.no && NAMES_N[r.no]) || r.n || 0;
}
function load(){
  if (ready) return Promise.resolve();
  if (loading) return loading;
  out.hidden = false; out.innerHTML = '<p class="omni-wait">Opening the catalogues\u2026</p>';
  loading = Promise.all(FILES.map(function(f){
    return new Promise(function(res){
      if ((f === 'aagam-data.js' && window.AAGAM) || (f === 'kruti-data.js' && window.KRUTI) ||
          (f === 'pariv-data.js' && window.PARIV) || (f === 'kosh-data.js' && window.KOSH) || (f === 'books/names.js' && window.KOSH_NAMES)) return res();
      var sc = document.createElement('script'); sc.src = f + VER; sc.onload = res; sc.onerror = res;
      document.head.appendChild(sc);
    });
  }).concat([window.ggFind ? ggFind.load().then(function(M){ FINDM = M; IDX = M ? M.ix : null; }) : (window.ggIndex ? ggIndex().then(function(ix){ IDX = ix; }) : Promise.resolve())])).then(function(){ ready = true; });   /* v44.9 A6: + the search index; v44.10 A7: through gg-find.js, with the granth rows */
  return loading;
}
/* v44.23: the catalogues load when "Find by name" is pressed, no longer when the bar is touched: most readers ask */

function words(q){ return q.toLowerCase().split(/[^\w\u0900-\u097F]+/).filter(function(w){ return w.length > 1; }); }
function hits(list, fields, q){
  var ws = words(q), ql = q.toLowerCase();
  return list.map(function(r){
    var hay = fields.map(function(f){ var v = r[f]; return Array.isArray(v) ? v.join(' ') : (v || ''); }).join(' \u0000 ').toLowerCase();
    var s = 0;
    if (hay.indexOf(ql) > -1) s += 30;
    ws.forEach(function(w){ if (hay.indexOf(w) > -1) s += 6; });
    return { r:r, s:s };
  }).filter(function(x){ return x.s > 0; }).sort(function(a, b){ return b.s - a.s; });
}
function vShown(n){ return window.ggVishayShow ? ggVishayShow(n) : n; }   /* v44.7 A4c: the Vishay name the reader sees (gg-arrange.js) */
function esc(t){ return String(t == null ? '' : t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function clean(t){ return String(t || '').replace(/\(TEXT WITH[^)]*\)/gi, '').replace(/\{[^}]*\}/g, '').replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim(); }

/* v44.23: the bar's first button: one answer from all products */
window.omniAsk = function(){ var q = box.value.trim(); if (!q){ box.focus(); return false; } location.href = 'ask.html?ask=' + encodeURIComponent(q.slice(0, 1200)); return false; };
window.omniGo = function(){
  var q = box.value.trim(); if (!q) return false;
  load().then(function(){
    var groups = [];
    if (window.AAGAM) groups.push({ name:'Aagam Suchi', hi:'\u0906\u0917\u092e \u0938\u0942\u091a\u0940', href:'product.html?id=aagam-suchi&q=', list:hits(window.AAGAM, ['nm','a','pu','ed'], q),
      line:function(r){ return '<span class="dev">' + esc(clean(r.nm)) + '</span><small>' + esc(r.a) + (r.y ? ' \u00b7 V.S. ' + r.y : '') + '</small>'; } });
    if (window.KRUTI) groups.push({ name:'Kruti Suchi', hi:'\u0915\u0943\u0924\u093f \u0938\u0942\u091a\u0940', href:'product.html?id=kruti-suchi&q=', list:hits(window.KRUTI, ['t','te','au','a','l'], q),
      line:function(r){ return '<span class="dev">' + esc(r.t) + '</span><small>' + esc(r.au || '') + (r.a ? ' \u00b7 ' + esc(r.a) : '') + '</small>'; } });
    if (window.PARIV) groups.push({ name:'Jain Kruti Parivarik Kosh', hi:'\u0915\u0943\u0924\u093f \u092a\u093e\u0930\u093f\u0935\u093e\u0930\u093f\u0915 \u0915\u094b\u0937', href:'product.html?id=jain-kruti-parivarik-kosh&q=', list:hits(window.PARIV, ['t','nm','au','w','l'], q),
      line:function(r){ return '<span class="dev">' + esc(r.t) + '</span><small>' + esc(r.au || '') + (r.w ? ' \u00b7 ' + esc(r.w) : '') + '</small>'; } });
    if (window.KOSH) groups.push({ name:'Arya Yug Vishay Kosh', hi:'\u0906\u0930\u094d\u092f\u092f\u0941\u0917 \u0935\u093f\u0937\u092f \u0915\u094b\u0936', href:'achaurya.html?q=', list:hits(window.KOSH, ['dev','en','vishay','fields','sub','tags','app','hi'], q),
      line:function(r){ return '<span class="dev">' + esc(r.dev) + '</span><small>' + esc(r.en || '') + ' \u00b7 ' + esc(vShown(r.vishay)) + ' \u00b7 ' + refsOf(r) + ' refs</small>'; } });

    /* v43: the sub-subjects of the printed Parts (books/names.js); a click carries the question to the Kosh, which finds them */
    if (window.KOSH_NAMES){
      var inK = {}; (window.KOSH || []).forEach(function(t){ inK[t.no] = 1; });
      groups.push({ name:'Arya Yug Vishay Kosh \u2014 printed Parts', hi:'\u0906\u0930\u094d\u092f\u092f\u0941\u0917 \u0935\u093f\u0937\u092f \u0915\u094b\u0936', href:'achaurya.html?q=',
        list:hits(window.KOSH_NAMES.k.filter(function(e){ return !inK[e.no]; }).map(function(e){ return { dev:e.d, no:e.no, vishay:e.vb, n:e.n }; }), ['dev','no','vishay'], q),
        line:function(r){ return '<span class="dev">' + esc(r.dev) + '</span><small>' + esc(r.no) + ' \u00b7 ' + esc(vShown(r.vishay)) + ' \u00b7 ' + refsOf(r) + ' refs</small>'; } });
    }
    /* v44.10 A7 (21 Nov 2026): spelling-tolerant search of the Kosh's sub-subject names and granth names (gg-find.js). The groups
       above are what they were. Added: sub-subjects whose name SOUNDS like the words typed (English letters find the Devanagari
       name) when the plain search found none; the granths cited in the Kosh (a group of spellings is ONE row); and, only when
       nothing at all was found, the names one or two letters away, under "Did you mean". */
    if (window.ggFind && FINDM){
      var plain = groups.reduce(function(a, g){ return a + g.list.length; }, 0);
      var koshPlain = groups.filter(function(g){ return g.name.indexOf('Arya Yug Vishay Kosh') === 0; }).reduce(function(a, g){ return a + g.list.length; }, 0);
      var VN = {}; ((window.KOSH_NAMES || {}).vishay || []).forEach(function(x){ VN[x.v] = x.show; });
      var gr = ggFind.rank(q, FINDM.rows), sr = koshPlain ? { hits:[], fuzzy:false } : ggFind.rank(q, FINDM.subs);
      var direct = plain > 0 || (gr.hits.length && !gr.fuzzy) || (sr.hits.length && !sr.fuzzy);
      if (sr.hits.length && (!sr.fuzzy || !direct)) groups.push({ name:'Arya Yug Vishay Kosh', hi:'आर्ययुग विषय कोश', dym:sr.fuzzy, href:'achaurya.html',
        list:sr.hits.map(function(h){ return { r:h.it }; }), hrefOf:function(r){ return 'achaurya.html?q=' + encodeURIComponent(r.d); },
        line:function(r){ return '<span class="dev">' + esc(r.d) + '</span><small>' + esc(r.no) + ' · ' + esc(vShown(VN[r.v] || '')) + ' · ' + refsOf(r) + ' refs</small>'; } });
      /* v44.11 A8: the group's own link (its heading and "See all N") opens Browse with the granth picker already holding the words typed (?gq=), so every matching granth is listed there */
      if (gr.hits.length && (!gr.fuzzy || !direct)) groups.push({ name:'Granths cited in the Kosh', hi:'ग्रंथ', dym:gr.fuzzy, href:'achaurya.html?gq=' + encodeURIComponent(q) + '#browse',
        list:gr.hits.map(function(h){ return { r:h.it }; }), hrefOf:function(r){ return 'achaurya.html?g=' + encodeURIComponent(r.name) + '#browse'; },
        line:function(r){ return '<span class="dev">' + esc(r.name) + '</span><small>' + (r.also.length ? '(also written: <span class="dev">' + esc(r.also.join(' · ')) + '</span>) · ' : '') + r.refs + ' refs</small>'; } });
    }
    function linkOf(g, r){ return g.hrefOf ? (r ? g.hrefOf(r) : g.href) : g.href + encodeURIComponent(q); }
    var total = groups.reduce(function(a, g){ return a + g.list.length; }, 0);
    out.hidden = false;
    if (!total){
      out.innerHTML = '<p class="omni-none">Nothing in the products matches \u201c' + esc(q) + '\u201d. Try a shorter word, or the Devanagari form.</p>';
      return;
    }
    out.innerHTML = '<p class="omni-sum">' + total + ' match' + (total === 1 ? '' : 'es') + ' across ' +
      groups.filter(function(g){ return g.list.length; }).length + ' product' + (groups.filter(function(g){ return g.list.length; }).length === 1 ? '' : 's') + '</p>' +
      '<div class="omni-groups">' + groups.filter(function(g){ return g.list.length; }).map(function(g){
        return '<div class="omni-g"><a class="omni-gh" href="' + linkOf(g) + '">' +
            '<b>' + esc(g.name) + '</b> <span class="dev">' + g.hi + '</span><i>' + g.list.length + '</i></a>' +
          (g.dym ? '<p class="omni-sum omni-dym">Did you mean:</p>' : '') +
          '<ul>' + g.list.slice(0, 3).map(function(x){
            return '<li><a href="' + linkOf(g, x.r) + '">' + g.line(x.r) + '</a></li>'; }).join('') + '</ul>' +
          (g.list.length > 3 ? '<a class="omni-more" href="' + linkOf(g) + '">See all ' + g.list.length + ' in ' + esc(g.name) + ' \u2192</a>' : '') +
        '</div>';
      }).join('') + '</div>';
  });
  return false;
};
document.addEventListener('click', function(e){ if (!e.target.closest('#omni')) out.hidden = true; });
box.addEventListener('input', function(){ if (!box.value.trim()) out.hidden = true; });
})();
