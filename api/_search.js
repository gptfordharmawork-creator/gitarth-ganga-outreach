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
let RAG = null, WORDS = null;
export function settings(dir = DIR) { return RAG || (RAG = JSON.parse(readFileSync(join(dir, "_rag.json"), "utf8"))); }
export function loadWords(dir = DIR) {
  if (WORDS) return WORDS;
  const meta = JSON.parse(readFileSync(join(dir, "_kosh-words.json"), "utf8")), b = readFileSync(join(dir, "_kosh-words.bin")), buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), L = {};
  for (const f in meta.lists) {
    const x = meta.lists[f];
    L[f] = { keys: new Uint32Array(buf, x.k, x.n), start: new Uint32Array(buf, x.s, x.n + 1), sub: new Uint16Array(buf, x.sub, x.p), cnt: new Uint8Array(buf, x.cnt, x.p), len: x.len, avg: x.len.reduce((p, q) => p + q, 0) / x.len.length };
  }
  return (WORDS = { nos: meta.nos, L });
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
export function nearestPieces(q, ix, n) {
  const { meta, vec, len } = ix, out = [];
  for (let r = 0; r < meta.rows.length; r++) { let s = 0; for (let d = 0, o = r * meta.dim; d < meta.dim; d++) s += q[d] * vec[o + d]; out.push([meta.rows[r][1], round(s / len[r])]); }
  return out.sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, n);
}
/* the whole search. When the engine cannot be used, the word search alone answers (mode "words", why = the reason) */
export async function hybridSearch(text, key, fetcher = fetch) {
  let out; try { out = await meaningSearch(text, key, fetcher); } catch (e) { out = { ok: false, why: "unreachable" }; }
  if (out.ok) return { ...out, mode: "both" };
  try { return { ok: true, mode: "words", why: out.why, ...search(text, null) }; } catch (e) { return out; }
}
async function meaningSearch(text, key, fetcher) {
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
  try { out.kal = nearestPieces(q, loadIndex("_kal-vectors"), 40); } catch (e) { /* no Kalanidhan index: its word search works alone */ }
  return out;
}
