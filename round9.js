/* v43 round 9 (25 Oct 2026), loaded on achaurya.html after kosh-layout.js:
   C. WIDER KNOWLEDGE MODE - one setting in Options (Kosh only · Kosh + wider knowledge · Kosh + web search), remembered per
      browser (gg.know). Modes 2 and 3 exist only when the server allows them (WIDER_KNOWLEDGE / WEB_SEARCH, reported by
      /api/health); the live zip has neither file setting, so there the Kosh-only mode is the only one, everywhere.
      After the Kosh part of an answer a SEPARATE section is added: "Beyond the Kosh — from the AI's general knowledge, not
      checked against the books" (or, with web search, from the search results with their links). It never carries a Kosh
      proof label; names of cases, pages and citations it gives are marked "unverified"; on disputed, legal or sensitive points
      it gives each position, not a verdict. A question outside the Kosh gets the "outside" reply first (what the Kosh covers,
      the Vishay chips), then the labelled section.
   B. RELATED SUB-SUBJECTS to read next, as chips, built by the page from the names index (never by the AI).
   v44 (13 Nov 2026): plain mode names, each with one help line, worded from what the code does (web search: the approved sites
   first, then a general web search when they give too little - round11.js ggSrc "First", the default); a "Read next" chip
   opens Browse at that sub-subject instead of sending a question. */
(function(){
'use strict';
var W = window, D = document;
if (typeof askAI !== 'function' || !D.getElementById('aiIn')) return;
function $(id){ return D.getElementById(id); }
function el(tag, cls, html){ var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function LSget(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function LSset(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
function T(s){ try { return (W.ggI18n && ggI18n.t) ? ggI18n.t(s) : s; } catch(e){ return s; } }
function escH(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

/* =====================================================================
   C. the setting
   ===================================================================== */
var MODES = [
  { id:'kosh',  label:'Kosh only',                                d:'Answers come only from the Kosh text. Every point is checked word for word against it.' },
  { id:'wider', label:'Kosh + AI general knowledge',              d:'After the Kosh answer, a separate section from the AI’s general knowledge. That section is not checked against the books.' },
  { id:'web',   label:'Kosh + web lookup (approved sites first)', d:'After the Kosh answer, a separate section from a web search: first on the sites the institute approved, then a general web search if they give too little. That section is not checked against the books.' }
];
var HEAD = { wider:'Beyond the Kosh — from the AI’s general knowledge, not checked against the books',
             web:'Beyond the Kosh — from a web search, not checked against the books' };
var CAP = { wider:false, web:false, from:'' };
var K = W.ggKnow = {
  cap: CAP,
  get: function(){
    var v = LSget('gg.know');
    if (!CAP.wider) return 'kosh';                       /* switched off by the institute: Kosh only, whatever the browser remembers */
    if (v === 'web') return CAP.web ? 'web' : 'wider';
    if (v === 'kosh' || v === 'wider') return v;
    return CAP.web ? 'web' : 'wider';                    /* real-engine round 7: Kosh + web search (approved sites first) is the default where the server allows it */
  },
  set: function(v){ if (!MODES.some(function(m){ return m.id === v; })) return; LSset('gg.know', v); paintAll(); try { W.dispatchEvent(new Event('gg-know')); } catch(e){} },
  head: function(mode){ return T(HEAD[mode] || HEAD.wider); },
  modes: MODES,
  learn: function(j){ learnCap(j); }   /* a server reply or a test may tell the page what is allowed */
};
/* what the server allows: /api/health reports wider / web (the test copy's limits.config; the live zip has neither, so both are off) */
function learnCap(j){
  if (!j) return;
  CAP.wider = !!j.wider; CAP.web = !!j.wider && !!j.web; CAP.from = j.widerFrom || '';
  paintAll();
}
if (W.GG_KNOW_CAP) learnCap(W.GG_KNOW_CAP);   /* tests without a server */
if (location.protocol !== 'file:'){
  try { fetch('/api/health', { cache:'no-store' }).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){ if (j && ('wider' in j)) learnCap(j); }, function(){}); } catch(e){}
}

/* the block in Options */
function mountOption(){
  var side = $('rsSide'); if (!side || $('rsKnow')) return;
  var blk = el('div', 'rs-blk rs-know'); blk.id = 'rsKnowBlk';
  blk.innerHTML = '<span class="rs-lbl">' + escH(T('Knowledge')) + '</span><div class="rs-chips" id="rsKnow" role="radiogroup" aria-label="' + escH(T('Knowledge')) + '"></div><p class="rs-note" id="rsKnowLine" role="status"></p>';
  var opts = side.querySelector('.rs-opts');
  if (opts) opts.insertBefore(blk, opts.firstChild); else side.appendChild(blk);   /* first in Options: it changes what an answer is */
  paintAll();
}
function paintAll(){
  var host = $('rsKnow'), line = $('rsKnowLine'); if (!host) return;
  var cur = K.get(); host.innerHTML = '';
  MODES.forEach(function(m){
    var off = (m.id === 'wider' && !CAP.wider) || (m.id === 'web' && !CAP.web);
    var b = el('button', 'rs-chip' + (m.id === cur ? ' on' : '') + (off ? ' off' : ''), escH(T(m.label))); b.type = 'button';
    b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', m.id === cur ? 'true' : 'false'); b.setAttribute('data-v', m.id);
    if (off){ b.disabled = true; b.title = T('Switched off by the institute for this copy.'); }
    b.onclick = function(){ K.set(m.id); };
    host.appendChild(b);
  });
  var m = MODES.filter(function(x){ return x.id === cur; })[0];
  line.textContent = T(m.d) + (!CAP.wider ? ' ' + T('The wider-knowledge and web-search modes are switched off by the institute for this copy.') : '');
}
function mounts(){ mountOption(); }
if (typeof buildSuggestions === 'function'){ var _b9 = buildSuggestions; buildSuggestions = function(){ _b9.apply(this, arguments); mounts(); }; }
mounts(); W.addEventListener('load', function(){ mounts(); setTimeout(mounts, 900); setTimeout(mounts, 2600); });
W.addEventListener('gg-lang', function(){ setTimeout(paintAll, 30); });

/* =====================================================================
   C. the Beyond-the-Kosh section (a second, separate call; never the Kosh text; never a proof label)
   ===================================================================== */
var WORDS = { min:[80, 150], moderate:[150, 250], max:[250, 400] };
function beyondPrompt(ctx, mode, lang, level){
  var w = WORDS[level] || WORDS.min, R10 = W.GG_R10_RULES || {};   /* round 10's rules (round10.js loads after this file) */
  return [
    'You are a careful research assistant for readers of the Arya Yug Vishay Kosh, a Jain scriptural reference work of Gitarth Ganga.',
    'The reader asked the Kosh the question below. ' + (ctx.outside
      ? 'The Kosh has NO text on this question; say nothing about what the Kosh contains.'
      : 'The Kosh’s own answer, checked against its texts, has already been shown' + (ctx.direct ? ': "' + String(ctx.direct).slice(0, 600) + '"' : '') + '. Do not repeat or summarise it: add only what it does not say.'),
    'Now write a SEPARATE section called BEYOND THE KOSH from ' + (mode === 'web' ? 'the web search results you are given' : 'your own general knowledge') + ', from within the Jain tradition: what Jain texts, teachers and scholars say on this question.',
    '',
    'RULES',
    '- This section is shown to the reader labelled as NOT checked against the books. Never present it as the Kosh’s view.',
    '- Do not quote, cite or name the Kosh, its sub-subjects, its परिचय or any granth label as your source.',
    '- Never invent a page number, verse number, court case name, judgment, date or citation. If you give one, write (unverified) right after it' + (mode === 'web' ? ', unless it comes from a search result, in which case cite that result as [n]' : '') + '.',
    '- On a disputed, legal, political or sensitive point: give each position fairly, saying who holds it, and no verdict of your own.',
    /* real-engine round 7: the Jain view only, nothing unsupported, one sentence when no Jain source answers */
    '- THE JAIN VIEW ONLY: the question is asked of a Jain reference work. Answer from Jain thought, in the Śvetāmbara Mūrtipūjaka context unless the question names another tradition. Never give secular, legal, medical, financial or technical advice or consequences as if they were the Jain view; what a court, a doctor or an employer would say is left out unless the question asks for it.',
    '- NO UNSUPPORTED DOCTRINE: state only what ' + (mode === 'web' ? 'a search result about Jain thought says' : 'a Jain text, teacher or scholar you can name says, naming it') + '; a claim about Jain doctrine that you cannot attribute is left out, however plausible. If no Jain source answers the question, ' + (mode === 'web' ? 'reply with the single line: NO JAIN SOURCE' : 'say so in one sentence and nothing more') + '.',
    /* round 10: the Jain context, the standpoint, respect and scope */
    '- ' + (R10.jain || ''),
    '- ' + (R10.respectText || ''),
    '- SCOPE: if the question is about nothing related to Jain dharma, Indian religions and philosophy, scripture and its study, religion and law, or research method, reply with the single line: OUTSIDE SCOPE',
    '- Scholarly but plain. Explain a technical term the first time you use it. No filler, no headings, no markdown, no bullet symbols; short paragraphs separated by a blank line.',
    '- Write in ' + lang + '. About ' + w[0] + ' to ' + w[1] + ' words.',
    mode === 'web' ? '- Use only what the search results say, and only results about Jain thought on this question; cite each as [n] with the number of that result; never type a web address yourself. If none of the results is about Jain thought on this question, reply with the single line: NO JAIN SOURCE' : '',
    (mode === 'web' && ctx.approved) ? '- The search was limited to sites approved by the institute. Results from original-language text sites (' + ctx.approved + ') are for verification only: do not quote or cite them; the page lists them separately. Quote any other result briefly, a few words at most, and name the translator when the result names one.' : '',   /* round 11 */
    '- Begin with your first new sentence: no heading, no preamble, no line about the Kosh, its answer or the question. If you have nothing reliable to add beyond what was shown, reply with the single line NOTHING TO ADD and nothing else.'
  ].filter(Boolean).join('\n');
}
function endpointAndHeaders(){
  var endpoint = AI.proxy || AI.url, headers = { 'Content-Type':'application/json' };
  if (AI.proxy){ headers['X-GG-Visitor'] = visitorId(); if (W.GG_ACCESS) headers['X-GG-Access'] = W.GG_ACCESS; }
  else { headers['Authorization'] = 'Bearer ' + AI.key; headers['HTTP-Referer'] = location.origin === 'null' ? 'https://gitarthganga.com' : location.origin; headers['X-Title'] = 'Gitarth Ganga - Arya Yug Vishay Kosh'; }
  return { endpoint:endpoint, headers:headers };
}
function markUnverified(html){ return html.replace(/\((unverified|असत्यापित|અચકાસાયેલ)\)/gi, '<span class="m-unv">($1)</span>'); }
function render(ctx, mode, text, sources){
  var box = ctx.box, sec = el('div', 'm-beyond'); sec.setAttribute('data-mode', mode);
  sec.innerHTML = '<p class="m-beyond-h">' + escH(K.head(mode)) + '</p>';
  /* step C3 3 (9 Nov 2026): a visible warning right under the heading - the section is not the Kosh and may be wrong, also on doctrine */
  sec.appendChild(el('p', 'm-verify m-beyond-warn', escH(T(mode === 'web' ? 'This section comes from a web search and an AI summary, not from the Kosh. It can contain mistakes, including doctrinal ones. Treat it as a lead to check against the books, not as a ruling.' : 'This section is an AI summary from general knowledge, not from the Kosh. It can contain mistakes, including doctrinal ones. Treat it as a lead to check against the books, not as a ruling.'))));
  /* round 12: the one copy control of this section - label line, text, numbered sources (round12.js) */
  var cpy = el('button', 'm-beyond-copy', '\u2398'); cpy.type = 'button'; cpy.title = T('Copy this section'); cpy.setAttribute('aria-label', cpy.title);
  cpy.onclick = function(e){ e.stopPropagation(); if (W.ggR12) ggR12.copyBeyond(sec); };
  sec.appendChild(cpy);
  var body = el('div', 'm-beyond-body');
  String(text).split(/\n\s*\n/).forEach(function(p){ if (p.trim()) body.appendChild(el('p', 'm-para', markUnverified(escH(p.trim())).replace(/\[(\d+)\]/g, '<sup class="m-src-n">[$1]</sup>'))); });
  sec.appendChild(body);
  if (mode === 'web' && !ctx.noList){
    /* round 10: every source a real link (page title, site, type), ranked scholarly / Jain first, encyclopaedias next; opens in a new tab */
    var ul = el('ul', 'm-beyond-src');
    if (sources.length) sources.forEach(function(s, i){ var li = el('li'); if (s.ap) li.className = 'm-src-ap'; li.innerHTML = '<span class="m-src-n">[' + (s.n || i + 1) + ']</span> <a href="' + escH(s.url) + '" target="_blank" rel="noopener noreferrer">' + escH(s.title || s.url) + '</a>' + (s.host ? '<span class="m-src-host">' + escH(s.host) + '</span>' : '') + (s.ap && W.ggApprovedLabel ? ggApprovedLabel(s) : (s.type ? '<span class="m-src-type">' + escH(W.ggSourceLabel ? ggSourceLabel(s.type) : s.type) + '</span>' : '')); ul.appendChild(li); });   /* round 11: approved sites show tier, tradition, use */
    else if (!(ctx.verify && ctx.verify.length)) ul.appendChild(el('li', 'm-src-none', escH(T('No web source was returned for this question.'))));
    if (ctx.droppedSources && !W.GG_PREVIEW) ul.appendChild(el('li', 'm-src-dropped', escH(T('{n} source(s) not about Jain thought were left out.').replace('{n}', ctx.droppedSources))));
    sec.appendChild(ul);
    if (W.ggVerifyLine && ctx.verify && ctx.verify.length) sec.appendChild(ggVerifyLine(ctx.verify));   /* round 11: original texts, linked, never quoted */
    if (W.ggPassLine && ctx.pass){ var pl = ggPassLine(ctx.pass); if (pl) sec.appendChild(pl); }
  }
  sec.appendChild(el('p', 'm-verify m-beyond-note', escH(T(mode === 'web' ? 'This section comes from a web search, not from the Kosh. Check the sources before you rely on it.' : 'This section is the AI’s general knowledge, not the Kosh. Nothing in it was checked against the books.'))));
  /* round 13 (Part B): the standpoint line is no longer shown under the section */
  var gaps = box.querySelector('.m-gaps'), tools = box.querySelector('.m-tools');
  if (gaps) box.insertBefore(sec, gaps); else if (tools) box.insertBefore(sec, tools); else box.appendChild(sec);
  var msgs = $('aiMsgs'); if (msgs) msgs.scrollTop = msgs.scrollHeight;
  return sec;
}
var B = W.ggBeyond = {
  busy: false,
  run: async function(ctx){
    var mode = K.get(); if (mode === 'kosh' || !ctx || !ctx.box) return null;
    var level = W.ggLevel ? ggLevel() : 'min', lang = (typeof answerLang === 'function' && answerLang(ctx.q)) || S.askLang || 'English';
    if (/the language of the question/i.test(lang)) lang = 'the language of the question';
    var eh = endpointAndHeaders(); if (!eh.endpoint && !AI.key) return null;
    var run = groundStart(); B.busy = true; W.GG_BEYOND_BUSY = true;
    var wait = push('ai', T('Beyond the Kosh…')); chat.pop(); wait.querySelector('.m-body').classList.add('m-wait'); run.wait = wait;
    var out = { mode:mode, text:'', sources:[], tokens:null, model:'', error:'', terms:[], noSource:false, refused:'', pass:'', passes:0, approvedKept:0, verify:[] };   /* round 11: pass */
    try {
      /* round 10: the question goes with its Jain search terms (from the router, or the sub-subject's draft English keywords), so the
         web search and the engine read it in its Jain sense */
      var terms = (S.route && S.route.terms && S.route.terms.length) ? S.route.terms.slice() : (W.ggTermsFor ? ggTermsFor(ctx.t) : []);
      if (terms.indexOf('Jain') < 0 && terms.indexOf('Jainism') < 0) terms.unshift('Jain');
      out.terms = terms;
      var readAs = (S.route && S.route.restated && S.route.restated !== ctx.q) ? '\n(Read as: ' + S.route.restated + ')' : '';   /* real-engine round 1: the router's restated question, so the question is read in its Jain sense */
      var userMsg = mode === 'web' ? ctx.q + readAs + '\n(Search in the Jain context: ' + terms.join(', ') + ')' : ctx.q + readAs + (terms.length ? '\n(Jain context: ' + terms.join(', ') + ')' : '');
      /* round 11: with web search, the first pass is limited to the approved sites (books/sources.json; the server adds the
         domains when the page sends approved: true); if fewer than two Jain-relevant results come back - or the engine says
         NO JAIN SOURCE / NOTHING TO ADD - the general search follows as before. "Only" stops after the first pass; "Off" skips it. */
      var pref = (mode === 'web' && W.ggSrc) ? ggSrc.pref() : 'off', r = null, text = '', gs = null, tk = { in:0, out:0 };
      async function call(approved){
        var c = Object.assign({}, ctx, { approved: approved ? (W.ggSrc ? ggSrc.sites().filter(function(s){ return s.use === 'verify'; }).map(function(s){ return s.name; }).join(', ') : 'none') : '' });
        var msgs = [{ role:'system', content:beyondPrompt(c, mode, lang, level) }, { role:'user', content:userMsg }];
        var rr = await groundCall(eh.endpoint, eh.headers, level, msgs, 1800, 60000, run, { level:level, attempt:0, kind:'beyond', web:mode === 'web', approved:!!approved });
        if (rr && rr.tokens){ tk.in += rr.tokens.in || 0; tk.out += rr.tokens.out || 0; }
        out.passes++; out.model = rr.model || out.model;
        return rr;
      }
      function textOf(rr){ var t = String(rr.text || '').trim().replace(/\bपरिचय\s*[—-]\s*the institute[^\n]*/g, '').replace(/^\s*#+\s*/gm, '').replace(/\*\*/g, '');
        /* real-engine round 4: a reply that opens NOTHING TO ADD has nothing to add, whatever follows; what the engine wrote before its own
           BEYOND THE KOSH heading goes with the heading; leading paragraphs that name the Kosh (its answer, the question) go too */
        if (/^NOTHING TO ADD\b/i.test(t)) return 'NOTHING TO ADD';
        if (/^NO JAIN SOURCE\b/i.test(t)) return 'NO JAIN SOURCE';   /* real-engine round 8 */
        var h = t.search(/^[ \t]*BEYOND THE KOSH[ \t]*:?[ \t]*$/im); if (h > -1) t = t.slice(h).replace(/^[ \t]*BEYOND THE KOSH[ \t]*:?[ \t]*/i, '');
        var paras = t.split(/\n\s*\n/); while (paras.length > 1 && /Kosh|कोश|કોશ/i.test(paras[0]) && !/\[\d+\]/.test(paras[0])) paras.shift();
        for (;;){ var m = paras[0].match(/^[^.!?।]*(Kosh|कोश|કોશ)[^.!?।]*[.!?।]\s*/i); if (!m || m[0].length >= paras[0].length - 20) break; paras[0] = paras[0].slice(m[0].length); }   /* round 6: a leading sentence that names the Kosh */
        return paras.join('\n\n').trim(); }
      function enough(t, rr){ if (!t || /^(NOTHING TO ADD|NO JAIN SOURCE)\.?$/i.test(t)) return false; if (/^(OUTSIDE SCOPE|DECLINE)\.?$/i.test(t)) return true; if (!W.ggSources) return true; var g = ggSources(t, rr.annotations || [], terms); out.approvedKept = g.sources.length + (g.verify || []).length; return out.approvedKept >= 2; }
      if (pref !== 'off'){
        r = await call(true); if (run.stopped) return null;
        text = textOf(r); out.pass = 'approved';
        if (pref === 'first' && !enough(text, r)){ r = await call(false); if (run.stopped) return null; text = textOf(r); out.pass = 'approved+general'; }
      } else { r = await call(false); if (run.stopped) return null; text = textOf(r); out.pass = 'general'; }
      out.tokens = tk;
      /* nothing from the Kosh may be dressed up as a label here (done in textOf) */
      if (!text || /^NOTHING TO ADD\.?$/i.test(text)){ out.text = ''; out.nothing = true; }   /* real-engine round 4: nothing to add -> no box at all */
      else if (/^OUTSIDE SCOPE\.?$/i.test(text)){ out.text = ''; out.refused = 'out'; ctx.noList = true; render(ctx, mode, T(W.GG_R10_TEXT ? GG_R10_TEXT.refuse : 'This is outside what the Kosh is for.'), []); }
      else if (/^DECLINE\.?$/i.test(text)){ out.text = ''; out.refused = 'decline'; ctx.noList = true; render(ctx, mode, T(W.GG_R10_TEXT ? GG_R10_TEXT.decline : 'Declined.'), []); }
      else if (mode === 'web' && /^NO JAIN SOURCE\.?$/i.test(text)){ out.text = ''; out.noSource = true; ctx.noList = true; render(ctx, mode, T(W.GG_R10_TEXT ? GG_R10_TEXT.noSource : 'No reliable Jain source was found.'), []); }
      else if (mode === 'web' && W.ggSources){
        gs = ggSources(text, r.annotations || [], terms);
        out.sourcesAll = gs.total; out.sourcesDropped = gs.dropped.length; out.verify = (gs.verify || []).map(function(s){ return { url:s.url, title:s.title, host:s.host, name:(s.ap && s.ap.name) || '' }; });   /* round 11 */
        ctx.verify = gs.verify || []; ctx.pass = out.pass;
        if (!gs.sources.length && !(gs.verify && gs.verify.length)){ out.text = ''; out.noSource = true; ctx.noList = true; render(ctx, mode, T(W.GG_R10_TEXT ? GG_R10_TEXT.noSource : 'No reliable Jain source was found.'), []); }
        else { out.text = gs.text; out.sources = gs.sources.map(function(s){ return { url:s.url, title:s.title, host:s.host, type:s.type, n:s.n, ap:s.ap || null, approved:!!s.ap }; }); ctx.droppedSources = gs.dropped.length; render(ctx, mode, gs.text, out.sources); }
      }
      else {
        out.text = text;
        out.sources = (r.annotations || []).map(function(a){ var u = (a && a.url_citation) || a || {}; return { url:u.url || '', title:u.title || '' }; }).filter(function(s){ return /^https?:/i.test(s.url); });
        render(ctx, mode, text, out.sources);
      }
    } catch (e){
      if (run.stopped) return null;
      var m = (e && e.message) || 'error';
      out.error = m;
      var why = m === 'wider-off' ? T('The wider-knowledge section is switched off on this server.') : m === 'web-off' ? T('Web search is switched off on this server.') : T('The wider-knowledge section could not be fetched just now.');
      render(ctx, mode, why, []);
    } finally { run.done(); B.busy = false; W.GG_BEYOND_BUSY = false; }
    return out;
  }
};

/* =====================================================================
   the "outside the Kosh" reply: what the Kosh covers, the Vishay chips, then the labelled section
   ===================================================================== */
W.ggOutside = async function(q, box, t){
  if (!box) return null;
  var p = el('p', 'm-cover', escH(T('The Arya Yug Vishay Kosh covers Parts 1 to 6 of the printed Kosh: seven Vishays (subjects), each with its sub-subjects and scriptural references. Ask about any of them:')));
  box.appendChild(p);
  if (typeof ggVishayRow === 'function') box.appendChild(ggVishayRow());
  var msgs = $('aiMsgs'); if (msgs) msgs.scrollTop = msgs.scrollHeight;
  return B.run({ q:q, box:box, t:t || null, outside:true });
};

/* =====================================================================
   B. related sub-subjects to read next (page-built, never by the AI)
   ===================================================================== */
W.ggRelatedList = function(t, seeAlso){
  var N = (W.KOSH_NAMES ? KOSH_NAMES.k : []), out = [], seen = {};
  function add(e){ if (!e || e.no === t.no || seen[e.no] || out.length >= 5) return; seen[e.no] = 1; out.push(e); }
  (seeAlso || []).forEach(function(x){ add({ no:x.no, d:x.dev, v:x.v }); });
  N.filter(function(e){ return e.no !== t.no && e.d.length > 1 && (t.dev.indexOf(e.d) > -1 || e.d.indexOf(t.dev) > -1); })
   .sort(function(a, b){ return (b.v === t.v) - (a.v === t.v) || (b.n || 0) - (a.n || 0); }).forEach(add);
  return out;
};
W.ggRelated = function(box, t, seeAlso){
  if (!box || !t) return;
  var out = ggRelatedList(t, seeAlso); if (!out.length) return;
  var row = el('div', 'm-related'); row.innerHTML = '<span class="m-related-l">' + escH(T('Read next')) + '</span>';
  out.forEach(function(e){
    var b = el('button', 'm-cite m-rel', '<span class="dev">' + escH(e.d) + '</span> · ' + escH(e.no)); b.type = 'button';
    b.onclick = function(){ location.hash = '#browse/' + (e.v || String(e.no).split('.')[0]) + '/' + e.no; };   /* v44: opens Browse there */
    row.appendChild(b);
  });
  var tools = box.querySelector('.m-tools');
  if (tools) box.insertBefore(row, tools); else box.appendChild(row);
};
})();
