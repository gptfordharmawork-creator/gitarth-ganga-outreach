/* v44.25 THE SCHOLARS' TEST SET (owner's yes of 31 Dec 2026): ask.html?check=1, or ask.html?in=<product>&check=1. Loaded on ask.html after gg-ask.js; does nothing without check=1.
   A list of real questions, each with the page or number where the right answer stands. "Run" puts every question to the same search the answers use (gather() in gg-ask.js) and
   says whether the right place is among the pieces the AI is given. No answer is written, so it costs almost nothing. Change the search, run again, compare the two numbers.
   The list is kept in this browser ("gg.checks", by product) and goes from one scholar to another as a file (CSV: question, right place). A reader's own reports (gg-answer.js)
   that name a right page can be added with one press. The starter questions were written by the AI assistant: a scholar must confirm or replace them. */
(function(){
'use strict';
var W = window, D = document, on = false;
try { on = new URLSearchParams(location.search).get('check') === '1'; } catch (e){}
if (!on || !W.ggAsk || !S.user) return;
var KEY = 'gg.checks', HERE = ggAsk.product ? ggAsk.product.id : 'all', stop = false, running = false;
function T(s){ return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; }
function el(tag, cls, text){ var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function all(){ try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e){ return {}; } }
var L = all()[HERE] || [];
function save(){ var A = all(); A[HERE] = L; try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e){} }
function add(q, right){ q = String(q || '').trim().slice(0, 1200); right = String(right || '').trim().slice(0, 300); if (!q || !right || L.some(function(x){ return x.q === q; })) return 0; L.push({ q:q, right:right }); return 1; }
/* is the piece at one of the right places? "396" is a page; "Remarks, p. 396", "1.3" or "Aagam Suchi no. 12" is the beginning of a label; several are divided by ; */
function fits(label, right){
  return right.split(';').some(function(r){
    r = r.trim().toLowerCase(); if (!r) return false; var l = label.toLowerCase(), k = /^[0-9]+[a-z]?$/.test(r) ? 'p. ' + r : r, i = l.indexOf(k); if (/^\d+\.\d+$/.test(r) && i !== 0) return false;
    return i > -1 && !/[0-9]/.test(l[i + k.length] || '');
  });
}
var box = D.querySelector('.ask-main'), tb, sum, runB, deep; box.textContent = ''; D.querySelector('.ask-side').hidden = true; D.querySelector('.ask-wrap').classList.add('ask-check');
/* the question box is gone: what looks for it later finds a hidden one */
var ghost = el('div'); ghost.hidden = true; ghost.innerHTML = '<div id="aiMsgs"></div><textarea id="aiIn"></textarea>'; box.appendChild(ghost);
box.appendChild(el('h2', '', T('Test questions')));
box.appendChild(el('p', 'rs-note', T('Write questions readers really ask, with the page or number where the right answer stands. The test shows whether the search finds that place. The list stays in this browser: download it to pass it on.')));
var f = el('form', 'ck-form'), iq = el('input'), ir = el('input'), ab = el('button', 'btn btn-solid btn-sm', T('Add')); iq.placeholder = T('Question'); ir.placeholder = T('Right place, e.g. 396 or Remarks, p. 396 or 1.3'); iq.setAttribute('aria-label', iq.placeholder); ir.setAttribute('aria-label', ir.placeholder); iq.maxLength = 1200; ir.maxLength = 300;
f.appendChild(iq); f.appendChild(ir); f.appendChild(ab); f.onsubmit = function(e){ e.preventDefault(); if (add(iq.value, ir.value)){ save(); iq.value = ir.value = ''; paint(); iq.focus(); } }; box.appendChild(f);
var bar = el('div', 'm-acts'); box.appendChild(bar);
function b(text, fn, cls){ var x = el('button', cls || 'btn btn-ghost btn-sm', T(text)); x.type = 'button'; x.onclick = fn; bar.appendChild(x); return x; }
runB = b('Run the test', run, 'btn btn-solid btn-sm');
b('Add from my reports', function(){ var n = 0; ggAnswer.reports().forEach(function(r){ if (r.right && (r.product === HERE)) n += add(r.q, r.right); }); save(); paint(); say(n + ' ' + T('added')); });
b('Download', function(){ var c = function(s){ return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; }, a = el('a'); a.href = URL.createObjectURL(new Blob(['\ufeffquestion,right place,result\n' + L.map(function(x){ return [x.q, x.right, x.at == null ? '' : x.at < 0 ? 'not found' : 'found at ' + (x.at + 1)].map(c).join(','); }).join('\n')], { type:'text/csv' })); a.download = 'test-questions-' + HERE + '.csv'; a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 5000); });
var file = el('input'); file.type = 'file'; file.accept = '.csv,text/csv'; file.hidden = true; box.appendChild(file); b('Upload a list', function(){ file.click(); });
file.onchange = async function(){ var t = file.files[0] ? await file.files[0].text() : '', n = 0; csv(t).forEach(function(r){ if (!/^question$/i.test((r[0] || '').replace(/^\ufeff/, '').trim())) n += add(r[0], r[1]); }); file.value = ''; save(); paint(); say(n + ' ' + T('added')); };
if (HERE === 'aagam-kalanidhan') b('Add starter questions', async function(){ try { var j = await (await fetch('kalanidhan/test-starter.json' + ggAnswer.stamp)).json(), n = 0; j.questions.forEach(function(x){ n += add(x.q, x.right); }); save(); paint(); say(n + ' ' + T('added') + '. ' + T('They were written by the AI assistant: please confirm each right place.')); } catch (e){ say(T('Could not load the list.')); } });
var dl = el('label', 'ck-deep'); deep = el('input'); deep.type = 'checkbox'; dl.appendChild(deep); dl.appendChild(el('span', '', T('Let the AI read each question first, as in a real answer (at most 30 an hour)'))); box.appendChild(dl);
sum = el('p', 'ck-sum'); sum.setAttribute('role', 'status'); box.appendChild(sum); tb = el('ol', 'ck-list'); box.appendChild(tb);
function say(t){ sum.textContent = t; }
function csv(t){ var R = [], r = [], c = '', q = false; for (var i = 0; i < t.length; i++){ var x = t[i]; if (q){ if (x === '"'){ if (t[i + 1] === '"'){ c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === ',' || x === '\t'){ r.push(c); c = ''; } else if (x === '\n'){ r.push(c.replace(/\r$/, '')); R.push(r); r = []; c = ''; } else c += x; } if (c || r.length){ r.push(c); R.push(r); } return R; }
function paint(){
  tb.textContent = '';
  L.forEach(function(x, i){
    var li = el('li', x.at == null ? '' : x.at < 0 ? 'no' : 'yes'), t = el('div'), q = el('b', '', x.q), d = el('button', 'ask-del', '×'); q.setAttribute('data-no-i18n', ''); t.appendChild(q); t.appendChild(el('small', '', x.right));
    if (x.at != null) t.appendChild(el('small', 'ck-r', x.at < 0 ? T('Not found') + (x.top ? '. ' + T('First found:') + ' ' + x.top : '') : T('Found, place') + ' ' + (x.at + 1) + ' / ' + x.n));
    d.type = 'button'; d.setAttribute('aria-label', T('Delete')); d.onclick = function(){ if (running) return; L.splice(i, 1); save(); paint(); }; li.appendChild(t); li.appendChild(d); tb.appendChild(li);
  });
  var done = L.filter(function(x){ return x.at != null; }), ok = done.filter(function(x){ return x.at >= 0; });
  say(done.length ? T('Right place found:') + ' ' + ok.length + ' / ' + done.length + ' (' + Math.round(100 * ok.length / done.length) + ' %) · ' + T('among the first five:') + ' ' + ok.filter(function(x){ return x.at < 5; }).length : L.length + ' ' + T('questions'));
}
async function run(){
  if (running){ stop = true; return; } if (!L.length) return;
  running = true; stop = false; runB.textContent = T('Stop'); L.forEach(function(x){ delete x.at; delete x.top; }); paint(); var note = '';
  try {
    if (!AI.proxy) await proxyReady;
    for (var i = 0; i < L.length && !stop; i++){
      var x = L[i], rt = { restated:'', concepts:[], forms:[], terms:[], works:[], persons:[], subs:[] }; say((i + 1) + ' / ' + L.length);
      if (deep.checked){ rt = await ggAsk.read(x.q); if (rt.stopped) break; if (rt.fatal){ note = T('The hour’s limit is reached: the rest were not tested.'); break; } }
      var G = await ggAsk.gather(x.q, rt); if (!G.meaning){ note = T('The meaning search did not answer (perhaps the hour’s limit): the rest were not tested.'); break; }
      x.n = G.units.length; x.at = G.units.findIndex(function(u){ return fits(u.label, x.right); }); x.top = G.units[0] ? G.units[0].label.slice(0, 120) : '';
    }
  } catch (e){ note = T('The test stopped because of an error.'); console.warn('[Kosh] test set', e); }
  running = false; runB.textContent = T('Run the test'); save(); paint(); if (note) say(sum.textContent + ' — ' + note);
}
paint(); W.ggTests = { fits:fits, csv:csv };
})();
