/* ===========================================================
   CHOOSE YOUR DOMAIN  —  home-fields.js  (home page)
   -----------------------------------------------------------
   The "One Kosh. Every discipline" section is the guide. Every
   pill is a link: it scrolls to the products and lights the
   product it belongs to with a gentle flicker, which stops the
   moment the pointer rests on the card. The moving tiles (in the
   hero, and in rows beneath the section) are drawn from
   home-data.js, so every subject of the Kosh is represented —
   not the theft subject alone.

   Where the flicker target comes from:
     #products?hl=<product-id>        (from a pill, or the menu)
   =========================================================== */
(function(){
var esc = function(t){ return String(t == null ? '' : t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };
var KOSH_ID = 'arya-yug-vishay-kosh';

/* ---------- pills ---------- */
var FIELDS = [
  { l:'Law', c:'coral' }, { l:'Criminology' }, { l:'Property rights' }, { l:'Intellectual property' },
  { l:'Business ethics' }, { l:'Tax & compliance' }, { l:'Psychology' }, { l:'Social ethics' },
  { l:'Environmental law' }, { l:'Philosophy' }, { l:'Indology' }
];
/* the four subjects of the Kosh, with how much of each is in the database today (restored in v38) */
var SUBJECTS = [
  { dev:'\u0905\u091a\u094c\u0930\u094d\u092f',                 latin:'Achaurya',           v:1 },
  { dev:'\u092a\u093e\u092a\u0938\u094d\u0925\u093e\u0928\u0915', latin:'Paap Sthanak',       v:2 },
  { dev:'\u0905\u0922\u093e\u0930\u0939 \u0939\u091c\u093e\u0930 \u0930\u0925', latin:'Adharah Hazar Rath', v:3 },
  /* v44.8 A4d (owner 20 Nov 2026): Vishay 4 is SHOWN as अनशन / Anashan and nothing longer. `dev` stays the name the data
     stores (it is the key of HOME_SUBJECTS in home-data.js); what the reader sees comes from ggVishayShow (gg-arrange.js). */
  { dev:'\u092e\u0930\u0923 \u090f\u0935\u0902 \u0938\u0902\u0932\u0947\u0916\u0928\u093e', latin:'Anashan', v:4 },
  /* v42 TEST: अनुयोग शैली = Part 2 of the printed books, loaded from its own file when opened (kosh-parts.js) */
  { dev:'अनुयोग शैली', latin:'Anuyog Shaili', v:5 },
  /* v43 TEST: अपरिग्रह = Part 3, अरिहंत = Parts 4, 5 and 6 (books/parts.js) */
  { dev:'अपरिग्रह', latin:'Aparigrah', v:6 },
  { dev:'अरिहंत', latin:'Arihant', v:7 }
];
/* the three directories beside the Kosh */
var DIRS = [
  { id:'aagam-suchi',               dev:'\u0906\u0917\u092e \u0938\u0942\u091a\u093f',       latin:'Aagam Suchi' },
  { id:'kruti-suchi',               dev:'\u0915\u0943\u0924\u093f \u0938\u0942\u091a\u093f', latin:'Kruti Suchi' },
  { id:'jain-kruti-parivarik-kosh', dev:'\u092a\u093e\u0930\u093f\u0935\u093e\u0930\u093f\u0915 \u0915\u094b\u0936', latin:'Parivarik Kosh' },
  /* v44.23: two products made of books */
  { id:'aagam-kalanidhan', dev:'\u0906\u0917\u092e \u0915\u0932\u093e\u0928\u093f\u0927\u093e\u0928', latin:'Aagam Kalanidhan' },
  { id:'', dev:'अन्य ग्रंथ', latin:'All the books' }   /* v44.31: every book has its own card on the Products page */
];
function vShown(n){ return window.ggVishayShow ? ggVishayShow(n) : n; }   /* v44.7 A4c: the Vishay name the reader sees */
function paintPills(){
  var host = document.getElementById('fieldPills'); if (!host) return;
  var HS = window.HOME_SUBJECTS || {};
  var fields = FIELDS.map(function(f){
    return '<a class="pill' + (f.c ? ' ' + f.c : '') + '" href="#products" data-hl="' + KOSH_ID + '" data-field="' + esc(f.l) + '">' + esc(f.l) + '</a>';
  }).join('');
  /* v44.7 A4c: the one Vishay order (GG_VISHAY_ORDER, gg-arrange.js): by number, अरिहंत (Vishay 7) last */
  var subjects = (window.ggVishaySort ? ggVishaySort(SUBJECTS) : SUBJECTS).map(function(s){
    var st = HS[s.dev] || {}, live = st.refs > 0;
    var line = live ? (st.n + ' sub-subjects \u00b7 ' + st.refs + ' references') : ((st.n ? st.n + ' sub-subjects \u00b7 ' : '') + 'references in preparation');
    return '<a class="pill pill-subj' + (live ? '' : ' pill-prep') + '" href="achaurya.html?v=' + s.v + '" title="' + esc(s.latin) + '"><span class="dev">' + esc(vShown(s.dev)) + '</span><small>' + esc(line) + '</small></a>';
  }).join('');
  var dirs = DIRS.map(function(d){
    return '<a class="pill pill-dir" href="' + (d.id ? 'product.html?id=' + d.id : '#products') + '"><span class="dev">' + esc(d.dev) + '</span>' + esc(d.latin) + '</a>';   /* v44.4 K1 */
  }).join('');
  host.innerHTML = fields + '<span class="pill-sep"></span>' + subjects + '<span class="pill-sep"></span>' + dirs;
  /* v39: the rows are long; show the first few of each and a "Show all" switch */
  var SHOW = { field:5, subj:2 };
  var kids = Array.prototype.slice.call(host.children), nf = 0, ns = 0, hidden = 0;
  kids.forEach(function(el){
    if (el.classList.contains('pill-sep') || el.classList.contains('pill-dir')) return;
    if (el.classList.contains('pill-subj')){ if (++ns > SHOW.subj){ el.classList.add('pill-more'); hidden++; } }
    else if (++nf > SHOW.field){ el.classList.add('pill-more'); hidden++; }
  });
  if (hidden){
    var tog = document.createElement('button'); tog.type = 'button'; tog.className = 'pill pill-toggle'; tog.setAttribute('aria-expanded', 'false');
    tog.textContent = 'Show all \u2193';   /* v40 (U1): no number */
    tog.onclick = function(){ var on = host.classList.toggle('fields-all'); tog.setAttribute('aria-expanded', on ? 'true' : 'false'); tog.textContent = on ? 'Show fewer \u2191' : 'Show all \u2193'; };
    var firstSep = host.querySelector('.pill-sep'); host.insertBefore(tog, firstSep);
  }
  /* the note beneath: what the three rows mean */
  if (!document.getElementById('fieldsNote')){
    var note = document.createElement('p'); note.className = 'fields-note'; note.id = 'fieldsNote';
    note.innerHTML = 'The first row is the Kosh\u2019s own classification \u2014 choose a field and the Kosh answers from that angle. ' +
      'The second row is its seven subjects, each with its sub-subjects and scriptural references in the database today. ' +
      'The last row opens the three directories that sit beside the Kosh.' +
      ' <span id="fieldsNoteK1">Aagam Kalanidhan and the institute’s other books stand at the end of that row.</span>';
    host.parentNode.insertBefore(note, host.nextSibling);
  }
}

/* ---------- moving tiles from every subject ---------- */
/* v43 Batch 2C: one uniform card per sub-subject, from all seven Vishays; each opens its sub-subject in Ask Kosh.
   The moving rows are decorative copies (aria-hidden), so the cards are not keyboard stops; every sub-subject is
   reachable from the search and the Kosh itself. */
/* v43 round 8: about one in four cards stands out (deep blue in light mode, light at night). The gaps between them are never
   the same twice running and are never a multiple of 3 (the hero has three columns), so no two stand out side by side, above each other, or in
   a rhythm a visitor would notice. The hero cards are for show only: plain boxes, not links. */
var ACC_GAPS = [4, 5, 7, 4, 5, 2, 7, 4, 5, 7, 2, 5];
function accentFlags(n, start, step){
  var f = [], pos = start, k = step || 0;
  while (pos < n){ f[pos] = true; pos += ACC_GAPS[k++ % ACC_GAPS.length]; }
  return f;
}
function tileHTML(t, acc, show){
  var href = 'achaurya.html?v=' + encodeURIComponent(t.v) + '&sel=' + encodeURIComponent(t.no) + '&qf=' + encodeURIComponent('What does the Kosh record under ' + t.dev + ' (' + t.no + ')?');
  var tag = show ? 'div' : 'a', at = show ? '' : ' tabindex="-1" href="' + href + '"';
  return '<' + tag + ' class="tile tile-sub' + (acc ? ' tile-accent' : '') + (show ? ' tile-show' : '') + '"' + at + ' data-v="' + esc(t.v) + '">' +
    '<span class="k-dev">' + esc(t.dev) + ' <span class="k-no">' + esc(t.no) + '</span></span>' +
    (t.en ? '<span class="k-en">' + esc(t.en) + '</span>' : '<span class="k-en k-vishay dev">' + esc(vShown(t.vishay)) + '</span>') +
    (t.text ? '<div class="sc-text dev">' + esc(t.text) + '</div>' : '') +
    (t.g ? '<span class="sc-ref">' + esc(t.g) + '</span>' : '') +
  '</' + tag + '>';
}
var PROD_TILE = '<div class="tile tile-kosh"><span class="k-dev">\u0906\u0930\u094d\u092f \u092f\u0941\u0917 \u0935\u093f\u0937\u092f \u0915\u094b\u0936</span>Arya Yug Vishay Kosh<small>AI-assisted \u00b7 every subject</small></div>';
function mixedTiles(){
  /* interleave subjects so no row or column is one subject only */
  var byV = {}; window.HOME_TILES.forEach(function(t){ (byV[t.vishay] = byV[t.vishay] || []).push(t); });
  var keys = Object.keys(byV), mixed = [], more = true;
  while (more){ more = false; keys.forEach(function(k){ if (byV[k].length){ mixed.push(byV[k].shift()); more = true; } }); }
  return mixed;
}
function paintRows(){
  var host = document.getElementById('fieldRows'); if (!host || !window.HOME_TILES) return;
  var mixed = mixedTiles();
  var half = Math.ceil(mixed.length / 2);
  var rows = [mixed.slice(0, half), mixed.slice(half)];
  host.innerHTML = rows.map(function(r, ri){
    var fl = accentFlags(r.length, 1 + ri * 2, ri * 5);
    return '<div class="row' + (ri % 2 ? ' rev' : '') + '" data-clone>' + r.map(function(t, i){ return tileHTML(t, fl[i], false); }).join('') + PROD_TILE + '</div>';
  }).join('');
  rowSpeedWhenSeen();
}
/* v40 (U2): the card rows under the tab moved at 115-122 px a second because v39 gave them about 60 cards
   each while the loop time stayed 70 s. Time now follows the row's width: 30 px a second. */
var ROW_PX_PER_SEC = 30;
function setRowSpeed(){
  var host = document.getElementById('fieldRows'); if (!host) return;
  host.querySelectorAll('.row').forEach(function(r){ var half = r.scrollWidth / 2; if (half) r.style.animationDuration = Math.round(half / ROW_PX_PER_SEC) + 's'; });
}
/* v44.77: the two rows stand below the first screen and hold about 130 tiles. Their width was measured the moment they were written and again
   after the page had loaded, which made the browser lay out the whole page, rows included, while it was starting. Now the rows are measured when
   they come near the screen (style.css lets the browser leave them alone until then: content-visibility), and again only after a resize. */
var rowsSeen = false;
function rowSpeedWhenSeen(){
  var host = document.getElementById('fieldRows'); if (!host) return;
  if (rowsSeen || !('IntersectionObserver' in window)){ setRowSpeed(); return; }
  var io = new IntersectionObserver(function(es){ if (es.some(function(e){ return e.isIntersecting; })){ rowsSeen = true; io.disconnect(); setRowSpeed(); } }, { rootMargin:'400px 0px' });
  io.observe(host);
}
(function(){ var t; window.addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(function(){ if (rowsSeen) setRowSpeed(); }, 250); }); })();
/* hero: three columns of tiles drifting up / down / up. Each column's content is written twice so the loop is seamless. */
function paintCollage(){
  var host = document.getElementById('heroCollage'); if (!host || !window.HOME_TILES) return;
  /* v39: the hero collage leads with sub-subjects that already carry scripture
     (text + granth), so the first thing a visitor reads is a reference, not a
     row of "references in preparation". Prepared-only subjects still appear,
     one in every four tiles, so every subject of the Kosh is represented. */
  var all = mixedTiles(), live = all.filter(function(t){ return t.refs && t.text; }), prep = all.filter(function(t){ return !(t.refs && t.text); });
  var mixed = [], li = 0, pi = 0;
  while (li < live.length || pi < prep.length){
    for (var k = 0; k < 3 && li < live.length; k++) mixed.push(live[li++]);
    if (pi < prep.length) mixed.push(prep[pi++]);
  }
  var cols = [[], [], []];
  var fl = accentFlags(mixed.length, 2, 3);
  /* the product card (in the third column, third place) is a deep card too: its neighbours in that column are not */
  var nb = [5, 8];
  nb.forEach(function(i){ fl[i] = false; });
  mixed.forEach(function(t, i){ cols[i % 3].push(tileHTML(t, fl[i], true)); });
  cols[2].splice(2, 0, PROD_TILE);
  host.innerHTML = cols.map(function(c){ var h = c.join(''); return '<div class="col">' + h + h + '</div>'; }).join('');
  setCollageSpeed();
}
/* v39.2: the scroll takes (distance / speed) seconds, so the pace is the same
   however many tiles a column holds. v39 raised the tiles per column from ~8 to
   20 while the duration stayed fixed, which made the cards run about 2.7x faster.
   Speeds below are the v37 pace the owner was happy with (px per second). */
var COLLAGE_PX_PER_SEC = [34, 30, 26];
function setCollageSpeed(){
  var host = document.getElementById('heroCollage'); if (!host) return;
  host.querySelectorAll('.col').forEach(function(col, i){
    var half = col.scrollHeight / 2; if (!half) return;
    col.style.animationDuration = Math.round(half / COLLAGE_PX_PER_SEC[i % 3]) + 's';
  });
}
(function(){ var t; window.addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(setCollageSpeed, 250); }); window.addEventListener('load', function(){ setTimeout(setCollageSpeed, 300); }); })();

/* ---------- flicker the product a pill (or the menu) points to ---------- */
function flicker(id){
  var grid = document.getElementById('productGrid'); if (!grid) return;
  var card = grid.querySelector('a.card[data-id="' + id + '"]');
  if (!card) return;
  grid.querySelectorAll('.card.flicker').forEach(function(c){ c.classList.remove('flicker'); });
  card.classList.add('flicker');
  var stop = function(){ card.classList.remove('flicker'); card.removeEventListener('mouseenter', stop); card.removeEventListener('focus', stop); card.removeEventListener('touchstart', stop); };
  card.addEventListener('mouseenter', stop); card.addEventListener('focus', stop); card.addEventListener('touchstart', stop, { passive:true });
  /* bring it into view on the rail */
  try { card.scrollIntoView({ behavior:'smooth', block:'nearest', inline:'center' }); } catch(e){}
}
document.addEventListener('click', function(e){
  var a = e.target.closest ? e.target.closest('a.pill[data-hl]') : null; if (!a) return;
  e.preventDefault();
  var id = a.getAttribute('data-hl');
  /* v31: the field chosen here becomes the Kosh's "Answer for" perspective */
  var fld = a.getAttribute('data-field'); if (fld){ try { localStorage.setItem('gg.persp', fld.toLowerCase()); } catch(err){} }
  try { history.replaceState(history.state, '', '#products'); } catch(err){}
  var sec = document.getElementById('products');
  if (sec) sec.scrollIntoView({ behavior:'smooth', block:'start' });
  setTimeout(function(){ flicker(id); }, 450);
});
/* arriving with ?hl= (from the menu's Guide, or a link) */
(function(){
  var hl = null; try { hl = new URLSearchParams(location.search).get('hl'); } catch(e){}
  if (hl) setTimeout(function(){ flicker(hl); }, 900);
})();

paintPills(); paintRows(); paintCollage();
window.homeFields = { flicker:flicker };
})();
