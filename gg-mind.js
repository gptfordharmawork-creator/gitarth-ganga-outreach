/* ===========================================================
   gg-mind.js - v44.48: ONE WAY OF ANSWERING, for the Ask page of the Kosh and for ask.html. (The server's half: api/_mind.js.)
     1. read()    one call: what is really asked, and the places in the sources where it can stand (four searches, joined by rank).
     2. number()  every sentence of the passages sent gets a number. The engine NAMES the sentences that prove a point; it never copies them.
     3. fill()    the page puts the source's own words in, letter for letter. No letter can be lost any more, and a reply is short, so it comes sooner.
     4. units()   the Kosh's passages found, read from the Kosh data by the page; of a long one the parts that speak of the matter.
     5. prompt()  the one set of instructions for an answer: made for the question (a reason, a difference, an article) and for the reader (student, teacher, researcher).
     6. answer()  asks, checks, looks ONCE more when the engine says which passage is lacking, and lets the second reading and the summary work side by side.
   What may be shown is decided as before, unchanged, by groundCheck, verifyQuotes, ggExactQuotes (kosh.js), the second reading (gg-verify.js) and the check of the summary (gg-sum.js).
   read() gives null when the server has no such engine (server.py) or it fails: the page then goes the older way (gg-ask.js read, round13.js ggRoute).
   =========================================================== */
(function(){
'use strict';
var W = window, D = document, OFF = false;
function T(s){ return W.ggI18n ? ggI18n.t(s) : s; }
function letters(s){ return String(s || '').replace(/[\s\u200b-\u200f]+/g, '').length; }

/* ---------- 1. read ---------- */
/* o = { talk, from, run, missing: the second search of a question: only searched, not read again }. The answer: { plan, subs:[[number, score]], hits:[[number#place, score]], kal, books, parts } or null; { fatal } when the credit or the key is the reason */
/* v44.49: o.first(x) is called with the passages that are found first, after a second or two; o.anyway: the reader wants it looked for although it seemed to be outside the books */
async function read(q, o){
  if (OFF || typeof AI === 'undefined') return null;
  try {
    if (!AI.proxy) await proxyReady; if (!AI.proxy) return null;
    var h = { 'Content-Type':'application/json', 'X-GG-Visitor':visitorId() }; if (W.GG_ACCESS) h['X-GG-Access'] = W.GG_ACCESS;
    var c = new AbortController(), timer = setTimeout(function(){ c.abort(); }, 26000), t0 = Date.now(), any = !!o.anyway || ANY === q; if (o.run) o.run.ctrl = c;
    var r = await fetch(AI.proxy, { method:'POST', headers:h, signal:c.signal, body:JSON.stringify({ kind:'mind', stream:o.first ? true : undefined, anyway:any || undefined, fresh:S.fresh === q || undefined, level:W.ggLevel ? ggLevel() : 'min', q:String(q).slice(0, 2000), talk:String(o.talk || '').slice(-9000), from:o.from, missing:String(o.missing || '').slice(0, 600) || undefined }) });
    var j = r.ok ? await lines(r, function(f){ if (o.first && !(o.run && o.run.stopped)) try { console.info('[Kosh] first passages after ' + Math.round((Date.now() - t0) / 100) / 10 + ' s'); o.first(f); } catch (e0){ console.warn(e0); } }) : null; clearTimeout(timer);
    if (r.status === 429) return { fatal:new Error('ratelimited') }; if (r.status === 403) return { fatal:new Error('forbidden') };
    if (j && !j.ok && (j.status === 401 || j.status === 402)) return { fatal:new Error(j.status === 402 ? 'nocredit' : 'badkey') };
    if (!j || !j.ok || !(j.plan || j.hits || j.kal || j.books)){ if (r.status === 400 || (j && j.why === 'none')) OFF = true; console.info('[Kosh] the mind was not reached (' + r.status + '): the older way'); return null; }
    if (j.gate && !any && W.ggJainWords && ggJainWords(q)) return read(q, Object.assign({}, o, { anyway:true }));   /* it names something of the teaching: then it is never outside */
    if (!o.missing) console.info('[Kosh] read in ' + Math.round((Date.now() - t0) / 100) / 10 + ' s' + (j.kept ? ' (kept)' : '') + ': ' + JSON.stringify(j.plan || null).slice(0, 700)); return j;
  } catch (e){ if (!(o.run && o.run.stopped)) console.info('[Kosh] the mind was not reached: ' + (e && e.message)); return null; }
}
var ANY = '';   /* the question that is to be looked for in any case */
/* the reply comes in lines: first the passages that are found at once, last the whole. A server that sends one piece of JSON is understood too */
async function lines(r, first){
  var last = null, rest = '', take = function(t){ t = t.trim(); if (!t) return; var j = JSON.parse(t); if (j.first) first(j.first); else last = j; };
  if (!r.body || !r.body.getReader || !/ndjson/.test(r.headers.get('Content-Type') || '')) return r.json();
  var rd = r.body.getReader(), dec = new TextDecoder(), x; while (!(x = await rd.read()).done){ rest += dec.decode(x.value, { stream:true }); var L = rest.split('\n'); rest = L.pop(); L.forEach(take); }
  take(rest + dec.decode()); return last;
}
/* THE FIRST PASSAGES: the three nearest to the question as it was typed, word for word, while it is still being read. f = what the server sent first; more(f) = pieces of the other books as units.
   Shown only when the nearest is really near: of questions whose answer is in the books two in three get them, of the others almost none. They go when the checked answer comes */
var NEAR = .6;
async function firstBox(f, q, run, more){
  if (!(f.near >= NEAR)) return; var A = await Promise.all([f.hits ? units(f.hits, q, 6000) : [], more ? more(f) : []]), L = [], i; if (run.stopped || S.run !== run || !run.wait || !run.wait.parentNode) return;
  for (i = 0; L.length < 3 && (A[0][i] || A[1][i]); i++) [A[0][i], A[1][i]].forEach(function(u){ if (u && L.length < 3 && !L.some(function(y){ return HN(y.text).slice(0, 60) === HN(u.text).slice(0, 60); })) L.push(u); }); if (!L.length) return;
  return put(run, 'Nearest passages found so far. The answer is being prepared.', L.map(function(u){ var P = passageParts(u.text, 320), k = bestParts(P, q, 1)[0] || 0; return { text:(k ? '… ' : '') + P[k].trim() + (P[k].length < u.text.length ? ' …' : ''), label:u.label, lay:W.ggLayer ? ggLayer.unit(u, P[k].trim()) : null }; }));
}
/* passages under the line that says what is being done, until the answer takes their place. L = [{ text, label, lay }] */
function put(run, head, L){
  if (!run.wait || !run.wait.parentNode) return null;
  var b = push('ai', ''); chat.pop(); b.classList.add('m-first'); if (W.GG_ASK_PAGE) b.querySelector('.m-who').textContent = run.wait.querySelector('.m-who').textContent; var m = b.querySelector('.m-body'); m.textContent = '';
  var h = D.createElement('p'); h.className = 'm-first-h'; h.setAttribute('data-i18n-own', ''); h.textContent = T(head); m.appendChild(h);
  L.forEach(function(x){ var z = D.createElement('blockquote'), c = D.createElement('cite'), g = x.lay ? ggLayer.tag(x.lay) : null; z.className = 'dev m-first-q'; z.setAttribute('data-no-i18n', ''); z.textContent = x.text; c.textContent = x.label; z.appendChild(c); if (g) z.appendChild(g); m.appendChild(z); });
  firstGone(); run.wait.after(b); FIRST = b; var ms = D.getElementById('aiMsgs'), qn = run.wait.previousElementSibling; if (ms && qn && ms.scrollHeight > ms.clientHeight + 4) ms.scrollTop += qn.getBoundingClientRect().top - ms.getBoundingClientRect().top - 8;   /* the question stands at the top, the passages under it */
  return b;
}
var SOFAR = 'Checked passages so far. One more search is looking for what is missing…', FIRST = null; function firstGone(){ if (FIRST){ FIRST.remove(); FIRST = null; } }

/* ---------- 2. sentences with numbers ---------- */
var END = /(?:[?!।॥]|(?<!\b(?:no|nos|p|pp|vol|ch|dr|st|cf|etc|e\.g|i\.e))\.)["”’)\]]*(?=\s|$)/gi, LONG = 300;
/* the places [from, to) of the sentences of a text. A very long one (a commentary often has no full stop for half a page) is parted at a comma, a dash or a space */
function sentences(t){
  var out = [], a = 0; t = String(t || '');
  function part(x, y){ while (y - x > LONG){ var w = t.slice(x, x + LONG), k = Math.max(w.lastIndexOf(', '), w.lastIndexOf('; '), w.lastIndexOf('- '), w.lastIndexOf('– ')); if (k < 90) k = w.lastIndexOf(' '); if (k < 90) k = LONG - 1; if (letters(t.slice(x + k + 1, y)) < 25) break; out.push([x, x + k + 1]); x += k + 1; } out.push([x, y]); }
  t.split('\n').forEach(function(line){
    var x = a, m; END.lastIndex = 0;
    while ((m = END.exec(line))){ if (!m[0]){ END.lastIndex++; continue; } var y = a + m.index + m[0].length; if (letters(t.slice(x, y)) >= 15){ part(x, y); x = y; } }
    if (letters(t.slice(x, a + line.length)) >= 15) part(x, a + line.length); else if (out.length && out[out.length - 1][1] === x && line.slice(x - a).trim()) out[out.length - 1][1] = a + line.length;
    a += line.length + 1;
  });
  return verses(t, out);
}
/* v44.49: A VERSE IS NEVER CUT IN HALF (verseSpans, kosh.js): the sentences between which a cut would fall inside one are one sentence, so a quotation holds the whole verse or nothing of it */
function verses(t, L){
  var V = verseSpans(t), out = [], k = 0; L.forEach(function(s){
    var p = out[out.length - 1]; while (p && k < V.length && V[k][1] <= p[1]) k++;
    if (p && k < V.length && V[k][0] + 8 < p[1] && V[k][1] > p[1] && s[1] - p[0] < 700){ p[1] = Math.max(s[1], p[1]); return; } out.push(s.slice());
  }); return out;
}
/* { text: what is sent, map: number -> { u, a, b } }. max = letters of all passages together */
function number(units, max){
  var map = {}, out = [], size = 0;
  units.forEach(function(u){
    var L = sentences(u.text); if (!L.length || size + u.text.length > max) return; size += u.text.length; var i = out.length + 1;
    out.push('[' + i + '] ' + (u.from ? u.from + ': ' : '') + u.label + (u.head ? ' · ' + u.head : '') + (u.type && !/^(?:text|table|footnote)$/.test(u.type) ? ' (' + u.type + ')' : '') + (u.type === 'table' ? ' TABLE' : u.type === 'footnote' ? ' FOOTNOTE' : '') + (W.ggLayer ? u.addr ? ' {' + ggLayer.line(u.addr) + '}' : /^(?:kal|book)$/.test(u.kind) ? ' {a book of the institute}' : '' : '') + '\n' +
      L.map(function(s, j){ map[i + '.' + (j + 1)] = { u:u, a:s[0], b:s[1] }; return '#' + i + '.' + (j + 1) + ' ' + u.text.slice(s[0], s[1]).trim(); }).join('\n') + (u.points ? '\nPOINTERS: ' + u.points : ''));
    map[i] = { u:u };
  });
  return { text:out.join('\n\n'), map:map, n:out.length };
}
/* ---------- 3. the numbers become the source's own words ---------- */
/* sentences that follow each other are one quotation. A number that does not exist is left out; the point then falls in groundCheck, as any without a proof */
function fill(obj, map){
  (obj.points || []).forEach(function(p){
    if (!p) return; var N = [];
    (Array.isArray(p.proof) ? p.proof : [p.proof]).forEach(function(x){
      var t = String(x && typeof x === 'object' ? x.id || x.n || x.quote || '' : x == null ? '' : x), r = /(\d+)\.(\d+)\s*(?:-|–|to)\s*#?(?:(\d+)\.)?(\d+)/.exec(t);
      if (r && (!r[3] || r[3] === r[1])){ for (var j = +r[2]; j <= +r[4] && j < +r[2] + 6; j++) N.push([+r[1], j]); return; }
      (t.match(/\d+\.\d+/g) || []).forEach(function(k){ N.push(k.split('.').map(Number)); });
    });
    N = N.filter(function(k, i){ return map[k[0] + '.' + k[1]] && N.findIndex(function(z){ return z[0] === k[0] && z[1] === k[1]; }) === i; }).slice(0, 8).sort(function(a, b){ return a[0] - b[0] || a[1] - b[1]; });
    var out = [], last = null;
    N.forEach(function(k){ var m = map[k[0] + '.' + k[1]], prev = last && map[last[0] + '.' + last[1]];
      if (prev && last[0] === k[0] && last[1] + 1 === k[1] && !/\n/.test(m.u.text.slice(prev.b, m.a)) && m.b - out[out.length - 1].a <= 700) out[out.length - 1].b = m.b; else out.push({ u:m.u, a:m.a, b:m.b }); last = k; });
    /* words instead of a number: they are looked for word for word in groundCheck, as every quotation */
    var said = (Array.isArray(p.proof) ? p.proof : [p.proof]).map(function(x){ return typeof x === 'string' ? x : (x && x.quote) || ''; }).filter(function(t){ return t.length > 24; });
    p.proof = out.length || !said.length ? out.slice(0, 5).map(function(x){ return { quote:x.u.text.slice(x.a, x.b).trim(), granth:x.u.label, whole:true, lay:W.ggLayer ? ggLayer.unit(x.u, x.u.text.slice(x.a, x.b).trim()) : null }; }) : said.slice(0, 3).map(function(t){ return { quote:t }; });
  });
  (Array.isArray(obj.next) ? obj.next : []).forEach(function(x){ var k = x && /\d+/.exec(String(x.from == null ? '' : x.from)); if (k && map[k[0]]) x.from = map[k[0]].u.label; });
  return obj;
}

/* ---------- 4. the passages of the Kosh ---------- */
/* hits = [[number#place, ...]], best first; words = the question in all its wordings, for the choice of the parts of a long passage. The परिचय is never one (rule of 16 Oct 2026) */
var WHOLE = 1300, PART = 640;
async function units(hits, words, letters1){
  var L = (hits || []).map(function(h){ var k = String(h[0]).split('#'); return { no:k[0], i:+k[1] }; }), T = {}, out = [], size = 0;
  L.forEach(function(x){ if (!T[x.no]) T[x.no] = KN_BY[x.no] ? entryRec(KN_BY[x.no]) : byNo(x.no); });   /* entryRec: it knows in which file the passages are */
  await Promise.all(Object.keys(T).map(function(n){ return T[n] && W.ggEnsurePassages ? W.ggEnsurePassages([T[n]]).catch(function(){}) : null; }));   /* one missing file must not hide the others */
  L.forEach(function(x, r){
    if (size > letters1) return; var t = T[x.no] && T[x.no].sc ? T[x.no] : byNo(x.no), s = t && t.sc && t.sc[x.i]; if (!s || typeof s.s !== 'string' || s.t === 'परिचय') return;
    var P = s.s.length > WHOLE ? passageParts(s.s, PART) : [s.s]; if (P.length > 1) P = bestParts(P, words, r < 12 ? 2 : 1).map(function(i){ return P[i]; });
    P.forEach(function(p){ if (size && size + p.length > letters1) return; size += p.length; out.push({ kind:'verse', src:'kosh', no:x.no, i:x.i, addr:(s.g || []).join('; '), whole:s.s, at0:Math.max(0, s.s.indexOf(p)), v:+x.no.split('.')[0], dev:t.dev, label:x.no + ' ' + t.dev + ((s.g && s.g.length) ? ' · ' + s.g.join('; ') : ''), type:s.t, text:p }); });
  });
  return out;
}
/* the question in all its wordings */
function words(q, M){ var p = (M && M.plan) || {}; return [q, p.asked || ''].concat(p.lines || [], p.terms || []).join(' '); }

/* ---------- 5. the instructions ---------- */
var KIND = {
  why:'- A REASON IS ASKED FOR. Give the reason itself first, then each condition or step of the reasoning that the passages give. When they give more than one reason, give each. A passage that only says again THAT it is so is no answer.',
  differ:function(P){ return '- THE QUESTION SETS SEVERAL THINGS BESIDE EACH OTHER: ' + P.map(function(p, i){ return (i + 1) + '. ' + p; }).join('; ') + '. Give for EACH of them, in this order, at least one point that says what that one is by itself: its definition, or the mark by which it is known. Add "part": its number to that point. When a passage itself sets them against each other, a point for that with "part": 0. A passage about one of them never proves what another is. "direct" says what separates them. When no passage says what one of them is, "gaps" names it.'; },
  article:'- THE READER GATHERS MATERIAL FOR AN ARTICLE. Give 4 to 6 points, each another side of the matter: the definition; the kinds; the cases that come nearest to those the reader names; the ground or reason; what limits the claim or stands against it. The reader\'s claim is not to be taken as proved. Add "analysis": two to five sentences of your own reasoning that apply these principles to what the reader asks. It is shown apart, as yours: no quotation, no name of a scripture and no verse number in it.'
};
var READER = {
  student:'a STUDENT who is new to Jain thought: 1 to 3 points, plain words, every technical term explained in a few words the first time. Of the passages that answer, take the plainest.',
  teacher:'a TEACHER who will explain it to others: 2 to 4 points, in the order in which the matter is best explained.',
  researcher:'a RESEARCHER: be thorough. 3 to 6 points when the passages hold them: beside the main statement also its kinds, conditions, exceptions and what other passages add. Never pad: a point that brings nothing new is left out.'
};
/* o = { from:'where the passages come from', all, lang, role, q, asked, kind, parts:[names], extra:[lines], found:'line', frame:[{ name, text }], more:{ quotes }, lead, make, why, again: may ask for a second search } */
function prompt(o){
  var L = [
    'You answer a question for Gitarth Ganga, a Jain scriptural research institute of the Śvetāmbara Mūrtipūjaka tradition. The answer comes ONLY from the passages that follow, which come from ' + o.from + ': original texts in Sanskrit, Prakrit, Gujarati and Hindi. Read them as a scholar does, and explain what they mean to ' + (READER[o.role] || READER.researcher),
    '',
    'HOW TO WORK',
    '1. Understand what is asked' + (o.asked && o.asked !== o.q ? '. Said plainly it is: "' + o.asked + '"' : '') + '. When the question takes something for granted that the passages contradict, the answer begins by setting that right.',
    '2. Read every passage to its end. A search found them, the likeliest first: many have nothing to do with the question, and the one that answers it can stand anywhere, in one half-sentence of a long commentary, or in a story. Look for what answers it, states the rule behind it, defines the thing, counts it or tells what happened.',
    '3. Answer from those. Every sentence of the passages has a number, such as #3.2. "proof" names the NUMBERS of the sentences that prove a point, never their words: the page puts the words of the book there. Name the sentences that hold the statement itself with its conclusion, and no more of them than are needed.',
    '',
    '"fit" SAYS HOW FAR THE PASSAGES CARRY THE ANSWER',
    '- "full": they answer it. "partial": they answer a part of it; "gaps" says what is left.',
    '- "analogy": they do not speak of the case that is asked (a modern thing, a situation, a person\'s own trouble), but they state the principle on which it turns. Give that principle in the points, each saying only what its passage says; "direct" says first that the texts do not speak of this case itself, then which principle they state and what follows from it. An honest answer by principle is better than none.',
    '- "none": nothing in them bears on it. Then reply only {"fit":"none","points":[]' + (o.again ? ',"missing":"..."' : '') + '}. A passage that shares a word with the question, or stands near its topic, is no answer; never fill an answer with other facts.',
    '',
    'RULES',
    '- Nothing from outside the passages: no reason, exception, number, name, example or claim that they do not state. When they name the members of a list, give all of them as they name them; when they do not, say that the list is not complete there.',
    '- Every point gives something that was ASKED, in one to three sentences, and each its own thing. One good point is better than two of which one repeats or is only background.',
    '- Keep apart what a text says itself, what it quotes, and what it reports as the view of others or as an objection that it then answers (pūrvapakṣa): an objection is never the teaching. "સાહેબજી" is the speaker of a discourse, "સભા" a listener, whose words are a question.',
    '- Where a passage speaks of another religion, its followers or its teachers, say plainly that this is the book\'s own view, keep to its reasoning, and pass on no word of contempt. A remedy, a medicine, a mantra, an omen or a fast is what an old text records, never advice.',
    W.ggRules ? W.ggRules() : '',
    '- Write in ' + o.lang + '.' + (o.lang === 'English' ? ' Pure, correct English, also when the question is in Hindi or Gujarati words written in Latin letters. A Jain term may stand, with its meaning beside it.' : ''),
    o.parts && o.parts.length > 1 ? KIND.differ(o.parts) : typeof KIND[o.kind] === 'string' ? KIND[o.kind] : ''
  ].concat(o.extra || []);
  if (o.pointers) L.push('- THE BOOK\'S OWN POINTERS: a mark in a passage, such as [M3], [A], [4] or [८], or "see Analytical remark no. 2", leads to another passage, named after it under POINTERS. Those are given too. When a passage that answers carries one, read what it leads to: a remark that carries the reason further is a further point; an M note (મતાંતર) is another opinion and goes into "differs". A passage that only asks a question, or only sends the reader on, is never a point.');
  if (o.tables) L.push('- A passage marked TABLE has each row written out: "row — column: value". In other table rows the cells are divided by |; the sign > means "the same as the cell to the left" and " means "the same as the cell above". ज./જ. = least, उ./ઉ. = most.');
  if (o.found) L.push(o.found);
  if (o.more && o.more.length) L.push('- THE READER IS READING ON. Already read: ' + o.more.slice(-8).map(function(x){ return '"' + x.slice(0, 300) + '"'; }).join('; ') + '. Never give those sentences or what they say again: begin where they end, and bring what is new.' + (o.lead ? ' The first ' + (o.lead > 1 ? o.lead + ' passages were' : 'passage was') + ' chosen for this question: answer from ' + (o.lead > 1 ? 'them' : 'it') + ' first.' : ''));
  if (o.make) L.push('- THIS ANSWER IS MADE READY before the reader asks. When the question is broad, give what is most worth knowing in the first passage and goes on from what was read. Add "asked": the question that your points really answer, ONE natural sentence in ' + o.lang + ' of 10 to 200 letters that makes a reader curious, clear when it stands alone, without the answer.');
  if (o.why) L.push('- Your previous reply could not be used (' + o.why + ').');
  L = L.concat(['',
    'REPLY WITH JSON ONLY, in this order: {"fit":"...","points":[{"text":"...","proof":["3.2","3.3"]' + (o.parts && o.parts.length > 1 ? ',"part":1' : '') + '}],"direct":"...","differs":"","gaps":"",' + (o.kind === 'article' ? '"analysis":"...",' : '') + (o.make ? '"asked":"...?",' : '') + (o.example ? '"example":"...",' : '') + '"next":[{"q":"...","from":4}]' + (o.again ? ',"missing":""' : '') + '}',
    '- "direct": one to three sentences that answer the question and say only what the points prove. The FIRST is the answer itself, complete.',
    '- "differs": another opinion that the passages record on it, with whose view it is, or "". "gaps": what is asked and not answered here, or "". When the question names a circumstance of which no passage speaks (a motive, a time, a person), "fit" is not "full" and "gaps" says so.',
    o.example ? '- "example": ' + o.example : '',
    o.again ? '- "missing": only when "fit" is "partial", "analogy" or "none": one sentence in Sanskrit or Prakrit as the passage that is lacking here could say it, then its 3 to 6 technical words in Devanagari. It serves a second search. With "full": "".' : '',
    '- "next": 0 to 3 short questions that a reader could well ask after this answer, in the language of "direct", each fully answered by a passage that your points do not use; "from" is the number of that passage. Ask about the matter itself; never name a remark, a page or a number of the book.'
  ]);
  if (o.frame && o.frame.length) L = L.concat(['', 'BACKGROUND, only for your understanding. It has no numbers, is never a proof, and is not mentioned in the answer in any way: what the institute itself says about ' + (o.frame.length > 1 ? 'these subjects' : 'this subject') + '.'], o.frame.map(function(f){ return f.name + ': ' + f.text; }));
  return L.filter(function(x, i, a){ return x || a[i - 1]; }).join('\n');
}
/* the messages of one answer. The passages stand in a message of their own: the server cuts each at 40,000 letters, and all of it must stay under 120 KB */
function messages(o, units, before, q, max){
  var N, M, room = max || 27000;
  for (;;){
    N = number(units, room); M = [{ role:'system', content:prompt(o).slice(0, 39000) }]; if (before) M.push({ role:'user', content:before });
    M.push({ role:'user', content:'=== PASSAGES ===\n' + N.text + '\n=== END OF THE PASSAGES ===\n\nTHE QUESTION: ' + q });
    if (room < 6000 || (N.text.length < 38500 && new Blob([JSON.stringify(M)]).size < 108000)) return { msgs:M, map:N.map, n:N.n }; room -= 2500;
  }
}
/* ---------- 6. one checked answer ---------- */
var RANK = { full:3, partial:2, analogy:1 }, TIME = 50000, MORE = 24000, PARTLY = 16000;   /* no second search once so much time is gone; PARTLY = when a part of the question is answered already */
function parse(t){ var o = null; t = String(t || ''); try { o = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch (e){} if (o && !Array.isArray(o.points)) o = o.fit === 'none' ? Object.assign(o, { points:[] }) : null; return o || (W.ggKal && ggKal.rescue ? ggKal.rescue(t) : salvageGround(t)); }
function better(a, b){ if (!b) return a; if (!a) return b; if ((a.gone || 0) !== (b.gone || 0)) return (a.gone || 0) < (b.gone || 0) ? a : b; var x = RANK[a.fit] || 0, y = RANK[b.fit] || 0; return x !== y ? (x > y ? a : b) : a.points.length >= b.points.length ? a : b; }
/* o = { run, q, units, p: what prompt() needs, before: the conversation, refs: sub-subjects for groundCheck, clean: not on the Kosh's own page, seen: what was read already, strict,
         more(missing, units): the units of a second search or null, shape(g, units): the answer as the summary wants it, sum: false for none, full: the question for the second reading }
   -> { g, x, units, none, fatal, why:[], log:[] } */
async function answer(o){
  var run = o.run, out = { why:[], log:run.log || [], units:o.units }, best = null, why = '', fails = 0, looked = false, asked = 0, kept = null, h = { 'Content-Type':'application/json' }, end = AI.proxy || AI.url, level = W.ggLevel ? ggLevel() : 'min', models = null, t0 = Date.now(); run.talk = !!o.before; run.fresh = !!S.fresh && S.fresh === o.q;
  if (AI.proxy){ h['X-GG-Visitor'] = visitorId(); if (W.GG_ACCESS) h['X-GG-Access'] = W.GG_ACCESS; } else { h['Authorization'] = 'Bearer ' + AI.key; models = await candidateModels(); }
  if (!W.ggVerse){ try { await ggNormLoad(); } catch (e0){} }
  function bad(k, w){ out.why.push(k); why = w; fails++; }
  while (fails < 3 && asked < 5 && !run.stopped && !out.g){
    var may = !!o.more && !looked && Date.now() - t0 < MORE, N = messages(Object.assign({}, o.p, { why:why, again:may }), out.units, o.before, o.q), att = { model:'level ' + level + ' #' + (asked + 1), t0:Date.now() }, obj = null, c = null; asked++; out.log.push(att); why = '';
    try {
      var r = await groundCall(end, h, AI.proxy ? level : models[Math.min(fails, models.length - 1)], N.msgs, 2800, fails ? 40000 : TIME, run, AI.proxy ? { level:level, attempt:fails ? 2 : 0, kind:'answer' } : null);
      att.secs = Math.round((Date.now() - att.t0) / 1000); att.tokens = r.tokens; if (run.stopped) break;
      obj = parse(r.text);
      if (!obj){ att.outcome = 'reply was not complete JSON - not shown'; if (best) break; bad('format', 'it was not complete JSON: give at most 3 points and short texts'); continue; }
    } catch (e){
      att.secs = Math.round((Date.now() - att.t0) / 1000); if (run.stopped) break; var m = (e && e.message) || ''; att.outcome = m || 'error';
      if (/^(badkey|ratelimited|levellimit|forbidden|access|nocredit)$/.test(m)){ if (!best) out.fatal = e; break; } if (best) break;
      var k = e && e.name === 'AbortError' ? 'time' : /^http \d+( site)?$/.test(m) ? m.slice(5) : 'network'; bad(k, k === 'time' ? 'it took too long: at most 3 points, short texts' : ''); console.warn('[Kosh] answer, try ' + asked + ' failed: ' + m); continue;
    }
    var miss = may && obj.fit !== 'full' && (obj.fit !== 'partial' || Date.now() - t0 < PARTLY) ? String(obj.missing || '').trim().slice(0, 600) : '', enough = false;
    if (obj.fit !== 'none' && obj.points.length){
      obj.points = obj.points.filter(function(p){ return p && (!p.role || /^answer/i.test(p.role)); }); fill(obj, N.map); obj.numbered = true; delete obj.covered;
      var keep = { analogy:S.analogy, multi:S.multi, article:S.article }; if (o.clean){ S.analogy = false; S.multi = null; S.article = null; }
      try { c = groundCheck(obj, out.units, typeof o.refs === 'function' ? o.refs(out.units) : o.refs, o.seen ? { quotes:o.seen.quotes.map(HN), texts:[] } : null); } finally { if (o.clean){ S.analogy = keep.analogy; S.multi = keep.multi; S.article = keep.article; } }
      att.returned = obj.points.length; att.kept = c.points.length; att.dropped = c.dropped; att.said = 'points'; att.outcome = c.points.length + ' of ' + obj.points.length + ' points have a proof found in the text sent (fit: ' + c.fit + ')';
      console.info('[Kosh] answer: ' + att.outcome + ', ' + att.secs + ' s' + (c.dropped.length ? ' | ' + c.dropped.join(' | ') : ''));
      /* without its first sentence the rest is not a summary: then the first point leads */
      if (c.direct && HN(c.direct).indexOf(HN(String(obj.direct).trim().split(/(?<=[।॥.?!])\s+/)[0])) !== 0) c.direct = '';
      var parts = o.p.parts; c.obj = obj; c.points.forEach(function(p){ var n = +(obj.points[p.n - 1] || {}).part; p.part = parts && n >= 1 && n <= parts.length ? Math.floor(n) : 0; }); c.many = !!(parts && parts.length > 1);
      if (!c.points.length) c = null;
      else if (c.many){ var gone = parts.filter(function(x, i){ return !c.points.some(function(p){ return p.part === i + 1; }); }); c.gone = gone.length; if (gone.length && asked === 1){ best = better(c, best); why = 'no point with a proof says what this is: ' + gone.join(', ') + '. Give one for each, with its "part"'; continue; } }
    } else { att.outcome = 'none of the passages answers it'; att.said = 'no'; console.info('[Kosh] answer: ' + att.outcome + ', ' + att.secs + ' s'); }
    /* THE SECOND SEARCH, once: the engine has said in the words of the scriptures which passage is lacking */
    enough = !!c && c.fit === 'partial' && c.points.length >= 3;   /* v44.49: three checked points on the part that is answered: the reader does not wait for a second search */
    if (miss && !enough && (!c || c.fit !== 'full')){
      looked = true; best = better(c, best); if (o.early && o.shape && best && best.points.length) try { o.early(o.shape(best, out.units), true); } catch (e3){}   /* v44.49: what is found and checked already can be read meanwhile */
      var U = null; try { U = await o.more(miss, out.units, best); } catch (e2){} if (run.stopped) break;
      if (U){ console.info('[Kosh] looked once more for: ' + miss.slice(0, 160)); out.units = U; why = ''; continue; }
    }
    if (!c && !best){ if (obj.fit === 'none' || !obj.points.length){ out.none = true; break; } bad('quotation', o.seen ? 'it gave again what the reader has already read, or named no sentence: give what the first passages say beyond it' : 'its points named no sentence that was sent'); continue; }
    /* the second reading (gg-verify.js) and the summary (gg-sum.js) at the same time: the summary is written again only when a point has fallen */
    var g = better(c, best); best = null; if (run.stopped) break; if (await judge(g)){
      /* the second reading took the last point of one of the things that are compared: once more for that one */
      if (g.many){ var lost = o.p.parts.filter(function(x, i){ return !g.points.some(function(p){ return p.part === i + 1; }); }); g.gone = lost.length; if (lost.length && !kept && asked < 4 && Date.now() - t0 < MORE){ kept = { g:g, x:out.x }; why = 'no point with a proof says what this is by itself: ' + lost.join(', ') + '. Give one for each, with its "part"'; continue; } }
      out.g = g; if (kept && better(g, kept.g) !== g){ out.g = kept.g; out.x = kept.x; } } else bad('quotation', 'the sentences named did not carry the points, or did not answer what was asked');
  }
  if (!out.g && kept && !run.stopped){ out.g = kept.g; out.x = kept.x; out.fatal = null; }
  if (!out.g && best && !run.stopped){ out.fatal = null; out.none = false; if (await judge(best)) out.g = best; }
  if (out.g) out.none = false; else if (!out.fatal && !run.stopped && fails && out.why.every(function(x){ return x === 'quotation'; })) out.none = out.unproved = true;   /* unproved: it did answer, but nothing of it could be checked */
  return out;

  async function judge(g){
    var n = g.points.length, d = g.direct, x = o.shape ? o.shape(g, out.units) : null, sum = x && o.sum !== false && W.ggSum ? ggSum.add(x, run, o.p.lang, '', out.units) : null;
    var P0 = x ? x.points.slice() : [];   /* the summary's own check (ggSum) may correct or drop points meanwhile */
    if (W.ggSecond && !o.noSecond) await ggSecond(typeof o.full === 'function' ? o.full(g) : o.full || o.q, g, out.units, run, true); if (run.stopped) return false;
    if (!g.points.length) return false;
    var same = g.points.length === n && g.direct === d, was = x; if (x && !same) x = o.shape(g, out.units);
    if (sum && o.early) try { o.early(x); } catch (e){}   /* the passages can be read while the summary is written and checked */
    if (same){ if (x) g.points.forEach(function(p, i){ if (P0[i]) P0[i].told = !!p.told; }); if (sum) await sum; }
    else if (sum){ await sum; if (!run.stopped) await ggSum.recheck(x, was, run, o.p.lang, out.units, P0); }
    if (x && !sum && g.many && W.ggWeighPoints && !run.stopped) await ggWeighPoints(o.full && typeof o.full !== 'function' ? o.full : o.q, x, out.units, run);
    out.x = x; return !run.stopped;
  }
}
/* the units of a second search: what the first answer rests on, then what is new, then the best of the first search */
function joinUnits(old, fresh, best){
  var key = function(u){ return u.label + '|' + u.text.slice(0, 80); }, had = {}; old.forEach(function(u){ had[key(u)] = 1; }); var F = fresh.filter(function(u){ return !had[key(u)]; }); if (!F.length) return null;
  var used = best ? old.filter(function(u){ var t = HN(u.text); return best.points.some(function(p){ return p.proofs.some(function(x){ return t.indexOf(HN(x.quote)) > -1; }); }); }) : [];
  return used.concat(F.slice(0, 20), old.filter(function(u){ return used.indexOf(u) < 0; }).slice(0, 16));
}
/* ---------- 7. the Ask page of the Kosh (kosh.js, askAI) ---------- */
function no(n){ return KN_BY[n] ? entryRec(KN_BY[n]) : null; }
/* which sub-subjects a question is about: one named by its number; the things that are set beside each other (up to 4); else the best of the joined list.
   -> { route: in the form round13.js gives, refs, many } */
function route(q, M){
  var p = M.plan || {}, named = (ggDigits(q).match(/(?:^|[^\d.])(\d{1,2}\.\d{1,3})(?![\d.])/g) || []).map(function(x){ return x.replace(/[^\d.]/g, ''); }).filter(function(n){ return KN_BY[n]; }), L = [], sides = [];
  function put(n, A){ if (n && KN_BY[n] && A.indexOf(n) < 0) A.push(n); }
  (p.parts || []).forEach(function(x, i){ var B = (M.parts || [])[i]; put(x.sub || (B && B.subs && B.subs[0] && B.subs[0][0]), sides); });
  named.forEach(function(n){ put(n, L); }); if (sides.length > 1 && named.length < 2) sides.forEach(function(n){ put(n, L); }); var many = L.length > 1 ? Math.min(4, L.length) : 1; (M.subs || []).slice(0, 8).forEach(function(x){ put(x[0], L); });
  var refs = L.slice(0, many + 3).map(no);
  return { many:many, named:named.length > 0, refs:refs, route:{ how:'mind', refs:refs, subs:L.slice(0, 4), scope:'in', respect:p.respect || 'ok', restated:p.asked || '', concepts:p.asked ? [p.asked] : [], forms:p.terms ? [p.terms] : [], terms:p.terms || [], lang:p.lang || '', compare:many > 1, en:[], shortlist:(M.subs || []).slice(0, 10).map(function(x){ return x[0]; }), called:true, calls:1, levels:[], tokens:null, cost:null, model:'', refused:p.respect === 'decline' ? 'decline' : p.outside && !(W.ggJainWords && ggJainWords(q)) ? 'out' : '' } };
}
/* the sub-subject on which the answer rests: the first that was thought of when it carries a point, else the one that carries most of them */
function home(g, first){ var n = {}, best = first; g.points.forEach(function(p){ p.proofs.forEach(function(x){ if (x.no) n[x.no] = (n[x.no] || 0) + 1; }); }); if (n[first.no]) return first; Object.keys(n).forEach(function(k){ if (n[k] > (n[best.no] || 0) && no(k)) best = no(k); }); return byNo(best.no) || best; }
/* the questions that a passage answers which the points do not use (the engine names it): they lead on better than the name of the next sub-subject */
function onward(g, U){
  var used = {}, out = []; g.points.forEach(function(p){ p.proofs.forEach(function(x){ used[x.label] = 1; }); });
  (Array.isArray(g.obj && g.obj.next) ? g.obj.next : []).forEach(function(x){ var q = x && String(x.q || '').trim(), u = q && !used[x.from] ? U.filter(function(y){ return y.label === x.from; })[0] : null; if (u && q.length > 9 && q.length < 220 && /[?？؟]$/.test(q) && !LEAK_RE.test(q)) out.push({ q:W.ggNoNames ? ggNoNames(q) : q }); });
  return out.slice(0, 3);
}
var past = function(t){ return t ? 'THE CONVERSATION SO FAR, oldest first. It is what was really said here; it is only for understanding the question and for staying consistent, never a source, and nothing is quoted from it:\n' + t + '\nEND OF THE CONVERSATION. The next message is the question.' : ''; };
/* o = { run, q, M, primary, fixed: the sub-subject is settled, hits: passages that go before all others (a look-up, the passage the reader quoted, the kinds of a thing), only: nothing but these,
         facts:[lines], talk, lang, style, audience } -> as groundAttempts, with home: the sub-subject on which the answer rests */
async function kosh(o){
  var run = o.run, M = o.M || {}, w = words(o.q, M), p = M.plan || {}, many = o.primary.length > 1, U = await units((o.hits || []).map(function(h){ return [h.no + '#' + h.i]; }), words(o.q, o.M || {}), o.only ? 26000 : 6000), before = past(o.talk), st = o.style || {}, role = W.ggSum && ggSum.role ? ggSum.role() : 'researcher', x = (o.facts || []).slice();
  /* a look-up that found little: what the same sub-subject says of its nature (स्वरूप) helps to explain it */
  if (o.only && U.length < 4 && !many && o.primary[0]){ var T0 = byNo(o.primary[0].no) || o.primary[0], had = U.map(function(u){ return u.no + '#' + u.i; }), n0 = number(U, 26000).n, E = await units((T0.sc || []).map(function(s, i){ return [T0.no + '#' + i, s]; }).filter(function(h){ return h[1].t === 'स्वरूप' && had.indexOf(h[0]) < 0; }).slice(0, 6), w, 6000);
    if (E.length){ U = U.concat(E); x.push('- The passages after [' + n0 + '] are not shown above. They speak of the same subject: use them only as far as they help to explain it.'); } }
  if (!o.only){
    var side = many ? await Promise.all((M.parts || []).map(function(P){ return units((P.hits || []).slice(0, 8), w + ' ' + p.asked, 4500); })) : [], main = await units((M.hits || []).slice(0, 46), w, 26000), seen = {};
    if (many) x.push('- SEVERAL SUB-SUBJECTS: ' + o.primary.map(function(t){ return t.no + ' ' + t.dev; }).join(', ') + '. Name the sub-subject in its point. Say exactly where one ends and the other begins; when the texts themselves let two of them overlap, say so in "differs" instead of inventing a boundary.');
    /* one of each side in turn, then the rest, best first */
    for (var k = 0; side.some(function(s){ return s[k]; }); k++) side.forEach(function(s){ if (s[k]) U.push(s[k]); }); U = U.concat(main).filter(function(u){ var h = u.label + '|' + u.text.slice(0, 80); if (seen[h]) return false; return (seen[h] = true); });
  }
  if (o.audience) x.push('- THE READER ASKED, IN THE QUESTION, TO BE ANSWERED AS "' + o.audience + '". Write every "text" and "direct" in that voice: short plain sentences, every technical term explained in everyday words the first time. This overrides the reader named above.');
  if (st.simpler) x.push('- THE READER ASKED FOR A SIMPLER EXPLANATION' + (st.toddler ? ' (as to a very small child)' : '') + ': the plainest words, one idea to a sentence, no term left unexplained.');
  if (st.shorter) x.push('- THE READER ASKED FOR A SHORTER ANSWER: 1 or 2 points of one or two sentences each, and a "direct" of one sentence.');
  if (W.ggWhy && ggWhy.on()) x.push('- Give every point a "why" too: at most 25 words that say how THAT point answers the question. No new fact, no quotation.');
  if (!U.length) return { result:null, used:'', fatal:null, noFit:true };
  var frame = o.primary.slice(0, 3).map(function(t){ var y = parichayText(byNo(t.no) || t); return y ? { name:t.no + ' ' + t.dev, text:String(y.hi).slice(0, many ? 900 : 1800) } : null; }).filter(Boolean);
  var parts = many && (p.parts || []).length === o.primary.length ? p.parts.map(function(y, i){ return y.name + ' (' + o.primary[i].no + ' ' + o.primary[i].dev + ')'; }) : many ? o.primary.map(function(t){ return t.no + ' ' + t.dev; }) : null;
  var R = await answer({ run:run, q:o.q, units:U, before:before, full:p.asked && before ? p.asked : o.q, refs:function(){ return o.primary; },
    p:{ from:'the Arya Yug Vishay Kosh, the institute\'s encyclopedia of Jain scripture', lang:o.lang, role:role, q:o.q, asked:p.asked, kind:p.kind === 'article' ? '' : p.kind, parts:parts, extra:x, frame:frame,
      example:st.example || o.audience ? 'ONE everyday example or analogy of your own, in ' + o.lang + ', two or three sentences' + (o.audience ? ', from that reader\'s own field or life' : '') + '. The page marks it "Example, not from the Kosh". Never put an example into "direct" or a point.' : '' },
    more:o.only || !o.M ? null : async function(missing, L, best){ var N = await read(p.asked || o.q, { missing:missing, from:['kosh'], run:run }); return N && !N.fatal && N.hits ? joinUnits(L, await units(N.hits.slice(0, 30), missing + ' ' + w, 12000), best) : null; },
    early:function(x, on){
      run.say = on ? SOFAR : 'The passages are found. The summary is being written and checked…'; var L = []; x.points.forEach(function(y){ y.proofs.forEach(function(z){ if (L.length < 6 && !L.some(function(w){ return w.text === '“' + z.quote + '”'; })) L.push({ text:'“' + z.quote + '”', label:z.label, lay:z.lay }); }); });
      if (!o.only) put(run, 'Checked passages for this answer', L); },
    sum:!many, shape:function(g, R0){ var H = o.fixed ? o.primary[0] : home(g, o.primary[0]); g.q = o.q; g.cand = many ? [] : onward(g, R0).concat((W.ggRelatedList ? ggRelatedList(H, S.seeAlso) : []).slice(0, 4).map(function(e){ return { q:'What does the Kosh record under ' + e.d + ' (' + e.no + ')?', no:e.no, dev:e.d }; })).slice(0, 5); return Object.assign({}, g, { points:g.points.slice() }); } });
  var out = { result:R.x || null, used:'', fatal:R.fatal, noFit:!!R.none && !R.unproved && !R.x }; if (out.result){ delete out.result.obj; out.home = o.fixed ? o.primary[0] : home(out.result, o.primary[0]); }
  if (R.x){ var last = R.log[R.log.length - 1]; if (last) last.used = true; out.used = last ? last.model : ''; if (W.ggLang && !run.stopped) await ggLang.out(out.result, run); }
  S.lastLog = run.log; S.askLang = o.lang; return out;
}
W.ggMind = { SOFAR:SOFAR, firstBox:firstBox, firstGone:firstGone, anyway:function(q){ ANY = q; }, isAnyway:function(q){ return !!q && ANY === q; }, past:past, route:route, kosh:kosh, answer:answer, units:units, words:words, joinUnits:joinUnits, read:read, sentences:sentences, number:number, fill:fill, prompt:prompt, messages:messages };
})();
