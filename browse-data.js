/* v44 (13 Nov 2026) - BROWSE COUNTS, computed from the data when the page loads, never typed by hand.
   ONE pure function, ggBrowseCounts(names, vishays): no page, no storage, no network; the same input always gives the same
   output, so the offline test (tests/step6_test.mjs) runs it in Node on the real books/names.js.
   Input:  names   = KOSH_NAMES.k       one row per sub-subject: { no:'5.12', d:'Devanagari name', v:5, en:'English name or absent', n:references }
           vishays = KOSH_NAMES.vishay  one row per Vishay:      { v:5, show:'Devanagari name' }
   Output: { vishays:7, subs:507, refs:11042,
             list:[ { v, show, subs, refs, list:[ { no, d, en, n } ...sorted by number ] } ...sorted by Vishay number ] }
   A reference is one entry of a sub-subject's passages (t.sc): a व्युत्पत्तिअर्थ, स्वरूप, व्याख्या, परिचय (Vishay 1 only) ... line
   with its granth. `n` in books/names.js is that count; v44 checked it against every decoded record (507 of 507 equal).
   Loaded before kosh.js on achaurya.html: the Ask page's Vishay chips and the Browse tab both read these numbers. */
(function(root){
  'use strict';

  /* "5.9" before "5.10": compare each dotted part as a number */
  function byNumber(a, b){
    var x = String(a.no).split('.'), y = String(b.no).split('.');
    for (var i = 0; i < Math.max(x.length, y.length); i++){
      var d = (+x[i] || 0) - (+y[i] || 0);
      if (d) return d;
    }
    return 0;
  }

  function ggBrowseCounts(names, vishays){
    var byV = {};
    /* every Vishay the index names, even one with no sub-subject yet */
    (vishays || []).forEach(function(x){ byV[x.v] = { v:x.v, show:x.show || '', subs:0, refs:0, list:[] }; });
    (names || []).forEach(function(e){
      var g = byV[e.v] || (byV[e.v] = { v:e.v, show:'', subs:0, refs:0, list:[] });
      var n = +e.n || 0;                      /* a sub-subject with no reference yet counts 0 and is still listed */
      g.subs += 1;
      g.refs += n;
      g.list.push({ no:e.no, d:e.d || '', en:e.en || '', n:n });
    });
    var list = Object.keys(byV).map(function(k){ return byV[k]; }).sort(function(a, b){ return a.v - b.v; });
    list.forEach(function(g){ g.list.sort(byNumber); });
    return {
      vishays: list.length,
      subs: list.reduce(function(a, g){ return a + g.subs; }, 0),
      refs: list.reduce(function(a, g){ return a + g.refs; }, 0),
      list: list
    };
  }

  root.ggBrowseCounts = ggBrowseCounts;
  root.ggBrowseByNumber = byNumber;
})(typeof window !== 'undefined' ? window : this);
