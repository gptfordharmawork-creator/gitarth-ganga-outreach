/* ===========================================================
   GITARTH GANGA — site behaviour
   You do not need to edit this file to add a product.
   Edit products.js instead.
   =========================================================== */

/* ---------- 1. Build one product card ---------- */
function cardHTML(p){
  var href = p.href || ('product?id=' + p.id);
  return '<a class="card" href="' + href + '" data-id="' + p.id + '">' +
           '<div class="strand" style="background:var(--' + p.strand + ')"></div>' +
           '<span class="dev">' + p.dev + '</span>' +
           '<h3>' + p.latin + '</h3>' +
           '<p>' + p.blurb + '</p>' +
           '<span class="tag">' + p.tag + '</span>' +
           '<span class="open">' + (p.open || 'Open product →') + '</span>' +   /* v44.4 K1: a product may name its own link */
         '</a>';
}

function esc(t){ return String(t == null ? '' : t)
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

/* ---------- 2. Homepage: fill the product grid ---------- */
var grid = document.getElementById('productGrid');
if (grid) {
  /* v44.31: one shelf after another; the 13 books of Volume 1 as smaller cards */
  grid.classList.remove('rail'); grid.classList.add('shelves');
  grid.innerHTML = SHELVES.map(function(s){ var L = PRODUCTS.filter(function(p){ return (p.shelf || '') === s[0]; });
    return '<section class="shelf' + (s[0] === 'volume' ? ' shelf-small' : L.length % 4 && L.length % 3 === 0 ? ' shelf-3' : '') + '"><h3 class="shelf-h"><span>' + s[1] + '</span> <small data-no-i18n>' + L.length + '</small></h3><div class="shelf-row">' + L.map(cardHTML).join('') + '</div></section>'; }).join('');
}


/* ===========================================================
   KOSH HUB (kosh.html) — one card per subject in the Kosh
   =========================================================== */
/* The seven subjects of the Kosh. `v` is the vishay number in the
   database where one exists; subjects whose references have not been
   scraped yet say so on the card rather than looking broken. */
var KOSH_SUBJECTS = [
  { id:1, dev:'अचौर्य',            latin:'Achaurya',           en:'Non-theft',                    v:1, strand:'coral'  },
  { id:2, dev:'१८ पाप स्थानक',      latin:'18 Paap Sthanak',    en:'The eighteen sources of sin',  v:2, strand:'royal'  },
  { id:3, dev:'१८००० शीलांग रथ',    latin:'18000 Shilang Rath', en:'The chariot of 18,000 virtues',v:3, strand:'green'  },
  { id:4, dev:'अनशन',              latin:'Anashan',            en:'Fasting and its discipline',   v:4, strand:'orange' },
  /* v44.7 A4c (owner 20 Nov 2026): the same order as every other list of Vishays - by number, अरिहंत (Vishay 7) last. `id` is
     only the place on this page ("Subject 5 of 7"); it now equals the Vishay number. No Vishay is renumbered (`v` is unchanged). */
  { id:5, dev:'अनुयोग शैली',        latin:'Anuyog Shaili',      en:'The fourfold expository method', v:5, strand:'green' },   /* v42: Part 2 */
  { id:6, dev:'अपरिग्रह',           latin:'Aparigrah',          en:'Non-possession',               v:6, strand:'royal' },   /* v43: Part 3 */
  { id:7, dev:'अरिहंत',            latin:'Arihant',            en:'The Arihanta',                 v:7, strand:'coral' },   /* v43: Parts 4, 5 and 6 */
  { id:8, dev:'जैन कृति पारिवारिक कोष', latin:'Jain Kruti Parivarik Kosh', en:'Family index of all Jain kṛtis',  v:'pk',  strand:'royal' }
];

var vGrid = document.getElementById('vishayGrid');
if (vGrid){
  var stats = {};
  if (typeof KOSH !== 'undefined'){
    KOSH.forEach(function(t){
      var x = stats[t.v] || (stats[t.v] = { subs:0, refs:0, name:t.vishay, fields:{} });
      x.subs++; x.refs += (t.sc ? t.sc.length : (t.scCount || 0));
      if (t.fields) x.fields[t.fields] = 1;
    });
  }
  var HUB_TAIL = '. Ask a research question and the answer quotes the scripture first.';
  vGrid.innerHTML = KOSH_SUBJECTS.map(function(s2){
    var st = s2.v ? stats[s2.v] : null;
    /* v42: a subject kept in its own file (kosh-parts.js), not loaded on this page: its counts from the registry */
    /* v43: counts from books/parts.js for every Vishay held in a book Part (Vishays 2-4 keep the website's names) */
    if ((!st || !st.refs) && s2.v && window.KOSH_PARTS && KOSH_PARTS[s2.v]){
      st = { subs:KOSH_PARTS[s2.v].subs, refs:KOSH_PARTS[s2.v].refs,
             name:(st && st.name) || KOSH_PARTS[s2.v].name || s2.dev, fields:(st && st.fields) || {} };
    }
    /* Parivarik Kosh is a separate directory, not a Kosh vishay */
    var isPK = s2.v === 'pk';
    var live = st && st.refs > 0;
    var body, counts = '';
    if (isPK){
      body = '2,046 kṛtis across 315 named works. Covers all Jain literature — Āgamic, commentarial, devotional — with type, author, date, extent and publication number. Search by work name, author, type or alternative title.';
    } else if (live){
      /* v44.9 A6 (21 Nov 2026): no typed granth number any more (v42 typed one for Vishay 1 only). Every live card first says
         "N sub-subjects · M scriptural references"; "· N granth" is added from the search index when it arrives (below). */
      body = st.subs + ' sub-subjects \u00b7 ' + st.refs + ' scriptural references' + HUB_TAIL;
      counts = ' data-gg-v="' + s2.v + '" data-gg-c="' + st.subs + '|' + st.refs + '"';
    } else if (st){
      body = st.subs + ' sub-subjects are classified. The scriptural references for this ' +
             'subject are still being entered.';
    } else {
      body = 'Classification for this subject is in preparation at the institute.';
    }
    /* v44.7 A4c: the stored name is shown through the one display-name override (gg-arrange.js) */
    var stName = (st && st.name) ? (window.ggVishayShow ? ggVishayShow(st.name) : st.name) : '';
    var koshName = (stName && stName !== s2.dev)
      ? '<span class="v-alias">recorded in the Kosh as ' + esc(stName) + '</span>' : '';
    var href = isPK ? 'product?id=jain-kruti-parivarik-kosh' : (st ? ('achaurya?v=' + s2.v) : '');
    var tag = isPK ? 'Structured directory \u00b7 2,046 kṛtis'
            : live ? 'AI-assisted \u00b7 references live'
            : st   ? 'Sub-subjects listed \u00b7 references in preparation'
                   : 'In preparation';
    var inner =
      '<span class="strand ' + s2.strand + '"></span>' +
      '<span class="v-no">' + (isPK ? 'Directory' : 'Subject ' + s2.id + ' of 7') + '</span>' +   /* v44.14 F12 */
      '<span class="dev">' + esc(s2.dev) + '</span>' +
      '<span class="latin">' + esc(s2.latin) + '</span>' +
      '<span class="v-en">' + esc(s2.en) + '</span>' +
      koshName +
      '<p' + counts + '>' + body + '</p>' +
      '<span class="tag' + (live ? '' : ' tag-soft') + '">' + tag + '</span>' +
      (href ? '<span class="card-go">Open workspace \u2192</span>'
            : '<span class="card-go card-go-off">Not yet open</span>');
    return href
      ? '<a class="card vishay-card" href="' + href + '">' + inner + '</a>'
      : '<div class="card vishay-card is-soon">' + inner + '</div>';
  }).join('');
  /* v44.9 A6: "N granth" on each live card, from the search index (search-index.js through ggIndex, gg-arrange.js): the number of
     granth names exactly as stored, nothing grouped or merged. The sub-subject and reference numbers are the ones already shown. */
  if (window.ggIndex) ggIndex().then(function(ix){
    if (!ix) return;
    [].forEach.call(vGrid.querySelectorAll('p[data-gg-v]'), function(p){
      var x = ix.vishay[p.getAttribute('data-gg-v')], c = (p.getAttribute('data-gg-c') || '').split('|');
      if (!x || !x.granth || c.length !== 2) return;
      p.textContent = c[0] + ' sub-subjects \u00b7 ' + c[1] + ' scriptural references \u00b7 ' + ggGranthLine(x.granth) + HUB_TAIL;
    });
  });
  var ag2 = document.getElementById('alsoGrid');
  if (ag2) ag2.innerHTML = ggRelated({ id:'arya-yug-vishay-kosh' }).map(cardHTML).join('');
}

/* ---------- 3. Product page: read ?id= and fill the page ---------- */
/* Declared before the block below, which calls krutiSearch() straight away. */
var KFILTER = { agam:'all', type:'all', lang:'all' };
/* v32: searches tolerate Roman spellings of Devanagari (jina = जिन) */
function looseHit(hay, term){ return (window.ggMatch ? ggMatch.has(hay, term) : String(hay).toLowerCase().indexOf(term) > -1); }
function dymHTML(term, names, fn){ return window.ggMatch ? ggMatch.chips(term, names, "document.getElementById('q').value='%s';" + fn + "()", 6) : ''; }
var KPAGE = 0, KPER = 10, KHITS = [];
var AFILTER = { agam:'all', pub:'all', script:'all' };
var APAGE = 0, APER = 10, AHITS = [];
var NL_YEAR = { from:null, to:null };
var PFILTER = { type:'all', lang:'all', complete:'all' };
var PPAGE = 0, PPER = 10, PHITS = [];

var pTitle = document.getElementById('pTitle');
var DATASET = null;                  /* set when a product has real data */

/* ===========================================================
   SOURCE-NOTE DISPLAY LAYER  —  shared by every product
   -----------------------------------------------------------
   The printed catalogues carry the cataloguer's own annotation in
   capitals, e.g. "(TEXT WITH GUJARATI TRANSLATION)". Every product
   shows that as a proper English line with a small Hindi line beside
   it, and strips the raw annotation out of the displayed title.

   THESE TWO TABLES MUST STAY ABOVE THE PAGE-INIT BLOCK BELOW.
   That block paints the result list immediately on load. `var`
   hoists the declaration but not the assignment, so when these
   tables sat further down the file translationNote() read a
   property of `undefined`, threw a TypeError inside paintAagam(),
   and aborted the whole init block — the Aagam Suchi rendered
   nothing at all. Keep them here.
   =========================================================== */
var XLATE_LANG_EN = { GUJARATI:'Gujarati', GUJRATI:'Gujarati', HINDI:'Hindi',
  ENGLISH:'English', SANSKRIT:'Sanskrit', MARATHI:'Marathi', PRAKRIT:'Prakrit',
  RAJASTHANI:'Rajasthani', MARWARI:'Marwari', GERMAN:'German', FRENCH:'French' };
var XLATE_LANG_HI = { GUJARATI:'\u0917\u0941\u091c\u0930\u093e\u0924\u0940', GUJRATI:'\u0917\u0941\u091c\u0930\u093e\u0924\u0940',
  HINDI:'\u0939\u093f\u0928\u094d\u0926\u0940', ENGLISH:'\u0905\u0902\u0917\u094d\u0930\u0947\u091c\u093c\u0940',
  SANSKRIT:'\u0938\u0902\u0938\u094d\u0915\u0943\u0924', MARATHI:'\u092e\u0930\u093e\u0920\u0940',
  PRAKRIT:'\u092a\u094d\u0930\u093e\u0915\u0943\u0924', RAJASTHANI:'\u0930\u093e\u091c\u0938\u094d\u0925\u093e\u0928\u0940',
  MARWARI:'\u092e\u093e\u0930\u0935\u093e\u0921\u093c\u0940', GERMAN:'\u091c\u0930\u094d\u092e\u0928', FRENCH:'\u092b\u094d\u0930\u0947\u0902\u091a' };

/* Short English for the shorthand the source volumes use. */
var ABBR_EN = {
  '\u0917\u094d\u0930\u0902.':'grantha',            /* ग्रं.  */
  '\u0936\u094d\u0930\u0941.':'shrutaskandha',      /* श्रु.  */
  '\u0905\u0927\u093f.':'adhikara',                  /* अधि.  */
  '\u091a\u0942.':'chulika',                          /* चू.   */
  '\u0909.':'uddeshaka',                               /* उ.    */
  '\u0938\u0902\u092a\u093e.':'ed.',                /* संपा. */
  '\u0938\u0902\u0936\u094b.':'researcher',         /* संशो. */
  '\u0938\u0902\u0915.':'compiler',                  /* संक.  */
  '\u091a\u093f\u0924\u094d\u0930.':'illustrator',  /* चित्र.*/
  '\u0905\u0928\u0941.':'translation',               /* अनु.  */
  '\u0935\u093f\u0935\u0947.':'exposition',         /* विवे. */
  '\u092d\u093e\u0937\u093e\u0902.':'translation',  /* भाषां.*/
  '\u092c\u093e.\u092c\u094b.':'Balavabodha',        /* बा.बो.*/
  '\u0905\u092a\u094d\u0930\u0926\u0930\u094d\u0936\u093f\u0924':'not stated in the source',
  '\u0917\u094d\u0930\u0902\u0925\u092e\u093e\u0932\u093e':'Granthamala',
  '\u092a\u094d\u0930\u0936\u0938\u094d\u0924\u093f':'colophon verses',
  '\u0938\u0939':'with',                              /* सह  */
  '\u0915\u0943\u0924':'by'                          /* कृत */
};
var ABBR_EN_KEYS = Object.keys(ABBR_EN).sort(function(a, b){ return b.length - a.length; });

/* Kind-of-work terms for the "In English" line (see englishGloss below).
   Hoisted here with the other tables: the init block paints on load. */
var GLOSS_KIND = ['\u092e\u0942\u0932','\u0928\u093f\u0930\u094d\u092f\u0941\u0915\u094d\u0924\u093f','\u091a\u0942\u0930\u094d\u0923\u093f',
  '\u091f\u0940\u0915\u093e','\u092d\u093e\u0937\u094d\u092f','\u092c\u093e\u0932\u093e\u0935\u092c\u094b\u0927','\u0938\u091c\u094d\u091d\u093e\u092f',
  '\u091b\u093e\u092f\u093e','\u0905\u0935\u091a\u0942\u0930\u093f','\u0926\u0940\u092a\u093f\u0915\u093e','\u0935\u0943\u0924\u094d\u0924\u093f',
  '\u0905\u0928\u0941\u0935\u093e\u0926','\u0935\u093f\u0935\u0947\u091a\u0928','\u0936\u092c\u094d\u0926\u093e\u0930\u094d\u0925','\u0938\u093e\u0930\u093e\u0902\u0936',
  '\u0936\u094b\u0927\u0917\u094d\u0930\u0902\u0925','\u0938\u094d\u0935\u094b\u092a\u091c\u094d\u091e','\u091f\u093f\u092a\u094d\u092a\u0923',
  '\u092a\u094d\u0930\u0935\u091a\u0928','\u0905\u0902\u0936\u0938\u0902\u0917\u094d\u0930\u0939','\u092d\u093e\u0937\u093e\u0902\u0924\u0930','\u092d\u093e\u0937\u093e\u0928\u094d\u0924\u0930'];



/* The block that fills this page runs at the very END of this file — see
   "PRODUCT PAGE INIT" below. It paints the result list immediately, so it
   must not execute until every lookup table in this file has been assigned.
   Keeping it here once cost the Aagam Suchi its entire result list. */



/* ===========================================================
   AAGAM SUCHI — real search over the published editions
   =========================================================== */
function buildAagamFilters(){
  var box = document.querySelector('.search-box');
  if (!box || document.getElementById('aAgam')) return;
  var d = document.createElement('div');
  d.className = 'filters filters-3';
  d.innerHTML =
    '<select id="aAgam" onchange="AFILTER.agam=this.value;aagamSearch()" aria-label="Agam sutra">' +
      '<option value="all">All ' + AAGAM_AGAMS.length + ' Agam sutras</option>' +
      AAGAM_AGAMS.map(function(a){
        return '<option value="' + a.s + '">' + a.s + '. ' + esc(a.name) + ' (' + a.c + ')</option>'; }).join('') +
    '</select>' +
    '<select id="aPub" onchange="AFILTER.pub=this.value;aagamSearch()" aria-label="Publisher">' +
      '<option value="all">All publishers</option>' +
      AAGAM_PUBS.map(function(p){
        return '<option value="' + esc(p[0]) + '">' + esc(p[0]) + ' (' + p[1] + ')</option>'; }).join('') +
    '</select>' +
    '<select id="aEra" onchange="AFILTER.script=this.value;aagamSearch()" aria-label="Period">' +
      '<option value="all">Any period</option>' +
      '<option value="pre1950">Before V.S. 1950</option>' +
      '<option value="1950-2010">V.S. 1950 \u2013 2010</option>' +
      '<option value="post2010">V.S. 2010 onwards</option>' +
    '</select>';
  box.appendChild(d);
  var c = document.createElement('p');
  c.className = 'search-hint'; c.id = 'aCount';
  box.appendChild(c);
}

function aagamSearch(){
  var term = (document.getElementById('q').value || '').trim().toLowerCase();
  AHITS = AAGAM.filter(function(p){
    if (AFILTER.agam !== 'all' && String(p.as) !== AFILTER.agam) return false;
    if (AFILTER.pub !== 'all' && p.pu.indexOf(AFILTER.pub) === -1) return false;
    if (NL_YEAR.from && !(p.y && p.y >= NL_YEAR.from)) return false;
    if (NL_YEAR.to   && !(p.y && p.y <= NL_YEAR.to))   return false;
    if (AFILTER.script !== 'all'){
      var y = p.y || 0;
      if (AFILTER.script === 'pre1950' && !(y && y < 1950)) return false;
      if (AFILTER.script === '1950-2010' && !(y >= 1950 && y <= 2010)) return false;
      if (AFILTER.script === 'post2010' && !(y > 2010)) return false;
    }
    if (!term) return true;
    return looseHit(p.n + ' ' + p.a + ' ' + p.nm + ' ' + p.pu + ' ' + p.ed + ' ' + (p.y || ''), term);
  });
  APAGE = 0; paintAagam();
}

function paintAagam(){
  var box = document.getElementById('results'), cnt = document.getElementById('aCount');
  if (cnt) cnt.textContent = AHITS.length
    ? AHITS.length + ' published editions found \u00b7 showing ' + Math.min(AHITS.length, (APAGE + 1) * APER)
    : 'Nothing matches those filters.';
  if (!AHITS.length){
    var term0 = (document.getElementById('q').value || '').trim();
    box.innerHTML = '<div class="result"><div class="r-ref">No edition matches</div>' +
      '<div class="r-snip">Try a different Agam, publisher or period.</div>' +
      (term0 ? dymHTML(term0, AAGAM.map(function(p){ return p.nm; }).concat(AAGAM.map(function(p){ return p.a; })), 'aagamSearch') : '') + '</div>';
    return;
  }
  box.innerHTML = AHITS.slice(0, (APAGE + 1) * APER).map(function(p){
    var titleDev = cleanName(p.nm);
    var roman = iastTitle(titleDev);
    var meaning = englishGloss(titleDev);
    var sp = splitPublisher(p.pu);
    var ce = p.y ? vsToCE(p.y) : null;
    var scrEn = romanExpand(p.a) +
      (p.y ? ' \u00b7 V.S. ' + p.y + (ce ? ' (' + ce + ' CE)' : '') : '') +
      (p.e ? ' \u00b7 ' + readableEdition(p.e) : '');
    var scrHi = p.a + (p.y ? ' \u00b7 \u0935\u093f.\u0938\u0902. ' + p.y : '');
    var pubEn = shorten(romanExpand(sp.name) || 'Publisher not recorded', 90) +
      (sp.series ? ' \u00b7 series: ' + romanExpand(sp.series) : '') +
      (p.pg ? ' \u00b7 ' + p.pg + ' pp' : '') + (p.sz ? ' \u00b7 size ' + p.sz : '');
    var headHi = /[\u0900-\u097F]/.test(titleDev) ? titleDev : hindiTitle(titleDev, aagamDev(p));
    return '<button class="result result-btn" onclick="openAagam(' + p.n + ')">' +
      '<div class="r-head"><span class="r-title">' + esc(roman || titleDev) + '</span>' +
        (headHi ? '<span class="r-title-hi dev">' + esc(headHi) + '</span>' : '') +
        '<span class="r-no">#' + p.n + '</span></div>' +
      (meaning ? '<p class="r-en"><span class="r-lbl">In English</span>' + esc(meaning) + '</p>' : '') +
      '<div class="r-src"><span class="r-lbl">Scripture</span>' + biling(scrEn, scrHi) + '</div>' +
      '<div class="r-snip"><span class="r-lbl">Publication</span>' +
        biling(pubEn, shorten(sp.name, 60)) + '</div>' +
    '</button>';
  }).join('');
  if ((APAGE + 1) * APER < AHITS.length){
    box.innerHTML += '<button class="btn btn-ghost btn-center k-more" onclick="APAGE++;paintAagam()">' +
      'Show more (' + (AHITS.length - (APAGE + 1) * APER) + ' remaining)</button>';
  }
}

/* the source keeps the contents note in { } and the roman title in [ ] —
   two records also carry a cataloguer's raw English annotation in ( ),
   e.g. "(TEXT WITH GUJARATI TRANSLATION)". That's metadata, not part of
   the title, so it's stripped here and re-surfaced via translationNote(). */
function cleanName(nm){
  var s = String(nm || '').replace(/\(TEXT WITH[^)]*TRANSLATION\)/gi, '');
  return s.replace(/\{[^}]*\}/g, '').replace(/\[[^\]]*\]/g, '')
    .replace(/\s{2,}/g, ' ').trim() || String(nm || '').slice(0, 80);
}
/* XLATE_LANG_EN / XLATE_LANG_HI are declared near the top of this file,
   above the page-init block — see the note there before moving them. */

/* Turns the raw "(TEXT WITH <LANG> TRANSLATION)" cataloguer note into a
   properly-cased English line plus a small Hindi line for display. The
   raw note itself is never shown; cleanTitle() strips it from the title. */
function translationNote(nm){
  var m = String(nm || '').match(/\(TEXT\s+WITH\s+([A-Z]+)\s+TRANSLATION\)/i);
  if (!m) return null;
  var key = m[1].toUpperCase();
  var EN = XLATE_LANG_EN || {}, HI = XLATE_LANG_HI || {};
  var en = EN[key] || (key.charAt(0) + key.slice(1).toLowerCase());
  var hi = HI[key] || '';
  return { en: 'Text with ' + en + ' translation',
           hi: hi ? (hi + ' \u0905\u0928\u0941\u0935\u093e\u0926 \u0938\u0939\u093f\u0924 \u092a\u093e\u0920') : '' };
}

/* Strip the cataloguer's translation annotation out of any displayed
   title. Used by every product, so no product ever prints the raw note. */
function cleanTitle(t){
  return String(t || '').replace(/\(TEXT\s+WITH[^)]*TRANSLATION\)/gi, '')
    .replace(/\s{2,}/g, ' ').trim() || String(t || '').trim();
}

/* The cataloguer's "(TEXT WITH <LANG> TRANSLATION)" note is no longer printed
   on any product — cleanTitle() strips it from the title and nothing replaces
   it. translationNote() is kept only so the AI payload builders can still see
   what the source said. These two return nothing by design; leaving them in
   place keeps every call site working. */
function xlateResultHTML(){ return ''; }
function xlateRecordHTML(){ return ''; }

/* ---------- English-first field rendering, Hindi small alongside ----------
   Every product shows each Devanagari field in English first, with the
   original in a small Hindi line beside it. The English is mechanical:
   transliteration plus the catalogue's own abbreviations put into short
   English from the glossary in suchi.js. No bibliographic fact is inferred,
   generated or reworded — publishers, years, editors and page counts are
   printed exactly as the parsed catalogue holds them. */
function biling(en, hi, cls){
  var e = esc(en || '');
  var h = String(hi == null ? '' : hi).trim();
  /* Nothing to show unless the source side is actually in Devanagari. Without
     this test a Latin publisher such as "F. A. Brockhaus" was printed twice —
     once as the English reading and again as its own Hindi line. */
  if (!h || h === String(en || '').trim() || !/[\u0900-\u097F]/.test(h)) return e;
  return e + '<span class="' + (cls || 'r-hi-sm') + '">' + esc(h) + '</span>';
}

/* ---------- The Hindi reading of a title ----------
   About 50 catalogue entries print their title only in Roman, e.g.
   "ACARANGA SUTRA (ERSTER SRUTASKANDHA)". Those get the Devanagari the
   source itself records for that entry — the contents note, or failing that
   the Agama's own name. Transliterating the Roman back into Devanagari was
   tried and dropped: with no diacritics in the source it turned English
   words into nonsense ("Studies In The" -> \u0938\u094d\u0924\u0941\u0926\u093f\u090f\u0938\u094d).
   Where the title is already Devanagari it is shown in full above the row,
   so nothing is repeated here. ---------- */

/* The Devanagari an Aagam entry records for itself: the contents note first
   (what is actually bound in the volume), then the Agama's own name. */
function aagamDev(p){
  var c = describeContents(p.nm);
  var base = c && /[\u0900-\u097F]/.test(c.base) ? c.base : '';
  return base || p.a || '';
}
function hindiTitle(dev, fallbackDev){
  if (/[\u0900-\u097F]/.test(String(dev || ''))) return '';
  var f = String(fallbackDev || '').trim();
  return /[\u0900-\u097F]/.test(f) ? f : '';
}

/* ABBR_EN / ABBR_EN_KEYS are declared near the top of this file, above the
   page-init block, for the same reason as the language tables — the init
   block paints immediately and romanExpand() reads them. */

/* A shorthand is only substituted when it stands on its own — bounded by a
   space, a punctuation mark or the edge of the string. Without that test
   सूत्र inside आलोचारांगसूत्र would be pulled out of the middle of a
   scripture's own name. Anything not in the table is transliterated. */
function romanExpand(dev){
  var s = String(dev || '');
  if (!s) return '';
  var BOUND = ' \t\n(){}[],;:/\u2014\u2013-';
  ABBR_EN_KEYS.forEach(function(k){
    var at = s.indexOf(k), out = '', from = 0;
    while (at > -1){
      var before = at === 0 ? ' ' : s.charAt(at - 1);
      var afterI = at + k.length;
      var after  = afterI >= s.length ? ' ' : s.charAt(afterI);
      var solo = BOUND.indexOf(before) > -1 && (BOUND.indexOf(after) > -1 || after === '.');
      out += s.slice(from, at) + (solo ? '\u0000' + ABBR_EN[k] + '\u0000' : k);
      from = afterI;
      at = s.indexOf(k, from);
    }
    s = out + s.slice(from);
  });
  s = s.split('\u0000').map(function(part, i){
    if (i % 2) return part;                                   /* already English */
    return /[\u0900-\u097F]/.test(part) ? iastTitle(part) : part;  /* leave Latin alone */
  }).join(' ');
  return s.replace(/\s{2,}/g, ' ')
          .replace(/\s+([,.;:)\]])/g, '$1')
          .replace(/\s+-\s*/g, ' \u2014 ')
          .trim();
}

/* What the title actually is, in English. Only the kind-of-work terms are
   listed — script, language and structural shorthand are left to the record
   view, so the card stays readable. Every phrase comes from GLOSS in suchi.js. */
function englishGloss(dev){
  if (typeof expandTerms !== 'function') return '';
  var seen = {};
  return expandTerms(dev).terms.filter(function(t){
    if (GLOSS_KIND.indexOf(t.full) === -1) return false;
    if (seen[t.en]) return false;
    seen[t.en] = 1; return true;
  }).map(function(t){ return t.en; }).join(' \u00b7 ');
}

/* recField() escapes its value; this one takes ready-made bilingual markup. */
function recFieldHTML(label, html){
  return '<div class="rec-f"><span>' + label + '</span><b>' + html + '</b></div>';
}
function contentsOf(nm){
  var m = String(nm || '').match(/\{([^}\d][^}]*)\}/);
  return m ? m[1].trim() : '';
}
function shorten(t, n){ t = String(t || ''); return t.length > n ? t.slice(0, n - 1) + '\u2026' : t; }

function openAagam(no){
  var p = pubById(no);
  if (!p) return;
  SUCHI_CUR = { rec:p, kind:'aagam' };
  var sp = splitPublisher(p.pu);
  var c = describeContents(p.nm);
  var kr = (p.kr || []);
  var title = cleanName(p.nm);

  document.getElementById('aagamBody').innerHTML =
    '<p class="mini-label">' + esc(p.a || '') + (p.as ? ' \u00b7 Agam sutra ' + p.as : '') +
      ' \u00b7 Publication #' + p.n + '</p>' +

    '<h3 class="rec-title">' + esc(iastTitle(title)) +
      (/[\u0900-\u097F]/.test(title) ? '<span class="rec-title-hi dev">' + esc(title) + '</span>' : '') + '</h3>' +
    (hindiTitle(title, aagamDev(p))
      ? '<p class="rec-roman">' + biling('', hindiTitle(title, aagamDev(p)), 'rec-hi-sm') + '</p>' : '') +
    (englishGloss(title) ? '<p class="rec-en">' + esc(englishGloss(title)) + '</p>' : '') +

    (c ? '<div class="rec-block">' +
        '<span class="mini-label">What is bound in this volume</span>' +
        '<p class="rec-base">' + biling(romanExpand(c.base), c.base, 'rec-hi-sm') +
          (c.items.length ? ', together with:' : '') + '</p>' +
        (c.items.length ? '<ul class="rec-list">' + c.items.map(function(x){
            return '<li>' + biling(romanExpand(x), x, 'rec-hi-sm') + '</li>'; }).join('') + '</ul>' : '') +
      '</div>' : '') +

    '<div class="rec-grid">' +
      recFieldHTML('Publisher', biling(romanExpand(sp.name) || 'not stated in the source',
                                       sp.name, 'rec-hi-sm')) +
      recFieldHTML('Series',    sp.series ? biling(romanExpand(sp.series), sp.series, 'rec-hi-sm')
                                          : 'not part of a series') +
      recFieldHTML('Editor / researcher', biling(romanExpand(orNotStated(p.ed)),
                                       p.ed && p.ed !== '\u0905\u092a\u094d\u0930\u0926\u0930\u094d\u0936\u093f\u0924' ? p.ed : '', 'rec-hi-sm')) +
      recField('Year',      readableYear(p.y)) +
      recField('Edition',   readableEdition(p.e)) +
      recField('Extent',    (p.pg ? p.pg + ' pages' : 'not stated in the source') +
                            (p.sz ? '  \u00b7  format code ' + p.sz : '')) +
    '</div>' +

    (c && c.gloss.length ? '<div class="rec-block">' +
        '<span class="mini-label">What the shorthand means</span>' +
        '<ul class="rec-gloss">' + c.gloss.map(function(t){
          return '<li><b>' + esc(t.ab) + '</b> \u2014 ' + esc(t.full) + ' \u00b7 ' + esc(t.en) + '</li>'; }).join('') +
        '</ul></div>' : '') +

    '<div class="rec-block">' +
      '<span class="mini-label">Works printed in this volume (' + kr.length + ')</span>' +
      (kr.length
        ? '<ul class="rec-links">' + kr.slice(0, 40).map(function(x){
            var lbl = krutiLabel(x);
            return '<li>' + (krutiById(x)
              ? '<button class="xref" onclick="jumpToKruti(' + x + ')">' + esc(lbl) + '</button>'
              : esc(lbl)) + '</li>'; }).join('') +
          (kr.length > 40 ? '<li class="rec-more">and ' + (kr.length - 40) + ' more</li>' : '') +
          '</ul>'
        : '<p class="rec-none">No work cross-reference is recorded for this volume.</p>') +
    '</div>' +

    suchiAiPanel('aagam');

  openModal('aagamModal');
}

/* ===========================================================
   THE AI PANEL — the same in both records
   =========================================================== */
var SUCHI_CUR = null;

/* One honest message wherever the AI cannot answer for lack of a key. */
function aiKeyHelp(){
  var local = (location.hostname === 'localhost' || location.hostname === '127.0.0.1');
  return local
    ? 'AI is not connected yet: put your OpenRouter key in a file named openrouter.key ' +
      'next to server.py, then restart START SERVER.bat. The record above is unaffected.'
    : 'The AI assistant is not available just now. The record above is unaffected.';   /* v44.14 F3: a visitor never reads set-up instructions */
}


function suchiAiPanel(kind){
  return '<div class="ai-panel">' +
      '<div class="ai-panel-head">' +
        '<span class="mini-label">Help reading this record</span>' +
        '<div class="ai-btns">' +
          '<button class="btn btn-ghost btn-sm" onclick="runExplain()">Explain in plain English</button>' +
          '<button class="btn btn-ghost btn-sm" data-ai="translate" onclick="runTranslate(\'en\')">English</button>' +
          '<button class="btn btn-ghost btn-sm" data-ai="translate" onclick="runTranslate(\'hi\')">हिन्दी</button>' +
        '</div>' +
      '</div>' +
      '<div class="ai-out" id="aiOut" hidden></div>' +
      '<p class="ai-note-foot">The fields above come from the institute\'s printed catalogue. ' +
        'Anything produced here is an explanation of those fields, marked as such.</p>' +
    '</div>';
}

function aiOutBox(){ return document.querySelector('.modal-backdrop.open .ai-out') || document.getElementById('aiOut'); }

async function runExplain(){
  if (!SUCHI_CUR) return;
  var box = aiOutBox(); box.hidden = false;
  box.innerHTML = '<p class="ai-wait">Reading the record\u2026</p>';
  try {
    var t = await explainRecord(SUCHI_CUR.rec, SUCHI_CUR.kind);
    box.innerHTML = '<div class="ai-block"><span class="ai-tag">AI note \u00b7 explanation of the fields above</span>' +
      '<p>' + esc(t) + '</p></div>';
  } catch (e) {
    box.innerHTML = '<p class="ai-wait">' + (e.message === 'nokey'
      ? aiKeyHelp()
      : 'The explanation engine did not answer just now \u2014 try once more. The record above is unaffected.') + '</p>';
  }
}

async function runTranslate(lang){
  if (!SUCHI_CUR) return;
  var box = aiOutBox(); box.hidden = false;
  box.innerHTML = '<p class="ai-wait">Translating\u2026</p>';
  var r = SUCHI_CUR.rec, payload;
  if (SUCHI_CUR.kind === 'aagam'){
    var c = describeContents(r.nm);
    payload = { title: cleanName(r.nm), contents: c ? c.raw : '', publisher: splitPublisher(r.pu).name, editor: r.ed || '' };
  } else {
    payload = { kind_of_work: r.t || '', author: r.au || '', date: r.d || '',
                extent: r.sz || '', opening_and_closing_words: r.o || '' };
  }
  try {
    var out = await translateRecord(payload, lang);
    var rows = Object.keys(out).map(function(k){
      var label = k.replace(/_/g, ' ');
      return '<div class="rec-f"><span>' + esc(label) + '</span><b>' + esc(out[k]) + '</b></div>';
    }).join('');
    box.innerHTML = '<div class="ai-block"><span class="ai-tag">AI translation \u00b7 ' +
      esc(SUCHI_LANG_NAME[lang] || lang) + '</span><div class="rec-grid">' + rows + '</div></div>';
  } catch (e) {
    box.innerHTML = '<p class="ai-wait">' + (e.message === 'nokey'
      ? aiKeyHelp()
      : 'The translation engine did not answer just now \u2014 try once more. The record above is unaffected.') + '</p>';
  }
}

/* jump from one directory to the other */
function jumpToKruti(no){
  if (typeof KRUTI === 'undefined') return;
  closeModal('aagamModal');
  if (DATASET === 'kruti'){ openKruti(no); return; }
  location.href = 'product?id=kruti-suchi&open=' + no;
}
function jumpToPub(no){
  if (typeof AAGAM === 'undefined') return;
  closeModal('krutiModal');
  if (DATASET === 'aagam'){ openAagam(no); return; }
  location.href = 'product?id=aagam-suchi&open=' + no;
}

/* ===========================================================
   KRUTI SUCHI — real search over the parsed catalogue
   =========================================================== */
function buildKrutiFilters(){
  var box = document.querySelector('.search-box');
  if (!box || document.getElementById('kAgam')) return;
  var types = [], langs = [];
  KRUTI.forEach(function(k){
    if (k.t && types.indexOf(k.t) === -1) types.push(k.t);
    (k.l || []).forEach(function(l){ if (langs.indexOf(l) === -1) langs.push(l); });
  });
  types.sort(); langs.sort();
  var d = document.createElement('div');
  d.className = 'filters filters-3';
  d.innerHTML =
    '<select id="kAgam" onchange="KFILTER.agam=this.value;KPAGE=0;krutiSearch()" aria-label="Agam sutra">' +
      '<option value="all">All ' + KRUTI_AGAMS.length + ' Agam sutras</option>' +
      KRUTI_AGAMS.map(function(a){
        return '<option value="' + a.s + '">' + a.s + '. ' + a.name + ' (' + a.c + ')</option>'; }).join('') +
    '</select>' +
    '<select id="kType" onchange="KFILTER.type=this.value;KPAGE=0;krutiSearch()" aria-label="Kruti type">' +
      '<option value="all">All kruti types</option>' +
      types.map(function(t){ return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('') +
    '</select>' +
    '<select id="kLang" onchange="KFILTER.lang=this.value;KPAGE=0;krutiSearch()" aria-label="Language">' +
      '<option value="all">All languages</option>' +
      langs.map(function(l){ return '<option value="' + l + '">' + l + '</option>'; }).join('') +
    '</select>';
  box.appendChild(d);
  var count = document.createElement('p');
  count.className = 'search-hint'; count.id = 'kCount';
  box.appendChild(count);
}

function krutiSearch(){
  var term = (document.getElementById('q').value || '').trim().toLowerCase();
  KHITS = KRUTI.filter(function(k){
    if (KFILTER.agam !== 'all' && String(k.as) !== KFILTER.agam) return false;
    if (KFILTER.type !== 'all' && k.t !== KFILTER.type) return false;
    if (KFILTER.lang !== 'all' && (k.l || []).indexOf(KFILTER.lang) === -1) return false;
    if (!term) return true;
    var hay = (k.n + ' ' + k.a + ' ' + k.t + ' ' + k.te + ' ' + k.au + ' ' +
               k.d + ' ' + k.sz + ' ' + (k.l || []).join(' ')).toLowerCase();
    return looseHit(hay, term);
  });
  KPAGE = 0;
  paintKruti();
}

function paintKruti(){
  var box = document.getElementById('results');
  var cnt = document.getElementById('kCount');
  if (cnt) cnt.textContent = KHITS.length
    ? KHITS.length + ' kritis found \u00b7 showing ' + Math.min(KHITS.length, (KPAGE + 1) * KPER)
    : 'Nothing matches those filters.';
  if (!KHITS.length){
    var term1 = (document.getElementById('q').value || '').trim();
    box.innerHTML = '<div class="result"><div class="r-ref">No kruti matches</div>' +
      '<div class="r-snip">Try a different author, agam or type.</div>' +
      (term1 ? dymHTML(term1, (window.KRUTI || []).map(function(k){ return k.t; }).concat((window.KRUTI || []).map(function(k){ return k.a; })), 'krutiSearch') : '') + '</div>';
    return;
  }
  var slice = KHITS.slice(0, (KPAGE + 1) * KPER);
  box.innerHTML = slice.map(function(k){
    var bits = [];
    if (k.sz) bits.push(readableExtent(k.sz));
    if ((k.f || []).length) bits.push(k.f.join(' & '));
    if ((k.l || []).length) bits.push(k.l.join(', '));
    if ((k.pb || []).length) bits.push(k.pb.length + ' published editions');
    var kt  = cleanTitle(k.t || '');
    var kte = cleanTitle(k.te && k.te !== k.t ? k.te : '');
    return '<button class="result result-btn" onclick="openKruti(' + k.n + ')">' +
             '<div class="r-head">' +
               '<span class="r-title">' + esc(kte || iastTitle(kt)) + '</span>' +
               (/[\u0900-\u097F]/.test(kt) ? '<span class="r-title-hi dev">' + esc(kt) + '</span>' : '') +
               '<span class="r-no">#' + k.n + '</span>' +
             '</div>' +
             (kte && iastTitle(kt) && kte !== iastTitle(kt)
               ? '<p class="r-roman"><span class="r-lbl">Title</span>' + esc(iastTitle(kt)) + '</p>' : '') +
             (englishGloss(kt + ' ' + (k.sz || '')) ? '<p class="r-en"><span class="r-lbl">In English</span>' +
               esc(englishGloss(kt + ' ' + (k.sz || ''))) + '</p>' : '') +
             '<div class="r-src"><span class="r-lbl">Scripture</span>' +
               biling(romanExpand(k.a || '') + (k.as ? ' \u00b7 Agam ' + k.as : ''), k.a || '') + '</div>' +
             '<div class="r-author"><span class="r-lbl">Author</span>' +
               biling((romanExpand(k.au || '') || 'Author not recorded') +
                        (k.d ? ' \u00b7 ' + romanExpand(k.d) : ''),
                      (k.au || '') + (k.d ? ' \u00b7 ' + k.d : '')) + '</div>' +
             '<div class="r-snip"><span class="r-lbl">Details</span>' +
               biling(romanExpand(bits.join(' \u00b7 ')), bits.join(' \u00b7 ')) + '</div>' +
           '</button>';
  }).join('');
  if (slice.length < KHITS.length){
    box.innerHTML += '<button class="btn btn-ghost btn-center k-more" onclick="KPAGE++;paintKruti()">' +
      'Show more (' + (KHITS.length - slice.length) + ' remaining)</button>';
  }
}

function openKruti(no){
  var k = krutiById(no);
  if (!k) return;
  SUCHI_CUR = { rec:k, kind:'kruti' };
  var box = document.getElementById('krutiBody');
  var pubs = (k.pb || []);
  var terms = expandTerms((k.t || '') + ' ' + (k.sz || '')).terms;

  box.innerHTML =
    '<p class="mini-label">' + esc(k.a || '') + (k.as ? ' \u00b7 Agam sutra ' + k.as : '') +
      ' \u00b7 Kruti #' + k.n + (k.p ? ' (sub-entry ' + k.p + ')' : '') + '</p>' +

    '<h3 class="rec-title">' + esc(k.te || iastTitle(cleanTitle(k.t || ''))) +
      (/[\u0900-\u097F]/.test(k.t || '') ? '<span class="rec-title-hi dev">' + esc(cleanTitle(k.t)) + '</span>' : '') + '</h3>' +
    '<p class="rec-roman">' + esc(iastTitle(cleanTitle(k.t || ''))) +
      (k.te && k.te !== k.t ? '  \u2014  ' + esc(cleanTitle(k.te)) : '') +
      (hindiTitle(cleanTitle(k.t || ''), k.a || '')
        ? '<span class="rec-hi-sm">' + esc(hindiTitle(cleanTitle(k.t || ''), k.a || '')) + '</span>' : '') +
      '</p>' +
    (englishGloss((k.t || '') + ' ' + (k.sz || ''))
      ? '<p class="rec-en">' + esc(englishGloss((k.t || '') + ' ' + (k.sz || ''))) + '</p>' : '') +

    '<div class="rec-lead">' +
      '<b>' + biling(romanExpand(orNotStated(k.au)), k.au || '', 'rec-hi-sm') + '</b>' +
    '</div>' +

    '<div class="rec-grid">' +
      recField('Composed',  orNotStated(k.d)) +
      recField('Language',  (k.l || []).join(', ') || 'not stated in the source') +
      recField('Form',      (k.f || []).map(function(f){ return f === 'prose' ? 'prose (gadya)' : 'verse (padya)'; }).join(' and ') || 'not stated in the source') +
      recField('Extent',    readableExtent(k.sz)) +
    '</div>' +

    (k.o ? '<div class="rec-block">' +
        '<span class="mini-label">Opening \u2014 closing words, as recorded</span>' +
        '<p class="rec-quote dev">' + esc(k.o) + '</p>' +
        '<p class="rec-roman-sm">' + esc(iast(k.o)) + '</p>' +
      '</div>' : '') +

    (terms.length ? '<div class="rec-block">' +
        '<span class="mini-label">What the shorthand means</span>' +
        '<ul class="rec-gloss">' + terms.map(function(t){
          return '<li><b>' + esc(t.ab) + '</b> \u2014 ' + esc(t.full) + ' \u00b7 ' + esc(t.en) + '</li>'; }).join('') +
        '</ul></div>' : '') +

    '<div class="rec-block">' +
      '<span class="mini-label">Printed editions of this work (' + pubs.length + ')</span>' +
      (pubs.length
        ? '<ul class="rec-links">' + pubs.slice(0, 40).map(function(p){
            var lbl = pubLabel(p);
            return '<li>' + (pubById(p)
              ? '<button class="xref" onclick="jumpToPub(' + p + ')">' + esc(lbl) + '</button>'
              : esc(lbl)) + '</li>'; }).join('') +
          (pubs.length > 40 ? '<li class="rec-more">and ' + (pubs.length - 40) + ' more</li>' : '') +
          '</ul>'
        : '<p class="rec-none">No printed edition is recorded against this work.</p>') +
    '</div>' +

    suchiAiPanel('kruti');

  openModal('krutiModal');
}

/* Extent codes read as counts once expanded */
function readableExtent(sz){
  var t = String(sz || '').trim();
  if (!t) return 'not stated in the source';
  return t
    .replace(/^ग्रं\./,  'grantha ')
    .replace(/^गाथा\s*/, 'gathas ')
    .replace(/^सूत्र\s*/, 'sutras ');
}

function recField(label, value){
  return '<div class="rec-f"><span>' + label + '</span><b>' + esc(value) + '</b></div>';
}

function renderResults(list){
  var box = document.getElementById('results');
  if (!box) return;
  box.innerHTML = list.map(function(r){
    return '<div class="result">' +
             '<div class="r-ref">' + r.ref + '</div>' +
             '<div class="r-src">' + r.source + '</div>' +
             '<div class="r-snip">' + r.snippet + '</div>' +
           '</div>';
  }).join('');
}

function runSearch(){
  if (DATASET === 'kruti') return krutiSearch();
  if (DATASET === 'aagam') return aagamSearch();
  if (DATASET === 'pariv') return parivSearch();
  var p = window.CURRENT_PRODUCT;
  if (!p) return;
  var term = document.getElementById('q').value.trim().toLowerCase();
  if (!term) { renderResults(p.samples); return; }
  var hits = p.samples.filter(function(r){
    return (r.ref + ' ' + r.source + ' ' + r.snippet).toLowerCase().indexOf(term) > -1;
  });
  if (hits.length) {
    renderResults(hits);
  } else {
    document.getElementById('results').innerHTML =
      '<div class="result"><div class="r-ref">No example matches \u201c' + esc(term) + '\u201d</div>' +
      '<div class="r-src">Catalogue in preparation</div>' +
      '<div class="r-snip">The full catalogue for this product is being prepared from the ' +
      'institute\'s source volumes.</div></div>';
  }
}
var qBox = document.getElementById('q');
if (qBox) qBox.addEventListener('keydown', function(e){ if (e.key === 'Enter') runSearch(); });

/* ---------- 4. Currency toggle on the pricing table ---------- */
function setCurrency(cur){
  var showINR = (cur === 'inr');
  document.querySelectorAll('.usd').forEach(function(el){ el.style.display = showINR ? 'none' : 'inline'; });
  document.querySelectorAll('.inr').forEach(function(el){ el.style.display = showINR ? 'inline' : 'none'; });
  var u = document.getElementById('curUSD'), i = document.getElementById('curINR');
  if (u && i){ u.classList.toggle('sel', !showINR); i.classList.toggle('sel', showINR); }
}

/* ---------- 5. Modals ---------- */
/* ---------- Modals, the keyboard and the back button ----------
   Every open modal puts one entry on the history stack, so the phone's back
   gesture closes the modal the reader is looking at instead of throwing them
   off the page. With nothing open, back and Esc both return to wherever they
   were browsing before. */
var MODAL_STACK = [];

function openModal(id){
  var m = document.getElementById(id);
  if (!m) return;
  m.classList.add('open');
  document.body.style.overflow = 'hidden';
  if (MODAL_STACK.indexOf(id) === -1){
    MODAL_STACK.push(id);
    try { history.pushState({ ggModal:id }, '', location.href); } catch(e){}
  }
  var f = m.querySelector('input:not([type=hidden]), select, textarea');
  if (f) setTimeout(function(){ try { f.focus(); } catch(e){} }, 60);
}

/* history.back() does not run straight away — the popstate lands on a later
   turn of the event loop. One flow closes a modal and opens the next one in
   the same breath (register -> payment), so by the time that popstate arrives
   the NEW modal is on top and the handler below would shut it. That is what
   made the payment step vanish after Continue. Each programmatic back marks
   one popstate to be ignored; the mark clears itself in case a browser
   swallows the event. */
var HIST_SKIP = 0;
function skipOnePop(){
  HIST_SKIP++;
  setTimeout(function(){ if (HIST_SKIP > 0) HIST_SKIP--; }, 600);
}

function closeModal(id, fromHistory){
  var m = document.getElementById(id);
  if (m) m.classList.remove('open');
  var i = MODAL_STACK.indexOf(id);
  if (i > -1) MODAL_STACK.splice(i, 1);
  if (!MODAL_STACK.length) document.body.style.overflow = '';
  /* Take our own history entry back off the stack, unless the back button is
     what closed it — the entry is already gone in that case. */
  if (!fromHistory){
    try {
      if (history.state && history.state.ggModal === id){ skipOnePop(); history.back(); }
    } catch(e){}
  }
}

function topModal(){ return MODAL_STACK.length ? MODAL_STACK[MODAL_STACK.length - 1] : null; }
function menuIsOpen(){ var d = document.getElementById('menu'); return !!(d && d.classList.contains('open')); }

window.addEventListener('popstate', function(){
  if (HIST_SKIP > 0){ HIST_SKIP--; return; }   /* our own closeModal, not the reader */
  if (menuIsOpen() && typeof closeMenu === 'function'){ closeMenu(); return; }
  var t = topModal();
  if (t) closeModal(t, true);
  /* Nothing of ours was open, so the browser has already gone back a page. */
});

/* Enter runs the modal's own action — Continue, Complete, Go to the products.
   The reader should never have to reach for the mouse to get past a dialog. */
function primaryButton(m){
  return m.querySelector('[data-primary]') ||
         m.querySelector('.btn-full') ||
         m.querySelector('.btn-solid');
}
document.addEventListener('keydown', function(e){
  var open = document.querySelector('.modal-backdrop.open');

  if (e.key === 'Escape'){
    if (menuIsOpen() && typeof closeMenu === 'function'){ closeMenu(); return; }
    if (open){ closeModal(open.id); return; }
    /* Nothing open: back to the page they were reading before. A tab opened
       straight onto this page has nowhere to go back to, so: a product page
       returns home, and the home page scrolls to the top. */
    var onHome = /^\/(index(\.html)?|home|products|how-it-works|plans|about)?\/?$/.test(location.pathname) || /(^|\/)index\.html$/.test(location.pathname);
    var sameSite = false;
    try { sameSite = document.referrer && new URL(document.referrer).origin === location.origin; } catch(e3){}
    try {
      if (history.length > 1 && (sameSite || history.state)) history.back();
      else if (!onHome) location.href = '/';
      else window.scrollTo({ top:0, behavior:'smooth' });
    } catch(e2){}
    return;
  }

  if (e.key === 'Enter' && open){
    var tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'textarea' || tag === 'button' || tag === 'a') return;
    if (e.target && e.target.getAttribute && e.target.getAttribute('data-own-enter')) return;
    var btn = primaryButton(open);
    if (btn){ e.preventDefault(); btn.click(); }
  }
});

/* ---------- 6. Payment modal ---------- */
var PAY = { plan:'Individual', usd:'$8', inr:'₹699', cur:'inr' };

function openPay(plan, usd, inr){
  PAY.plan = plan; PAY.usd = usd; PAY.inr = inr;
  document.getElementById('payPlan').textContent = plan;
  setPayCurrency(PAY.cur);
  openModal('payModal');
}

function setPayCurrency(cur){
  PAY.cur = cur;
  var amt = (cur === 'inr') ? PAY.inr : PAY.usd;
  var el = document.getElementById('payAmount');
  if (el) el.textContent = amt + ' / month';

  var i = document.getElementById('payCurINR'), u = document.getElementById('payCurUSD');
  if (i && u){ i.classList.toggle('sel', cur === 'inr'); u.classList.toggle('sel', cur === 'usd'); }

  // Indian methods for rupees, international methods for dollars
  var methods = (cur === 'inr')
    ? ['UPI','Card','Netbanking','Wallet']
    : ['Card','PayPal','Bank transfer'];
  var box = document.getElementById('payMethods');
  if (box){
    box.innerHTML = methods.map(function(m, n){
      return '<button class="pay-chip' + (n === 0 ? ' sel' : '') +
             '" onclick="selChip(this)">' + m + '</button>';
    }).join('');
  }
}

function selChip(el){
  el.parentElement.querySelectorAll('.pay-chip').forEach(function(c){ c.classList.remove('sel'); });
  el.classList.add('sel');
}


/* ---------- 7. ☰ menu on pages that do not have their own (index, product) ---------- */
window.__buildSiteMenu = function(){
    if (document.getElementById('ggBurger')) return;   /* v44.78: the side menu of gg-nav.js stands in its place */
    if (document.getElementById('menu')) return;
    var ses = siteSession();
    var u = (ses && ses.user) || {};
    var aRole = (ses && ses.accessRole) || u.accessRole || 'member';
    var cid = (ses && ses.clientId) || u.clientId || 'public';
    var isAdmin = (aRole === 'super_admin' || aRole === 'client_admin');
    var roleBadge = '';
    if (isAdmin || (cid && cid !== 'public')){
      var parts = [];
      if (cid && cid !== 'public') parts.push(esc(cid));
      if (isAdmin) parts.push(aRole === 'super_admin' ? 'Super Admin' : 'Admin');
      roleBadge = '<div class="m-meta" style="margin-top:4px;font-weight:600;color:var(--ganga)">' + parts.join(' \u00b7 ') + '</div>';
    }
    var d = document.createElement('div');
    d.className = 'menu-backdrop'; d.id = 'menu';
    d.onclick = function(e){ if (e.target === d) closeMenu(); };
    d.innerHTML =
      '<aside class="menu" role="dialog" aria-modal="true" aria-label="Menu">' +
        '<button class="close" aria-label="Close" onclick="closeMenu()">×</button>' +
        '<div class="m-sec">' + (ses && ses.user
          ? '<div class="m-name">' + String(ses.user.name).replace(/</g,'&lt;') + '</div><div class="m-meta">' + String(ses.user.email).replace(/</g,'&lt;') + '</div>' + roleBadge
          : '<a class="btn btn-solid btn-sm" href="#" onclick="closeMenu();openAuth(\'new\');return false;">Sign in / Register</a>') + '</div>' +
        '<div class="m-sec m-links"><a href="/">Home</a><a href="profile" class="m-profile-link">Profile</a><a href="/#fields">Guide \u00b7 choose your field</a><a href="/#products">Products</a><a href="/#pricing">Access plans</a>' +
        '<a href="/#note">About</a><a href="help">Help</a>' +
        (isAdmin ? (aRole === 'super_admin'
          ? '<a href="super-admin" class="m-admin-link">Super Admin</a>'
          : '<a href="admin" class="m-admin-link">Admin</a>') : '') + '</div>' +
        (ses && ses.user ? '<div class="m-sec"><button class="btn btn-ghost btn-full" onclick="signOut()">Log out</button></div>' : '') +
      '</aside>';
    document.body.appendChild(d);
    window.openMenu  = function(){ d.classList.add('open'); document.body.style.overflow = 'hidden'; };
    window.closeMenu = function(){ d.classList.remove('open'); document.body.style.overflow = ''; };
    window.toggleMenu = function(){ d.classList.contains('open') ? closeMenu() : openMenu(); };
};
if (document.getElementById('menuBtn') && !document.getElementById('menu') && (typeof toggleMenu === 'undefined' || toggleMenu.__stub)){
  window.__buildSiteMenu();
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && typeof closeMenu === 'function') closeMenu(); });
}

/* ---------- 8. Theme (light / deep-indigo dark) — every page ---------- */
function applyTheme(t){
  document.documentElement.classList.toggle('dark', t === 'dark');
  var b = document.getElementById('themeBtn'); if (b) b.textContent = (t === 'dark') ? '☀' : '☾';
  try { localStorage.setItem('gg.theme', t); } catch(e){}
}
function toggleTheme(){ applyTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark'); }
(function(){ var t = null; try { t = localStorage.getItem('gg.theme'); } catch(e){} if (t) applyTheme(t); })();

/* ---------- 9. Account flow on the home page (mirrors kosh.js; shares gg.session) ---------- */
var PLANS_SITE = {
  free:          { label:'Free',          inr:'₹0',   usd:'$0', dailyQuestions:3 },
  basic:         { label:'Basic',         inr:'₹85',  usd:'$1', dailyQuestions:10 },
  unlimited:     { label:'Unlimited',     inr:'₹699', usd:'$8', dailyQuestions:null },
  /* Legacy aliases so older saved sessions remain readable */
  tiny:          { label:'Basic',         inr:'₹85',  usd:'$1', dailyQuestions:10 },
  individual:    { label:'Unlimited',     inr:'₹699', usd:'$8', dailyQuestions:null },
  institutional: { label:'Unlimited',     inr:'₹699', usd:'$8', dailyQuestions:null }
};
function siteSession(){ try { return JSON.parse(localStorage.getItem('gg.session')) || window.GG_GUEST || null; } catch(e){ return window.GG_GUEST || null; } }

/* ---------- Accounts held on this device ----------
   gg.session is who is signed in right now; gg.accounts is every account
   created here, so signing out and back in works. Until the real gateway and
   server are connected this is device-local — a note to that effect sits under
   the sign-in form, and nothing here should be taken for real credential
   handling: passwords are not sent anywhere, and not hashed either. */
function siteAccounts(){
  try { return JSON.parse(localStorage.getItem('gg.accounts')) || {}; } catch(e){ return {}; }
}
function saveSiteAccount(user, plan, pass){
  var key = String(user && user.email || '').toLowerCase();
  if (!key) return;
  var all = siteAccounts(), had = all[key] || {};
  all[key] = { user:user, plan:plan || had.plan || 'individual', pass:pass || had.pass || '' };
  try { localStorage.setItem('gg.accounts', JSON.stringify(all)); } catch(e){}
}
function startSession(user, plan){
  var ses = { user:user, plan:plan || 'individual', ai:true, since:Date.now() };
  try { localStorage.setItem('gg.session', JSON.stringify(ses)); } catch(e){}
  paintSiteAuth();
  try { window.dispatchEvent(new CustomEvent('gg-session', { detail:{ session:ses } })); } catch(e){}
  var m = document.getElementById('ggBurger') ? null : document.getElementById('menu');
  if (m && m.parentNode) m.parentNode.removeChild(m);
  if (typeof window.__buildSiteMenu === 'function') window.__buildSiteMenu();
  return ses;
}
function siteFirstName(full){
  var drop = ['dr','dr.','prof','prof.','shri','smt','mr','mr.','mrs','ms','pt','muni','sadhvi','pandit'];
  var p = String(full||'').split(/\s+/).filter(Boolean);
  while (p.length > 1 && drop.indexOf(p[0].toLowerCase()) > -1) p.shift();
  return p[0] || 'Researcher';
}
function paintSiteAuth(){
  var s = siteSession(), el = document.getElementById('navAuth');
  var u = (s && s.user) || {};
  var aRole = (s && s.accessRole) || u.accessRole || 'member';
  var cid = (s && s.clientId) || u.clientId || 'public';
  var isAdmin = !!(s && s.user && (aRole === 'super_admin' || aRole === 'client_admin'));
  /* Role-gated Admin link in achaurya.html drawer */
  var mAdm = document.getElementById('mAdminLink');
  if (mAdm) mAdm.hidden = !isAdmin;
  /* Subtle org/role badge in achaurya.html drawer account section if present */
  var oldBadge = document.getElementById('mRoleBadge');
  if (oldBadge && oldBadge.parentNode) oldBadge.parentNode.removeChild(oldBadge);
  var mAcct = document.getElementById('mAccount');
  if (mAcct && s && s.user && (isAdmin || (cid && cid !== 'public'))){
    var bparts = [];
    if (cid && cid !== 'public') bparts.push(esc(cid));
    if (isAdmin) bparts.push(aRole === 'super_admin' ? 'Super Admin' : 'Client Admin');
    var bd = document.createElement('div');
    bd.id = 'mRoleBadge'; bd.className = 'm-meta';
    bd.style.cssText = 'margin-top:4px;font-weight:600;color:var(--ganga)';
    bd.textContent = bparts.join(' \u00b7 ');
    mAcct.appendChild(bd);
  }
  if (!el) return;
  if (s && s.user){
    var label = window.GG_OPEN ? 'My research' : siteFirstName(s.user.name);
    if (isAdmin) label += (aRole === 'super_admin' ? ' · Admin' : ' · Org Admin');
    else if (cid && cid !== 'public' && !window.GG_OPEN) label += ' · ' + cid;
    el.textContent = label; el.classList.add('acct');
    el.onclick = function(){ if (typeof openMenu === 'function') openMenu(); return false; };
    var b = document.getElementById('navBegin'); if (b) b.setAttribute('href', '#products');
  } else {
    el.textContent = 'Sign in / Register'; el.classList.remove('acct');
    el.onclick = function(){ openAuth('new'); return false; };
  }
}
paintSiteAuth();

/* ---------- Unified 2-tab #loginModal (Create / Sign-in) ----------
   Pages like kosh.html, ask.html and product.html previously carried
   single-tab or stub login modals. Ensure one consistent 2-tab modal. */
window.__ensureUnifiedLoginModal = function(){
  var existing = document.getElementById('loginModal');
  if (existing && existing.querySelector('#authPaneNew') && existing.querySelector('#authPaneOld')) return existing;
  var m = existing || document.createElement('div');
  m.className = 'modal-backdrop';
  m.id = 'loginModal';
  m.onclick = function(e){ if (e.target === m) closeModal('loginModal'); };
  m.innerHTML =
    '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="loginTitle">' +
      '<button class="close" aria-label="Close" onclick="closeModal(\'loginModal\')">&times;</button>' +
      '<h3 id="loginTitle">Your account</h3>' +
      '<p class="sub">One account, all products of your plan.</p>' +
      '<div class="auth-tabs" role="tablist">' +
        '<button class="auth-tab" id="authTabNew" role="tab" aria-selected="true" onclick="authTab(\'new\')">Create account</button>' +
        '<button class="auth-tab" id="authTabOld" role="tab" aria-selected="false" onclick="authTab(\'old\')">I have an account</button>' +
      '</div>' +
      '<div class="auth-pane" id="authPaneNew">' +
        '<div class="field"><label for="su-name">Name</label><input id="su-name" type="text" placeholder="Your name" autocomplete="name"></div>' +
        '<div class="field"><label for="su-email">Email</label><input id="su-email" type="email" placeholder="you@institution.edu" autocomplete="email"></div>' +
        '<div class="field"><label for="su-pass">Password <span class="opt">at least six characters</span></label><input id="su-pass" type="password" placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;" autocomplete="new-password"></div>' +
        '<div class="field"><label for="su-pass2">Confirm password</label><input id="su-pass2" type="password" placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;" autocomplete="new-password"></div>' +
        '<div class="field"><label for="su-plan">Plan</label><select id="su-plan">' +
          '<option value="free">Free &middot; $0 / &#8377;0 (3 questions/day)</option>' +
          '<option value="basic">Basic &middot; $1 / &#8377;85 (10 questions/day)</option>' +
          '<option value="unlimited" selected>Unlimited &middot; $8 / &#8377;699 (Unlimited questions/day)</option>' +
        '</select></div>' +
        '<p class="err" id="suErr"></p>' +
        '<button class="btn btn-solid btn-full" data-primary onclick="createFromLogin()">Create account &amp; continue</button>' +
        '<p class="alt">Already registered? <a href="#" onclick="authTab(\'old\');return false;">Sign in instead</a></p>' +
      '</div>' +
      '<div class="auth-pane" id="authPaneOld" hidden>' +
        '<div class="field"><label for="li-email">Email</label><input id="li-email" type="email" placeholder="you@institution.edu" autocomplete="email"></div>' +
        '<div class="field"><label for="li-pass">Password</label><input id="li-pass" type="password" placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;" autocomplete="current-password"></div>' +
        '<p class="err" id="liErr"></p>' +
        '<button class="btn btn-solid btn-full" onclick="signIn()">Continue</button>' +
        '<p class="alt"><a href="#" onclick="forgotPassword(\'li-email\',\'liErr\');return false;">Forgot password?</a></p>' +
        '<p class="alt">New to Gitarth Ganga? <a href="#" onclick="authTab(\'new\');return false;">Create an account</a></p>' +
      '</div>' +
      '<p class="auth-foot">Accounts are held on this device until the online account system is enabled.</p>' +
    '</div>';
  if (!existing) document.body.appendChild(m);
  return m;
};
window.__ensureUnifiedLoginModal();

/* ---------- v44.1 fb1 (15 Nov 2026): real accounts through Firebase Auth (gg-firebase.js) ----------
   When Firebase loads, sign-up, sign-in, sign-out and the "Jai Jinendra" trial go through window.ggAuth, and no
   password is kept on this device. ONLY when it cannot load (file://, offline) the device-local code (the *Local
   functions below) runs, and the "held on this device" note stays visible so nobody takes it for real security. */
function ggAuthOn(){ return (window.ggAuth && window.ggAuth.ready) ? window.ggAuth.ready : Promise.resolve(false); }
function siteRepaint(){   /* the same repaint as startSession(); the Ask page keeps its own menu (#mAccount) */
  paintSiteAuth();
  var m = document.getElementById('menu');
  if (m && m.parentNode && !document.getElementById('mAccount')){ m.parentNode.removeChild(m); if (typeof window.__buildSiteMenu === 'function') window.__buildSiteMenu(); }
}
window.addEventListener('gg-session', siteRepaint);
ggAuthOn().then(function(fb){
  Array.prototype.forEach.call(document.querySelectorAll('.auth-foot'), function(p){ p.hidden = !!fb; });   /* device-local note: fallback only */
});
function forgotPassword(emailId, errId){
  var email = sval(emailId || 'li-email'), err = document.getElementById(errId || 'liErr');
  if (!/^\S+@\S+\.\S+$/.test(email)){ if (err) err.textContent = 'Enter a valid email address.'; return; }
  ggAuthOn().then(function(fb){
    if (!fb){ if (err) err.textContent = 'Password reset needs the online sign-in; it is not available in this copy.'; return; }
    window.ggAuth.resetPassword(email).then(function(r){
      if (err) err.textContent = r.ok ? 'If an account exists for that email, a link to reset the password has been sent.' : r.message;
    });
  });
}

var SITE_REG = { plan:'individual' };
function openReg(plan){
  SITE_REG.plan = plan || 'individual';
  // Already signed in on this device? Go straight to completion — never ask
  // for the name, email and password a second time.
  var ses = siteSession();
  if (ses && ses.user){
    SITE_REG.user = ses.user;
    openPayStep(SITE_REG.plan);
    return;
  }
  /* Not signed in: the account comes first, with the plan carried across, so
     nobody meets the "create your account" step twice. */
  if (document.getElementById('authPaneNew')){
    var sel0 = document.getElementById('su-plan'); if (sel0) sel0.value = SITE_REG.plan;
    openAuth('new');
    return;
  }
  var sel = document.getElementById('rPlan'); if (sel) sel.value = SITE_REG.plan;
  var line = document.getElementById('regPlanLine');
  if (line) line.textContent = PLANS_SITE[SITE_REG.plan].label + ' plan · ' + (SITE_REG.plan === 'free' ? 'no payment' : PLANS_SITE[SITE_REG.plan].inr + ' / ' + PLANS_SITE[SITE_REG.plan].usd + ' a month');
  openModal('regModal');
}
function sval(id){ var e = document.getElementById(id); return e ? e.value.trim() : ''; }
function submitRegIndex(){
  var name = sval('rName'), email = sval('rEmail'), pass = sval('rPass'), err = document.getElementById('regErr');
  if (!name){ err.textContent = 'Enter your name.'; return; }
  if (!/^\S+@\S+\.\S+$/.test(email)){ err.textContent = 'Enter a valid email address.'; return; }
  if (pass.length < 6){ err.textContent = 'Password needs at least six characters.'; return; }
  err.textContent = '';
  SITE_REG.user = { name:name, email:email, inst:sval('rInst'), field:sval('rField') };
  SITE_REG.plan = document.getElementById('rPlan').value;
  SITE_REG.pass = pass;
  saveSiteAccount(SITE_REG.user, SITE_REG.plan, pass);
  closeModal('regModal');
  // Every plan goes through the same completion step until the gateway is connected
  openPayStep(SITE_REG.plan);
}
(function(){
  var jj = document.getElementById('payJJ');
  if (jj) jj.setAttribute('data-own-enter', '1');
  if (jj) jj.addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); completePayIndex(); } });
})();
function completePayIndex(){ ggAuthOn().then(function(fb){ if (fb) completePayIndexFirebase(); else completePayIndexLocal(); }); }   /* v44.1 fb1 */
function completePayIndexFirebase(){
  var err = document.getElementById('payErr');
  var jj = sval('payJJ').toLowerCase().replace(/[\s\u200c]+/g,' ').trim();
  var ok = ['jai jinendra','jay jinendra','जय जिनेन्द्र','जय जिनेंद्र','जय जिनेन्द्र।'].indexOf(jj) > -1;
  if (!ok){ err.textContent = 'Write “Jai Jinendra” to complete.'; return; }
  err.textContent = '';
  var ses = siteSession();
  if (!ses || !ses.user){   /* reached the trial step without an account: the account comes first, with the plan carried */
    closeModal('payModal'); var sel = document.getElementById('su-plan'); if (sel) sel.value = SITE_REG.plan; openAuth('new'); return;
  }
  var plan = PLANS_SITE[SITE_REG.plan] ? SITE_REG.plan : 'individual';
  /* Free needs no record, and a plan already recorded is not written twice (the rules allow one record, never an update) */
  var done = (plan === 'free' || ses.plan === plan) ? Promise.resolve({ ok:true, session:ses })
           : window.ggAuth.activateTrial(plan, PAY.cur, sval('pay-email') || ses.user.email);
  done.then(function(r){
    if (!r.ok){ err.textContent = r.message; return; }
    var s2 = r.session || siteSession() || ses;
    closeModal('payModal');
    var who = document.getElementById('dnWho');
    if (who) who.textContent = siteFirstName(s2.user.name) + ', the ' + PLANS_SITE[plan].label + ' plan is recorded for your account.';
    var go = document.getElementById('dnGo');
    var next = nextTarget();
    if (go && next){ go.setAttribute('href', next); go.textContent = 'Open the product'; }
    openModal('doneModal');
  });
}
function completePayIndexLocal(){
  var err = document.getElementById('payErr');
  var jj = sval('payJJ').toLowerCase().replace(/[\s\u200c]+/g,' ').trim();
  var ok = ['jai jinendra','jay jinendra','जय जिनेन्द्र','जय जिनेंद्र','जय जिनेन्द्र।'].indexOf(jj) > -1;
  if (!ok){ err.textContent = 'Write “Jai Jinendra” to complete.'; return; }
  err.textContent = '';
  if (!SITE_REG.user){ // came from a plain "Subscribe" without registering
    SITE_REG.user = { name:'Researcher', email:'', inst:'', field:'Other' };
  }
  saveSiteAccount(SITE_REG.user, SITE_REG.plan, SITE_REG.pass);
  startSession(SITE_REG.user, SITE_REG.plan);
  closeModal('payModal');
  var who = document.getElementById('dnWho');
  if (who) who.textContent = siteFirstName(SITE_REG.user.name) + ', the ' + PLANS_SITE[SITE_REG.plan].label + ' plan is active on this device.';
  var go = document.getElementById('dnGo');
  var next = nextTarget();
  if (go && next){ go.setAttribute('href', next); go.textContent = 'Open the product'; }
  openModal('doneModal');
}
/* ===========================================================
   ACCESS GATE
   -----------------------------------------------------------
   No product opens until there is an account AND a plan chosen
   through the completion step. A reader who lands on a product
   page directly is sent home with ?next=, signs in or registers,
   completes, and is carried straight to where they were going.
   =========================================================== */
var GATED_PAGES = ['product', 'achaurya', 'kosh', 'ask'];   /* v44.23: ask.html = answers from one product or from all */
/* ---------- A8-P1 (owner's decision, 1 Dec 2026): a product page that opens WITHOUT an account ----------
   A product opens to everyone only when its own entry in products.js says `noAccount:true`. Today that is one product,
   Aagam Kalanidhan: its Volume 1 is public text. Its question box leads to ask.html, which is behind the gate. Every other product
   page, the Ask page and Browse keep the gate exactly as it was. `href` is a page's own file name with its query, such
   as "product?id=aagam-kalanidhan" (a part after # is ignored). Do not add a product here by name: set the flag. */
function ggNoAccountPage(href){
  var s = String(href || '').split('#')[0], q = s.indexOf('?');
  if (q < 0 || s.slice(0, q) !== 'product' || typeof PRODUCTS === 'undefined') return false;
  var id = null; try { id = new URLSearchParams(s.slice(q)).get('id'); } catch(e){ return false; }
  return PRODUCTS.some(function(p){ return p.id === id && p.noAccount === true; });
}
/* ---------- end A8-P1 ---------- */

function hasAccess(){
  var s = siteSession();
  return !!(s && s.user && s.plan);
}
function pageFile(){
  if (/^\/browse(\/|$)/.test(location.pathname)) return 'achaurya';   /* v44.3: /browse, /browse/1, /browse/1/1.4 are the Ask page */
  return (location.pathname.split('/').pop() || '').replace(/\.html$/, '') || '/';   /* v44.78: the page's name without .html, as its address has it now */
}
/* v44.75 (2 Jan 2027): where to go after signing in. It is taken from the address (?next=) or from the link that was pressed (gg.next), and was
   then given to location.href as it stood. A link with next=javascript:... ran code on this site the moment somebody signed in, with their
   session in reach. Now only a page of this site passes: a page's own name (with or without .html), with its own question and place marks. Nothing with a
   scheme, a slash or a host can pass. Every use goes through nextTarget(). */
var NEXT_OK = /^[\w\-]+(?:\.html)?(\?[^#\s]*)?(#[^\s<>"'`]*)?$/;
function safeNext(v){ v = String(v == null ? '' : v); return v.length < 600 && NEXT_OK.test(v) ? v : ''; }
function gateTarget(){
  try { return safeNext(decodeURIComponent(new URLSearchParams(location.search).get('next') || '')); }
  catch(e){ return ''; }
}
function nextTarget(){
  return gateTarget() || (function(){ try { return safeNext(sessionStorage.getItem('gg.next')); } catch(e){ return ''; } })();
}
function goAfterAccess(){
  var next = gateTarget();
  if (next){ location.href = next; return true; }
  return false;
}

/* On a product page with no access: leave for the home page and come back. */
function requireAccess(){
  /* v44.78 (user's word of 2 Jan 2027: a click on the Kosh must not lead to another page): every page opens for everybody. Before, who was not signed in was sent from
     the Kosh, the Ask page and the products to the home page with the account window. Now the page asks for the account only when a question is put (kosh.js and
     gg-ask.js, askAI), over the page one is on, and the question is asked after it (gg-nav.js). The server decides whether guests may ask (ALLOW_GUEST_ASK). */
  return true;
  if (GATED_PAGES.indexOf(pageFile()) === -1) return true;
  if (ggNoAccountPage(pageFile() + (location.search || ''))) return true;   /* A8-P1 */
  if (hasAccess()) return true;
  var here = pageFile() + (location.search || '');
  try { if (/^\/browse(\/|$)/.test(location.pathname)) sessionStorage.setItem('gg.browse.next', location.pathname); } catch(eB){}   /* v44.3: gg-v44.js reopens this Browse address after sign-in */
  location.replace('/?auth=new&next=' + encodeURIComponent(here));
  return false;
}

/* On the home page: any link into a product asks for the account first,
   so the reader gets the dialog instead of a redirect bounce. */
function guardProductLinks(){
  return;   /* v44.78: see requireAccess */
  document.addEventListener('click', function(e){
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var file = href.split('#')[0].split('?')[0];
    if (GATED_PAGES.indexOf(file) === -1) return;
    if (ggNoAccountPage(href)) return;   /* A8-P1 */
    if (hasAccess()) return;
    e.preventDefault();
    try { sessionStorage.setItem('gg.next', href); } catch(err){}
    openAuth('new');
  }, true);
}

/* ---------- One door for both paths ----------
   The nav has a single button. It opens this dialog on the "create account"
   side, because almost everyone arriving is new; the other tab is one click
   away and the two share the same account store. */
function openAuth(mode){
  if (window.GG_OPEN) return;   /* v44.32: no accounts for now (gg-open.js) */
  if (!document.getElementById('loginModal')){        /* not the home page */
    location.href = '/?auth=' + (mode || 'new');
    return;
  }
  /* 'ask': a question waits. Who had an account here before sees "I have an account" first */
  var ask = mode === 'ask', was = false; try { was = !!(localStorage.getItem('gg.sync.owner') || localStorage.getItem('gg.accounts')); } catch(e){}
  var m0 = document.getElementById('loginModal'), sub = m0 && m0.querySelector('.sub');
  if (sub){ if (!sub.getAttribute('data-was')) sub.setAttribute('data-was', sub.textContent); var tx = ask ? 'Sign in to get your answer. Your question is kept and is asked right after.' : 'One account, all products of your plan.'; sub.textContent = tx; }
  if (!ask){ try { sessionStorage.removeItem('gg.pendingQ'); } catch(e){} }
  authTab(ask ? (was ? 'old' : 'new') : (mode || 'new'));
  openModal('loginModal');
}
function authTab(mode){
  var isNew = (mode !== 'old');
  var pn = document.getElementById('authPaneNew'), po = document.getElementById('authPaneOld');
  var tn = document.getElementById('authTabNew'),  to = document.getElementById('authTabOld');
  if (!pn || !po) return;
  pn.hidden = !isNew; po.hidden = isNew;
  if (tn) tn.setAttribute('aria-selected', isNew ? 'true' : 'false');
  if (to) to.setAttribute('aria-selected', isNew ? 'false' : 'true');
  /* Enter should run the button of whichever pane is showing. */
  var b1 = pn.querySelector('.btn-full'), b2 = po.querySelector('.btn-full');
  if (b1) isNew ? b1.setAttribute('data-primary','') : b1.removeAttribute('data-primary');
  if (b2) isNew ? b2.removeAttribute('data-primary') : b2.setAttribute('data-primary','');
  var f = (isNew ? pn : po).querySelector('input');
  if (f) setTimeout(function(){ try { f.focus(); } catch(e){} }, 50);
  var e1 = document.getElementById('suErr'), e2 = document.getElementById('liErr');
  if (e1) e1.textContent = ''; if (e2) e2.textContent = '';
}

/* Registering from the combined dialog. Same store and same next step as the
   Subscribe buttons on the pricing table, so there is only one way in. */
function createFromLogin(){ ggAuthOn().then(function(fb){ if (fb) createFromLoginFirebase(); else createFromLoginLocal(); }); }   /* v44.1 fb1 */
function createFromLoginFirebase(){
  var name = sval('su-name'), email = sval('su-email'), pass = sval('su-pass'), pass2 = sval('su-pass2');
  var plan = (document.getElementById('su-plan') || {}).value || 'unlimited';
  var err  = document.getElementById('suErr');
  if (!name){ if (err) err.textContent = 'Enter your name.'; return; }
  if (!/^\S+@\S+\.\S+$/.test(email)){ if (err) err.textContent = 'Enter a valid email address.'; return; }
  if (pass.length < 6){ if (err) err.textContent = 'Password needs at least six characters.'; return; }
  if (document.getElementById('su-pass2') && pass !== pass2){ if (err) err.textContent = 'Passwords do not match.'; return; }
  if (err) err.textContent = '';
  window.ggAuth.signUp(name, email, pass, plan).then(function(r){
    if (!r.ok){
      if (err) err.textContent = r.message;
      if (r.code === 'auth/email-already-in-use') setTimeout(function(){ authTab('old'); var e = document.getElementById('li-email'); if (e) e.value = email; }, 900);
      return;
    }
    var sp = document.getElementById('su-pass'); if (sp) sp.value = '';
    var sp2 = document.getElementById('su-pass2'); if (sp2) sp2.value = '';
    /* v44.78: where Supabase wants the address confirmed first there is no session yet. This line then broke (r.session is null), and the button seemed dead */
    if (!r.session){ try { localStorage.setItem('gg.newplan', plan); } catch(e){} authTab('old'); var le = document.getElementById('li-email'); if (le) le.value = email; var li = document.getElementById('liErr'); if (li) li.textContent = 'Your account is made. Open the link in the email we sent you, then sign in here.'; return; }
    SITE_REG.user = r.session.user; SITE_REG.plan = plan; delete SITE_REG.pass;   /* the password went to Supabase only */
    closeModal('loginModal');
    openPayStep(plan);
  });
}
function createFromLoginLocal(){
  var name = sval('su-name'), email = sval('su-email'), pass = sval('su-pass'), pass2 = sval('su-pass2');
  var plan = (document.getElementById('su-plan') || {}).value || 'unlimited';
  var err  = document.getElementById('suErr');
  if (!name){ if (err) err.textContent = 'Enter your name.'; return; }
  if (!/^\S+@\S+\.\S+$/.test(email)){ if (err) err.textContent = 'Enter a valid email address.'; return; }
  if (pass.length < 6){ if (err) err.textContent = 'Password needs at least six characters.'; return; }
  if (document.getElementById('su-pass2') && pass !== pass2){ if (err) err.textContent = 'Passwords do not match.'; return; }
  if (siteAccounts()[email.toLowerCase()]){
    if (err) err.textContent = 'That email already has an account on this device \u2014 sign in instead.';
    setTimeout(function(){ authTab('old'); var e = document.getElementById('li-email'); if (e) e.value = email; }, 900);
    return;
  }
  if (err) err.textContent = '';
  SITE_REG.user = { name:name, email:email, inst:'', field:'Other' };
  SITE_REG.plan = plan;
  SITE_REG.pass = pass;
  saveSiteAccount(SITE_REG.user, plan, pass);
  var sp = document.getElementById('su-pass'); if (sp) sp.value = '';
  var sp2 = document.getElementById('su-pass2'); if (sp2) sp2.value = '';
  closeModal('loginModal');
  openPayStep(plan);
}

/* The payment step, opened from every path that reaches it.
   With instant mock activation (no card inputs), activate immediately. */
function openPayStep(plan){
  if (window.ggPaywall && typeof window.ggPaywall.activatePlan === 'function'){
    window.ggPaywall.activatePlan(plan, { note: 'Activated from sign-up / plan selector', silent: true });   /* v44.78: no further window over the page right after signing up */
    return;
  }
  var pp = PLANS_SITE[plan] || PLANS_SITE.unlimited;
  PAY.plan = pp.label; PAY.inr = pp.inr; PAY.usd = pp.usd;
  var pl = document.getElementById('payPlan'); if (pl) pl.textContent = pp.label;
  if (typeof setPayCurrency === 'function') setPayCurrency(PAY.cur);
  var jj = document.getElementById('payJJ'); if (jj) jj.value = '';
  var pe = document.getElementById('payErr'); if (pe) pe.textContent = '';
  openModal('payModal');
}

function signIn(){ ggAuthOn().then(function(fb){ if (fb) signInFirebase(); else signInLocal(); }); }   /* v44.1 fb1 */
function signInFirebase(){
  var email = sval('li-email'), pass = sval('li-pass'), err = document.getElementById('liErr');
  if (!/^\S+@\S+\.\S+$/.test(email)){ if (err) err.textContent = 'Enter a valid email address.'; return; }
  if (pass.length < 6){ if (err) err.textContent = 'Password needs at least six characters.'; return; }
  if (err) err.textContent = '';
  window.ggAuth.signIn(email, pass).then(function(r){
    if (!r.ok){ if (err) err.textContent = r.message; return; }
    var lp = document.getElementById('li-pass'); if (lp) lp.value = '';
    closeModal('loginModal');
    try { var np = localStorage.getItem('gg.newplan'); if (np){ localStorage.removeItem('gg.newplan'); openPayStep(np); } } catch(e){}   /* the plan chosen before the address was confirmed */
    var next = nextTarget();
    if (next){ try { sessionStorage.removeItem('gg.next'); } catch(e){} location.href = next; }
  });
}
function signInLocal(){
  var email = sval('li-email'), pass = sval('li-pass'), err = document.getElementById('liErr');
  if (!/^\S+@\S+\.\S+$/.test(email)){ if (err) err.textContent = 'Enter a valid email address.'; return; }
  if (pass.length < 6){ if (err) err.textContent = 'Password needs at least six characters.'; return; }

  var key = email.toLowerCase(), acc = siteAccounts()[key];

  /* An account made before this device kept an account list — adopt it, so
     anyone already subscribed here can still get in. */
  if (!acc){
    var s0 = siteSession();
    if (s0 && s0.user && String(s0.user.email || '').toLowerCase() === key){
      saveSiteAccount(s0.user, s0.plan, pass);
      acc = siteAccounts()[key];
    }
  }

  if (!acc){
    if (err) err.textContent = 'No account on this device for that email yet \u2014 choose a plan below to create one.';
    setTimeout(function(){
      closeModal('loginModal');
      var t = document.getElementById('pricing'); if (t) t.scrollIntoView({ behavior:'smooth' });
    }, 1400);
    return;
  }
  if (acc.pass && acc.pass !== pass){
    if (err) err.textContent = 'That password does not match the account for this email.';
    return;
  }

  if (err) err.textContent = '';
  var lp = document.getElementById('li-pass'); if (lp) lp.value = '';
  startSession(acc.user, acc.plan);
  closeModal('loginModal');
  /* Signed in, so Subscribe now goes straight to the payment step. */
  var next = nextTarget();
  if (next){ try { sessionStorage.removeItem('gg.next'); } catch(e){} location.href = next; }
}

function signOut(){
  function doSignOut(){
    if (window.ggAuth && typeof window.ggAuth.signOut === 'function') window.ggAuth.signOut();   /* clears Supabase + local session immediately */
    try { localStorage.removeItem('gg.session'); localStorage.removeItem('gg.sb.session'); localStorage.removeItem('gg.authsrc'); } catch(e){}
    SITE_REG = { plan:'free' };
    try { document.querySelectorAll('.modal-backdrop.open').forEach(function(el){ el.classList.remove('open'); }); } catch(e){}
    if (typeof closeMenu === 'function') closeMenu();
    document.body.style.overflow = '';
    paintSiteAuth();
    var m = document.getElementById('menu');
    if (m && m.parentNode && !document.getElementById('mAccount')) m.parentNode.removeChild(m);
    if (typeof window.__buildSiteMenu === 'function') window.__buildSiteMenu();
    try { window.dispatchEvent(new CustomEvent('gg-session', { detail:{ session:null } })); } catch(e){}
  }
  if (window.ggTools && typeof window.ggTools.dialog === 'function'){
    window.ggTools.dialog({ title:'Log out?', body:'You will need to sign in again to access your plan and research notes.', ok:'Log out', cancel:'Stay signed in', danger:true })
      .then(function(y){ if (y) doSignOut(); });
  } else if (confirm('Are you sure you want to log out?')){
    doSignOut();
  }
}

/* ===========================================================
   JAIN KRUTI PARIVARIK KOSH — browser
   =========================================================== */

function buildParivFilters(){
  var box = document.querySelector('.search-box');
  if (!box || document.getElementById('pType')) return;
  var d = document.createElement('div');
  d.className = 'filters filters-3';
  d.innerHTML =
    '<select id="pType" onchange="PFILTER.type=this.value;PPAGE=0;parivSearch()" aria-label="Kruti type">' +
      '<option value="all">All types (' + (window.PARIV_TYPES||[]).length + ')</option>' +
      (window.PARIV_TYPES||[]).map(function(t){ return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('') +
    '</select>' +
    '<select id="pLang" onchange="PFILTER.lang=this.value;PPAGE=0;parivSearch()" aria-label="Language">' +
      '<option value="all">All languages</option>' +
      ['प्रा.','सं.','गु.','हिं.','मा.गु.','अं.','अप.'].map(function(l){ return '<option value="' + l + '">' + l + '</option>'; }).join('') +
    '</select>' +
    '<select id="pComp" onchange="PFILTER.complete=this.value;PPAGE=0;parivSearch()" aria-label="Completeness">' +
      '<option value="all">Complete or partial</option>' +
      '<option value="पूर्ण">Complete (पूर्ण) only</option>' +
      '<option value="अपूर्ण">Partial / incomplete</option>' +
    '</select>';
  box.appendChild(d);
  var c = document.createElement('p');
  c.className = 'search-hint'; c.id = 'pCount';
  box.appendChild(c);
}

function parivSearch(){
  var term = (document.getElementById('q').value || '').trim().toLowerCase();
  PHITS = (window.PARIV||[]).filter(function(k){
    if (PFILTER.type !== 'all' && k.t !== PFILTER.type) return false;
    if (PFILTER.lang !== 'all' && (k.l||[]).indexOf(PFILTER.lang) === -1) return false;
    if (PFILTER.complete !== 'all' && !k.cp.includes(PFILTER.complete)) return false;
    if (!term) return true;
    // also search alt-names
    var hay = (k.n + ' ' + k.w + ' ' + k.t + ' ' + k.au + ' ' + k.nm + ' ' +
               k.sv + ' ' + (k.l||[]).join(' ') + ' ' + k.ex).toLowerCase();
    if (looseHit(hay, term)) return true;
    // check alt names index
    var altMatch = (window.PARIV_ALT||[]).some(function(a){
      return a.kruti_no === k.n && looseHit(a.alt, term);
    });
    return altMatch;
  });
  PPAGE = 0; paintPariv();
}

function paintPariv(){
  var box = document.getElementById('results');
  var cnt = document.getElementById('pCount');
  if (cnt) cnt.textContent = PHITS.length
    ? PHITS.length + ' kritis found · showing ' + Math.min(PHITS.length, (PPAGE+1)*PPER)
    : 'Nothing matches.';
  if (!PHITS.length){
    var term2 = (document.getElementById('q').value || '').trim();
    var names2 = (window.PARIV||[]).map(function(k){ return k.t; }).concat((window.PARIV||[]).map(function(k){ return k.au; }), (window.PARIV_ALT||[]).map(function(a){ return a.alt; }));
    box.innerHTML = '<div class="result"><div class="r-ref">No kruti matches</div>' +
      '<div class="r-snip">' + (PFILTER.type !== 'all' || PFILTER.lang !== 'all' || PFILTER.complete !== 'all' ? 'A filter is narrowing the list \u2014 try <a href="#" onclick="PFILTER.type=PFILTER.lang=PFILTER.complete=\'all\';document.getElementById(\'pType\').value=document.getElementById(\'pLang\').value=document.getElementById(\'pComp\').value=\'all\';parivSearch();return false;">clearing the filters</a>, or a different search term.' : 'Try a different type, language or search term.') + '</div>' +
      (term2 ? dymHTML(term2, names2, 'parivSearch') : '') + '</div>';
    return;
  }
  box.innerHTML = PHITS.slice(0,(PPAGE+1)*PPER).map(function(k){
    var ic = (window.PARIV_IC||[]).some(function(x){ return x.no === k.n; });
    var alts = (window.PARIV_ALT||[]).filter(function(a){ return a.kruti_no === k.n; }).map(function(a){ return a.alt; });
    var pt = cleanTitle(k.t), pnm = cleanTitle(k.nm || '');
    if (!/[\w\u0900-\u097F]/.test(pnm)) pnm = '';   /* the source uses a bare "-" for none */
    var vol = k.w.replace(/^\d+\.\s*/, '').replace(/\s*\(\d+\)$/, '');
    var det = [k.ex, (k.l || []).join(', '), k.fm].filter(Boolean).join(' \u00b7 ');
    return '<button class="result result-btn" onclick="openPariv(' + k.n + ')">' +
      '<div class="r-head">' +
        '<span class="r-title">' + esc(iastTitle(pt) + (pnm ? '  \u2014  ' + iastTitle(pnm) : '')) + '</span>' +
        (/[\u0900-\u097F]/.test(pt) ? '<span class="r-title-hi dev">' + esc(pt) + '</span>' : '') +
        (ic ? '<span class="r-tag-ic">partial</span>' : '') +
        '<span class="r-no">#' + k.n + '</span>' +
      '</div>' +
      (englishGloss(pt + ' ' + (k.ex || '')) ? '<p class="r-en"><span class="r-lbl">In English</span>' +
        esc(englishGloss(pt + ' ' + (k.ex || ''))) + '</p>' : '') +
      '<div class="r-src"><span class="r-lbl">Volume</span>' + biling(romanExpand(vol), vol) + '</div>' +
      '<div class="r-author"><span class="r-lbl">Author</span>' +
        biling((romanExpand(k.au || '') || 'Author not recorded') +
                 (k.sv ? ' \u00b7 ' + romanExpand(k.sv) : ''),
               (k.au || '') + (k.sv && /[\u0900-\u097F]/.test(k.sv) ? ' \u00b7 ' + k.sv : '')) + '</div>' +
      '<div class="r-snip"><span class="r-lbl">Details</span>' + biling(romanExpand(det), det) +
        (alts.length ? '  —  also known as: ' + esc(alts.slice(0,3).join(', ')) : '') + '</div>' +
    '</button>';
  }).join('');
  if ((PPAGE+1)*PPER < PHITS.length){
    box.innerHTML += '<button class="btn btn-ghost btn-center k-more" onclick="PPAGE++;paintPariv()">' +
      'Show more (' + (PHITS.length-(PPAGE+1)*PPER) + ' remaining)</button>';
  }
}

function openPariv(no){
  var k = (window.PARIV||[]).find(function(x){ return x.n===no; });
  if (!k) return;
  SUCHI_CUR = { rec:k, kind:'pariv' };
  var alts = (window.PARIV_ALT||[]).filter(function(a){ return a.kruti_no===no; }).map(function(a){ return a.alt; });
  var ic   = (window.PARIV_IC||[]).find(function(x){ return x.no===no; });

  document.getElementById('parivBody').innerHTML =
    '<p class="mini-label">' + esc(k.w.replace(/^\d+\.\s*/,'').replace(/\s*\(\d+\)$/,'')) + ' · Kruti #' + no + '</p>' +

    '<h3 class="rec-title">' + esc(iastTitle(cleanTitle(k.t))) +
      (k.nm ? ' <span class="rec-nm">' + esc(iastTitle(cleanTitle(k.nm))) + '</span>' : '') +
      (/[\u0900-\u097F]/.test(k.t) ? '<span class="rec-title-hi dev">' + esc(cleanTitle(k.t)) + '</span>' : '') + '</h3>' +
    '<p class="rec-roman">' + biling(iastTitle(cleanTitle(k.t)) +
      (k.nm ? ' \u2014 ' + iastTitle(cleanTitle(k.nm)) : ''),
      hindiTitle(cleanTitle(k.t), k.w || ''), 'rec-hi-sm') + '</p>' +
    (englishGloss(cleanTitle(k.t) + ' ' + (k.ex || ''))
      ? '<p class="rec-en">' + esc(englishGloss(cleanTitle(k.t) + ' ' + (k.ex || ''))) + '</p>' : '') +

    '<div class="rec-lead">' +
      '<b>' + biling(romanExpand(orNotStated(k.au)), k.au || '', 'rec-hi-sm') + '</b>' +
    '</div>' +

    '<div class="rec-grid">' +
      recField('Date (Saṁvat)', orNotStated(k.sv)) +
      recField('Language', (k.l||[]).join(', ') || 'not stated') +
      recField('Form', k.fm || 'not stated') +
      recField('Extent', readableExtent(k.ex)) +
      recField('Completeness', k.cp || 'not stated') +
    '</div>' +

    (k.op ? '<div class="rec-block">' +
        '<span class="mini-label">Opening — closing words</span>' +
        '<p class="rec-quote dev">' + esc(k.op) + '</p>' +
        '<p class="rec-roman-sm">' + esc(iast(k.op)) + '</p>' +
      '</div>' : '') +

    (alts.length ? '<div class="rec-block">' +
        '<span class="mini-label">Also known as (' + alts.length + ')</span>' +
        '<ul class="rec-gloss">' + alts.map(function(a){
          return '<li><b>' + esc(a) + '</b> <span class="r-roman-sm">' + esc(iastTitle(a)) + '</span></li>'; }).join('') +
        '</ul></div>' : '') +

    (ic ? '<div class="rec-block rec-ic">' +
        '<span class="mini-label">Note — this kriti is incomplete</span>' +
        '<p class="rec-none">The source document marks this work as त्रुटक or अपूर्ण (partial / incomplete text survives).</p>' +
      '</div>' : '') +

    (k.pb ? '<div class="rec-block">' +
        '<span class="mini-label">Publication reference</span>' +
        '<p class="rec-none">Cross-reference #' + k.pb + ' in the Aagam Suchi' +
          (pubById && pubById(k.pb) ? ' — <button class="xref" onclick="jumpToPub(' + k.pb + ')">open that publication</button>' : '') +
          '.</p>' +
      '</div>' : '') +

    suchiAiPanel('pariv');

  openModal('parivModal');
}

/* ===========================================================
   PLAIN-LANGUAGE SEARCH
   The model only chooses filter VALUES; the search itself runs
   on the real data, and the reader is shown how the question
   was understood before the results change.
   =========================================================== */
function enableNaturalLanguage(){
  /* The ask row is part of the product, not a hidden extra. If the key is
     missing, using it explains exactly what to configure. */
  var row = document.getElementById('nlRow');
  if (row) row.hidden = false;
}

function openFromLink(){
  var n = +new URLSearchParams(location.search).get('open');
  if (!n) return;
  setTimeout(function(){
    if (DATASET === 'kruti') openKruti(n);
    if (DATASET === 'aagam') openAagam(n);
    if (DATASET === 'pariv') openPariv(n);
  }, 300);
}

async function runNlQuery(){
  var q = (document.getElementById('nlQ').value || '').trim();
  if (!q) return;
  var read = document.getElementById('nlReading');
  read.hidden = false;
  read.textContent = 'Reading your question\u2026';
  try {
    var f = await askInPlainLanguage(q, DATASET);
    var applied = [];
    if (DATASET === 'aagam'){
      AFILTER = { agam:'all', pub:'all', script:'all' };
      if (f.agamSerial && document.getElementById('aAgam')){
        AFILTER.agam = String(f.agamSerial);
        document.getElementById('aAgam').value = String(f.agamSerial);
        applied.push('Agam sutra ' + f.agamSerial);
      }
      if (f.publisher){ AFILTER.pub = f.publisher; applied.push('publisher matching "' + f.publisher + '"'); }
      NL_YEAR = { from:f.yearFrom || null, to:f.yearTo || null };
      if (NL_YEAR.from || NL_YEAR.to) applied.push('V.S. ' + (NL_YEAR.from || 'any') + '\u2013' + (NL_YEAR.to || 'any'));
      document.getElementById('q').value = f.text || '';
      aagamSearch();
    } else if (DATASET === 'pariv'){
      PFILTER = { type:'all', lang:'all', complete:'all' };
      if (f.type && (window.PARIV_TYPES||[]).indexOf(f.type) > -1){
        PFILTER.type = f.type;
        var eT = document.getElementById('pType'); if (eT) eT.value = f.type;
        applied.push('type ' + f.type);
      }
      if (f.language){
        var LMAP = { 'Prakrit':'\u092a\u094d\u0930\u093e.', 'Sanskrit':'\u0938\u0902.', 'Gujarati':'\u0917\u0941.', 'Hindi':'\u0939\u093f\u0902.', 'Maru-Gurjara':'\u092e\u093e.\u0917\u0941.', 'English':'\u0905\u0902.' };
        var lv = LMAP[f.language] || f.language;
        PFILTER.lang = lv;
        var eL = document.getElementById('pLang'); if (eL) eL.value = lv;
        applied.push(f.language);
      }
      document.getElementById('q').value = f.text || '';
      parivSearch();
    } else {
      KFILTER = { agam:'all', type:'all', lang:'all' };
      if (f.agamSerial && document.getElementById('kAgam')){
        KFILTER.agam = String(f.agamSerial);
        document.getElementById('kAgam').value = String(f.agamSerial);
        applied.push('Agam sutra ' + f.agamSerial);
      }
      if (f.type){ KFILTER.type = f.type; var e1 = document.getElementById('kType'); if (e1) e1.value = f.type; applied.push('type ' + f.type); }
      if (f.language){ KFILTER.lang = f.language; var e2 = document.getElementById('kLang'); if (e2) e2.value = f.language; applied.push(f.language); }
      document.getElementById('q').value = f.text || '';
      krutiSearch();
    }
    read.innerHTML = '<b>Read as:</b> ' + esc(f.reading || applied.join(' \u00b7 ') || 'a free-text search') +
      (applied.length ? '  <span class="nl-chips">' + applied.map(function(a){
        return '<span class="nl-chip">' + esc(a) + '</span>'; }).join('') + '</span>' : '') +
      '  <button class="xref" onclick="clearNl()">clear</button>';
  } catch (e) {
    read.textContent = (e.message === 'nokey')
      ? aiKeyHelp() + ' The filters above still work.'
      : 'Could not read that question just now \u2014 try again, or use the filters above.';
  }
}
function clearNl(){
  NL_YEAR = { from:null, to:null };
  document.getElementById('nlQ').value = '';
  document.getElementById('nlReading').hidden = true;
  document.getElementById('q').value = '';
  if (DATASET === 'aagam'){ AFILTER = { agam:'all', pub:'all', script:'all' };
    ['aAgam','aPub','aEra'].forEach(function(id){ var e = document.getElementById(id); if (e) e.value = 'all'; });
    aagamSearch();
  } else { KFILTER = { agam:'all', type:'all', lang:'all' };
    ['kAgam','kType','kLang'].forEach(function(id){ var e = document.getElementById(id); if (e) e.value = 'all'; });
    krutiSearch();
  }
}


/* ===========================================================
   GATE + AUTH BOOT  —  must come before the product init below,
   so a gated page never paints before it leaves.
   =========================================================== */
var GG_BLOCKED = false;
(function(){
  if (typeof requireAccess !== 'function') return;
  GG_BLOCKED = !requireAccess();               /* true = leaving for the home page */
  if (GG_BLOCKED) return;

  if (document.getElementById('loginModal')){
    guardProductLinks();
    var q = null; try { q = new URLSearchParams(location.search); } catch(e){}
    var want = q && q.get('auth');
    if (want && !hasAccess()){
      setTimeout(function(){ openAuth(want === 'old' ? 'old' : 'new'); }, 350);
    }
  }
})();

/* ===========================================================
   PRODUCT PAGE INIT  —  deliberately the last thing in this file
   -----------------------------------------------------------
   Reads ?id=, fills the header and paints the first page of
   results. It calls into the paint functions straight away, which
   read the glossary, abbreviation and transliteration tables
   declared above. `var` hoists a declaration but not its value, so
   running this any earlier makes those tables `undefined` at paint
   time and the product renders nothing. New tables can be added
   anywhere above this point.
   =========================================================== */
/* ---------- v44.23: the page of a product made of books (products.js, page:"books") ----------
   A question box first (it leads to ask.html, which answers only from this product), then which books are included, then the reader and
   what is said about the volumes. The directory search, its results and the plans box are taken off the page. True when it painted the page. */
/* ---------- v44.6 (23 Nov 2026): Aagam Kalanidhan Volume 1, page by page ----------
   v44.23 (owner's word of 31 Dec 2026): shown as live text, no draft label; one line, "Compare with the printed book before citing.", stays.
   A reader under the Volumes list: choose a book (or the Flow Chart), then move page by page in printed-book order.
   Data: kalanidhan/data/index.json, then ONE book file fetched when that book is opened (the v41 rule for books).
   What it never does: search, send any of this text to the AI or to verifyQuotes, or show a page on the owner's
   do-not-publish list (those pages are stubs in the data: {omitted:true}, no text at all).
   Book text sits inside [data-no-i18n] so the language switch never translates it (owner's rule). The labels around
   it are interface text with Hindi and Gujarati drafts in gg-i18n.js. Address of a page: #kal-<book>-<printed page>.
   v44.11 A8 (1 Dec 2026): the reader no longer sits at the foot of the page, after the brochure picture, where it was two
   to three screens down and easy to miss. It now stands FIRST in the Volumes area: the 12 books and the Flow Chart as
   TILES (number, name, how many pages the reader holds, the printed page range), under one heading. A tile opens that book right there, under the tiles (the page is scrolled to it only after such a click).
   The numbers on the tiles come from index.json; the Flow Chart's count is not in that file, so its tile shows it only
   once the Flow Chart has been opened. Still one small file with the page, one book file per book opened. */
/* one page of the book as HTML: the reader below and the page beside an answer (gg-answer.js) */
var ggKalPageHTML = window.ggKalPageHTML = (function(){
  function cell(c){
    if (typeof c === 'string') return '<td>' + esc(c) + '</td>';
    var tag = c.h ? 'th' : 'td', a = '';
    if (c.cs > 1) a += ' colspan="' + (+c.cs) + '"';
    if (c.rs > 1) a += ' rowspan="' + (+c.rs) + '"';
    if (c.hl) a += ' class="kal-hl"';
    return '<' + tag + a + '>' + esc(c.t == null ? '' : String(c.t)) + '</' + tag + '>';
  }
  function lines(s){ return esc(s || '').replace(/\n/g, '<br>'); }
  /* v44.28: a line of print is not a sentence. Lines are joined where the print only ran out of room; a list, a numbered note, a verse or a short label keeps its own line. No letter is changed */
  var ITEM = /^(?:[•→»►▪✓✔~*]|[-–]\s|\(?[0-9૦-૯०-९]{1,3}[.)]\s|\(?(?:M\d+|[A-Z]|[IVX]+|[ivx]+)[.)]\s|(?:Footnote|Step|શંકા|સમાધાન|शंका|समाधान)\b)/;
  function flow(s){
    var L = String(s || '').split('\n').filter(function(x){ return x.trim(); }), max = Math.max.apply(null, L.map(function(x){ return x.length; }).concat(0)), out = [], prev = '';
    L.forEach(function(x){
      var t = x.trim(), last = out.length - 1, cut = !prev || /^\s{2,}/.test(x) || ITEM.test(t) || max < 32 || prev.length < max * 0.62 || /(?:[।॥|:：]|:-)$/.test(prev);
      if (cut) out.push(t); else out[last] += (/\S-$/.test(prev) ? '' : ' ') + t;
      prev = t;
    });
    return out;
  }
  var DEF = /^(?:Footnote\s*)?\(?(M\d+|[A-H]|[0-9]{1,2}|[०-९૦-૯]{1,2})\s?[.:)]/;
  function num(k){ return k.replace(/[૦-૯]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0x0AE6 + 0x0966); }); }   /* Gujarati and Devanagari numbers of a footnote are one */
  function dk(t){ var m = DEF.exec(t); return m ? ' data-d="' + num(m[1]) + '"' : ''; }
  /* the marks that have a note on this page become buttons (gg-read.js opens the note) */
  function marks(html){
    var have = {}; html.replace(/ data-d="([^"]+)"/g, function(_, k){ have[k] = 1; });
    return html.replace(/\[([^\[\]<>]{1,9})\]/g, function(all, k){ var L = k.split(/[,-]/).map(function(x){ return num(x.trim()); }).filter(function(x){ return have[x]; }); return L.length ? '<button type="button" class="kal-mk" aria-expanded="false" data-k="' + L.join(',') + '">' + all + '</button>' : all; });
  }
  /* a line of the person who typed the book ("Bold in print ..."), not of the book: a word about the print, or mostly English beside Indian letters (as in _source/hybrid-search/kal.py) */
  function typist(t){
    if (/^\s*(?:Footnote|Tree)/.test(t)) return false;
    return /^\s*(?:Green|Red|Blue|Arrow|Title|Logo|Columns?|Rows?|Right|Left|Top|Table|Part)\b/.test(t) || (t.match(/[A-Za-z]/g) || []).length >= (t.match(/[\u0900-\u097F\u0A80-\u0AFF]/g) || []).length;
  }
  /* a tree diagram of the book, typed as indented lines: drawn again. null when it is not one */
  function tree(t){
    var L = String(t).split('\n'); if (!/^\s*Tree diagram \(indentation/.test(L[0]) || L.length < 3) return null;
    var root = { k:[] }, st = [[-1, root]];
    L.slice(1).forEach(function(x){ if (!x.trim()) return; var d = /^ */.exec(x)[0].length, n = { t:x.trim(), k:[] }; while (st[st.length - 1][0] >= d) st.pop(); st[st.length - 1][1].k.push(n); st.push([d, n]); });
    var deep = 0; function ul(K, d){ deep = Math.max(deep, d); return K.length ? '<ul>' + K.map(function(n){ return '<li><span>' + esc(n.t) + '</span>' + ul(n.k, d + 1) + '</li>'; }).join('') + '</ul>' : ''; }
    return '<figure class="kal-tree">' + ul(root.k, 0) + '</figure>';
  }
  function pageHTML(pg){
    var head = '<p class="kal-meta"><span>Printed page</span> <b data-no-i18n>' + esc(pg.book_page || '—') + '</b>' +
      (pg.chart ? ' <span data-no-i18n>· ' + esc(pg.chart) + '</span>' : '') + '</p>';
    if (pg.omitted) return head + '<p class="kal-msg">This page is not shown on the site.</p>';
    var typed = [], body = (pg.blocks || []).map(function(b){
      if (b.type === 'heading') return '<h3 class="kal-h"' + dk(b.text) + '>' + lines(b.text) + '</h3>';
      if (b.type === 'para') return flow(b.text).map(function(t){ return '<p' + dk(t) + (ITEM.test(t) ? ' class="kal-item"' : '') + '>' + esc(t) + '</p>'; }).join('');
      if (b.type === 'note' || b.type === 'footnote'){
        var tr = tree(b.text); if (tr) return tr;
        if (b.type === 'note' && typist(b.text)){ typed.push(b.text); return ''; }
        return '<p class="kal-foot"' + dk(b.text) + '>' + lines(b.text) + '</p>';
      }
      if (b.type === 'table') return '<div class="kal-tw"><table class="kal-t">' + (b.rows || []).map(function(r){ return '<tr>' + r.map(cell).join('') + '</tr>'; }).join('') + '</table></div>';
      return '';
    }).join('');
    var extra = '';
    if (typed.length) extra += '<details class="kal-typed"><summary>Notes of the typist, not the book’s text</summary><div data-no-i18n>' + typed.map(function(t){ return '<p class="kal-note">' + lines(t) + '</p>'; }).join('') + '</div></details>';
    if (pg.not_transcribed) extra += '<p class="kal-msg">This page has a picture or diagram that is not reproduced here.</p>';
    if (pg.still_uncertain && pg.still_uncertain.length)
      extra += '<div class="kal-unc"><p>Still unclear in the scan</p><ul data-no-i18n>' + pg.still_uncertain.map(function(u){ return '<li>' + esc(u) + '</li>'; }).join('') + '</ul></div>';
    return head + '<div class="kal-text" data-no-i18n>' + marks(body) + '</div>' + extra;
  }
  return pageHTML;
})();
function ggKalReader(box, cfg){
  var v = '?v=' + encodeURIComponent(cfg.stamp || '');
  var cache = {}, idx = null, cur = null;   /* cur = { book, pages, i } */
  var wrap = document.createElement('div'); wrap.className = 'kal'; wrap.id = 'kalReader';
  wrap.innerHTML =
    '<div class="kal-top"><h2 class="nos-h">Read Volume 1</h2></div>' +
    '<div class="kal-books" id="kalBooks"><p class="kal-msg">Loading…</p></div>' +
    '<p class="kal-draft" id="kalDraft">Compare with the printed book before citing.</p>';
  var firstVol = box.querySelector('.nos-vol');   /* first in the Volumes area: before the description of Volume 1 */
  if (firstVol) box.insertBefore(wrap, firstVol); else box.appendChild(wrap);
  /* v44.12 A9 (2 Dec 2026): the tiles come first. The cover leaves the header and the book's website link leaves Volume 1;
     both go BELOW the tiles, into a quiet "About the book" strip at the foot of the reader: the cover as a small thumbnail,
     the link as plain small text, last in the strip. Nothing is deleted. A book opened from a tile shows above this strip. */
  (function(){
    var hd = document.querySelector('header.prod-hero'); if (hd) hd.classList.add('kal-hero');   /* a tighter header on this page only (style.css) */
    var cov = document.getElementById('nosCover'), lnk = box.querySelector('.nos-link');
    if (!cov && !lnk) return;
    var ab = document.createElement('div'); ab.className = 'kal-about'; ab.id = 'kalAbout';
    ab.innerHTML = '<p class="kal-about-h">About the book</p>';
    if (cov){
      var hero = cov.parentNode; hero.removeChild(cov); hero.classList.remove('nos-hero');
      cov.className = 'nos-cover kal-thumb';
      var cap = document.createElement('figcaption'); cap.textContent = 'Cover of the book'; cov.appendChild(cap);
      ab.appendChild(cov);
    }
    if (lnk){
      var a = lnk.querySelector('a'); if (a) a.className = 'kal-about-a';
      lnk.parentNode.removeChild(lnk); lnk.className = 'nos-link kal-about-link'; ab.appendChild(lnk);
    }
    wrap.appendChild(ab);
  })();
  var $ = function(i){ return document.getElementById(i); };
  /* The page view is built on the first book opened, so the page never holds an empty box or an empty list (K2-7). */
  function ensureView(){
    if ($('kalView')) return;
    var view = document.createElement('div'); view.className = 'kal-view'; view.id = 'kalView';
    view.innerHTML =
      '<p class="kal-now"><span>Now reading:</span> <b id="kalNow">…</b></p>' +
      '<div class="kal-nav" id="kalBar"><button type="button" class="btn btn-ghost" id="kalPrev"><span aria-hidden="true">← </span><span class="kal-w">Previous</span></button>' +
      '<select id="kalPage" aria-label="Page" data-no-i18n></select>' +
      '<button type="button" class="btn btn-ghost" id="kalNext"><span class="kal-w">Next</span><span aria-hidden="true"> →</span></button><span class="kal-zs" data-no-i18n>' + (window.ggRead ? ggRead.buttons : '') + '</span></div>' +
      '<div class="kal-page" id="kalPageBody"><p class="kal-msg">Loading…</p></div>' +
      '<div class="kal-nav kal-foot-nav"><button type="button" class="btn btn-ghost" id="kalPrev2"><span aria-hidden="true">← </span><span>Previous</span></button><span id="kalAt" class="kal-msg" data-no-i18n></span><button type="button" class="btn btn-ghost" id="kalNext2"><span>Next</span><span aria-hidden="true"> →</span></button></div>';
    wrap.insertBefore(view, $('kalAbout'));   /* v44.12 A9: above the "About the book" strip (appended when there is none) */
    function turn(i){ if (!cur) return; show(i); top(); }   /* a new page begins at its top */
    ['kalPrev', 'kalPrev2'].forEach(function(x){ $(x).addEventListener('click', function(){ if (cur) turn(cur.i - 1); }); });
    ['kalNext', 'kalNext2'].forEach(function(x){ $(x).addEventListener('click', function(){ if (cur) turn(cur.i + 1); }); });
    $('kalPage').addEventListener('change', function(){ turn(+this.value); });
    if (window.ggRead) ggRead.apply();
  }
  var moved = false; ['wheel', 'touchmove', 'keydown', 'mousedown'].forEach(function(e){ window.addEventListener(e, function(){ moved = true; }, { passive:true }); });   /* the reader's own scrolling wins */
  function top(){   /* the page under the bar */
    var y = $('kalBar').getBoundingClientRect(), nav = document.querySelector('nav'), b = $('kalPageBody').getBoundingClientRect().top - (nav ? nav.getBoundingClientRect().height : 0) - y.height - 10;
    window.scrollTo({ top:window.scrollY + b, behavior:'instant' });
  }
  function fail(el){ el.innerHTML = '<p class="kal-msg">Could not load this part of the book. Please try again.</p>'; }
  function getJSON(url){ return fetch(url + v).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); }); }

  function show(i){
    if (!cur) return;
    cur.i = Math.max(0, Math.min(cur.pages.length - 1, i));
    var pg = cur.pages[cur.i];
    $('kalPage').value = String(cur.i);
    $('kalPageBody').innerHTML = ggKalPageHTML(pg);
    $('kalPrev').disabled = $('kalPrev2').disabled = cur.i === 0; $('kalNext').disabled = $('kalNext2').disabled = cur.i === cur.pages.length - 1; $('kalAt').textContent = (cur.i + 1) + ' / ' + cur.pages.length;
    try { history.replaceState(null, '', '#kal-' + cur.book + '-' + encodeURIComponent(pg.book_page || ('i' + cur.i))); } catch(e){}
  }
  function openBook(book, want){
    ensureView();
    Array.prototype.forEach.call(document.querySelectorAll('#kalBooks button'), function(b){
      var on = b.getAttribute('data-book') === book; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on){   /* which book is open, said above the page: a book's name is book text (not translated); the Flow Chart's is a label */
        var label = b.getAttribute('data-name'), nm = b.querySelector('.kal-bname'), no = b.querySelector('.kal-bno');
        $('kalNow').innerHTML = label ? esc(label) : '<span data-no-i18n>' + esc(((no ? no.textContent + ' ' : '') + (nm ? nm.textContent : book)).trim()) + '</span>';
      }
    });
    $('kalPageBody').innerHTML = '<p class="kal-msg">Loading…</p>';
    var p = cache[book] || (cache[book] = (book === 'FC'
      ? getJSON(cfg.base + idx.flowchart).then(function(d){ return d.tiles; })
      : getJSON(cfg.base + 'book-' + book + '.json').then(function(d){ return d.pages; })));
    p.then(function(pages){
      cur = { book:book, pages:pages, i:0 };
      if (book === 'FC'){   /* the Flow Chart's count is known only now (index.json does not hold it) */
        var fc = document.querySelector('#kalBooks button[data-book="FC"]');
        if (fc && !fc.querySelector('.kal-bpages')){ var sp = document.createElement('span'); sp.className = 'kal-bpages'; sp.textContent = pages.length === 1 ? '1 part' : pages.length + ' parts'; fc.appendChild(sp); }
      }
      $('kalPage').innerHTML = pages.map(function(pg, i){
        return '<option value="' + i + '">' + esc((pg.book_page || '—') + (pg.chart ? ' · ' + pg.chart : '') + (pg.omitted ? ' · —' : '')) + '</option>';
      }).join('');
      var at = 0;
      if (want) pages.forEach(function(pg, i){ if (String(pg.book_page) === want) at = i; });
      show(at); if (want && !/[?&]cite=/.test(location.search)) [300, 750].forEach(function(ms){ setTimeout(function(){ if (!moved) top(); }, ms); });   /* a link to a page leads to that page; a cited link goes to its words (gg-mark.js) */
    }).catch(function(){ delete cache[book]; fail($('kalPageBody')); });
  }
  getJSON(cfg.index).then(function(d){
    idx = d;
    /* v44.11 A8: tiles. Number, name, how many pages the reader holds (index.json "pages"), the printed page range. */
    $('kalBooks').innerHTML = d.books.map(function(b){
      var r = b.range ? b.range[0] + '–' + b.range[1] : '', n = +b.pages || 0;
      return '<button type="button" class="kal-book" data-book="' + esc(b.book) + '" aria-pressed="false"><span class="kal-bno" data-no-i18n>' + esc(b.book) + '</span> ' +
        '<span class="kal-bname" data-no-i18n>' + esc(b.name) + '</span> ' +
        '<span class="kal-bpages">' + (n === 1 ? '1 page' : n + ' pages') + '</span>' +
        (r ? ' <span class="kal-brange"><span>printed pages</span> <span data-no-i18n>' + esc(r) + '</span></span>' : '') + '</button>';
    }).join('') + '<button type="button" class="kal-book kal-fc" data-book="FC" data-name="Flow Chart (Annexure 5)" aria-pressed="false"><span class="kal-bname">Flow Chart (Annexure 5)</span></button>';
    var how = document.createElement('p'); how.className = 'kal-how'; how.id = 'kalHow';
    how.textContent = d.books.length + ' books and the Flow Chart. Choose one to read it here.';
    wrap.insertBefore(how, $('kalBooks'));
    Array.prototype.forEach.call(document.querySelectorAll('#kalBooks button'), function(b){
      b.addEventListener('click', function(){
        openBook(b.getAttribute('data-book'));
        /* the text opens under the tiles: bring it into view, but only when it is not already on the screen */
        var vw = $('kalView'), r = vw && vw.getBoundingClientRect();
        if (r && (r.top < 0 || r.top > (window.innerHeight || 800) * 0.6) && vw.scrollIntoView) vw.scrollIntoView({ block:'start', behavior:'smooth' });
      });
    });
    function fromHash(){
      var m = /^#kal-([0-9A-Z]+)-(.+)$/.exec(location.hash || '');
      if (!m) return;
      var want = decodeURIComponent(m[2]);
      if (cur && cur.book === m[1] && String(cur.pages[cur.i].book_page) === want) return;   /* our own replaceState */
      openBook(m[1], want);
    }
    fromHash();
    window.addEventListener('hashchange', fromHash);   /* a link to another page of the book, while the reader is open */
  }).catch(function(){ fail($('kalBooks')); });
}

function ggBooksPage(){
  var id0 = null; try { id0 = new URLSearchParams(location.search).get('id'); } catch(e){}
  var p = PRODUCTS.filter(function(x){ return x.id === id0; })[0];
  if (!p || p.page !== 'books') return false;
  document.title = p.latin + ' · Gitarth Ganga';
  var head = document.querySelector('header.prod-hero'); if (head) head.classList.add('kal-hero');   /* the tighter header */
  document.getElementById('pDev').textContent = p.dev;
  pTitle.textContent = p.latin;
  document.getElementById('pAbout').textContent = p.about;
  document.getElementById('pTag').textContent = p.tag;
  function img(o){ return '<img src="' + esc(o.src) + '" width="' + o.w + '" height="' + o.h + '" alt="' + esc(o.alt) + '" loading="lazy" decoding="async">'; }
  var hw = pTitle.parentNode;
  if (p.cover && hw && !document.getElementById('nosCover')){
    var txt = document.createElement('div'); txt.className = 'nos-hero-text';
    while (hw.firstChild) txt.appendChild(hw.firstChild);
    var fig = document.createElement('figure'); fig.className = 'nos-cover'; fig.id = 'nosCover'; fig.innerHTML = img(p.cover);
    hw.appendChild(txt); hw.appendChild(fig); hw.classList.add('nos-hero');
  }
  var ws = document.querySelector('section.workspace .wrap');
  if (ws){
    ['.search-box', '#results', '.upsell'].forEach(function(s){ var e = ws.querySelector(s); if (e) e.parentNode.removeChild(e); });
    var vols = (p.volumes || []).map(function(v){
      var notes = v.notes || (v.note ? [v.note] : []);
      return '<div class="nos-vol"><span class="nos-vol-no">' + esc(v.label) + '</span>' +
        '<span class="dev nos-title" data-no-i18n>' + esc(v.title) + '</span>' +
        notes.map(function(n){ return '<p>' + esc(n) + '</p>'; }).join('') +
        (v.image ? '<figure class="nos-fig">' + img(v.image) + (v.image.caption ? '<figcaption>' + esc(v.image.caption) + '</figcaption>' : '') + '</figure>' : '') +
        (v.link ? '<p class="nos-link"><a class="btn btn-ghost" href="' + esc(v.link.href) + '" target="_blank" rel="noopener noreferrer">' + esc(v.link.label) + '</a></p>' : '') +
        '</div>';
    }).join('');
    var box = document.createElement('div'); box.className = 'nos'; box.id = 'notOnSite';
    box.innerHTML =
      '<form class="omni omni-light omni-page" action="ask"><input type="hidden" name="in" value="' + esc(p.id) + '"><label class="omni-lbl" for="askQ">Ask a question</label>' +
        '<div class="omni-row"><input id="askQ" name="ask" type="search" required maxlength="1200" autocomplete="off" placeholder="' + esc(p.ask.ph) + '"><button class="btn btn-light" type="submit">Ask</button></div>' +
        '<p class="omni-line">' + esc(p.ask.line) + '</p></form>' +
      (p.read ? '<p class="nos-link"><a class="btn btn-ghost" href="' + esc(p.read) + '">Read this book page by page</a></p>' : '') +
      (vols ? '<h2 class="nos-h">Volumes</h2>' + vols : '');
    ws.insertBefore(box, ws.firstChild);
    if (p.reader) ggKalReader(box, p.reader);   /* v44.6 */
  }
  var ag = document.getElementById('alsoGrid');
  if (ag) ag.innerHTML = ggRelated(p).map(cardHTML).join('');
  window.CURRENT_PRODUCT = p;
  return true;
}
if (pTitle && !GG_BLOCKED && !ggBooksPage()) {
  /* a query carried in from the home-page search box */
  (function(){
    var q0 = null; try { q0 = new URLSearchParams(location.search).get('q'); } catch(e){}
    var qb = document.getElementById('q');
    if (q0 && qb) qb.value = q0;
  })();
  var id = new URLSearchParams(window.location.search).get('id');
  var p = PRODUCTS.filter(function(x){ return x.id === id; })[0] || PRODUCTS[0];

  document.title = p.latin + ' \u00b7 Gitarth Ganga';
  document.getElementById('pDev').textContent = p.dev;
  pTitle.textContent = p.latin;
  document.getElementById('pAbout').textContent = p.about;
  document.getElementById('pTag').textContent = p.tag;
  document.getElementById('q').placeholder = p.placeholder;
  var up = document.getElementById('upsellLine');
  if (up) up.textContent = 'Open the whole corpus for ' + p.latin + '.';

  /* Both directories run on real parsed catalogues. */
  if (p.id === 'kruti-suchi' && typeof KRUTI !== 'undefined'){
    DATASET = 'kruti';
    buildKrutiFilters();
    document.getElementById('q').placeholder =
      'Search ' + KRUTI.length + ' kritis \u2014 author, agam, type or number';
    krutiSearch();
    enableNaturalLanguage();
    openFromLink();
  } else if (p.id === 'jain-kruti-parivarik-kosh' && typeof PARIV !== 'undefined'){
    DATASET = 'pariv';
    buildParivFilters();
    document.getElementById('q').placeholder =
      'Search ' + PARIV.length + ' kritis \u2014 work name, author, type or alternative title';
    parivSearch();
    enableNaturalLanguage();
    openFromLink();
  } else if (p.id === 'aagam-suchi' && typeof AAGAM !== 'undefined'){
    DATASET = 'aagam';
    buildAagamFilters();
    document.getElementById('q').placeholder =
      'Search ' + AAGAM.length + ' editions \u2014 title, publisher, editor or year';
    aagamSearch();
    enableNaturalLanguage();
    openFromLink();
  } else {
    renderResults(p.samples);
    var hint = document.querySelector('.search-hint');
    if (hint) hint.textContent = 'The catalogue for this product is being prepared. ' +
      'The entries below are examples drawn from the institute\'s source volumes.';
  }

  var others = ggRelated(p);   /* v44.4 K1: every other product (was the first three) */
  var ag = document.getElementById('alsoGrid');
  if (ag) ag.innerHTML = others.map(cardHTML).join('');

  window.CURRENT_PRODUCT = p;
}
