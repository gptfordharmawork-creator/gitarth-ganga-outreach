/* v44.16 HYBRID SEARCH for the Ask page (loaded after gg-shortlist.js, before round13.js).
   Three ways of finding the right place in the Kosh, put together:
     1. NAMES AND WORDS - rank(), gg-shortlist.js and the verse search (as before);
     2. THE SERVER'S SEARCH - ggMeaning(): meaning and words of the question against many lists for every sub-subject and
        passage, joined with learned weights (api/_search.js, api/_rag.json; no text comes back, only numbers);
     3. THE READER'S OWN WORDS - ggQuoted(): a verse or line typed or pasted into the question is looked for word by word
        in all references, in any script, and shown exactly as the Kosh has it.
   ggFuse() joins two rankings (reciprocal rank fusion). All of this only decides WHERE to look. What may be shown is still
   decided by groundCheck / verifyQuotes in kosh.js. Without a server, or without the vector file, 1 and 3 work alone. */
(function(){
'use strict';
var W = window;

/* ---------- 2. meaning ---------- */
var CACHE = {}, OFF = false;   /* v44.23: GG_FROM = the separate sources this page may look into (ask.html); the Ask page of the Kosh sets none */
W.ggMeaning = async function(text){
  text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 1200);
  if (!text || OFF) return null;
  if (CACHE[text]) return CACHE[text];
  try {
    if (!AI.proxy) await proxyReady;
    if (!AI.proxy) return null;   /* the vectors are on the server only */
    var c = new AbortController(), timer = setTimeout(function(){ c.abort(); }, 9000);
    var h = { 'Content-Type':'application/json', 'X-GG-Visitor':visitorId() }; if (W.GG_ACCESS) h['X-GG-Access'] = W.GG_ACCESS;
    var r = await fetch(AI.proxy, { method:'POST', headers:h, body:JSON.stringify({ kind:'search', q:text, from:W.GG_FROM || [] }), signal:c.signal });
    var j = r.ok ? await r.json() : null; clearTimeout(timer);
    if (!j || !j.ok){
      if (j && /^(no-index|engine-differs|engine-404)$/.test(j.why)) OFF = true;   /* will not change during this visit */
      console.info('[Kosh] meaning search not used: ' + ((j && j.why) || (r && r.status)));
      return null;
    }
    if (j.mode === 'words') console.info('[Kosh] meaning search not used (' + j.why + '): word search alone');
    return (CACHE[text] = { kal:j.kal || null, books:j.books || null, subs:j.subs || [], within:j.within || {}, hits:(j.hits || []).map(function(x){ var p = x[0].split('#'); return { no:p[0], i:+p[1], s:x[1] }; }) });
  } catch (e){ console.info('[Kosh] meaning search not used'); return null; }
};
/* the sub-subjects nearest in meaning: the first n that this site knows */
W.ggMeaningSubs = function(m, n){ return m ? m.subs.map(function(x){ return x[0]; }).filter(function(no){ return !!KN_BY[no]; }).slice(0, n) : []; };

/* ---------- joining two rankings of references: [{no, i, ...}], [{no, i}] -> best first, at most `per` of one sub-subject ---------- */
W.ggFuse = function(a, b, n, per){
  var by = {}, out = [];
  [a, b].forEach(function(L){ (L || []).forEach(function(x, r){
    var k = x.no + '#' + x.i, y = by[k]; if (!y){ y = by[k] = { x:x, f:0 }; out.push(y); }
    y.f += 1 / (20 + r);
  }); });
  out.sort(function(x, y){ return y.f - x.f; });
  var seen = {}, res = [];
  out.forEach(function(y){ var no = y.x.no; if (res.length >= n || (seen[no] || 0) >= (per || 3)) return; seen[no] = (seen[no] || 0) + 1; res.push(y.x); });
  return res;
};

/* ---------- 3. a passage typed or pasted by the reader ---------- */
var RUN_MIN = 4, SCRIPT_WORD = /[ऀ-ॿ઀-૿]{2,}|[A-Za-z]*[āīūṛṝḷṃṁṅñṭḍṇśṣḥĀĪŪṚḶṂṀṄÑṬḌṆŚṢḤ][A-Za-zÀ-ɏḀ-ỿ]*/g;
/* the longest run of the reader's words, in order, in a passage: { n, strong, a, b } (a, b = where it stands in the passage) */
function longestRun(q, t){
  var best = { n:0, strong:0, a:0, b:0 }, prev = [], cur;
  for (var i = 0; i < q.length; i++){
    cur = [];
    for (var j = 0; j < t.length; j++){
      if (!ggProofSame(q[i].k, t[j].k)) continue;
      var n = (j ? prev[j - 1] || 0 : 0) + 1; cur[j] = n;
      if (n > best.n) best = { n:n, strong:0, qa:i - n + 1, a:t[j - n + 1].a, b:t[j].b };
    }
    prev = cur;
  }
  if (best.n) best.strong = q.slice(best.qa, best.qa + best.n).filter(function(w){ return w.k.length >= 3; }).length;
  return best;
}
/* the piece of a long passage around the reader's words, cut at spaces: always an exact part of the passage */
function around(s, a, b){
  if (s.length <= 1500) return s;
  var x = Math.max(0, a - 500), y = Math.min(s.length, Math.max(b + 500, x + 1500));
  if (x){ var sp = s.indexOf(' ', x); if (sp > -1 && sp < a) x = sp + 1; }
  if (y < s.length){ var e = s.lastIndexOf(' ', y); if (e > b) y = e; }
  return s.slice(x, y);
}
W.ggQuoted = async function(q){
  if ((String(q).match(SCRIPT_WORD) || []).length < 5) return null;   /* too short to be a passage */
  if (!(await ggVerseLoad()) || !ggVerse.textSearch) return null;
  var cand = ggVerse.textSearch(q, KOSH_VERSE_INDEX, 8).filter(function(h){ return h.n >= RUN_MIN - 1; }); if (!cand.length) return null;
  var ts = []; cand.forEach(function(h){ var t = KN_BY[h.no] && entryRec(KN_BY[h.no]); if (t && ts.indexOf(t) < 0) ts.push(t); });
  /* one missing file must not hide the others */
  await Promise.all(ts.map(function(t){ return W.ggEnsurePassages ? W.ggEnsurePassages([t]).catch(function(){}) : null; }));
  var qw = ggProofWords(q), best = null, all = [];
  cand.forEach(function(h){
    var t = byNo(h.no), s = t && t.sc && t.sc[h.i]; if (!s || typeof s.s !== 'string' || s.t === 'परिचय') return;
    var r = longestRun(qw, ggProofWords(s.s));
    if (r.n >= RUN_MIN && r.strong >= 3) all.push({ t:t, n:r.n });
    if (r.n >= RUN_MIN && r.strong >= 3 && (!best || r.n > best.r.n)) best = { t:t, s:s, i:h.i, r:r };
  });
  if (!best) return null;
  /* many passages stand under several sub-subjects: the others that hold the same words are offered as "see also" */
  var also = []; all.forEach(function(x){ if (x.n === best.r.n && x.t !== best.t && also.indexOf(x.t) < 0) also.push(x.t); });
  return { t:best.t, also:also.slice(0, 2), s:best.s, i:best.i, words:best.r.n, hit:{ no:best.t.no, i:best.i, dev:best.t.dev, type:best.s.t, g:(best.s.g || []).join('; '), text:around(best.s.s, best.r.a, best.r.b), keys:[], score:0, quoted:true } };
};
/* the passage the reader quoted, as a card: whole, exactly as stored */
W.ggQuotedCard = function(f){
  var box = push('ai', ''), body = box.querySelector('.m-body'); chat.pop();
  box.classList.add('m-cards', 'm-quoted'); box.setAttribute('data-no', f.t.no);
  var h = document.createElement('p'); h.className = 'sw-head'; h.setAttribute('data-i18n-own', '');
  h.innerHTML = '<span class="sh-type">The passage you quoted</span> <span class="dev">' + esc(f.t.dev) + '</span> <span class="sw-no">' + esc(f.t.no) + '</span>';
  body.appendChild(h);
  body.appendChild(W.koshResearch && koshResearch.shlokaBox ? koshResearch.shlokaBox({ t:f.t, s:f.s, i:f.i }) : plainLeadCard(f.t, f.s));
  return box;
};
})();
