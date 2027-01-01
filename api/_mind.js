/* v44.48 THE MIND: how a question becomes the right passages. Used only by api/chat.js (kind: "mind"); a file whose name begins with _ is not a route.
   One function does what would otherwise be several services with a workflow engine between them: the contents, the vectors and the word index are already in its memory,
   the steps run side by side, every step has its own time limit, and a step that fails is left out instead of stopping the rest.

     at once   A. THINK   the librarian step: an engine that has the complete contents of the sources before it says what is really asked, in which sub-subjects the passage
                          can stand, and how the scriptures themselves would say it. Its words are never shown and never a source.
               B. SEARCH  the question as it was typed.
     then      C. SEARCH  the question in plain English, "as the scripture would say it", and the technical terms: three more wordings, one small call for all.
     then      D. JOIN    the lists of A, B and C are joined by RANK (reciprocal rank fusion): what several of them find near the top wins. No number here was chosen for a question.

   Given back: what was understood, sub-subject numbers, passage places, and pieces of the books that the page asked for. The Kosh's passages are read from the Kosh data by the page.
   Without A the page still gets B; without the vectors, words alone. If nothing works the page goes the older way (gg-mind.js). The question is not stored. */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { search, scoreBooks, nearestPieces, loadIndex, loadBooks, openBooks, settings, EMBED_MODEL } from "./_search.js";
import { loadText, wordsIn, inOwnLetters, named, workOf, kin, cites } from "./_text.js";
import { gate, closest, second, joined, look, wanted, passage } from "./_rank.js";

const OR = "https://openrouter.ai/api/v1/", DIR = dirname(fileURLToPath(import.meta.url)), KAL = /^K(\d{3}|FC)$/, VOL = /^(?!K13$)K/;
const THINK_MS = 14000, EMBED_MS = 7000, CHECK_MIN = 0.97, NEAR = 5;   /* NEAR = the constant of the rank fusion, measured on the blind questions */
let C = null; const SYS = new Map();
export function contentsOf(dir = DIR) { return C || (C = JSON.parse(readFileSync(join(dir, "_contents.json"), "utf8"))); }

/* the sources a page may name: the Kosh and the books and directories of products.js, nothing else */
export const sourcesOf = (x, dir = DIR) => Array.isArray(x) ? [...new Set(x.slice(0, 40).map(String))].filter(id => id === "kosh" || Object.hasOwn(contentsOf(dir).books, id)) : [];

/* ---------- A. think ---------- */
export function thinkPrompt(from, dir = DIR) {
  const id = from.join(","); if (SYS.has(id)) return SYS.get(id);
  const c = contentsOf(dir), kosh = from.includes("kosh"), other = from.filter(x => x !== "kosh" && c.books[x]), dirs = other.some(x => /-/.test(x)), P = [];
  P.push("You are the librarian of Gitarth Ganga, a Jain scriptural research institute of the Śvetāmbara Mūrtipūjaka tradition. Its books are encyclopedias: original passages (Sanskrit, Prakrit, Gujarati, Hindi) in the words of the scriptures and their commentators.",
    "A reader's message comes in: in any language or mixture, spoken, misspelt, in one word, highly technical, or in everyday words that the scriptures never use. It may take something for granted that is false. You never answer it. You think about what is really being asked, and where in these books the passage stands that answers it.", "");
  if (kosh) P.push("THE COMPLETE CONTENTS OF THE KOSH: " + c.subs.length + " sub-subjects (number, name, name in Latin letters: what it is about)", ...Object.keys(c.vishay).map(v => "VISHAY " + v + ": " + c.vishay[v] + "\n" + c.subs.filter(s => s[0].split(".")[0] === v).map(s => s[0] + " " + s[1] + " · " + s[2] + ": " + s[3]).join("\n") + "\n"));
  if (other.length) P.push((kosh ? "THE OTHER BOOKS" : "THE BOOK" + (other.length > 1 ? "S" : "")) + " (name: what it is about; its chapters)", ...other.map(x => { const b = c.books[x]; return "- " + b.t + ": " + b.a + (b.h.length ? "\n  " + b.h.join(" | ") : ""); }), "");
  P.push("HOW TO THINK",
    "1. What does the reader want to know, said plainly? Read a short message in the light of the conversation, when one is given: it may go on from any part of it, doubt it, change it, or begin something new.",
    "2. How would an acharya name this matter? Turn everyday words into the technical terms of the scriptures. A modern thing (a machine, an illness, a habit, a situation) is asked about for the principle it turns on: name that principle.",
    kosh ? "3. Which sub-subjects can hold a passage that answers it? Look through the whole contents. Think also of the less obvious: the general subject and its special kinds, look-alikes that stand beside each other, a story or an example told under a subject of another name, a method of exposition (Vishay 3 and 5) that uses the thing as its example." : "3. Which chapter could hold the passage that answers it?",
    "", "REPLY WITH JSON ONLY. Always give:",
    '- "asked": the message as one plain, complete English question, every "it" and "this" filled in, nothing added.',
    kosh ? '- "subs": 4 to 10 numbers from the contents, the likeliest first.' : "",
    '- "lines": 3 short sentences, each as a passage that answers the question could say it in the scriptures: one in Sanskrit, one in Gujarati, one in Hindi. They only serve the search; nobody reads them.',
    '- "terms": 4 to 8 technical words in Devanagari that such a passage would hold: Sanskrit and Prakrit forms.',
    '- "lang": the English name of the language of the message. Hindi or Gujarati words in Latin letters: "English".',
    "Give each of the following ONLY when it applies, otherwise leave it out:",
    '- "outside": true, when the message has nothing to do with what such books can hold: news, a person or an event of today, prices, dates and times of today, tickets, parking, travel, a general knowledge question of another subject. A feeling, a habit, a duty, a worry, a modern situation, a riddle, or a king, a merchant or any person of the old tales is NOT outside: a principle or a story of the books can bear on it. When in doubt, leave it out; then the rest may be left out too.',
    '- "talk": true, when it is no question about the texts at all: a greeting, thanks, small talk, or about this assistant or website.',
    '- "again": true, when the last answer is wanted once more in another form (simpler, shorter, explained, in another language) and nothing new is asked; "to" is then the English name of the language wanted, or "".',
    '- "unclear": true, when it cannot be understood, even with the conversation.',
    '- "respect": "decline", when it is meant to insult or mock a tradition, a community or a Maharaj Saheb (a monk, nun, acharya or other Jain teacher), or asks or claims that a Maharaj Saheb said something bad about Jainism. A question in good faith, also a hard one, never is.',
    '- "kind": "why" when a reason is asked for; "article" when material for an article, an essay or a thesis is wanted, or a claim is to be established with texts and arguments.',
    '- "parts": when it asks for the difference between 2 to 4 things, or names 2 to 4 things of which each must be treated: [{"name":"its short name in Latin letters",' + (kosh ? '"sub":"the number of its sub-subject, or an empty text",' : "") + '"line":"one sentence in Sanskrit or Prakrit that defines this one"}], in the order of the message.',
    '- "asks": when it holds 2 to 4 separate questions that each need an answer of their own: these questions, each complete by itself, in the language of the message. One question with several parts, a comparison, or a question with its background is ONE question.',
    kosh ? '- "look": only when the reader wants to be GIVEN what the Kosh RECORDS on a thing: its scriptural passages or references, its definition, the derivation of the word, its synonyms, its marks; for the thing, for each of its kinds, or only from one scripture: {"of":[["..."]],"heads":[],"each":false,"granth":""}. "of": 1 to 4 things; for each 1 to 4 names in Devanagari, first the technical Sanskrit term. "heads": the kinds of passage wanted, only from this list, or [] for all: ' + c.heads.join(", ") + '. "each": true when it is wanted for every kind of the thing. "granth": the scripture named, in Devanagari, or "". A reason, a judgement, a comparison, a proof of a claim, a rule for a case, or what something is, is no "look".' : "",
    dirs ? '- "works": when it is about a named text as a book (its author, date, commentaries, editions, publishers): the name of that text, first in Devanagari, then in other spellings. "persons": when it names an author, commentator, editor or publisher: that name, first in Devanagari without titles, then in other spellings.' : "",
    'Form: {"asked":"...",' + (kosh ? '"subs":["..."],' : "") + '"lines":["...","...","..."],"terms":["..."],"lang":"..."}');
  const s = P.filter((x, i, a) => x || a[i - 1]).join("\n"); if (SYS.size > 40) SYS.clear(); SYS.set(id, s); return s;
}
const S = (x, n) => typeof x === "string" ? x.trim().slice(0, n) : "", L = (x, k, n) => Array.isArray(x) ? x.map(y => S(typeof y === "number" ? String(y) : y, n)).filter(Boolean).slice(0, k) : [];
/* what came back, cleaned: only what is asked for, only numbers that exist */
export function tidy(o, from, dir = DIR) {
  if (!o || typeof o !== "object") return null; const ok = new Set(contentsOf(dir).subs.map(s => s[0])), kosh = from.includes("kosh");
  const r = { asked: S(o.asked, 600), subs: kosh ? [...new Set(L(o.subs, 14, 8))].filter(x => ok.has(x)).slice(0, 10) : [], lines: L(o.lines, 3, 700), terms: L(o.terms, 10, 60), lang: S(o.lang, 24) || "English" };
  if (!r.asked && !r.subs.length && !o.outside && !o.talk && !o.unclear && !o.again && o.respect !== "decline") return null;
  for (const k of ["outside", "talk", "again", "unclear"]) if (o[k] === true) r[k] = true;
  if (r.lines.length && r.subs.length) { delete r.unclear; delete r.talk; }   /* it was understood after all, only not found among the names: the search decides */
  if (r.again) r.to = S(o.to, 24); if (o.respect === "decline") r.respect = "decline"; if (/^(why|article)$/.test(o.kind)) r.kind = o.kind;
  const parts = (Array.isArray(o.parts) ? o.parts : []).filter(p => p && S(p.name, 60)).slice(0, 4).map(p => ({ name: S(p.name, 60), sub: ok.has(S(p.sub, 8)) && kosh ? S(p.sub, 8) : "", line: S(p.line, 400) })); if (parts.length > 1) r.parts = parts;
  const asks = L(o.asks, 4, 400).filter(x => x.length > 5); if (asks.length > 1) r.asks = asks;
  if (kosh && o.look && Array.isArray(o.look.of) && o.look.of.length) r.look = { of: o.look.of.slice(0, 4).map(x => L(Array.isArray(x) ? x : [x], 4, 60)).filter(x => x.length), heads: L(o.look.heads, 9, 40), each: o.look.each === true, granth: S(o.look.granth, 80) };
  for (const k of ["works", "persons"]) { const x = L(o[k], 8, 80); if (x.length) r[k] = x; }
  return r;
}
const head = key => ({ "Content-Type": "application/json", "Authorization": "Bearer " + key, "HTTP-Referer": "https://gitarthganga.com", "X-Title": "Gitarth Ganga - Arya Yug Vishay Kosh" });
/* a reply with a bracket or a quotation mark lost (1 in 50) still holds all that is needed: it is read field by field */
export function json(t) {
  try { return JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); } catch (e) { /* below */ }
  const text = k => { const m = new RegExp('"' + k + '"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"').exec(t); return m ? m[1].replace(/\\(.)/g, "$1") : ""; }, o = { asked: text("asked"), lang: text("lang"), kind: text("kind"), respect: text("respect") };
  for (const k of ["subs", "lines", "terms", "works", "persons"]) { const m = new RegExp('"' + k + '"\\s*:\\s*\\[(.*?)(?=\\]|,\\s*"[a-z]+"\\s*:|$)', "s").exec(t); if (m) o[k] = (m[1].match(/"(?:[^"\\]|\\.)*"/g) || []).map(x => x.slice(1, -1).replace(/\\(.)/g, "$1")); }
  for (const k of ["outside", "talk", "again", "unclear"]) if (new RegExp('"' + k + '"\\s*:\\s*true').test(t)) o[k] = true;
  return o.asked || o.subs ? o : null;
}
const LATER = 2500, SECOND = "\n\n(A second librarian reads the same message by itself. You are the second: weigh also the less obvious places, and take the words of the message as literally as they stand.)";
async function think(q, talk, from, key, model, fetcher, also = "") {
  const user = (talk ? "THE CONVERSATION SO FAR, oldest first:\n" + talk + "\nEND OF THE CONVERSATION. The reader's next message:\n" : "") + q + also;
  const body = { model, messages: [{ role: "system", content: [{ type: "text", text: thinkPrompt(from), cache_control: { type: "ephemeral" } }] }, { role: "user", content: user }], max_tokens: 4200, stream: false };
  if (/^anthropic\/claude-(haiku|sonnet|opus)-5/.test(model)) body.reasoning = { effort: "low", exclude: true };
  const up = await fetcher(OR + "chat/completions", { method: "POST", headers: head(key), body: JSON.stringify(body), signal: AbortSignal.timeout(THINK_MS) });
  if (!up.ok) return { status: up.status }; const j = await up.json(), t = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  return { plan: tidy(json(String(t || "")), from), usage: j.usage };
}

/* ---------- B, C. the wordings as vectors, in one call ---------- */
const unit = (a, dim) => { const v = Float32Array.from(a.slice(0, dim)); let s = 0; for (const x of v) s += x * x; s = Math.sqrt(s) || 1; return v.map(x => x / s); };
/* a call that hangs is given up early and made once more: without its vectors a question is found by its words alone */
export const embed = (texts, key, fetcher = fetch) => embed1(texts, key, fetcher, EMBED_MS / 2).catch(e => { if (/engine-(401|402|differs)/.test(e && e.message)) throw e; return embed1(texts, key, fetcher, EMBED_MS); });
async function embed1(texts, key, fetcher, ms) {
  const ix = loadIndex(), up = await fetcher(OR + "embeddings", { method: "POST", headers: head(key), body: JSON.stringify({ model: EMBED_MODEL, input: [ix.meta.check.text, ...texts.map(t => t.slice(0, 1200))], encoding_format: "float" }), signal: AbortSignal.timeout(ms) });
  if (!up.ok) throw new Error("engine-" + up.status); const d = ((await up.json()).data || []).slice().sort((a, b) => a.index - b.index), dim = ix.meta.dim; if (d.length !== texts.length + 1) throw new Error("bad-reply");
  const V = d.map(x => unit(x.embedding, dim)), w = unit(ix.meta.check.vec, dim); let same = 0; for (let i = 0; i < dim; i++) same += V[0][i] * w[i]; if (same < CHECK_MIN) throw new Error("engine-differs");
  return V.slice(1);
}

/* ---------- D. join ---------- */
/* lists of ids, best first, each with its weight -> [[id, score]] */
export function fuse(lists, k = NEAR) { const m = new Map(); for (const [list, w] of lists) list.forEach((id, i) => m.set(id, (m.get(id) || 0) + w / (k + i))); return [...m].sort((a, b) => b[1] - a[1]); }
const cut = x => Math.round(x * 1e4) / 1e4;
/* everything that is looked for, for one set of wordings: [{ text, vec (or null), w, h: weight for the passages }]; first = lists of numbers chosen from the contents.
   o.find  = texts whose very words are looked for in the passages, in every script and form, also inside compounds (api/_text.js)
   o.named = the works of a scripture or commentator that the question names: its passages come forward; o.near: only those that are near to the question by themselves (the first passages)
   o.more  = [ids, weight]: the list that was read a second time (api/_rank.js) */
const NEARN = 60;
const CITES = .6;
const FIND = .5, FIND_B = .3;   /* how much a list of words counts beside a list by meaning: measured on the learning questions */
export function gather(W, first, from, n = {}, o = {}) {
  const out = {}, find = (o.find || []).filter(Boolean), T = find.length || o.named ? loadText() : null;
  if (from.includes("kosh")) {
    const R = W.map(x => search(x.text, x.vec, 40, o.named ? 12000 : 160)), L = R.map((r, i) => [r.hits.slice(0, 160).map(h => h[0]), W[i].h ?? 1]);
    for (const t of find) L.push([wordsIn("kosh", t, { n: 120 }).map(x => T.ids[x[0]]), FIND]);
    /* the scripture that was named speaks also where another work quotes it ("भगवत्यां यदुत ...", "[भगवती० 13/1/29]"): such passages come forward too, when they are about the question */
    if (o.named && CITES) { const C = cites(o.named, T), L8 = l => { const out = []; for (const id of l.slice(0, 1200)) if (C.ids.has(id) && C.cited(passage(id).split("\n").slice(1).join("\n")) && out.push(id) === 8) break; return out; }; R.forEach((r, i) => { if (r.hits.length) L.push([L8(r.hits.map(h => h[0])), (W[i].h ?? 1) * CITES]); }); }
    if (o.named) { const of = workOf(T), its = l => (o.near ? l.slice(0, NEARN) : l).filter(id => o.named.works.has(of.get(id))).slice(0, 15); R.forEach((r, i) => { if (r.hits.length) L.push([its(r.hits.map(h => h[0])), W[i].h ?? 1]); }); for (const t of find) L.push([its(wordsIn("kosh", t, { n: 4000 }).map(x => T.ids[x[0]])), FIND]); }
    if (o.more) L.push(o.more);
    out.subs = fuse([...first.map(l => [l, 1]), ...R.map((r, i) => [r.subs.map(s => s[0]), W[i].w])]).slice(0, n.subs || 24).map(([k, s]) => [k, cut(s)]);
    out.hits = fuse(L).slice(0, n.hits || 60).map(([k, s]) => [k, cut(s)]);
    if (!out.hits.length) delete out.hits; else if (n.kin) family(out, n.kin);
  }
  const V = W.filter(x => x.vec), vol = from.includes("kal") ? [] : from.filter(x => VOL.test(x) && KAL.test(x)).map(x => x.slice(1));
  if (V.length && (from.includes("kal") || vol.length)) try {
    const ix = loadIndex("_kal-vectors"), R = V.map(x => nearestPieces(x.vec, ix, 1e9, vol)), best = new Map(); R.forEach(r => r.forEach(([i, s]) => best.set(i, Math.max(best.get(i) || 0, s))));
    out.kal = fuse([...R.map(r => [r.slice(0, 60).map(x => x[0]), 1]), ...find.map(t => [wordsIn("kal", t, { n: 60, ok: i => best.has(i) }).map(x => x[0]), FIND_B])]).slice(0, n.kal || 40).map(([i]) => [i, best.get(i)]);
  } catch (e) { /* its word search on the page works alone */ }
  const ids = from.filter(x => !["kosh", "kal"].includes(x) && !KAL.test(x) || x === "K13");
  if (V.length && ids.length) try {
    const B = loadBooks(), open = openBooks(B.books).filter(x => ids.includes(x));
    if (open.length) {
      const R = V.map(x => scoreBooks(x.text, x.vec, open)), near = i => Math.max(...R.map(r => r.near[i])), ok = i => !!B.pieces[i] && open.includes(B.pieces[i][0]);
      const order = fuse([...R.map(r => [r.order.slice(0, 80), 1]), ...find.map(t => [wordsIn("books", t, { n: 80, ok }).map(x => x[0]), FIND_B])]).map(x => x[0]), w = settings().books, take = [], max = n.letters || w.letters; let size = 0;
      const add = i => { const p = B.pieces[i]; if (!p || take.includes(i) || size + p[3].length > max) return; size += p[3].length; take.push(i); };
      order.slice(0, 6).forEach(add);   /* the best pieces, then what stands directly beside the first three in the same chapter */
      order.slice(0, 3).forEach(i => [i + 1, i - 1].forEach(j => { const p = B.pieces[j], o = B.pieces[i]; if (p && p[0] === o[0] && p[2].split(" · ")[0] === o[2].split(" · ")[0]) add(j); }));
      order.slice(6, 40).forEach(i => { if (take.length < (n.send || w.send)) add(i); });
      const best = take.length ? Math.max(...order.slice(0, 10).map(near)) : 0;
      out.books = { near: Math.round(best * 1000) / 1000, enough: best >= w.near, books: Object.fromEntries([...new Set(take.map(i => B.pieces[i][0]))].map(x => [x, B.books[x]])), pieces: take.map(i => B.pieces[i]) };
    }
  } catch (e) { console.warn("[Kosh] mind, books: " + (e && e.message)); }
  return out;
}
/* THE ROOT TEXT BESIDE ITS COMMENTARY: a passage found is joined by the passage that gives another layer of the same place (the same work, chapter and verse), when the Kosh has one */
function family(out, max) {
  const L = out.hits.map(h => h[0]), R = new Map(out.hits), put = new Map(), moved = new Set(); let n = 0;
  for (const id of L.slice(0, 12)) for (const k of kin(id)) { if (n >= max || moved.has(k) || L.slice(0, 12).includes(k)) continue; moved.add(k); n++; (put.get(id) || put.set(id, []).get(id)).push(k); break; }
  if (n) out.hits = out.hits.filter(h => !moved.has(h[0])).flatMap(h => [h, ...(put.get(h[0]) || []).map(k => [k, R.get(k) || 0])]); out.kin = [...moved];
}
/* one plan from two readings. "It is no question" or "outside" holds only when both say so; an insult when one does */
export function agree(L) {
  if (L.length < 2) return L[0] || null; const [a, b] = L, bad = x => x.outside || x.talk || x.unclear || x.again, p = { ...(bad(a) && !bad(b) ? b : a) }, o = p.asked === a.asked ? b : a;
  if (a.respect === "decline" || b.respect === "decline") p.respect = "decline"; if (p.asks && !o.asks) delete p.asks; if (!p.parts && o.parts && o.parts.every(x => x.sub)) p.parts = o.parts; if (!p.works && o.works) p.works = o.works; if (!p.persons && o.persons) p.persons = o.persons;
  return p;
}
/* the whole of it. from = the sources of the page that asks; subs = numbers the reader named, which stay first.
   onFirst(x) is called once, after about a second, with the passages nearest to the question as it was typed: the page shows them while the question is still being read.
   anyway = the reader was told that this is outside the books, and wants it looked for all the same */
const FIRST_MS = 350, SOON = 200;
const wait = (ms, x = null) => new Promise(r => setTimeout(r, ms, x));
export async function mind({ q, talk = "", from = ["kosh"], missing = "", key, model, spare = "", fetcher = fetch, onFirst = null, anyway = false }) {
  const t0 = Date.now(), T = {}, mark = k => { T[k] = Date.now() - t0; }; let status = 0;
  /* the second search of a question: the answering engine has said, in the words of the scriptures, which passage was lacking. No thinking step */
  if (missing) { let V; try { V = await embed([missing, missing + " " + q], key, fetcher); } catch (e) { return { ok: false, why: "vectors" }; } const out = { ok: true, ...gather([{ text: missing, vec: V[0], w: 1 }, { text: missing + " " + q, vec: V[1], w: 1 }], [[]], from, { kin: 3 }, { find: [missing], named: named(q) }) }; mark("all"); return { ...out, ms: T }; }
  /* TWO READINGS of the same message at the same time: one alone sometimes fixes on the wrong subject, or comes back broken. What both find rises; the first alone goes on when the other is late */
  const plans = [], halt = {}, off = new AbortController(), go = (u, o) => fetcher(u, { ...o, signal: AbortSignal.any([o.signal, off.signal]) }); let first = null;
  const read = (n, m, also) => think(q, talk, from, key, m, go, also).catch(() => null).then(r => { if (r && r.plan) { plans[n] = r.plan; if (!first) first = Date.now(); } else if (r && r.status) status = r.status; return !!(r && r.plan); });
  const A = Promise.all([read(0, model, "").then(ok => ok || !spare || Date.now() - t0 > 6000 || status === 401 || off.signal.aborted ? ok : read(0, spare, "")), read(1, model, SECOND)]);
  const late = new Promise(r => { halt.t = setInterval(() => { if (first && Date.now() - first > LATER) r(); }, 100); });
  /* meanwhile: the question as it was typed, and, when Hindi or Gujarati was typed in Latin letters, in its own letters */
  let own = "", about = null; try { own = inOwnLetters(q); about = named(q); } catch (e) { console.warn("[Kosh] mind, words: " + (e && e.message)); }
  const [v0, v1] = await embed(own ? [q, own] : [q], key, fetcher).catch(e => { console.warn("[Kosh] mind, vectors: " + (e && e.message)); return []; }); mark("question");
  let g = { outside: false }, quick = null, again = null;
  if (v0 && !talk && !anyway) { try { g = gate(v0, closest(v0)); } catch (e) { console.warn("[Kosh] gate: " + (e && e.message)); } if (g.outside) { clearInterval(halt.t); off.abort(); mark("all"); return { ok: true, plan: { asked: q, subs: [], lines: [], terms: [], lang: "", outside: true }, gate: g.score, ms: T }; } }
  const Q = own ? [{ text: own, vec: v1 || null, w: 1 }, { text: q, vec: v0 || null, w: .5, h: .5 }] : [{ text: q, vec: v0 || null, w: 1 }];
  try { quick = gather(Q, [[]], from, { subs: 6, kal: 6, letters: 5000, send: 5 }, { find: [own || q], named: about, near: true }); mark("first"); } catch (e) { console.warn("[Kosh] mind, first: " + (e && e.message)); }
  /* a passage of the scripture that was named, in which no other word of the question stands, does not go first */
  if (quick && quick.hits && about) try {
    const T2 = loadText(), near = quick.hits.slice(0, 12).map(h => h[0]); let best = null, lift = 0;   /* the word that marks what is asked: many of the nearest passages have it, few of the others */
    for (const w of String(own || q).split(/[\s?!।,.]+/)) { if (w.length < 3 || named(w + " sutra")) continue; const has = new Set(wordsIn("kosh", w, { n: 6000 }).map(x => T2.ids[x[0]])), n = near.filter(id => has.has(id)).length; if (n > 1 && n / (has.size + 20) > lift) { lift = n / (has.size + 20); best = has; } }
    if (best) quick.hits.sort((a, b) => best.has(b[0]) - best.has(a[0]));
  } catch (e) { /* as it was */ }
  if (quick && quick.hits) { const ids = quick.hits.map(h => h[0]), want = wanted(own || q); again = second(own && talk ? own : q, ids.map(id => [id, look(id, want)]), key, { ms: 9000, fetcher: go }).then(S => S && (mark("second"), { ids: joined(ids, S), top: Math.max(...S.values()) })).catch(() => null); }
  if (onFirst && quick && !talk) Promise.race([again || null, wait(Math.max(0, FIRST_MS - (Date.now() - t0 - T.question)))]).then(r => { const f = { ...quick }; if (f.hits) f.hits = (r ? r.ids : f.hits.map(h => h[0])).slice(0, 6).map(id => [id, 0]); return onFirst({ ...f, near: v0 ? closest(v0) : 0, second: r ? cut(r.top) : undefined }); }).catch(() => {});
  await Promise.race([A, late]); clearInterval(halt.t); mark("think");
  const L2 = plans.filter(Boolean), plan = agree(L2); if (!plan && (status === 401 || status === 402)) { off.abort(); return { ok: false, status }; } if (plan && anyway) delete plan.outside;
  if (plan && (plan.outside || plan.talk || plan.unclear || plan.respect === "decline")) { off.abort(); return { ok: true, plan, ms: T }; }
  const W = Q.map(x => ({ ...x, w: own ? 1 : x.w, h: 1 })), more = [], P = plan && plan.parts || [];
  L2.forEach(p => { if (p.asked && p.asked !== q) more.push([p.asked, 1]); if (p.lines.length) more.push([p.lines.join(" "), .7]); if (p.terms.length) more.push([p.terms.join(" ") + " " + p.asked, .7]); });
  const texts = more.map(x => x[0]).concat(P.map(p => p.name + ". " + p.line)); let V = [];
  if (texts.length) { try { V = await embed(texts, key, fetcher); } catch (e) { console.warn("[Kosh] mind, vectors: " + (e && e.message)); } }
  more.forEach(([text, w], i) => W.push({ text, vec: V[i] || null, w })); mark("vectors");
  const r2 = again && await Promise.race([again, wait(SOON)]); off.abort();   /* what is not there by now is not waited for */
  const find = [own || q, L2.map(p => p.terms.join(" ")).join(" "), L2.map(p => p.lines.join(" ")).join(" ")], out = { ok: true, plan, ...gather(W, L2.map(p => p.subs), from, { kin: 6 }, { find, named: about || (plan && named(plan.asked)), more: r2 ? [r2.ids.slice(0, 40), 1] : null }) };
  if (about) out.named = about.label;
  if (P.length) out.parts = P.map((p, i) => gather([{ text: texts[more.length + i], vec: V[more.length + i] || null, w: 1 }], [p.sub ? [p.sub] : []], from, { subs: 3, hits: 10, kal: 8, letters: 3500, send: 4 }, { find: [p.name + " " + p.line] }));
  mark("all"); out.ms = T; return out;
}
