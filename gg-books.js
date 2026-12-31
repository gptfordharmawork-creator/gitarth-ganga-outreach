/* v44.20 THE INSTITUTE'S BOOKS whose text stays on the server (api/_books.json): Manthan 1 to 5 (part of Aagam Kalanidhan), Dharmatirth 1 and 4, the
   introduction to the 13 Kosh and the one-page charts. Loaded on ask.html only (v44.23). With a question the server's search gives back the few pieces
   nearest to it, from the books the page names (products.js, "ask") and only from OPEN ones (api/_search.js, openBooks). */
(function(){
'use strict';
var W = window, D = document;
if (!W.ggMeaning) return;
function label(books, p){ var b = books[p[0]]; return b.title + (p[1] ? ', ' + b.pageWord + ' ' + p[1] : p[2] ? ', ' + p[2].split(' · ')[0] : ''); }
/* two lists of pieces, taken in turn, none twice, no longer than one list may be */
function join(a, b){
  if (!a || !b) return a || b || null;
  var out = [], seen = {}, size = 0, max = Math.max.apply(null, [a, b].map(function(x){ return x.pieces.reduce(function(n, p){ return n + p[3].length; }, 0); }));
  for (var i = 0; i < Math.max(a.pieces.length, b.pieces.length); i++) [a.pieces[i], b.pieces[i]].forEach(function(p){ if (!p || seen[p[3]] || size + p[3].length > max) return; seen[p[3]] = 1; size += p[3].length; out.push(p); });
  return { near:Math.max(a.near, b.near), enough:a.enough || b.enough, books:Object.assign({}, a.books, b.books), pieces:out };
}
W.ggBooks = {
  units:function(books, P){ return P.map(function(p){ return { kind:'book', src:p[0], label:label(books, p), head:p[2], type:'', text:p[3] }; }); },   /* v44.47 */
  /* m = the search replies for the question as typed and as restated */
  pieces:function(m, m2, letters){
    var B = join(m && m.books, m2 && m2.books); if (!B || !B.pieces.length) return null;
    var size = 0, P = B.pieces.filter(function(p){ return (size += p[3].length) <= letters; });
    return { near:B.near, enough:B.enough, units:this.units(B.books, P) };
  }
};
})();
