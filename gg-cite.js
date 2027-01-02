/* v44.26 CITE NOTE (owner's wish of 31 Dec 2026): anyone can cite a source from here. A window with the citation, and a letter to the institute that is
   written already ("I am citing this section in my paper"); the reader's own mail opens with it, or WhatsApp with the citation. Every plan has it.
   - Only the source and its own words are cited, never the AI's sentences: an AI reading is not a citable source.
   - Nothing is sent by the site: the reader sends the letter from their own mail. What is typed here is not kept.
   Loaded after gg-tools.js on ask.html and on the Ask page of the Kosh; gg-answer.js and gg-tools.js (openCite) open it. */
(function(){
'use strict';
var W = window, D = document, MAIL = 'mygg@gitarthganga.com', BOX = null, REFS = [];
function T(s){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; }
function el(tag, cls, text){ var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function abs(h){ try { return h ? new URL(h, location.href).href : ''; } catch (e){ return ''; } }

/* the citation of a source as an answer shows it (gg-kal.js, view). The Kosh has the institute's own form (ggTools.citePlain) */
function citation(link, who, kal){
  var t = String(link.t || ''), m = /^achaurya(?:\.html)?#browse\/[^/]+\/([\d.]+)$/.exec(link.href || '');
  if (m){
    var s = typeof W.byNo === 'function' ? W.byNo(m[1]) : null, g = t.replace(/^Arya Yug Vishay Kosh · /, '').replace(m[1], '').replace(s ? s.dev : '', '').replace(/^[\s·,]+/, '');
    if (s && /^परिचय/.test(g)) return ggTools.citePlain(ggTools.citeSrc(s)).replace(/\.$/, ', परिचय.');
    if (s) return ggTools.citePlain(Object.assign(ggTools.citeSrc(s), { granth:g ? [g] : [] }));
  }
  t = who && who !== 'All products' && t.indexOf(who) !== 0 ? who + ', ' + t : t.replace(' · ', ', ');
  if (kal) t = t.replace(/^Aagam Kalanidhan,/, 'Aagam Kalanidhan, Volume 1,');
  return t.replace(/^Other Books, /, '').replace(/[.\s]+$/, '') + '. Gitarth Ganga.';
}
/* x = a proof of an answer -> { cite, quote, url } */
function ref(x, who){
  var c = x.kal && x.quote && !x.table && W.ggMark ? ggMark.code(x.quote) : '', u = abs(c ? x.link.href.replace('#', '&cite=' + c + '#') : x.link.href);   /* the link opens the printed page with these words marked (gg-mark.js) */
  return { marked:!!c, cite:citation(x.link, who, x.kal), quote:x.table ? '' : String(x.quote || ''), url:u };
}

function chosen(){ return REFS.filter(function(r, i){ var c = BOX.querySelector('[data-r="' + i + '"]'); return !c || c.checked; }); }
function val(n){ return BOX.querySelector('[name=' + n + ']').value.replace(/\s+/g, ' ').trim(); }
function cut(s, n){ return s.length <= n ? s : n < 30 ? '' : s.slice(0, n).replace(/\s+\S*$/, '') + '…'; }
function source(r, n){ var q = cut(r.quote, n); return [q ? '“' + q + '”' : '', '— ' + r.cite, r.url ? (r.marked ? 'The words, marked in the book: ' : 'Read it: ') + r.url : ''].filter(Boolean).join('\n'); }
/* the quotation first, then one line; in English, because Indian letters take nine places each in a mail link */
function letter(L, n){
  var title = val('title'), who = [val('name'), val('from')].filter(Boolean).join(', ');
  return [L.map(function(r){ return source(r, n); }).join('\n\n'), 'I am citing this in my paper' + (title ? ', “' + title + '”' : '') + '.' + (who ? '\n' + who : '')].join('\n\n');
}
function subject(){ var t = val('title'); return 'Citing Gitarth Ganga' + (t ? ': ' + t.slice(0, 80) : ' in my paper'); }
/* the longest quotations that still fit in a link of `max` letters; the page's address in the letter leads to the whole passage */
function fit(make, max){ var n = 1200, u; do { u = make(n); n = Math.floor(n * .75); } while (u.length > max && n > 8); return u.length > max ? make(0) : u; }
function paint(){
  var L = chosen(), none = !L.length, E = encodeURIComponent, sj = E(subject());
  BOX.querySelector('.cn-letter').textContent = none ? '' : letter(L, 1200);
  /* Windows hands a mail link to the mail program only up to about 2,000 letters */
  var set = function(k, u){ var a = BOX.querySelector('[data-k=' + k + ']'); if (none) a.removeAttribute('href'); else a.href = u; a.setAttribute('aria-disabled', String(none)); };
  set('mail', none || fit(function(n){ return 'mailto:' + MAIL + '?subject=' + sj + '&body=' + E(letter(L, n).replace(/\n/g, '\r\n')); }, /Windows/.test(navigator.userAgent) ? 1900 : 6000));
  set('gmail', none || fit(function(n){ return 'https://mail.google.com/mail/?view=cm&fs=1&to=' + E(MAIL) + '&su=' + sj + '&body=' + E(letter(L, n)); }, 6000));
  set('wa', none || fit(function(n){ return 'https://wa.me/?text=' + E(L.map(function(r){ return source(r, n); }).join('\n\n')); }, 6000));
  BOX.querySelector('[data-k=copy]').disabled = none;
}
function build(){
  BOX = el('div', 'modal-backdrop gg-sheet'); BOX.id = 'cnModal'; BOX.onclick = function(e){ if (e.target === BOX) closeModal('cnModal'); };
  BOX.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="cnT"><button type="button" class="close">&times;</button><h3 id="cnT"></h3><p class="sub"></p><div class="cn-refs"></div><form class="cn-f"></form>' +
    '<p class="m-act-l cn-l"></p><div class="cn-letter" data-no-i18n tabindex="0"></div><div class="m-acts cn-go"><a class="btn btn-solid btn-sm" data-k="mail"></a><a class="btn btn-ghost btn-sm" data-k="gmail" target="_blank" rel="noopener"></a>' +
    '<a class="btn btn-ghost btn-sm" data-k="wa" target="_blank" rel="noopener"></a><button type="button" class="btn btn-ghost btn-sm" data-k="copy"></button></div><p class="m-kal-note cn-n"></p></div>';
  D.body.appendChild(BOX);
  BOX.querySelector('.close').onclick = function(){ closeModal('cnModal'); }; BOX.querySelector('form').onsubmit = function(e){ e.preventDefault(); };
  [['title', 'Title of your paper'], ['name', 'Your name'], ['from', 'College or institution, if you wish']].forEach(function(x){ var l = el('label', 'm-report-l'), i = el('input'); l.appendChild(el('span', '', x[1])); i.name = x[0]; i.maxLength = 200; i.setAttribute('autocomplete', 'off'); l.appendChild(i); BOX.querySelector('form').appendChild(l); });
  BOX.addEventListener('input', paint); BOX.addEventListener('change', paint);
  BOX.querySelector('[data-k=copy]').onclick = function(){ if (W.ggTrack) ggTrack.logEvent('cite', { meta:{ action:'copy', count:chosen().length } }); ggTools.copyText(chosen().map(function(r){ return r.cite; }).join('\n')); };
  BOX.querySelector('[data-k=wa]').addEventListener('click', function(){ if (W.ggTrack) ggTrack.logEvent('whatsapp', { meta:{ action:'cite_whatsapp', count:chosen().length } }); });
  BOX.querySelector('[data-k=mail]').addEventListener('click', function(){ if (W.ggTrack) ggTrack.logEvent('cite', { meta:{ action:'email', count:chosen().length } }); });
  BOX.querySelector('[data-k=gmail]').addEventListener('click', function(){ if (W.ggTrack) ggTrack.logEvent('cite', { meta:{ action:'gmail', count:chosen().length } }); });
}
/* list = [{ cite, quote, url }] ; the first is chosen, the reader may take more */
function open(list){
  var seen = {}; list = list.filter(function(r){ var k = r.cite + r.quote; return r.cite && !seen[k] && (seen[k] = 1); }).slice(0, 12); if (!list.length) return;
  if (!BOX) build(); REFS = list;
  var put = function(q, s){ BOX.querySelector(q).textContent = T(s); };
  put('#cnT', 'Cite this source'); put('.sub', 'The mail is ready: the quotation, its source and a link to it. Add the title of your paper and send it from your own mail.'); put('.cn-l', 'The mail');
  put('[data-k=mail]', 'Email the institute'); put('[data-k=gmail]', 'Open in Gmail'); put('[data-k=wa]', 'Share on WhatsApp'); put('[data-k=copy]', 'Copy the citation');
  put('.cn-n', 'Compare with the printed book before citing.'); BOX.querySelector('.close').setAttribute('aria-label', T('Close'));
  ['Title of your paper', 'Your name', 'College or institution, if you wish'].forEach(function(s, i){ BOX.querySelectorAll('form span')[i].textContent = T(s); });
  var h = BOX.querySelector('.cn-refs'); h.textContent = '';
  if (list.length > 1){
    h.appendChild(el('p', 'm-act-l', T('Which source are you citing?')));
    list.forEach(function(r, i){ var l = el('label', 'cn-r'), c = el('input'), s = el('span', 'dev'); c.type = 'checkbox'; c.checked = !i; c.setAttribute('data-r', i); s.setAttribute('data-no-i18n', ''); s.appendChild(el('b', '', r.cite)); if (r.quote) s.appendChild(D.createTextNode(' “' + cut(r.quote, 90) + '”')); l.appendChild(c); l.appendChild(s); h.appendChild(l); });
  }
  var n = BOX.querySelector('[name=name]'); if (!n.value) try { n.value = ((JSON.parse(localStorage.getItem('gg.session') || '{}').user || {}).name) || ''; } catch (e){}
  paint(); BOX.querySelector('.modal').scrollTop = 0; openModal('cnModal');
}
W.ggCite = { open:open, ref:ref, citation:citation };
})();
