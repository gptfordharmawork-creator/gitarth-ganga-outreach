/* v44.20 THE INSTITUTE'S OTHER BOOKS on the Ask page (owner's word of 30 Dec 2026: "All books are available for u"), loaded after gg-kal.js.
   Manthan 1 to 5, the introduction to the 13 Kosh, the one-page charts, Dharmatirth 1 and 4. They are a SEPARATE source with a box of their own under the
   Kosh's answer: never among the Kosh's references, prompt, cards or conversation. The text stays on the server (api/_books.json); with every question the
   server's search gives back the few pieces nearest to it, and only from books that are OPEN (api/_search.js, openBooks). No open book, or nothing near
   enough: no box and no call. The answer is checked like all others: a point stands only with a proof found word for word in the pieces. */
(function(){
'use strict';
var W = window, D = document;
if (typeof askAI !== 'function' || !W.ggMeaning || !W.ggKal || !ggKal.checked) return;
function label(books, p){ var b = books[p[0]]; return b.title + (p[1] ? ', ' + b.pageWord + ' ' + p[1] : p[2] ? ', ' + p[2].split(' · ')[0] : ''); }
function prompt(B, lang, why){
  return [
    'You answer a question from books of Gitarth Ganga, a Jain scriptural research institute of the Śvetāmbara Mūrtipūjaka tradition. The pieces of its books that may bear on the question are below. Each has its label in square brackets.',
    'RULES',
    '- Use only these pieces: no outside knowledge. No exception, reason, number or claim that they do not state.',
    '- If they do not answer the question, reply exactly: {"fit":"none","covered":false,"points":[]}. Being near the topic is not enough. Never fill the answer with other facts of the books.',
    '- Write "direct", "text", "differs" and "gaps" in ' + lang + '.' + (lang === 'English' ? ' Pure, correct English, also when the question is in Hindi or Gujarati words written in Latin letters. A Jain term may stand, with its meaning beside it.' : ''),
    '- Keep apart what the book says by itself and what it quotes from a scripture: name the scripture only where the piece names it. "સાહેબજી" is the speaker of a discourse and "સભા" a listener: a listener\'s words are a question, never the teaching.',
    '- Where a piece speaks of another religion, its followers or its teachers, say plainly that this is the book\'s own view, keep to its reasoning, and pass on no word of contempt.',
    '- A remedy, a medicine, a mantra, an omen or a fast in these books is what an old text records. Say so, and never put it as advice.',
    '- In a table row the cells are divided by |. The sign > means "the same as the cell to the left", and " means "the same as the cell above". ज./જ. = least, उ./ઉ. = most.',
    '- "points": 1 to 5, each "text" one to four sentences that say only what its proofs say. "proof": 1 to 2 exact copies, letter for letter, of 20 to 160 characters from ONE line of ONE piece. A point whose proof is not found word for word is deleted.',
    '- "direct": one to three sentences that answer the question and say only what the points prove. "differs": another opinion the pieces record, with whose it is, or "". "gaps": what is asked and not answered here, or "".',
    why ? '- Your previous reply could not be used (' + why + '). Copy every proof letter for letter; keep proofs short.' : '',
    'REPLY WITH JSON ONLY: {"fit":"full","direct":"...","points":[{"text":"...","proof":[{"quote":"...","granth":"the label of the piece"}]}],"differs":"","gaps":"","covered":true}',
    '',
    '=== PIECES OF THE BOOKS ==='
  ].filter(Boolean).concat(B.pieces.map(function(p){ return '[' + label(B.books, p) + (p[2] ? ' · ' + p[2] : '') + ']\n' + p[3]; })).join('\n');
}
/* two lists of pieces, taken in turn, none twice, no longer than one list may be */
function join(a, b){
  if (!a || !b) return a || b || null;
  var out = [], seen = {}, size = 0, max = Math.max.apply(null, [a, b].map(function(x){ return x.pieces.reduce(function(n, p){ return n + p[3].length; }, 0); }));
  for (var i = 0; i < Math.max(a.pieces.length, b.pieces.length); i++) [a.pieces[i], b.pieces[i]].forEach(function(p){ if (!p || seen[p[3]] || size + p[3].length > max) return; seen[p[3]] = 1; size += p[3].length; out.push(p); });
  return { near:Math.max(a.near, b.near), books:Object.assign({}, a.books, b.books), pieces:out };
}
async function answer(q, o){
  /* the question as typed, and as the router restated it (plain English): Hindi or Gujarati in Latin letters finds its piece far more often the second way.
     The second search was already made for this question by gg-kal.js and is kept, so it is not sent again. */
  var rt = S.route && S.askQ === q ? S.route : null, m = await ggMeaning(q), m2 = (rt && rt.restated && rt.restated !== q) ? await ggMeaning([rt.restated].concat(rt.concepts || []).join('. ')) : null;
  var B = join(m && m.books, m2 && m2.books); W.GG_LAST_BOOKS = B;
  if (!B || !B.pieces.length || S.run) return null;
  return ggKal.checked(q, o, {
    who:'Other books of Gitarth Ganga', cls:'m-books', wait:'Looking in the institute’s other books…', mark:'',
    note:'From the institute’s other books, not from the Kosh. Compare a quotation with the book before you use it.',
    units:B.pieces.map(function(p){ return { kind:'book', label:label(B.books, p), type:'', text:p[3], piece:p, mark:B.books[p[0]].note }; }),
    prompt:function(lang, why){ return prompt(B, lang, why); },
    link:function(u){ var s = D.createElement('span'); s.setAttribute('data-no-i18n', ''); s.textContent = u.label; return s; }
  });
}
var last = null, _bd = W.ggBriefDone, _ask = askAI;
W.ggBriefDone = function(o){ last = o; if (typeof _bd === 'function') return _bd.apply(this, arguments); };
askAI = W.askAI = async function(){
  var ta = D.getElementById('aiIn'), q = ta ? ta.value.trim() : '', busy = !!S.run; last = null;
  var r = await _ask.apply(this, arguments);
  if (!busy && q && last && last.q === q && /^(answered|no answer)$/.test(last.status) && last.how !== 'quoted' && !S.run) await answer(q, last);
  return r;
};
W.ggBooks = { answer:answer };
})();
