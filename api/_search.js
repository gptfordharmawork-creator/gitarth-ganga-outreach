/* v44.18 HYBRID SEARCH, the server's part. Used only by api/chat.js (kind: "search"); a file whose name begins with _ is not a route.
   Two kinds of evidence are joined for every sub-subject:
     MEANING - the question becomes a vector (EMBED_MODEL, one tiny OpenRouter call) and is compared with the stored vectors;
     WORDS   - the question's words, read alike in every script (_words.js), are looked up in the word index (BM25).
   Each has several LISTS (the sub-subject's names, the plain meaning of each passage, the questions a passage answers, everyday
   questions ...). How much each list counts is not written here: api/_rag.json holds the weights, LEARNED from the training
   questions by _source/hybrid-search/learn.py. The question itself is never stored.
   It finds WHERE to look: it returns sub-subject numbers and passage places, never any text, so it cannot add a word to an answer.
   The passages are always read from the Kosh data by the page, and every proof is still checked there word for word.
   If a file is missing, or the engine's vectors do not match the stored ones (the check sentence), ok:false goes back with the
   word search's result alone where there is one. server.py does the same for the local site. */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { words, hash } from "./_words.js";

export const EMBED_MODEL = "baai/bge-m3";   // must be the model the vectors were made with
const OR_EMBED = "https://openrouter.ai/api/v1/embeddings";
export const MAX_QUERY = 1200;
const CHECK_MIN = 0.97;
const DIR = dirname(fileURLToPath(import.meta.url));

let IDX = {};
/* name: "_kosh-vectors" or, since v44.17, "_kal-vectors" (the pieces of Aagam Kalanidhan, a separate source that is never mixed with the Kosh) */
export function loadIndex(name = "_kosh-vectors", dir = DIR) {
  if (IDX[name]) return IDX[name];
  const meta = JSON.parse(readFileSync(join(dir, name + ".json"), "utf8"));
  const buf = readFileSync(join(dir, name + ".bin"));
  const vec = new Int8Array(buf.buffer, buf.byteOffset, buf.length);
  if (meta.model !== EMBED_MODEL || vec.length !== meta.rows.length * meta.dim) throw new Error("vector file does not match");
  /* the length of every stored vector, so that the comparison is a true cosine */
  const len = new Float32Array(meta.rows.length);
  for (let r = 0; r < len.length; r++) { let s = 0; for (let d = 0, o = r * meta.dim; d < meta.dim; d++) s += vec[o + d] * vec[o + d]; len[r] = Math.sqrt(s) || 1; }
  return (IDX[name] = { meta, vec, len });
}
function unit(a, dim) {
  const v = Float32Array.from(a.slice(0, dim)); let s = 0;
  for (const x of v) s += x * x; s = Math.sqrt(s) || 1;
  return v.map(x => x / s);
}
/* ---------- the learned settings and the word index ---------- */
let RAG = null, WORDS = {};
export function settings(dir = DIR) { return RAG || (RAG = JSON.parse(readFileSync(join(dir, "_rag.json"), "utf8"))); }
export function loadWords(dir = DIR, name = "_kosh-words") {
  if (WORDS[name]) return WORDS[name];
  const meta = JSON.parse(readFileSync(join(dir, name + ".json"), "utf8")), b = readFileSync(join(dir, name + ".bin")), buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), L = {};
  for (const f in meta.lists) {
    const x = meta.lists[f];
    L[f] = { keys: new Uint32Array(buf, x.k, x.n), start: new Uint32Array(buf, x.s, x.n + 1), sub: new Uint16Array(buf, x.sub, x.p), cnt: new Uint8Array(buf, x.cnt, x.p), len: x.len, avg: x.len.reduce((p, q) => p + q, 0) / x.len.length };
  }
  return (WORDS[name] = { nos: meta.nos, L });
}
/* BM25 of every sub-subject in one list. A word that stands in most sub-subjects weighs almost nothing by itself. */
export function wordScores(text, list, W, bm) {
  const x = W.L[list], N = W.nos.length, out = new Float32Array(N);
  for (const t of new Set(words(text))) {
    const h = hash(t); let lo = 0, hi = x.keys.length - 1, at = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (x.keys[m] === h) { at = m; break; } if (x.keys[m] < h) lo = m + 1; else hi = m - 1; }
    if (at < 0) continue;
    const a = x.start[at], b = x.start[at + 1], idf = Math.log(1 + (N - (b - a) + 0.5) / (b - a + 0.5));
    for (let i = a; i < b; i++) { const c = x.cnt[i], s = x.sub[i]; out[s] += idf * c * (bm.k + 1) / (c + bm.k * (1 - bm.b + bm.b * x.len[s] / x.avg)); }
  }
  return out;
}
/* best score of every sub-subject and of every passage in each meaning list. rows: [sub-subject, place, list]; place -1 = the whole sub-subject */
function meaningScores(q, ix) {
  const { meta, vec, len } = ix, dim = meta.dim, n = meta.nos.length, L = meta.lists.map(() => new Float32Array(n).fill(-1)), pass = new Map();
  for (let r = 0; r < meta.rows.length; r++) {
    const [no, place, list] = meta.rows[r]; let s = 0;
    for (let d = 0, o = r * dim; d < dim; d++) s += q[d] * vec[o + d];
    s /= len[r];
    if (s > L[list][no]) L[list][no] = s;
    if (place >= 0) { const k = no * 4096 + place; let p = pass.get(k); if (!p) pass.set(k, p = new Float32Array(meta.lists.length).fill(-1)); if (s > p[list]) p[list] = s; }
  }
  return { L, pass };
}
const round = x => Math.round(x * 1000) / 1000;
/* both kinds joined. q = the question's vector, or null when the engine did not answer (then words alone) */
export function search(text, q, nSubs = 20, nHits = 30, dir = DIR) {
  const R = settings(dir), W = loadWords(dir), N = W.nos.length, total = new Float32Array(N), at = new Map(W.nos.map((n, i) => [n, i])), ix = q ? loadIndex("_kosh-vectors", dir) : null, w = q ? R.weights : R.weightsWordsOnly;
  for (const f in w.words) { if (!w.words[f]) continue; const s = wordScores(text, f, W, R.bm25), m = Math.max(...s); if (m > 0) for (let i = 0; i < N; i++) total[i] += w.words[f] * s[i] / m; }
  const within = {}; let hits = [], M = null;
  if (q) {
    M = meaningScores(q, ix);
    ix.meta.lists.forEach((name, l) => { const g = w.meaning[name] || 0, m = Math.max(...M.L[l]); if (g) ix.meta.nos.forEach((no, i) => { total[at.get(no)] += g * (M.L[l][i] - m) * R.scale; }); });
    const g = ix.meta.lists.map(n => R.passage[n] || 0), best = Math.max(...total);
    for (const [k, p] of M.pass) { const no = ix.meta.nos[Math.floor(k / 4096)]; let s = R.passage.sub * (total[at.get(no)] - best); for (let l = 0; l < g.length; l++) if (g[l]) s += g[l] * p[l] * R.scale; hits.push([no + "#" + k % 4096, s]); }
    hits.sort((a, b) => b[1] - a[1]);
    for (const [k] of hits) { const [no, i] = k.split("#"); (within[no] ??= []).length < R.passage.perSub && within[no].push(+i); }
    hits = hits.slice(0, nHits).map(([k, s]) => [k, round(s)]);
  }
  const subs = [...total].map((s, i) => [W.nos[i], s]).sort((a, b) => b[1] - a[1]).slice(0, nSubs).map(([k, s]) => [k, round(s)]);
  return { subs, hits, within: Object.fromEntries(subs.filter(([no]) => within[no]).map(([no]) => [no, within[no]])) };
}
/* the pieces of a separate source nearest in meaning: [[place, cosine]] */
/* only = the books of Volume 1 a page is limited to (v44.31), as their numbers ("002", "FC"); none = all of them */
export function nearestPieces(q, ix, n, only = []) {
  const { meta, vec, len } = ix, out = [];
  for (let r = 0; r < meta.rows.length; r++) { if (only.length && !only.includes(meta.nos[meta.rows[r][0]])) continue; let s = 0; for (let d = 0, o = r * meta.dim; d < meta.dim; d++) s += q[d] * vec[o + d]; out.push([meta.rows[r][1], round(s / len[r])]); }
  return out.sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, n);
}
/* ---------- v44.20: the institute's other books (api/_books.json, built by _source/hybrid-search/books.py) ----------
   Their text stays on the server. A piece is given out only when its book is OPEN: from the day in "opens" (Indian time), or when the owner names the
   book in the Vercel setting BOOKS_OPEN ("M2,M5" or "all"); BOOKS_CLOSED does the opposite and is the stronger. */
let BOOKS = null;
export function loadBooks(dir = DIR) { return BOOKS || (BOOKS = JSON.parse(readFileSync(join(dir, "_books.json"), "utf8"))); }
export function openBooks(books, now = Date.now(), env = process.env) {
  const names = k => String(env[k] || "").split(/[\s,]+/).filter(Boolean), yes = names("BOOKS_OPEN"), no = names("BOOKS_CLOSED"), has = (L, id) => L.includes("all") || L.includes(id);
  return Object.keys(books).filter(id => !has(no, id) && (has(yes, id) || (/^\d{4}-\d\d-\d\d$/.test(books[id].opens) && now >= Date.parse(books[id].opens + "T00:00:00+05:30"))));
}
/* every piece of the open books, scored like the sub-subjects of the Kosh: words + meaning, with the learned weights in _rag.json (books) */
export function scoreBooks(text, q, open, dir = DIR, w = settings(dir).books) {
  const B = loadBooks(dir), n = B.pieces.length, total = new Float32Array(n), near = new Float32Array(n).fill(-1), ok = B.pieces.map(p => open.includes(p[0]));
  const W = loadWords(dir, "_book-words"), top = a => { let m = -1; for (let i = 0; i < n; i++) if (ok[i] && a[i] > m) m = a[i]; return m; };
  for (const f in w.words) { if (!w.words[f]) continue; const s = wordScores(text, f, W, settings(dir).bm25), at = new Float32Array(n); W.nos.forEach((k, i) => { at[+k.slice(2)] = s[i]; }); const m = top(at); if (m > 0) for (let i = 0; i < n; i++) total[i] += w.words[f] * at[i] / m; }
  const ix = loadIndex("_book-vectors", dir), dim = ix.meta.dim, L = ix.meta.lists.map(() => new Float32Array(n).fill(-1));
  ix.meta.rows.forEach(([, i, l], r) => { if (!ok[i]) return; let s = 0; for (let d = 0, o = r * dim; d < dim; d++) s += q[d] * ix.vec[o + d]; s /= ix.len[r]; L[l][i] = s; if (s > near[i]) near[i] = s; });
  ix.meta.lists.forEach((name, l) => { const g = w.meaning[name] || 0, m = top(L[l]); if (g) for (let i = 0; i < n; i++) total[i] += g * (L[l][i] - m) * settings(dir).scale; });
  return { order: [...total.keys()].filter(i => ok[i]).sort((a, b) => total[b] - total[a] || a - b), near };
}
/* v44.23: `only` = the books of the product that asks (products.js, "ask"). near = the nearest piece, enough = near enough to be worth a call: the page decides,
   because a reader who asks inside ONE product wants that product to look in any case. */
export function searchBooks(text, q, only, dir = DIR) {
  const B = loadBooks(dir), open = openBooks(B.books).filter(id => only.includes(id)); if (!open.length) return null;
  const w = settings(dir).books, { order, near } = scoreBooks(text, q, open, dir), best = order.length ? Math.max(...order.slice(0, 10).map(i => near[i])) : 0;
  /* the best pieces, then what stands directly beside the first three in the same chapter */
  const out = []; let size = 0;
  const add = i => { const p = B.pieces[i]; if (!p || out.includes(i) || size + p[3].length > w.letters) return; size += p[3].length; out.push(i); };
  order.slice(0, 6).forEach(add);
  order.slice(0, 3).forEach(i => [i + 1, i - 1].forEach(j => { const p = B.pieces[j], o = B.pieces[i]; if (p && p[0] === o[0] && p[2].split(" · ")[0] === o[2].split(" · ")[0]) add(j); }));
  order.slice(6, 30).forEach(i => { if (out.length < w.send) add(i); });
  return { near: round(best), enough: best >= w.near, books: Object.fromEntries([...new Set(out.map(i => B.pieces[i][0]))].map(id => [id, B.books[id]])), pieces: out.map(i => B.pieces[i]) };
}
/* v44.47 (gg-desk.js): what a book holds: its own chapter headings in their order, [heading, page, pieces]; or, with `head`, the pieces under one of them:
   all, or, when that is more than one answer can read, some of them spread evenly from its beginning to its end (`of` = how many it has). No engine. The same in server.py */
export const topOf = h => String(h || "").split(" · ")[0].trim();
export function contents(id, head = "", dir = DIR, letters = 14000) {
  const B = loadBooks(dir); if (!openBooks(B.books).includes(id)) return { ok: false }; const P = B.pieces.filter(p => p[0] === id);
  if (head) { const H = P.filter(p => topOf(p[2]) === head), size = H.reduce((n, p) => n + p[3].length, 0), k = size > letters ? Math.max(1, Math.floor(H.length * letters / size * .9)) : H.length; let n = 0;
    return { ok: true, book: B.books[id], of: H.length, pieces: Array.from({ length: k }, (_, i) => H[Math.floor(i * H.length / k)]).filter(p => (n += p[3].length) <= letters * 1.2) }; }
  const M = new Map(); for (const p of P) { const t = topOf(p[2]); if (!t) continue; if (!M.has(t)) M.set(t, [t, p[1], 0]); M.get(t)[2]++; } return { ok: true, book: B.books[id], contents: [...M.values()].slice(0, 400) };
}
/* v44.23: which separate sources a page asks for, from its request: "kal" and book names. The Ask page of the Kosh asks for none, so nothing but the Kosh is looked into there. */
/* v44.31: one book of Aagam Kalanidhan, Volume 1, by itself: K001 ... K012, KFC (K13 is another book) */
const KAL = /^K(\d{3}|FC)$/;
export const askedFor = x => Array.isArray(x) ? x.slice(0, 20).map(String).filter(id => /^[A-Za-z0-9]{1,6}$/.test(id)) : [];
/* the whole search. When the engine cannot be used, the word search alone answers (mode "words", why = the reason) */
export async function hybridSearch(text, key, from = [], fetcher = fetch) {
  let out; try { out = await meaningSearch(text, key, from, fetcher); } catch (e) { out = { ok: false, why: "unreachable" }; }
  if (out.ok) return { ...out, mode: "both" };
  try { return { ok: true, mode: "words", why: out.why, ...search(text, null) }; } catch (e) { return out; }
}
async function meaningSearch(text, key, from, fetcher) {
  let ix; try { ix = loadIndex(); } catch (e) { return { ok: false, why: "no-index" }; }
  const up = await fetcher(OR_EMBED, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key, "HTTP-Referer": "https://gitarthganga.com", "X-Title": "Gitarth Ganga - Arya Yug Vishay Kosh" },
    body: JSON.stringify({ model: EMBED_MODEL, input: [ix.meta.check.text, text], encoding_format: "float" }),
    signal: AbortSignal.timeout(8000)
  });
  if (!up.ok) return { ok: false, why: "engine-" + up.status };
  const j = await up.json(), d = (j.data || []).slice().sort((a, b) => a.index - b.index);
  if (d.length !== 2 || !Array.isArray(d[1].embedding) || d[1].embedding.length < ix.meta.dim) return { ok: false, why: "bad-reply" };
  const c = unit(d[0].embedding, ix.meta.dim), w = unit(ix.meta.check.vec, ix.meta.dim);
  let same = 0; for (let i = 0; i < c.length; i++) same += c[i] * w[i];
  if (same < CHECK_MIN) return { ok: false, why: "engine-differs" };
  const q = unit(d[1].embedding, ix.meta.dim), out = { ok: true, ...search(text, q) };
  const vol = from.includes("kal") ? [] : from.filter(id => KAL.test(id)).map(id => id.slice(1));
  if (from.includes("kal") || vol.length) try { out.kal = nearestPieces(q, loadIndex("_kal-vectors"), 40, vol); } catch (e) { /* no Kalanidhan index: its word search works alone */ }
  if (from.some(id => id !== "kal" && !KAL.test(id))) try { const b = searchBooks(text, q, from); if (b) out.books = b; } catch (e) { console.warn("books: " + (e && e.message)); }
  return out;
}
