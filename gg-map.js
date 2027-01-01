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
    var pts = W.ggKal ? ggKal.solid(v) : v.points, dup = W.ggKal && v.direct && ggKal.same(v.direct, [].concat.apply([], pts.map(function(p){ return p.proofs.map(function(x){ return x.quote; }); }))), top = v.direct && !dup ? b1(node('a', 'Answer', v.direct, 1)) : root, put = v.direct && !dup ? branch(top) : b1;
    pts.forEach(function(p, i){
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
    asks((v.hook ? [v.hook] : []).concat(v.asks || []), 'mp-r', 'The book itself asks', 'Ask in a new chat', o.askNew);
    asks((v.next || []).filter(function(t){ return !/remark/i.test(t); }).map(function(t){ return { q:t }; }), 'mp-nx', 'Ask next', 'Ask', o.ask && function(x){ o.ask(x.q); });
  }
  if (!v){ ggAnswer.board(T('The question as a picture'), root, o.from); return; }
  suit(q, v, o, root);
}
/* WHICH PICTURE SUITS (owner's word of 31 Dec 2026). By rule, from what the answer rests on:
   the book's own tree diagram, when a quoted page has one; the book's table, when a quotation is from a table; the map, when the answer hangs together with other
   things (more points, notes, questions of the book); else a card with the quotation. The reader can change between those that there are. Nothing is drawn that the book does not say */
var RUN = 0;
async function suit(q, v, o, map){
  var me = ++RUN, P = [].concat.apply([], v.points.map(function(p){ return p.proofs; })), V = [], seen = {}, wrap = el('div', 'mp-all'), tabs = el('div', 'mp-tabs'), body = el('div', 'mp-body');
  wrap.setAttribute('data-i18n-own', ''); tabs.setAttribute('role', 'group'); wrap.appendChild(tabs); wrap.appendChild(body); body.appendChild(map); ggAnswer.board(T('The question as a picture'), wrap, o.from);
  function from(x){ var b = el('button', 'mp-src', x.link.t); b.type = 'button'; b.setAttribute('data-no-i18n', ''); b.onclick = function(){ ggAnswer.panel(x, o.from, v.who, function(){ suit(q, v, o, map); }); }; return b; }
  for (var i = 0; i < P.length; i++){
    var x = P[i], k = x.kal && x.kal.join(':'); if (!k || seen[k + !!x.table]) continue; seen[k + !!x.table] = 1;
    try {
      var pg = await ggAnswer.leaf(x.kal[0], x.kal[1]); if (me !== RUN) return; if (!pg) continue;
      var h = el('div'); h.innerHTML = ggKalPageHTML(pg);
      if (!seen[k]) h.querySelectorAll('.kal-tree').forEach(function(t){ var d = el('div', 'kal-text'); d.setAttribute('data-no-i18n', ''); d.appendChild(t); var w = el('div'); w.appendChild(d); w.appendChild(from(x)); V.push({ k:'tree', n:'Diagram of the book', e:w }); }); seen[k] = 1;
      if (x.table){ var r = ggAnswer.markRow(h, x.quote), tw = r && r.closest('.kal-tw'); if (tw){ var d2 = el('div', 'kal-text'); d2.setAttribute('data-no-i18n', ''); d2.appendChild(tw); var w2 = el('div'); w2.appendChild(d2); w2.appendChild(from(x)); V.push({ k:'table', n:'Table of the book', e:w2 }); } }
    } catch (e){}
  }
  if (me !== RUN || !D.contains(wrap)) return;
  var linked = v.points.length > 1 || v.hook || (v.asks || []).length || P.some(function(y){ return (y.notes || []).length; });
  V.push({ k:'map', n:'Map', e:map }); if (P[0]) V.push({ k:'card', n:'Card', e:null });
  var first = V[0].k === 'map' && !linked && P[0] ? V[V.length - 1] : V[0];
  function show(z){
    if (!z.e) z.e = card(q, v, P[0]); body.textContent = ''; body.appendChild(z.e);
    tabs.querySelectorAll('button').forEach(function(b, i){ b.setAttribute('aria-pressed', String(V[i] === z)); b.classList.toggle('on', V[i] === z); }); var m = body.querySelector('.ask-mark-row'); if (m) m.scrollIntoView({ block:'nearest' });
  }
  V.forEach(function(z){ var same = V.filter(function(y){ return y.n === z.n; }), b = el('button', 'mp-tab', T(z.n) + (same.length > 1 ? ' ' + (same.indexOf(z) + 1) : '')); b.type = 'button'; b.onclick = function(){ show(z); }; tabs.appendChild(b); }); show(first);
}
/* the quotation as a picture, drawn in the browser: word for word, with its source */
function card(q, v, x){
  var c = el('canvas'), g, w = 1080, h = 1350, m = 96, F = '"Noto Sans Gujarati","Noto Sans Devanagari","Nirmala UI","Shruti","Mangal",sans-serif'; c.width = w; c.height = h; g = c.getContext('2d');
  function wrap(t, font, width){ g.font = font; var L = [], cur = ''; String(t).split(/\s+/).forEach(function(s){ var n = cur ? cur + ' ' + s : s; if (cur && g.measureText(n).width > width){ L.push(cur); cur = s; } else cur = n; }); if (cur) L.push(cur); return L; }
  g.fillStyle = '#FAF7F2'; g.fillRect(0, 0, w, h); var r = g.createLinearGradient(0, 0, w, 0); [['0', '#8CC95B'], ['.3', '#0F5AB4'], ['.6', '#1FB0DC'], ['1', '#F28C46']].forEach(function(s){ r.addColorStop(+s[0], s[1]); }); g.fillStyle = r; g.fillRect(0, 0, w, 14);
  g.textBaseline = 'top'; g.fillStyle = '#276598'; var y = 90, Q = wrap(q, '500 32px ' + F, w - 2 * m); if (Q.length > 4){ Q = Q.slice(0, 4); Q[3] += '…'; } Q.forEach(function(t){ g.fillText(t, m, y); y += 50; }); y += 40;
  var S, L, size = 66, src = v.who === 'All products' || x.link.t.indexOf(v.who) === 0 ? x.link.t : v.who + ' · ' + x.link.t; S = wrap(src, '500 30px ' + F, w - 2 * m);
  var room = h - y - 190 - S.length * 46; do { size -= 2; L = wrap('“' + x.quote + '”', '600 ' + size + 'px ' + F, w - 2 * m - 34); } while (L.length * size * 1.6 > room && size > 20);
  y += Math.max(0, (room - L.length * size * 1.6) / 2); g.fillStyle = '#276598'; g.fillRect(m, y, 7, L.length * size * 1.6); g.fillStyle = '#10334F'; g.font = '600 ' + size + 'px ' + F; L.forEach(function(t){ g.fillText(t, m + 34, y + size * .2); y += size * 1.6; });
  y = h - 130 - S.length * 46; g.fillStyle = '#4a5a68'; g.font = '500 30px ' + F; S.forEach(function(t){ g.fillText(t, m, y); y += 46; }); g.fillStyle = '#10334F'; g.font = '700 34px ' + F; g.fillText('Gitarth Ganga', m, h - 92);
  var box = el('div', 'mp-card'), im = el('img'); im.alt = '“' + x.quote + '” — ' + src; im.src = c.toDataURL('image/png'); box.appendChild(im); var row = el('div', 'm-acts'); box.appendChild(row);
  function act(t, fn){ var b = el('button', 'm-act', T(t)); b.type = 'button'; b.onclick = fn; row.appendChild(b); }
  act('Save the picture', function(){ var a = el('a'); a.href = im.src; a.download = 'gitarth-ganga.png'; D.body.appendChild(a); a.click(); a.remove(); });
  c.toBlob(function(b){ var f; try { f = new File([b], 'gitarth-ganga.png', { type:'image/png' }); } catch (e){ return; } if (navigator.canShare && navigator.canShare({ files:[f] })) act('Share the picture', function(){ if (W.ggTrack) ggTrack.logEvent('share', { question:q, meta:{ action:'share_picture' } }); navigator.share({ files:[f], title:'Gitarth Ganga' }).catch(function(){}); }); });
  return box;
}
W.ggMap = { open:open };
})();
