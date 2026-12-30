/* v44.16 hybrid search: the MEANING leg. Used only by api/chat.js (kind: "search"); a file whose name begins with _ is not a route.
   The question is turned into a vector by EMBED_MODEL (one tiny OpenRouter call) and compared here with the vectors of the
   Kosh, made once by _source/hybrid-search (api/_kosh-vectors.json + .bin; numbers only, no text). It finds WHERE to look:
   it returns sub-subject numbers and passage places, never any text, so it cannot add a word to an answer. The passages
   themselves are always read from the Kosh data by the page, and every proof is still checked there word for word.
   If the file is missing, or the engine's vectors do not match the stored ones (the check sentence below), ok:false is
   returned and the page goes on with the word search alone. */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
/* rows: [number, place]; place -1 = a text describing the sub-subject, 0 and up = its passage of that place */
export function nearest(q, ix, nSubs = 20, nHits = 30) {
  const { meta, vec, len } = ix, dim = meta.dim, subs = new Map(), hits = new Map();
  for (let r = 0; r < meta.rows.length; r++) {
    let s = 0; for (let d = 0, o = r * dim; d < dim; d++) s += q[d] * vec[o + d];
    s /= len[r];
    const no = meta.nos[meta.rows[r][0]], i = meta.rows[r][1], m = i < 0 ? subs : hits, k = i < 0 ? no : no + "#" + i;
    if (!(m.get(k) >= s)) m.set(k, s);
  }
  const top = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, s]) => [k, Math.round(s * 1000) / 1000]);
  return { subs: top(subs, nSubs), hits: top(hits, nHits) };
}
export async function meaningSearch(text, key, fetcher = fetch) {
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
  const q = unit(d[1].embedding, ix.meta.dim), out = { ok: true, ...nearest(q, ix) };
  try { out.kal = nearest(q, loadIndex("_kal-vectors"), 0, 40).hits.map(([k, s]) => [+k.split("#")[1], s]); } catch (e) { /* no Kalanidhan index: its word search works alone */ }
  return out;
}
