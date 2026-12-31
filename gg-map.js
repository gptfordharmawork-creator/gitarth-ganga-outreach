/* v44.27 THE QUESTION AS A MAP (owner's wish of 31 Dec 2026), in the panel beside the answer (gg-answer.js, board): the question, the answer, each point with
   its quotations, the other opinions and footnotes that hang on them, and the questions that can be asked from here. Every box is drawn from what the checked answer
   shows already; no AI call, nothing new is said. A press opens a box, a source opens its page (and "Back to the map" returns), a question is asked. */
(function(){
'use strict';
var W = window, D = document;
function T(s){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; }
function el(tag, cls, text){ var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
var KIND = { M:'Another opinion (matantar)', F:'Footnote', N:'Note', R:'See also in the book' };
function node(cls, label, text, dev){ var n = el('div', 'mp-n mp-' + cls); if (label) n.appendChild(el('span', 'mp-k', T(label))); var t = el('span', 'mp-t' + (dev ? ' dev' : ''), text); t.setAttribute('data-no-i18n', ''); n.appendChild(t); return n; }
/* q = the question; v = what was shown (gg-kal.js, view) or null while it is being read; o = { ask(q), askNew(a), from:the button, start:the question of the book (v.asks) it began with } */
function open(q, v, o){
  o = o || {}; var root = el('div', 'mp'); root.setAttribute('data-i18n-own', '');
  function src(x){
    var b; if (!x.kal && !x.ctx && x.link.href){ b = el('a', 'mp-src', x.link.t); b.href = x.link.href; b.target = '_blank'; b.rel = 'noopener'; }
    else if (!x.kal && !x.ctx) b = el('span', 'mp-src', x.link.t);
    else { b = el('button', 'mp-src', x.link.t); b.type = 'button'; b.onclick = function(){ ggAnswer.panel(x, o.from, v ? v.who : '', function(){ open(q, v, o); }); }; }
    b.setAttribute('data-no-i18n', ''); return b;
  }
  function branch(host){ var u = el('ul', 'mp-b'); host.appendChild(u); return function(n){ var l = el('li'); l.appendChild(n); u.appendChild(l); return l; }; }
  root.appendChild(node('q', 'Question', q, 1));
  if (o.start){ var s = branch(root), n0 = node('from', 'The book asks this here', '', 1); n0.appendChild(src({ text:o.start.q, link:o.start.link, kal:o.start.kal })); s(n0); }
  var b1 = branch(root);
  if (!v){ var w = el('div', 'mp-n mp-a mp-wait'); w.setAttribute('role', 'status'); w.textContent = T('Reading the pieces found…'); b1(w); }
  else {
    var top = v.direct ? b1(node('a', 'Answer', v.direct, 1)) : root, put = v.direct ? branch(top) : b1;
    v.points.forEach(function(p, i){
      var d = el('details', 'mp-n mp-p'), sm = el('summary'); d.open = i < 2; sm.appendChild(el('span', 'mp-k', T('Point') + ' ' + (i + 1))); var t = el('span', 'mp-t', p.text); t.setAttribute('data-no-i18n', ''); sm.appendChild(t); d.appendChild(sm); put(d);
      var in1 = branch(d);
      p.proofs.forEach(function(x){
        var n = node('x', 'Quotation', '“' + x.quote + '”', 1); n.appendChild(src(x)); var li = in1(n), notes = (x.notes || []).filter(function(y){ return y.text; });
        if (notes.length){ var in2 = branch(li); notes.forEach(function(y){ var m = node(y.kind === 'M' ? 'm' : 'f', '', W.ggKal && ggKal.bare(y.text) || y.text, 1); m.insertBefore(el('span', 'mp-k', T(KIND[y.kind] || KIND.N) + ' ' + y.mark), m.firstChild); m.appendChild(src(y)); in2(m); }); }
      });
    });
    function asks(L, cls, label, act, fn){
      if (!L.length || !fn) return; var h = el('div', 'mp-n mp-h', T(label)), li = b1(h), add = branch(li);
      L.forEach(function(x){ var b = el('button', 'mp-n mp-ask ' + cls); b.type = 'button'; var t = el('span', 'mp-t dev', x.q); t.setAttribute('data-no-i18n', ''); b.appendChild(t); b.appendChild(el('span', 'mp-go', T(act) + ' →')); b.onclick = function(){ fn(x); }; add(b); });
    }
    asks(v.asks || [], 'mp-r', 'The book itself asks', 'Ask in a new chat', o.askNew);
    asks((v.next || []).map(function(t){ return { q:t }; }), 'mp-nx', 'Ask next', 'Ask', o.ask && function(x){ o.ask(x.q); });
  }
  ggAnswer.board(T('The question as a map'), root, o.from);
}
W.ggMap = { open:open };
})();
