/* v44.25 WHAT A READER CAN DO WITH AN ANSWER (owner's yes of 31 Dec 2026). Loaded on ask.html and on the Ask page of the Kosh, after kosh.js and gg-tools.js.
   - ggAnswer.tools(): under an answer: was it right (a report to the institute), copy with sources, save to the research notes, WhatsApp, share;
   - ggAnswer.panel(): the source beside the answer, with the quoted words marked: the whole printed page for Aagam Kalanidhan, else the passage it stands in.
   A report holds the question, the sources shown and what the reader writes. It goes out only when the reader presses the button. */
(function(){
'use strict';
var W = window, D = document;
function T(s){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; }
function el(tag, cls, text){ var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function btn(cls, text, fn){ var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
function toast(t){ if (W.ggTools && ggTools.toast) ggTools.toast(T(t)); }

/* ---------- 1. an answer as text ---------- */
/* v = what was shown (gg-kal.js, view): { who, direct, points:[{ text, proofs:[{ quote, link:{ t, href } }] }], leads, differs, note } */
function abs(href){ try { return new URL(href, location.href).href; } catch (e){ return ''; } }
/* v44.30: what the page does not show twice is not copied twice (gg-kal.js; the page of the Kosh has no such file and is as before) */
function said(t, P){ return !!W.ggKal && ggKal.same(t || '', [].concat.apply([], P.map(function(p){ return p.proofs.map(function(x){ return x.quote; }); }))); }
function pts(v){ return W.ggKal ? ggKal.solid(v) : v.points; }
function full(q, v){
  var L = [q, ''];
  if (!W.ggSum && v.direct && !said(v.direct, pts(v))) L.push(v.direct, '');
  pts(v).forEach(function(p){ if (!W.ggSum && !said(p.text, [p])) L.push(p.text); p.proofs.forEach(function(x){ L.push('“' + x.quote + '”', '— ' + x.link.t + (x.link.href ? ' (' + abs(x.link.href) + ')' : '')); }); L.push(''); });
  if (W.ggSum) L.push(ggSum.text(v), '');   /* v44.34: as on the page, the quotations first */
  if (v.differs) L.push(T('Where the texts differ:') + ' ' + v.differs, '');
  (v.leads || []).forEach(function(x){ if (x.text && x.kind === 'M') L.push(x.text, '— ' + x.link.t, ''); });
  if (v.note) L.push(T(v.note));
  L.push(v.who + ' · Gitarth Ganga'); return L.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
function brief(q, v, url){
  var p = pts(v)[0], x = p && p.proofs[0], t0 = v.direct || (p && p.text), cut = function(s, n){ s = String(s || ''); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s; };
  return [cut(q, 300), p && said(t0, [p]) ? '' : cut(t0, 500), x ? '“' + cut(x.quote, 250) + '”\n— ' + x.link.t : '', v.who + ' · Gitarth Ganga', url].filter(Boolean).join('\n\n');
}

/* ---------- 2. reports ---------- */
var KEY = 'gg.reports';
function reports(){ try { var L = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(L) ? L : []; } catch (e){ return []; } }
function hashStr(s){
  var h = 2166136261; s = String(s || '');
  for (var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
async function authHeaders(extra){
  var h = Object.assign({ 'Content-Type':'application/json' }, extra || {});
  try {
    if (W.ggAuth && typeof ggAuth.authHeaders === 'function'){
      var ah = await ggAuth.authHeaders();
      if (ah && typeof ah === 'object') Object.assign(h, ah);
    }
  } catch (e){}
  return h;
}
function normalizeReport(rec){
  rec = rec || {};
  var t = typeof rec.t === 'number' ? rec.t : Date.now();
  var q = String(rec.q || '').slice(0, 1200);
  var direct = String(rec.direct || '').slice(0, 500);
  var sources = Array.isArray(rec.sources) ? rec.sources.slice(0, 12).map(function(s){
    return {
      href: String((s && s.href) || '').slice(0, 300),
      title: String((s && s.title) || '').slice(0, 200),
      snippet: String((s && s.snippet) || '').slice(0, 300)
    };
  }) : [];
  return Object.assign({}, rec, {
    type: String(rec.type || 'answer_report').slice(0, 40),
    t: t,
    answerId: String(rec.answerId || ('a' + t.toString(36) + '-' + hashStr(q + '|' + direct))).slice(0, 80),
    q: q,
    direct: direct,
    model: String(rec.model || '').slice(0, 80),
    level: String(rec.level || (W.ggLevel ? ggLevel() : '')).slice(0, 40),
    fit: String(rec.fit || '').slice(0, 40),
    sources: sources,
    sumRole: String(rec.sumRole || (W.ggSum && ggSum.role ? ggSum.role() : '')).slice(0, 40),
    lang: String(rec.lang || (W.ggI18n && ggI18n.lang ? ggI18n.lang() : '')).slice(0, 30),
    page: String(rec.page || location.pathname).slice(0, 200)
  });
}
async function postReview(payload, hdrs){
  try {
    var r = await fetch('/api/reviews', { method:'POST', headers:hdrs, body:payload });
    if (r.status === 404) r = await fetch('/api/feedback', { method:'POST', headers:hdrs, body:payload });
    return r.ok;
  } catch (e){ return false; }
}
async function send(rec){
  rec = normalizeReport(rec);
  var L = reports().filter(function(x){ return !(rec.id && x && x.id === rec.id); });
  L.push(rec); try { localStorage.setItem(KEY, JSON.stringify(L.slice(-100))); } catch (e){}
  var hdrs = await authHeaders();
  var payload = JSON.stringify(Object.assign({ k:'answer' }, rec));
  var out = await Promise.all([
    W.ggAuth && ggAuth.report ? Promise.resolve(ggAuth.ready).then(function(){ return ggAuth.report(rec); }).then(function(r){ return !!(r && r.ok); }, function(){ return false; }) : false,
    postReview(payload, hdrs)
  ]);
  if (!out[0]) console.info('[Kosh] the report is not in Firestore (its rule may not be published yet)');
  return out[0] || out[1];
}
var WHY = ['A reference is wrong', 'It does not answer my question', 'The explanation is wrong or unclear', 'Something is missing'];
function rate(box, bar, q, v, o){
  var up = btn('m-act m-rate', '👍', function(){ done('up', {}); }), down = btn('m-act m-rate', '👎', form), said = el('span', 'm-act-said'), F = null;
  up.setAttribute('aria-label', T('This answer is right')); up.title = T('This answer is right'); down.setAttribute('aria-label', T('Something is wrong')); down.title = T('Something is wrong'); said.setAttribute('role', 'status'); said.setAttribute('data-i18n-own', '');
  var lab = el('span', 'm-act-l', T('Was this right?')); lab.setAttribute('data-i18n-own', '');
  bar.appendChild(lab); bar.appendChild(up); bar.appendChild(down); bar.appendChild(said);
  function mark(x){ up.classList.toggle('on', x === 'up'); down.classList.toggle('on', x === 'down'); up.setAttribute('aria-pressed', String(x === 'up')); down.setAttribute('aria-pressed', String(x === 'down')); }
  mark(v.rated);
  var P = [].concat.apply([], v.points.map(function(p){ return p.proofs; }));
  async function done(verdict, x){
    up.disabled = down.disabled = true; if (F){ F.remove(); F = null; }
    var sources = P.slice(0, 12).map(function(y){
      return {
        href: String((y.link && y.link.href) || '').slice(0, 300),
        title: String((y.link && y.link.t) || '').slice(0, 200),
        snippet: String(y.quote || '').slice(0, 300)
      };
    });
    var ok = await send({
      type: 'answer_report',
      t: Date.now(),
      verdict: verdict,
      product: String(o.product || '').slice(0, 60),
      q: q.slice(0, 1200),
      why: x.why || [],
      wrong: (x.wrong || []).slice(0, 8),
      right: String(x.right || '').slice(0, 300),
      note: String(x.note || '').slice(0, 1500),
      direct: String(v.direct || (v.points[0] || {}).text || '').slice(0, 500),
      shown: P.map(function(y){ return y.link.t.slice(0, 200); }).slice(0, 12),
      sources: sources,
      model: String(v.model || ''),
      level: String(v.level || (W.ggLevel ? ggLevel() : '')),
      fit: String(v.fit || ''),
      sumRole: String(v.role || (W.ggSum && ggSum.role ? ggSum.role() : '')),
      lang: String(v.tl || v.wl || (W.ggI18n && ggI18n.lang ? ggI18n.lang() : '')),
      page: location.pathname
    });
    up.disabled = down.disabled = false; v.rated = verdict; mark(verdict); if (o.changed) o.changed();
    said.textContent = T(ok ? 'Thank you. The institute has received it.' : 'It could not be sent now. It is kept in this browser.');
  }
  function form(){
    if (F){ F.remove(); F = null; return; }
    F = el('form', 'm-report'); F.setAttribute('data-i18n-own', '');
    var f1 = el('fieldset'), id = 'rp' + Date.now().toString(36); f1.appendChild(el('legend', '', T('What is wrong?')));
    function box1(host, name, value, text, dev){ var l = el('label'), i = el('input'); i.type = 'checkbox'; i.name = name; i.value = value; l.appendChild(i); var s = el('span', dev ? 'dev' : '', text); l.appendChild(s); host.appendChild(l); return i; }
    var f2 = el('fieldset'); f2.hidden = true; f2.appendChild(el('legend', '', T('Which reference?')));
    WHY.forEach(function(w, i){ var c = box1(f1, 'why', w, T(w)); if (!i) c.onchange = function(){ f2.hidden = !c.checked; if (c.checked && P.length === 1) f2.querySelector('input').checked = true; }; });
    P.forEach(function(x){ box1(f2, 'wrong', (x.link.t + ' — ' + x.quote).slice(0, 300), x.link.t + ': ' + x.quote.slice(0, 70) + (x.quote.length > 70 ? '…' : ''), 1); });
    F.appendChild(f1); if (P.length) F.appendChild(f2);
    function line(name, label, area){ var l = el('label', 'm-report-l', T(label)), i = el(area ? 'textarea' : 'input'); i.name = name; i.maxLength = area ? 1500 : 300; if (area) i.rows = 2; i.id = id + name; l.appendChild(i); F.appendChild(l); }
    line('right', 'The right page or number, if you know it'); line('note', 'Anything else', 1);
    F.appendChild(el('p', 'm-kal-note', T('Your question, the sources shown and these lines go to the institute.')));
    var row = el('div', 'm-acts'), s = el('button', 'btn btn-solid btn-sm', T('Send')); s.type = 'submit'; row.appendChild(s); row.appendChild(btn('btn btn-ghost btn-sm', T('Cancel'), function(){ F.remove(); F = null; down.focus(); })); F.appendChild(row);
    F.onsubmit = function(e){
      e.preventDefault(); var d = new FormData(F), x = { why:d.getAll('why'), wrong:f2.hidden ? [] : d.getAll('wrong'), right:(d.get('right') || '').trim(), note:(d.get('note') || '').trim() };
      if (!x.why.length && !x.right && !x.note){ toast('Tick one, or write a line'); return; } done('down', x);
    };
    bar.parentNode.insertBefore(F, bar.nextSibling); f1.querySelector('input').focus();
  }
}

/* ---------- 3. the row under an answer ---------- */
/* o = { product, url (of the question), copy, save: also those two (the Kosh's own page has them already), changed: called when v.rated changes } */
function tools(box, q, v, o){
  var bar = el('div', 'm-acts'); box.appendChild(bar); rate(box, bar, q, v, o); var sp = el('span', 'm-act-sp'); bar.appendChild(sp);
  function add(text, fn){ var b = btn('m-act', T(text), fn); b.setAttribute('data-i18n-own', ''); bar.appendChild(b); return b; }
  if (o.copy) add('Copy', function(){ try { navigator.clipboard.writeText(full(q, v)).then(function(){ toast('Copied, with the sources'); }, function(){ toast('Copying is not allowed in this browser'); }); } catch (e){ toast('Copying is not allowed in this browser'); } });
  if (o.save) add('Save to notes', function(){ if (W.ggTools) ggTools.saveToNotes({ k:'answer', text:full(q, v), src:{ product:v.who, kind:'AI reading of the texts (verify against the references)', granth:[].concat.apply([], v.points.map(function(p){ return p.proofs.map(function(x){ return x.link.t; }); })).filter(function(x, i, a){ return a.indexOf(x) === i; }), question:q } }); });
  var P = [].concat.apply([], v.points.map(function(p){ return p.proofs; }));
  if (W.ggMap) var mp = add('See as a picture', function(){ ggMap.open(q, v, { ask:o.ask, askNew:o.askNew, from:mp }); });
  if (W.ggCite && P.length) add('Cite note', function(){ if (W.ggTrack) ggTrack.logEvent('cite', { product:String(o.product || ''), question:q, answerText:brief(q, v, '') }); ggCite.open(P.map(function(x){ return ggCite.ref(x, v.who); })); });
  add('WhatsApp', function(){ if (W.ggTrack) ggTrack.logEvent('whatsapp', { product:String(o.product || ''), question:q, answerText:brief(q, v, '') }); W.open('https://wa.me/?text=' + encodeURIComponent(brief(q, v, abs(o.url))), '_blank', 'noopener'); });
  if (navigator.share) add('Share…', function(){ if (W.ggTrack) ggTrack.logEvent('share', { product:String(o.product || ''), question:q, answerText:brief(q, v, '') }); navigator.share({ title:'Gitarth Ganga', text:brief(q, v, ''), url:abs(o.url) }).catch(function(){}); });
  return bar;
}

/* ---------- 4. the source beside the answer ---------- */
var BOX = null, BACK = null, FROM = null, PAGES = {}, NAMES = {}, AT = null;
var letters = ggMark.letters, markIn = ggMark.markIn;
/* a table row was written out for the AI: the row of the page that holds most of its parts */
function markRow(root, quote){
  var parts = quote.split(/[:;,|—]|\s\/\s/).map(letters).filter(function(x){ return x.length >= 3; }), best = null, most = 1;
  root.querySelectorAll('tr').forEach(function(tr){ var t = letters(tr.textContent), n = parts.filter(function(p){ return t.indexOf(p) > -1; }).length; if (n > most){ most = n; best = tr; } });
  if (best) best.classList.add('ask-mark-row'); return best;
}
function close(){ if (!BOX || BOX.hidden) return; BOX.hidden = true; D.documentElement.classList.remove('ask-panel-on'); AT = null; if (BACK && D.contains(BACK)) BACK.focus({ preventScroll:true }); }
function build(){
  BOX = el('aside', 'ask-panel'); BOX.hidden = true; BOX.setAttribute('role', 'dialog'); BOX.setAttribute('aria-labelledby', 'askPanelT'); BOX.tabIndex = -1;
  BOX.innerHTML = '<div class="ask-panel-top"><b id="askPanelT" data-no-i18n></b><button type="button" class="ask-panel-x">×</button></div><div class="ask-panel-nav"><button type="button" class="rs-mini" data-map></button><button type="button" class="rs-mini" data-go="-1"></button><button type="button" class="rs-mini" data-go="1"></button><a class="rs-mini" target="_blank" rel="noopener"></a><button type="button" class="rs-mini" data-cite></button><span class="kal-zs" data-no-i18n>' + (W.ggRead ? ggRead.buttons : '') + '</span></div><div class="ask-panel-body"></div>';
  D.body.appendChild(BOX); if (W.ggRead) ggRead.apply(); BOX.querySelector('.ask-panel-x').onclick = close;
  BOX.querySelectorAll('[data-go]').forEach(function(b){ b.onclick = function(){ if (AT) page(AT.book, AT.i + +b.getAttribute('data-go'), ''); }; });
  BOX.querySelector('[data-cite]').onclick = function(){   /* after Next or Previous: the page now open, without the quotation */
    if (!FROM) return; var x = FROM.x, P = AT && AT.list && AT.list[AT.i];
    if (P && String(P.book_page) !== String(x.kal[1])) x = { kal:[AT.book, P.book_page], quote:'', link:{ t:NAMES[AT.book] + (AT.book === 'FC' ? '' : ', p. ' + P.book_page), href:BOX.querySelector('a').getAttribute('href') } };
    if (W.ggTrack) ggTrack.logEvent('cite', { meta:{ from:'ask-panel' } });
    ggCite.open([ggCite.ref(Object.assign({}, x, { quote:x.quote || x.text || '' }), x.kal ? 'Aagam Kalanidhan' : FROM.who)]);
  };
  /* on the window, first: the site's own Escape (go back a page, site.js) must not see it */
  W.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !BOX.hidden && !D.querySelector('.modal-backdrop.open')){ e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
}
function book(b){
  return PAGES[b] || (PAGES[b] = fetch('kalanidhan/data/' + (b === 'FC' ? 'flowchart' : 'book-' + b) + '.json' + (W.ggAnswer.stamp || '')).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); }).then(function(d){ NAMES[b] = d.name || 'Flow Chart'; return d.pages || d.tiles; }).catch(function(e){ delete PAGES[b]; throw e; }));
}
async function page(b, want, quote, table){
  var body = BOX.querySelector('.ask-panel-body'), me = AT = { book:b, i:-1 }; body.textContent = T('Loading…');
  try {
    var P = await book(b); if (AT !== me) return;
    var i = typeof want === 'number' ? want : P.findIndex(function(p){ return String(p.book_page) === String(want); }); i = Math.max(0, Math.min(P.length - 1, i)); me.i = i; me.list = P;
    BOX.querySelector('#askPanelT').textContent = NAMES[b] + (b === 'FC' ? '' : ', p. ' + P[i].book_page);
    var a = BOX.querySelector('a'); a.href = 'product.html?id=aagam-kalanidhan#kal-' + b + '-' + encodeURIComponent(P[i].book_page);
    BOX.querySelector('[data-go="-1"]').disabled = i === 0; BOX.querySelector('[data-go="1"]').disabled = i === P.length - 1;
    body.innerHTML = ggKalPageHTML(P[i]); body.scrollTop = 0;
    if (quote){ var m = markIn(body, quote) || (table && markRow(body, quote)); if (m) body.scrollTop = Math.max(0, m.getBoundingClientRect().top - body.getBoundingClientRect().top - 60); }
  } catch (e){ if (AT === me) body.textContent = T('Could not load this part of the book. Please try again.'); }
}
/* x = a proof or a pointer as gg-kal.js shows it: { quote | text, table, link, kal:[book, page] | ctx: the passage } */
function panel(x, from, who, back){   /* back = the map it was opened from */
  if (!BOX) build(); BOX.classList.remove('is-map'); var mb = BOX.querySelector('[data-map]'); mb.hidden = !back; mb.onclick = back || null; mb.textContent = '← ' + T('Back to the picture'); FROM = { x:x, who:who || '' }; var ci = BOX.querySelector('[data-cite]'); ci.hidden = !W.ggCite; ci.textContent = T('Cite note'); BACK = from || D.activeElement; var nav = BOX.querySelector('.ask-panel-nav'), a = nav.querySelector('a'), body = BOX.querySelector('.ask-panel-body'); nav.hidden = false;
  BOX.querySelector('.ask-panel-x').setAttribute('aria-label', T('Close')); nav.querySelector('[data-go="-1"]').textContent = '← ' + T('Previous'); nav.querySelector('[data-go="1"]').textContent = T('Next') + ' →';
  BOX.hidden = false; D.documentElement.classList.add('ask-panel-on'); BOX.focus({ preventScroll:true });
  nav.querySelectorAll('[data-go]').forEach(function(b){ b.hidden = !x.kal; }); nav.querySelector('.kal-zs').hidden = !x.kal;
  a.textContent = T(x.kal ? 'Open in the reader' : 'Open its page'); a.hidden = !(x.kal || x.link.href);
  if (x.kal) return page(x.kal[0], x.kal[1], x.quote || x.text || '', x.table);
  AT = null; if (x.link.href) a.href = x.link.href; BOX.querySelector('#askPanelT').textContent = x.link.t; body.textContent = '';
  var p = el('div', 'dev ask-panel-text', x.ctx); p.setAttribute('data-no-i18n', ''); body.appendChild(p); body.scrollTop = 0; var m = markIn(p, x.quote); if (m) body.scrollTop = Math.max(0, m.offsetTop - 60);
}
/* anything else in the same panel: the map of a question (gg-map.js) */
function board(title, node, from){
  if (!BOX) build(); BACK = from || D.activeElement; AT = FROM = null; BOX.classList.add('is-map'); BOX.querySelector('.ask-panel-nav').hidden = true; BOX.querySelector('.ask-panel-x').setAttribute('aria-label', T('Close'));
  BOX.querySelector('#askPanelT').textContent = title; var b = BOX.querySelector('.ask-panel-body'); b.textContent = ''; b.appendChild(node); BOX.hidden = false; D.documentElement.classList.add('ask-panel-on'); b.scrollTop = 0; BOX.focus({ preventScroll:true });
}
function leaf(b, want){ return book(b).then(function(P){ return P.filter(function(p){ return String(p.book_page) === String(want); })[0] || null; }); }
W.ggAnswer = { leaf:leaf, markRow:markRow, board:board, tools:tools, panel:panel, close:close, reports:reports, submitReport:send, plainText:full, stamp:'?v=v44.49-2027-01-01' };

/* ---------- the Kosh's own page: its answers have copy, save and follow-ups already ---------- */
if (!W.GG_IS_ASK && typeof showGrounded === 'function'){
  var _show = showGrounded;
  showGrounded = W.showGrounded = function(points, cites, closing, extra){
    var r = _show.apply(this, arguments), q = S.askQ || '';
    try {
      if (r && r.box && q && !S.article) tools(r.box, q, { who:'Arya Yug Vishay Kosh', direct:(extra && extra.direct) || '', points:points.map(function(p){ return { text:p.text, proofs:p.proofs.map(function(x){ var no = x.no || (!x.dict && cites && cites[0]) || '';   /* a proof without a number is from the sub-subject of the answer */
          return { quote:x.quote, link:{ t:ggProofLabel(x, x.label), href:no ? 'achaurya.html#browse/' + no.split('.')[0] + '/' + no : '' } }; }) }; }) },
        { product:'achaurya', ask:function(t){ var i = D.getElementById('aiIn'); if (S.run || !i) return; i.value = t; W.askAI(); }, url:'achaurya.html?qf=' + encodeURIComponent(q) });
    } catch (e){ console.warn('[Kosh] answer tools', e); }
    return r;
  };
}
})();
