/* v44.27 THE QUOTED WORDS, MARKED WHERE THEY STAND. Loaded on ask.html, achaurya.html and product.html.
   - ggMark.markIn(): marks a quotation inside a page (moved here from gg-answer.js);
   - ggMark.code(): a short code of a quotation (its length and a checksum of its letters) for a link, ?cite=<code>. The link stays short enough for a mail;
     the reader of Aagam Kalanidhan (product.html) finds the words on the page by it, marks them and goes there. Nothing is looked up anywhere else. */
(function(){
'use strict';
var W = window, D = document;
function letters(s){ return String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, ''); }
function read(root){
  var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, all = '', map = [];
  while ((n = w.nextNode())){ for (var i = 0; i < n.data.length; i++){ var c = letters(n.data[i]); for (var j = 0; j < c.length; j++){ all += c[j]; map.push([n, i]); } } }
  return { all:all, map:map };
}
function paint(r, at, len){
  var runs = [], first = null; for (var k = at; k < at + len; k++){ var m = r.map[k], z = runs[runs.length - 1]; if (z && z[0] === m[0]) z[2] = m[1] + 1; else runs.push([m[0], m[1], m[1] + 1]); }
  runs.forEach(function(x){ var g = D.createRange(); g.setStart(x[0], x[1]); g.setEnd(x[0], x[2]); var e = D.createElement('mark'); e.className = 'ask-mark'; g.surroundContents(e); first = first || e; });
  return first;
}
/* over line breaks and tags; letters only are compared. Returns the first mark, or null */
function markIn(root, quote){ var want = letters(quote); if (want.length < 6) return null; var r = read(root), at = r.all.indexOf(want); return at < 0 ? null : paint(r, at, want.length); }
function sum(s, a, b){ var h = 2166136261; for (var i = a; i < b; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); }
function code(quote){ var s = letters(quote); return s.length < 6 ? '' : s.length + '.' + sum(s, 0, s.length); }
function markCode(root, c){
  var m = /^(\d{1,4})\.([0-9a-z]{1,7})$/.exec(c || ''); if (!m || +m[1] < 6) return null; var r = read(root), n = +m[1];
  for (var at = 0; at + n <= r.all.length; at++) if (sum(r.all, at, at + n) === m[2]) return paint(r, at, n);
  return null;
}
W.ggMark = { letters:letters, markIn:markIn, code:code, markCode:markCode };

/* the reader of the book, opened from a cited link */
var c = ''; try { c = new URLSearchParams(location.search).get('cite') || ''; } catch (e){}
if (!c || !/product\.html$|\/product$/.test(location.pathname)) return;
var seen = null, end = 0;
function look(){ var t = D.querySelector('.kal-text'); if (!t || t === seen) return; seen = t; var m = markCode(t, c); if (!m) return; stop(); setTimeout(function(){ m.scrollIntoView({ block:'center' }); }, 350); }
var ob = new MutationObserver(look); function stop(){ ob.disconnect(); clearTimeout(end); }
ob.observe(D.documentElement, { childList:true, subtree:true }); end = setTimeout(stop, 30000); look();
})();
