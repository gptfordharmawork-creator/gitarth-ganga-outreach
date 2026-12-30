/* ===========================================================
   GG MATCH  —  gg-match.js
   -----------------------------------------------------------
   One small helper used by every search box on the site
   (dictionary, Kruti / Aagam / Parivarik Kosh directories).

   loose(s)    turns Devanagari or Roman text into a forgiving
               ASCII key, so "jina", "Jina", "jin", "जिन" and the
               IAST "Jina" all meet in the middle. Diacritics go,
               sh/s, v/w, doubled letters and long vowels collapse.
   suggest()   "Did you mean …" — the closest names from a list,
               scored by edit distance on the loose key.
   history     a per-device list of recent searches, off by
               default; the Dictionary window has the switch.
   =========================================================== */
(function(){
var W = window;
function dev2lat(s){ return typeof W.iast === 'function' ? W.iast(s) : s; }
function loose(s){
  s = String(s || '');
  if (/[\u0900-\u097F]/.test(s)) s = dev2lat(s);
  s = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  /* v44.21: on a page without suchi.js (home, help) there is no transliteration: Devanagari stays Devanagari there. It used to become an empty key, which matched every entry */
  s = s.replace(typeof W.iast === 'function' ? /[^a-z0-9\s]/g : /[^a-z0-9\u0900-\u097f\s]/g, ' ')
       .replace(/chh/g, 'c').replace(/ch/g, 'c').replace(/sh/g, 's').replace(/ksh/g, 'ks')
       .replace(/w/g, 'v').replace(/ph/g, 'f').replace(/th/g, 't').replace(/dh/g, 'd').replace(/bh/g, 'b')
       .replace(/kh/g, 'k').replace(/gh/g, 'g').replace(/jh/g, 'j')
       .replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/ii/g, 'i').replace(/uu/g, 'u')
       .replace(/([a-z])\1+/g, '$1')
       .replace(/\s+/g, ' ').trim();
  return s;
}
function has(hay, term){ var k = loose(term); return k ? loose(hay).indexOf(k) > -1 : String(hay || '').toLowerCase().indexOf(String(term || '').toLowerCase()) > -1; }
function dist(a, b){
  var m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  var prev = [], cur = [], i, j;
  for (j = 0; j <= n; j++) prev[j] = j;
  for (i = 1; i <= m; i++){
    cur[0] = i;
    for (j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    var t = prev; prev = cur; cur = t;
  }
  return prev[n];
}
/* names: array of display strings; returns up to `n` distinct suggestions */
function suggest(term, names, n){
  n = n || 5;
  var q = loose(term); if (!q || q.length < 2) return [];
  var scored = [], seen = {};
  names.forEach(function(name){
    if (!name || seen[name]) return; seen[name] = 1;
    var key = loose(name); if (!key) return;
    /* best word-level distance, so "jina" finds "jinastotra" and "jin" */
    var best = Infinity;
    key.split(' ').forEach(function(w){
      var d = dist(q, w.slice(0, Math.max(q.length + 1, 3)));
      if (w.indexOf(q) === 0) d = Math.min(d, 0.5);
      if (d < best) best = d;
    });
    var limit = q.length <= 4 ? 1 : q.length <= 7 ? 2 : 3;
    if (best <= limit) scored.push({ name:name, d:best, l:key.length });
  });
  scored.sort(function(a, b){ return a.d - b.d || a.l - b.l; });
  return scored.slice(0, n).map(function(x){ return x.name; });
}
function chips(term, names, onPick, n){
  var list = suggest(term, names, n); if (!list.length) return '';
  return '<div class="gg-dym"><span>Did you mean</span>' + list.map(function(s){
    return '<button type="button" class="gg-dym-chip" onclick="' + onPick.replace(/%s/g, s.replace(/'/g, '\\&#39;').replace(/"/g, '&quot;')) + '">' + s.replace(/</g, '&lt;') + '</button>';
  }).join('') + '</div>';
}
/* ---- history (per device, opt-in) ---- */
var HKEY = 'gg.srchhist', HON = 'gg.srchhist.on';
function histOn(){ try { return localStorage.getItem(HON) === '1'; } catch(e){ return false; } }
function histSet(on){ try { localStorage.setItem(HON, on ? '1' : '0'); if (!on) localStorage.removeItem(HKEY); } catch(e){} }
function histGet(scope){ try { return (JSON.parse(localStorage.getItem(HKEY) || '{}'))[scope] || []; } catch(e){ return []; } }
function histAdd(scope, term){
  if (!histOn()) return; term = String(term || '').trim(); if (term.length < 2) return;
  try {
    var all = JSON.parse(localStorage.getItem(HKEY) || '{}'); var l = (all[scope] || []).filter(function(x){ return x !== term; });
    l.unshift(term); all[scope] = l.slice(0, 12); localStorage.setItem(HKEY, JSON.stringify(all));
  } catch(e){}
}
function histClear(){ try { localStorage.removeItem(HKEY); } catch(e){} }
W.ggMatch = { loose:loose, has:has, suggest:suggest, chips:chips, dist:dist, histOn:histOn, histSet:histSet, histGet:histGet, histAdd:histAdd, histClear:histClear };
})();
