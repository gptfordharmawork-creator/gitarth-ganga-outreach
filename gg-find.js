/* gg-find.js - v44.10 (21 Nov 2026, task A7). Finding things in the Kosh WITHOUT the AI and without changing the stored data:
   1. ggFind.key(text)        a SEARCH-ONLY key that reads Devanagari, Gujarati and English letters the same way, so that
                              "sthananga" finds स्थानांगसूत्र and a wrong matra does not hide a name. It is made in the browser
                              from the names of the search index and is never written anywhere.
   2. ggFind.rank(q, items)   ranks: the same text, then starts with it, then holds it, then the same SOUND (the key), and only
                              when none of these exists a name one or two letters away ("Did you mean").
   3. ggFind.load()           the search index (search-index.js) and the display groups (granth-aliases.js), fetched once and only
                              when something needs them. Gives the granth ROWS: a group of spellings is ONE row, named by its
                              commonest spelling (owner's decision D-11: display only, nothing merged in the data).
   4. counts for the step-by-step filters (Vishay, type, granth) and the granth picker (letters, type-to-find, 8 rows a page).
   5. the publisher / year HOOK: shown only if the institute's sheet (granth-sheet.js) exists and covers 60 percent of the
      granths in scope. Today the sheet does not exist, so nothing is shown.
   6. ggGranthFill()          the Ask page's two "N granth" display lines, filled from the index after the reader's first action.
   7. v44.11 A8: ggFind.compare(a, b), the alphabetical (Hindi dictionary) order of Devanagari names, for "Sort: A-Z" in Browse;
      counts may also be narrowed by the first letter of a sub-subject's name (F.letter); the picker may open holding words (o.q).
   Interface text is English here; gg-i18n.js holds the Hindi and Gujarati drafts. The verse / passage search (kosh.js,
   books/verse-index.js) is not touched by anything in this file. */
(function(W){
'use strict';
var D = W.document;
var ALIAS_SRC = 'granth-aliases.js?v=v44.10-2026-11-21', SHEET_SRC = 'granth-sheet.js?v=v44.10-2026-11-21', PAGE = 8, SHEET_SHARE = 0.6;
function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function num(n){ return (+n || 0).toLocaleString('en-IN'); }

/* =====================================================================
   1. the search key. Vowels are left out except the one a word begins with (A = अ आ, I = इ ई ए ऐ, U = उ ऊ ओ औ); long and short
   are the same; every nasal (ं ँ ङ ञ ण न म, n, m) is "n"; श ष स, sh, s, ś are "s"; an aspirate is its plain letter (ख = क, th = t,
   ph = f = p); व = v = w; ज़ = z = j; a doubled letter counts once; the nukta and the halant are ignored.
   ===================================================================== */
var CONS = { 'क':'k','ख':'k','ग':'g','घ':'g','ङ':'n','च':'c','छ':'c','ज':'j','झ':'j','ञ':'n','ट':'t','ठ':'t','ड':'d','ढ':'d','ण':'n',
             'त':'t','थ':'t','द':'d','ध':'d','न':'n','प':'p','फ':'p','ब':'b','भ':'b','म':'n','य':'y','र':'r','ल':'l','व':'v','श':'s','ष':'s','स':'s','ह':'h','ळ':'l' };
var INIT = { 'अ':'A','आ':'A','ऑ':'A','इ':'I','ई':'I','ए':'I','ऐ':'I','ऍ':'I','उ':'U','ऊ':'U','ओ':'U','औ':'U' };
function squeeze(s){ return s.replace(/(.)\1+/g, '$1'); }
function devWord(w){
  var out = '', i, c;
  for (i = 0; i < w.length; i++){
    c = w.charAt(i);
    if (c === 'ज' && w.charAt(i + 1) === '्' && w.charAt(i + 2) === 'ञ'){ out += 'gy'; i += 2; }      /* ज्ञ: gy, jn */
    else if (CONS[c]) out += CONS[c];
    else if (INIT[c]){ if (!out) out += INIT[c]; }
    else if (c === 'ऋ' || c === 'ॠ' || c === 'ृ') out += 'r';
    else if (c === 'ं' || c === 'ँ') out += 'n';
    else if (c >= '०' && c <= '९') out += String(c.charCodeAt(0) - 0x966);
    else if (c >= '0' && c <= '9') out += c;
  }
  return squeeze(out);
}
function latWord(w){
  w = w.replace(/jn|dny/g, 'gy').replace(/chh/g, 'c').replace(/([kgcjtdpbs])h/g, '$1').replace(/x/g, 'ks');
  var out = '', m = w.match(/^[aeiou]+/), i, c, rest = w;
  if (m){ out = /^ai/.test(m[0]) ? 'I' : /^au/.test(m[0]) ? 'U' : m[0].charAt(0) === 'a' ? 'A' : (m[0].charAt(0) === 'i' || m[0].charAt(0) === 'e') ? 'I' : 'U'; rest = w.slice(m[0].length); }
  for (i = 0; i < rest.length; i++){
    c = rest.charAt(i);
    if ('aeiou'.indexOf(c) > -1) continue;
    out += c === 'f' ? 'p' : c === 'w' ? 'v' : c === 'z' ? 'j' : c === 'q' ? 'k' : c === 'm' ? 'n' : c;
  }
  return squeeze(out);
}
function key(text){
  var s = String(text == null ? '' : text).toLowerCase();
  try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch(e){}                                   /* ā ś ṇ ṭ ... */
  s = s.replace(/[઀-૿]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0x180); })        /* Gujarati letters read as Devanagari */
       .replace(/[़​-‍﻿­]/g, '');
  var words = s.split(/[^a-z0-9ऀ-ॣ०-ॿ]+/).map(function(w){ return /[ऀ-ॿ]/.test(w) ? devWord(w) : latWord(w); }).filter(Boolean);
  return { w:words, f:squeeze(words.join('')) };
}
function letters(q){   /* how many letters were typed (matras and marks are not letters) */
  return String(q).replace(/[^A-Za-z0-9ऄ-हक़-ॡ०-९અ-હ]/g, '').length;
}
function lev(a, b, max){
  if (Math.abs(a.length - b.length) > max) return max + 1;
  var prev = [], cur, i, j, best;
  for (j = 0; j <= b.length; j++) prev[j] = j;
  for (i = 1; i <= a.length; i++){
    cur = [i]; best = i;
    for (j = 1; j <= b.length; j++){ cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); if (cur[j] < best) best = cur[j]; }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
/* the distance between what was typed and the START of a name (a reader types the beginning of a long name) */
function startDist(q, t, max){
  var best = max + 1, L, d;
  for (L = Math.max(1, q.length - max); L <= Math.min(t.length, q.length + max); L++){ d = lev(q, t.slice(0, L), max); if (d < best) best = d; }
  return best;
}
function norm(s){ var x = String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim(); try { x = x.normalize('NFC'); } catch(e){} return x; }
/* how far a typed word may be from a name: 1 letter for 4 letters or more, 2 for 8 or more (and never more than the key can bear) */
function slack(q, k){ var n = letters(q), byLetters = n >= 8 ? 2 : n >= 4 ? 1 : 0, byKey = k.f.length >= 6 ? 2 : k.f.length >= 3 ? 1 : 0; return Math.min(byLetters, byKey); }

/* items: [{ name, texts:[...], keys:[key ...], refs }]. Returns { hits:[{ it, tier, sub }], fuzzy }.
   tier 0 the same text · 1 starts with it · 2 holds it · 3 the same sound (0 whole, 1 start, 2 word starts, 3 inside) · 4 one or two letters away.
   Tier 4 is looked for only when tiers 0-3 gave nothing; then fuzzy is true ("Did you mean"). */
function score(qn, qk, it){
  var best = 9, sub = 0, i, t, k, p;
  for (i = 0; i < it.texts.length; i++){ t = it.ntexts[i]; if (t === qn) best = 0; else if (best > 1 && t.indexOf(qn) === 0) best = 1; else if (best > 2 && t.indexOf(qn) > -1) best = 2; }
  if (best <= 2) return [best, 0];
  if (qk.f.length >= 2) for (i = 0; i < it.keys.length; i++){
    k = it.keys[i]; p = 9;
    if (k.f === qk.f) p = 0;
    else if (k.f.indexOf(qk.f) === 0) p = 1;
    else if (qk.w.length > 1 && qk.w.every(function(w){ return w.length >= 2 && k.w.some(function(x){ return x.indexOf(w) === 0; }); })) p = 2;
    else if (qk.f.length >= 5 && k.f.indexOf(qk.f) > -1) p = 3;
    if (p < 9 && (best > 3 || p < sub)){ best = 3; sub = p; }
  }
  return best === 3 ? [3, sub] : null;
}
function rank(q, items){
  var qn = norm(q), qk = key(q), hits = [], i, s, d, k, j, m, max;
  if (!qn) return { hits:[], fuzzy:false };
  for (i = 0; i < items.length; i++){ s = score(qn, qk, items[i]); if (s) hits.push({ it:items[i], tier:s[0], sub:s[1] }); }
  if (!hits.length && (max = slack(q, qk))){
    for (i = 0; i < items.length; i++){
      m = max + 1;
      for (j = 0; j < items[i].keys.length; j++){
        k = items[i].keys[j]; d = startDist(qk.f, k.f, max); if (d < m) m = d;
        if (qk.w.length === 1) k.w.forEach(function(w){ var x = startDist(qk.f, w, max); if (x < m) m = x; });
      }
      if (m <= max) hits.push({ it:items[i], tier:4, sub:m });
    }
    hits.sort(function(a, b){ return (a.sub - b.sub) || ((b.it.refs || 0) - (a.it.refs || 0)) || (a.it.name < b.it.name ? -1 : 1); });
    if (hits.length) hits = hits.filter(function(h){ return h.sub === hits[0].sub; });   /* only the nearest names are offered */
    return { hits:hits, fuzzy:hits.length > 0 };
  }
  hits.sort(function(a, b){ return (a.tier - b.tier) || (a.sub - b.sub) || ((b.it.refs || 0) - (a.it.refs || 0)) || (a.it.name < b.it.name ? -1 : 1); });
  return { hits:hits, fuzzy:false };
}
function item(name, texts, refs, more){
  var o = more || {}; o.name = name; o.texts = texts; o.ntexts = texts.map(norm); o.keys = texts.map(key); o.refs = refs || 0; return o;
}

/* =====================================================================
   2. the granth rows, the letters, the counts
   ===================================================================== */
var DEV_ORDER = 'अआइईउऊऋएऐओऔकखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह';
var LATIN_OF = { 'अ':'A','आ':'A','इ':'I','ई':'I','उ':'U','ऊ':'U','ऋ':'R','ए':'E','ऐ':'E','ओ':'O','औ':'O','क':'K','ख':'K','ग':'G','घ':'G','च':'C','छ':'C','ज':'J','झ':'J',
                 'ट':'T','ठ':'T','त':'T','थ':'T','ड':'D','ढ':'D','द':'D','ध':'D','ण':'N','न':'N','प':'P','फ':'P','ब':'B','भ':'B','म':'M','य':'Y','र':'R','ल':'L','व':'V','श':'S','ष':'S','स':'S','ह':'H' };
function letterOf(name){
  var s = String(name).replace(/^[^0-9A-Za-zऀ-ॿ]+/, ''), c = s.charAt(0);
  if (!c) return '#';
  if ((c >= '0' && c <= '9') || (c >= '०' && c <= '९')) return '0-9';
  return /[A-Za-z]/.test(c) ? c.toUpperCase() : c;
}
/* v44.11 A8 (1 Dec 2026): the ALPHABETICAL (dictionary) order of Devanagari names, for "Sort: A-Z" in Browse.
   THE RULE: the browser's own Hindi rule, Intl.Collator('hi') (Unicode CLDR, Hindi). It gives the order of a Hindi dictionary:
   a letter with anusvara, chandrabindu or visarga comes first (अं before अक), then the vowels अ to औ, then the consonants क to ह;
   under one consonant its matras follow in order (क का कि की कु कू कृ के कै को कौ) and its conjuncts come last (क्य क्र क्ष after कौ;
   ज्ञ is under ज, त्र under त, श्र under श). Checked on the 507 stored sub-subject names: the same order, name for name, as a
   reference rule written out by hand (devKey below, the varnamala letter by letter). The general rule of the browser
   (no language named) is NOT used: it puts अंत after अक, and differs in 56 places on these names.
   If a browser has no Hindi rule, devKey is used: the same order. */
var VARNA = 'ँंःअआइईउऊऋॠऌएऐऑओऔकखगघङचछजझञटठडढणतथदधनपफबभमयरलळवशषसहािीुूृॄेैॉोौ्';
var HI = null;
try { if (typeof Intl !== 'undefined' && Intl.Collator && Intl.Collator.supportedLocalesOf(['hi']).length) HI = new Intl.Collator('hi'); } catch(e){}
function devKey(s){
  var x = String(s == null ? '' : s), out = '', i, c, k;
  try { x = x.normalize('NFC'); } catch(e){}
  x = x.replace(/[​-‍﻿़]/g, '');   /* invisible joiners and the nukta do not change the order */
  for (i = 0; i < x.length; i++){ c = x.charAt(i); k = VARNA.indexOf(c); out += k < 0 ? ((c === ' ' || c === '-') ? '\u0001' : '\u0002' + c) : String.fromCharCode(0x100 + k); }
  return out;
}
function devCompareKey(a, b){ var x = devKey(a), y = devKey(b); return x < y ? -1 : x > y ? 1 : 0; }
function devCompare(a, b){ return HI ? HI.compare(String(a), String(b)) : devCompareKey(a, b); }
function sum2(a){ var n = 0, i; for (i = 1; i < a.length; i += 2) n += a[i]; return n; }
function nameOf(g){ return String(g).split(/[,>]/)[0].trim(); }     /* the site's own rule for the granth name of an address line */

function build(ix, AL, SH){
  var I = ix.data, shownAs = {}, byName = {}, byStored = {}, rows = [], NM = {};
  ((AL && AL.groups) || []).forEach(function(g){ g.forEach(function(n){ shownAs[n] = g[0]; }); });
  I.granth.forEach(function(g, gi){
    var nm = shownAs[g[0]] || g[0], r = byName[nm];
    if (!r){ r = byName[nm] = { name:nm, names:[], gi:[], refs:0 }; rows.push(r); }
    if (g[0] === nm) r.names.unshift(g[0]); else r.names.push(g[0]);
    r.gi.push(gi); r.refs += sum2(g[3]); byStored[g[0]] = r;
  });
  rows.forEach(function(r){ item(r.name, r.names, r.refs, r); r.also = r.names.slice(1); r.letter = letterOf(r.name); r.latin = LATIN_OF[r.letter] || (r.letter === '0-9' ? '0-9' : r.letter); });
  ((W.KOSH_NAMES && W.KOSH_NAMES.k) || []).forEach(function(e){ NM[e.no] = e; });
  var subs = I.subs.map(function(s, i){ var e = NM[s[0]] || {}; return item(s[2], [s[2], e.en, e.l].filter(Boolean), s[3], { i:i, no:s[0], v:s[1], d:s[2], en:e.en || '', n:s[3] }); });
  var subL = I.subs.map(function(s){ return letterOf(s[2]); });   /* v44.11 A8: the first letter of each sub-subject's name */
  var M = { ix:ix, I:I, rows:rows, byName:byName, byStored:byStored, subs:subs, subLetter:subL, sheet:SH || null, groups:((AL && AL.groups) || []) };
  /* the reference counts under a choice of filters. F = { v, type, rows:[granth row ...] or null, letter }.
     With no granth chosen every passage counts once (the परिचय of Vishay 1 too, as in the number the site shows); with a granth
     chosen, the passages that name it. byV ignores the Vishay choice, byType ignores the type choice.
     v44.11 A8: F.letter (the first letter of the sub-subject's name) leaves every other sub-subject out of all of these counts. */
  M.count = function(F){
    var ti = F.type == null ? -1 : I.types.indexOf(F.type), res = { subs:{}, nsubs:0, total:0, byV:{}, byType:{} };
    function one(si, t, n){
      if (F.letter && subL[si] !== F.letter) return;
      var v = I.subs[si][1], okV = !F.v || v === F.v, okT = ti < 0 || t === ti;
      if (okT) res.byV[v] = (res.byV[v] || 0) + n;
      if (okV) res.byType[t] = (res.byType[t] || 0) + n;
      if (okV && okT){ if (!res.subs[si]) res.nsubs++; res.subs[si] = (res.subs[si] || 0) + n; res.total += n; }
    }
    if (F.rows) F.rows.forEach(function(r){ r.gi.forEach(function(gi){ var a = I.granth[gi][4] || [], k; for (k = 0; k < a.length; k += 3) one(a[k], a[k + 1], a[k + 2]); }); });
    else I.subs.forEach(function(s, i){ var a = s[5] || [], k; for (k = 0; k < a.length; k += 2) one(i, a[k], a[k + 1]); });
    return res;
  };
  /* every granth row with its count under a Vishay and a type: [{ row, n }], rows with 0 left out */
  M.rowCounts = function(F, allow){
    var ti = F.type == null ? -1 : I.types.indexOf(F.type), out = [];
    rows.forEach(function(r){
      if (allow && !allow(r)) return;
      var n = 0; r.gi.forEach(function(gi){ var a = I.granth[gi][4] || [], k; for (k = 0; k < a.length; k += 3) if ((!F.v || I.subs[a[k]][1] === F.v) && (ti < 0 || a[k + 1] === ti) && (!F.letter || subL[a[k]] === F.letter)) n += a[k + 2]; });
      if (n) out.push({ row:r, n:n });
    });
    return out;
  };
  /* the granth rows one stored passage names */
  M.rowsOf = function(s){ var seen = [], i, r; for (i = 0; i < ((s && s.g) || []).length; i++){ r = byStored[nameOf(s.g[i])]; if (r && seen.indexOf(r) < 0) seen.push(r); } return seen; };
  return M;
}
/* the publisher / year hook: which fields of the institute's sheet may be offered as a filter for these granth rows.
   A field is offered only when at least 60 percent of the rows carry a value. sheet = { rows:{ "<granth name>":{ publisher, year } } } */
function sheetFacets(rows, sheet){
  var out = [], data = (sheet && sheet.rows) || null;
  if (!data || !rows.length) return out;
  [['publisher', 'Publisher'], ['year', 'Year']].forEach(function(f){
    var values = {}, have = 0;
    rows.forEach(function(r){ var v = '', i; for (i = 0; i < r.names.length && !v; i++) v = String(((data[r.names[i]] || {})[f[0]]) == null ? '' : (data[r.names[i]] || {})[f[0]]).trim(); if (v){ have++; (values[v] = values[v] || []).push(r); } });
    if (have / rows.length >= SHEET_SHARE) out.push({ field:f[0], label:f[1], values:values, have:have, of:rows.length });
  });
  return out;
}

/* ---------- loading: once, and only when asked ---------- */
var loading = null;
function script(src, has){ return new Promise(function(res){ if (has()) return res(); var sc = D.createElement('script'); sc.src = src; sc.async = true; sc.onload = sc.onerror = function(){ res(); }; D.head.appendChild(sc); }); }
function load(){
  if (loading) return loading;
  loading = Promise.all([W.ggIndex ? W.ggIndex() : Promise.resolve(null), script(ALIAS_SRC, function(){ return !!W.GG_GRANTH_ALIASES; })]).then(function(r){
    if (!r[0]){ loading = null; return null; }
    var AL = W.GG_GRANTH_ALIASES || { groups:[] };
    if (!AL.sheet) return build(r[0], AL, null);
    return script(SHEET_SRC, function(){ return !!W.GG_GRANTH_SHEET; }).then(function(){ return build(r[0], AL, W.GG_GRANTH_SHEET || null); });
  });
  return loading;
}

/* =====================================================================
   3. the granth picker: a type-to-find box, a strip of the Devanagari letters that really begin a granth name (with how many),
   a Latin strip for the same letters, and never more than 8 rows at a time ("Show more" turns the page).
   o = { rows:function(){ return [{ row, n }] }, onPick:function(row){}, T:translate }
   ===================================================================== */
function alsoHTML(r){ return r.also.length ? '<small class="bf-also"><span>(also written:</span> <span class="dev" data-no-i18n>' + esc(r.also.join(' · ')) + '</span>)</small>' : ''; }
function rowButton(r, n, i){
  return '<button type="button" class="bf-grow" data-i="' + i + '"><span class="bf-gtext"><span class="bf-gname dev" data-no-i18n>' + esc(r.name) + '</span>' + alsoHTML(r) + '</span><i>' + num(n) + '</i></button>';
}
function picker(host, o){
  var all = o.rows(), nOf = {}, st = { letter:null, latin:null, q:'', page:0 }, shown = [];
  all.forEach(function(x){ nOf[x.row.name] = x.n; });
  var per = {}, perL = {};
  all.forEach(function(x){ per[x.row.letter] = (per[x.row.letter] || 0) + 1; perL[x.row.latin] = (perL[x.row.latin] || 0) + 1; });
  var devs = Object.keys(per).sort(function(a, b){ var x = a === '0-9' ? 999 : DEV_ORDER.indexOf(a), y = b === '0-9' ? 999 : DEV_ORDER.indexOf(b); if (x < 0) x = 500; if (y < 0) y = 500; return (x - y) || (a < b ? -1 : 1); });
  var lats = Object.keys(perL).sort(function(a, b){ return (a === '0-9') - (b === '0-9') || (a < b ? -1 : 1); });
  function strip(list, map, cls, attr){ return '<div class="bf-letters ' + cls + '" data-no-i18n>' + list.map(function(l){ return '<button type="button" class="bf-let" ' + attr + '="' + esc(l) + '">' + esc(l) + '<i>' + num(map[l]) + '</i></button>'; }).join('') + '</div>'; }
  host.innerHTML = '<input class="bf-find" type="search" autocomplete="off" placeholder="Type a granth name, in Hindi or English letters" aria-label="Find a granth">' +
    strip(devs, per, 'bf-dev', 'data-l') + strip(lats, perL, 'bf-latin', 'data-a') + '<p class="bf-hint"></p><div class="bf-glist"></div><div class="bf-pager"></div>';
  var box = host.querySelector('.bf-find'), hint = host.querySelector('.bf-hint'), list = host.querySelector('.bf-glist'), pager = host.querySelector('.bf-pager');
  if (o.q && String(o.q).trim()){ st.q = String(o.q).trim(); box.value = st.q; }   /* v44.11 A8: opened already holding words (the home search box's "See all N" link) */
  function current(){
    var rows, r;
    if (st.q){ r = rank(st.q, all.map(function(x){ return x.row; })); rows = r.hits.map(function(h){ return h.it; }); hint.textContent = !rows.length ? 'No granth matches.' : r.fuzzy ? 'Did you mean:' : ''; }
    else if (st.letter || st.latin){ rows = all.map(function(x){ return x.row; }).filter(function(x){ return st.letter ? x.letter === st.letter : x.latin === st.latin; }).sort(function(a, b){ return a.name.localeCompare(b.name, 'hi'); }); hint.textContent = ''; }
    else { rows = all.slice().sort(function(a, b){ return (b.n - a.n) || (a.row.name < b.row.name ? -1 : 1); }).map(function(x){ return x.row; }); hint.textContent = 'Most cited'; }
    hint.hidden = !hint.textContent;
    return rows;
  }
  function paint(){
    var rows = current(), pages = Math.max(1, Math.ceil(rows.length / PAGE)); if (st.page >= pages) st.page = pages - 1;
    shown = rows.slice(st.page * PAGE, st.page * PAGE + PAGE);
    list.innerHTML = shown.map(function(r, i){ return rowButton(r, nOf[r.name], i); }).join('');
    var left = rows.length - (st.page + 1) * PAGE;
    pager.innerHTML = (st.page > 0 ? '<button type="button" class="bf-prev">Back</button>' : '') + (left > 0 ? '<button type="button" class="bf-more">Show more (' + num(left) + ')</button>' : '');
    [].forEach.call(host.querySelectorAll('.bf-let'), function(b){ b.classList.toggle('on', (st.letter && b.getAttribute('data-l') === st.letter) || (st.latin && b.getAttribute('data-a') === st.latin)); });
  }
  var timer = 0;
  box.addEventListener('input', function(){ clearTimeout(timer); timer = setTimeout(function(){ st.q = box.value.trim(); st.letter = st.latin = null; st.page = 0; paint(); }, 90); });
  host.addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('button') : null; if (!b || !host.contains(b)) return;
    if (b.classList.contains('bf-let')){ var l = b.getAttribute('data-l'), a = b.getAttribute('data-a'); if ((l && st.letter === l) || (a && st.latin === a)){ st.letter = st.latin = null; } else { st.letter = l || null; st.latin = a || null; } st.q = ''; box.value = ''; st.page = 0; paint(); }
    else if (b.classList.contains('bf-more')){ st.page++; paint(); }
    else if (b.classList.contains('bf-prev')){ st.page--; paint(); }
    else if (b.classList.contains('bf-grow')){ var r = shown[+b.getAttribute('data-i')]; if (r && o.onPick) o.onPick(r); }
  });
  paint();
  return { state:st, paint:paint, letters:per, latin:perL, total:all.length };
}

/* =====================================================================
   6. the Ask page's two display lines ("18 scriptural references", "Scriptural references — 17"): the granth number of the index
   is added to an element that carries data-gn="<sub-subject>" and data-gn-text="... {n}". The index is not fetched for this when
   the page loads: only after the reader's first click or key, or at once if it is already in memory.
   ===================================================================== */
var acted = false, waiting = false;
function fillNow(M){
  if (!M) return;
  [].forEach.call(D.querySelectorAll('[data-gn]'), function(e){
    var s = M.ix.sub[e.getAttribute('data-gn')], tpl = e.getAttribute('data-gn-text') || '';
    if (!s || !s.granth || tpl.indexOf('{n}') < 0) return;
    var want = tpl.replace('{n}', W.ggGranthLine ? W.ggGranthLine(s.granth) : s.granth + ' granth');
    if (e.textContent !== want) e.textContent = want;
  });
}
function granthFill(){ if (acted || W.GG_SEARCH_INDEX) load().then(fillNow); else waiting = true; }
if (D && D.addEventListener) ['pointerdown', 'keydown', 'click'].forEach(function(ev){ D.addEventListener(ev, function(){ if (acted) return; acted = true; if (waiting){ waiting = false; load().then(fillNow); } }, true); });

W.ggFind = { key:key, rank:rank, item:item, load:load, picker:picker, sheetFacets:sheetFacets, letterOf:letterOf, nameOf:nameOf, alsoHTML:alsoHTML, rowButton:rowButton, build:build, PAGE:PAGE,
             compare:devCompare, compareKey:devCompareKey, devKey:devKey, sortRule:(HI ? "Intl.Collator('hi')" : 'devKey') };   /* v44.11 A8 */
W.ggGranthFill = granthFill;
})(typeof window !== 'undefined' ? window : globalThis);
