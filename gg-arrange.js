/* gg-arrange.js - v44.3 (18 Nov 2026, task A4b). ONE shared function that decides how a Kosh reference is ARRANGED on the page,
   used by every place that draws a reference card (Browse, the Ask page's passage cards and Source box, the sub-subject's
   reference list, the Dictionary tool, the hero card). Display only: the stored text (s.s), the stored granth list (s.g) and
   the stored type (s.t) are never changed, and nothing is reworded or lost. No AI, no network.

   ggArrange(s) -> { text, chips, hidden, dict, page, tail, at }
     text   what is shown on top
     chips  what is shown in the grey line(s) below, one per stored granth, in the stored order
   The rules:
   1. A [bracket] that CLOSES A LINE of the text (the first line, the last line of a many-line passage, or any line between)
      is hidden when it is the same as one of the grey chips. "The same" ignores only what the eye cannot see and how a dash is
      typed: Unicode composition (NFC), no-break and other special spaces, zero-width characters, runs of spaces, and hyphen /
      en dash / em dash. Any real difference in wording and the bracket stays. A bracket in the MIDDLE of a line always stays.
   2. A व्युत्पत्तिअर्थ line (a word and its derivation) is arranged by the PATTERN OF THE LINE, whatever its granth is called:
      - "(granth, पृ. N)" on the first line, where that granth is the chip's granth: the page number moves into the chip;
      - a closing "- <meaning> અર્થમાં." / "- <meaning> अर्थ में।": the meaning moves into the chip, after the granth.
      The headword and its grammar / derivation stay on top. Example:
        stored  चोर - पुं. (चोरयतीति चुर्+अच्) (शब्दरत्नमहोदधि भाग-2, पृ. 868) - ચોરી કરનાર, ચોર અર્થમાં. [शब्दरत्नमहोदधि भाग-2]
        top     चोर - पुं. (चोरयतीति चुर्+अच्)
        chip    शब्दरत्नमहोदधि भाग-2, पृ. 868 - ચોરી કરનાર, ચોર અર્થમાં.
      Anything that does not fit the pattern exactly is left where it is stored.
   ggTypeShow(t): the label shown for a stored type. v44.7 (20 Nov 2026, task A4c; owner 20 Nov 2026): the label stays स्वरूप -
   the v44.2 / v44.3 display label for it is withdrawn, so every stored type is now shown as it is stored. The function and its
   (empty) map stay, so every place that shows a type label still goes through this one function.
   ggVishayShow(name): THE ONE display-name override for a Vishay (v44.7 A4c). The key is the name as the data stores it
   (books/names.js "show" and "vb", the "vishay" field of kosh-data.js and of the book lists, the keys of home-data.js); the
   value is what the reader sees. The data files are not edited, and nothing that is sent to the AI goes through this function:
   the AI is still given the name the data holds.
   GG_VISHAY_ORDER / ggVishaySort(list): THE ONE order of the Vishays for every list on the site - by Vishay number, 1 to 7, so
   अरिहंत (Vishay 7) is last. An item that is not a Vishay (the Parivarik Kosh card on the hub) stays after the Vishays. */
(function(W){
'use strict';
var TYPE_SHOW = {};   /* v44.7: owner 20 Nov 2026 - the label stays स्वरूप */
function typeShow(t){ t = String(t == null ? '' : t); return Object.prototype.hasOwnProperty.call(TYPE_SHOW, t) ? TYPE_SHOW[t] : t; }

/* the comparison key: only invisible and typographic differences are removed */
function key(x){
  x = String(x == null ? '' : x);
  try { x = x.normalize('NFC'); } catch(e){}
  return x.replace(/[​-‍⁠﻿­]/g, '')                       /* zero-width characters, soft hyphen */
          .replace(/[   -   　\t\r\n]/g, ' ')      /* no-break and other special spaces */
          .replace(/[‐-―−﹘﹣－]/g, '-')                  /* hyphen, en dash, em dash, minus -> one dash */
          .replace(/ +/g, ' ').trim();
}
var CLOSE_RX = /\s*\[([^\[\]]+)\]\s*$/;                                              /* the bracket that closes a line */
var VYUT_RX = /व्युत्पत्तिअर्थ|वयुत्पत्तिअर्थ/;                                          /* the type, and its one mistyped spelling in the data */
var PAGE_RX = /\s*\(\s*([^()]*?)\s*,\s*(पृ\.?\s*[0-9०-९][0-9०-९\-–—, ]*?)\s*\)/g;      /* "(granth, पृ. N)" */
var TAIL_RX = /^(.*\S)\s+([-–—])\s+(\S[^\n]*?(?:અર્થમા[ંઁ]*|अर्थ\s?में|अर्थमां)\s?[.।]?)\s*$/;   /* "... - <meaning> અર્થમાં." */
var SEG_RX = /^(.*\S)\s+([-–—])\s+(\S[^\n]*)$/;                                       /* the last " - part" of a line */

function arrange(s){
  s = s || {};
  var stored = String(s.s == null ? '' : s.s), chips = (s.g || []).map(String), shown = chips.slice(), keys = chips.map(key);
  var out = { text:stored, chips:shown, hidden:false, dict:false, page:false, tail:false, at:-1 };
  if (!stored) return out;
  var lines = stored.split('\n'), closed0 = -1, i, m, at, j;

  /* 1. the bracket that closes a line, when it is one of the chips */
  for (i = 0; i < lines.length; i++){
    m = CLOSE_RX.exec(lines[i]); if (!m) continue;
    at = keys.indexOf(key(m[1])); if (at < 0) continue;
    lines[i] = lines[i].slice(0, m.index);
    out.hidden = true; if (i === 0) closed0 = at;
    if (!lines[i].trim()){ lines.splice(i, 1); i--; }                                /* the bracket was the whole line: no empty line is left behind */
  }
  if (!lines.join('').trim()){ out.hidden = false; return out; }                     /* the bracket was the whole text: leave it as stored */

  /* 2. a व्युत्पत्तिअर्थ line: the page number and the closing meaning go to the chip of that granth */
  if (VYUT_RX.test(String(s.t || '')) && chips.length){
    var c = closed0 > -1 ? closed0 : (chips.length === 1 ? 0 : -1), first = lines[0];
    if (c > -1){
      var base = key(chips[c]), pm, hit = null;
      PAGE_RX.lastIndex = 0;
      while ((pm = PAGE_RX.exec(first))){
        var inner = pm[1] + ', ' + pm[2];
        if (key(pm[1]) === base){ hit = { m:pm, chip:pm[1] + ', ' + pm[2] }; break; }           /* the chip gains the page number */
        if (key(inner) === base){ hit = { m:pm, chip:null }; break; }                           /* the chip already has it: shown once */
      }
      if (hit){
        first = first.slice(0, hit.m.index) + first.slice(hit.m.index + hit.m[0].length);
        if (hit.chip != null) shown[c] = hit.chip.replace(/\s+/g, ' ').trim();
        out.page = true;
      }
      var tm = TAIL_RX.exec(first);
      if (tm){
        var rest = tm[1], dash = tm[2], meaning = tm[3].replace(/\s+$/, ''), more;
        /* a Gujarati meaning written in two parts ("- ... - ... અર્થમાં."): the part before it, when it is Gujarati only, belongs to it */
        while (/[઀-૿]/.test(meaning) && (more = SEG_RX.exec(rest)) && /[઀-૿]/.test(more[3]) && !/[ऀ-ॿ]/.test(more[3])){
          meaning = more[3] + ' ' + dash + ' ' + meaning; rest = more[1]; dash = more[2];
        }
        first = rest; shown[c] = shown[c] + ' ' + dash + ' ' + meaning; out.tail = true;
      }
      if (out.page || out.tail){
        if (first.trim()){ lines[0] = first.replace(/\s+$/, ''); out.dict = true; out.at = c; }
        else { shown[c] = chips[c]; out.page = out.tail = false; }                              /* nothing would be left on top: leave it as stored */
      }
    }
  }
  for (j = 0; j < lines.length; j++) lines[j] = lines[j].replace(/[ \t]+$/, '');
  out.text = lines.join('\n');
  return out;
}
W.ggArrange = arrange;
W.ggTypeShow = typeShow;

/* v44.7 A4c: the one Vishay display-name override, and the one Vishay order */
var VISHAY_SHOW = { 'मरण एवं संलेखना':'अनशन' };   /* v44.8 A4d, owner 20 Nov 2026: Vishay 4 is shown as अनशन and nothing longer (this replaces the longer name of v44.7) */
function vishayShow(name){ name = String(name == null ? '' : name); return Object.prototype.hasOwnProperty.call(VISHAY_SHOW, name) ? VISHAY_SHOW[name] : name; }
var VISHAY_ORDER = [1, 2, 3, 4, 5, 6, 7];
function vishaySort(list, get){
  get = get || function(x){ return x && x.v; };
  function rank(x){ var i = VISHAY_ORDER.indexOf(+get(x)); return i < 0 ? VISHAY_ORDER.length : i; }
  return (list || []).map(function(x, i){ return { x:x, i:i, r:rank(x) }; })
    .sort(function(a, b){ return (a.r - b.r) || (a.i - b.i); }).map(function(o){ return o.x; });   /* stable: equal ranks keep their order */
}
W.ggVishayShow = vishayShow;
W.GG_VISHAY_ORDER = VISHAY_ORDER.slice();
W.ggVishaySort = vishaySort;
W.ggArrangeKey = key;

/* v44.9 A6 (21 Nov 2026): the SEARCH INDEX. search-index.js is BUILT from the stored data by Work/scripts/a6_build_index.mjs (it
   is data, never typed by hand). It is fetched ONCE and only when something needs it - the "N granth" of a Vishay card or of a
   sub-subject's count line, the home search box - never with the page itself.
   ggIndex() gives a promise of { data, sub:{ no -> { no, v, d, refs, granth } }, vishay:{ v -> { v, subs, refs, granth } }, granth:N },
   or of null when the file could not be loaded: the page then stays as it was, without a granth number.
   "N granth" counts granth NAMES exactly as stored (the address line before its first "," or ">"): nothing is grouped or merged,
   a spelling variant is its own name; a परिचय passage is not a granth reference. ggGranthLine(n) is the one wording: "178 granth". */
var IDX_SRC = 'search-index.js?v=v44.10-2026-11-21', idxP = null;
function idxWrap(I){
  var s = {}, v = {};
  /* v44.10 A7 (owner's decision D-11): `granth` is the number of granth ROWS SHOWN - the spellings that granth-aliases.js shows as
     one row count once; `stored` is the number of names as stored (the A5 audit number). An index built before v44.10 has only the latter. */
  (I.subs || []).forEach(function(r){ s[r[0]] = { no:r[0], v:r[1], d:r[2], refs:r[3], granth:(r[6] != null ? r[6] : r[4]), stored:r[4] }; });
  (I.vishay || []).forEach(function(r){ v[r[0]] = { v:r[0], subs:r[1], refs:r[2], granth:(r[4] != null ? r[4] : r[3]), stored:r[3] }; });
  return { data:I, sub:s, vishay:v, granth:(I.totals || {}).granth_shown || (I.totals || {}).granth || 0 };
}
function ggIndex(){
  if (idxP) return idxP;
  idxP = new Promise(function(res){
    if (W.GG_SEARCH_INDEX){ res(idxWrap(W.GG_SEARCH_INDEX)); return; }
    if (typeof document === 'undefined'){ res(null); return; }
    var sc = document.createElement('script'); sc.src = IDX_SRC; sc.async = true;
    sc.onload = function(){ res(W.GG_SEARCH_INDEX ? idxWrap(W.GG_SEARCH_INDEX) : null); };
    sc.onerror = function(){ idxP = null; res(null); };   /* a later call may try again */
    document.head.appendChild(sc);
  });
  return idxP;
}
function granthLine(n){ return (+n || 0).toLocaleString('en-IN') + ' granth'; }
W.ggIndex = ggIndex;
W.ggGranthLine = granthLine;
})(typeof window !== 'undefined' ? window : globalThis);
