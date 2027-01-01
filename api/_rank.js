/* v44.49 A SECOND LOOK, used by api/_mind.js. Two things that need no writing engine:
     gate()   is the message about what these books can hold at all? One number, from the same vector the search uses, so it costs nothing and is always the same for the same words.
              api/_gate.json is LEARNED (_source/hybrid-search/gate.py); nothing in it is a word or a subject. It only says "outside" when it is far on the other side; the reader can still ask on.
     second() the passages found are read again by a re-ranking engine: question and passage TOGETHER, which the vectors (made apart from each other) cannot do. Its order is joined with the
              order of the search, never put in its place. It has a short time limit: when it is late or fails, the order of the search stands, as before.
   It decides only in which order the passages go to the answering engine. It gives out places, never text. */
import { readFileSync, openSync, readSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadIndex } from "./_search.js";
import { loadText, forms } from "./_text.js";
import { tokens, stem } from "./_skt.js";
const DIR = dirname(fileURLToPath(import.meta.url)), URL_ = "https://openrouter.ai/api/v1/rerank";
export const RERANK_MODEL = "nvidia/nemotron-3.5-rerank-8b";   /* of six that were measured on the learning questions the only one that helps in all the languages of the books */
const LOOK = 900, AT_ONCE = 30;
let G = null, F = null;
/* how near the nearest passage of the Kosh is (a cosine) */
export function closest(v) { const { meta, vec, len } = loadIndex(), dim = meta.dim; let m = -1; for (let r = 0, o = 0; r < len.length; r++, o += dim) { let s = 0; for (let d = 0; d < dim; d++) s += v[d] * vec[o + d]; s /= len[r]; if (s > m) m = s; } return m; }

export function gate(v, near, dir = DIR) {
  if (!v) return { outside: false }; if (!G) { const j = JSON.parse(readFileSync(join(dir, "_gate.json"), "utf8")), b = Buffer.from(j.w, "base64"); G = { ...j, w: new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }; }
  let s = 0; for (let i = 0; i < G.w.length; i++) s += G.w[i] * v[i]; s = s * G.scale + G.b;
  return { outside: s > G.sure || (s > G.out && near < G.near), score: Math.round(s * 100) / 100 };
}
/* the stored text of a passage of the Kosh: its address, then its words. Read from the file piece by piece, so it takes no memory */
export function passage(id, dir = DIR) {
  if (!F) { const T = loadText(dir), L = T.raw.koshAt.split(" ").map(Number), at = new Map(); let p = 0; T.ids.forEach((k, i) => { at.set(k, [p, L[i]]); p += L[i]; }); F = { at, fd: openSync(join(dir, "_kosh-text.bin"), "r") }; }
  const x = F.at.get(id); if (!x) return ""; const b = Buffer.alloc(x[1]); readSync(F.fd, b, 0, x[1], x[0]); return b.toString("utf8");
}
/* of a long passage the part in which most of the words looked for stand */
export function look(id, want, dir = DIR) {
  const t = passage(id, dir), n = t.indexOf("\n"), head = t.slice(0, n + 1), body = t.slice(n + 1); if (body.length <= LOOK * 1.3 || !want.size) return head + body.slice(0, Math.ceil(LOOK * 1.3));
  const T = loadText(dir), at = []; let p = 0; for (const w of body.split(/(\s+)/)) { if (w.trim()) for (const x of tokens(w)) { const s = want.get(stem(x, T.know)); if (s) at.push([p, s]); } p += w.length; }
  let best = 0, where = 0; for (const [a] of at) { const seen = new Set(); let sum = 0; for (const [b, s] of at) if (b >= a && b < a + LOOK && !seen.has(s)) { seen.add(s); sum += s; } if (sum > best) { best = sum; where = a; } }
  let a = Math.max(0, where - 120); const c = body.slice(0, a).search(/[।॥.?!\n][^।॥.?!\n]*$/); if (c > 0 && a - c < 160) a = c + 1; return head + body.slice(a, a + LOOK).trim();
}
/* the words of a question, in all the forms in which the texts can have them, each with its weight (rare words count more) */
export function wanted(text, dir = DIR) {
  const T = loadText(dir), X = T.sets.kosh, W = new Map(); for (const w of new Set(tokens(text))) { if (/^\d+$/.test(w)) continue; const L = forms(w, false, T); if (!L.length) continue; let n = 0; for (const [s] of L) { const a = T.at.get(s); n = Math.max(n, X.start[a + 1] - X.start[a]); } const f = Math.log(1 + X.n / (n + 1)); if (f < 1.5) continue; for (const [s, k] of L) W.set(s, Math.max(W.get(s) || 0, f * k + 1e-6 * W.size)); }
  return W;
}
/* ids in the order of the search -> Map id -> score, or null. All calls side by side */
export async function second(q, docs, key, { ms = 2200, fetcher = fetch } = {}) {
  const parts = []; for (let i = 0; i < docs.length; i += AT_ONCE) parts.push(docs.slice(i, i + AT_ONCE));
  const out = new Map(), R = await Promise.all(parts.map(async P => { try {
    const r = await fetcher(URL_, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key, "HTTP-Referer": "https://gitarthganga.com", "X-Title": "Gitarth Ganga - Arya Yug Vishay Kosh" }, body: JSON.stringify({ model: RERANK_MODEL, query: q.slice(0, 1200), documents: P.map(d => d[1]) }), signal: AbortSignal.timeout(ms) });
    if (!r.ok) return false; for (const x of (await r.json()).results || []) if (P[x.index]) out.set(P[x.index][0], +x.relevance_score || 0); return true; } catch (e) { return false; } }));
  return R.every(Boolean) && out.size ? out : null;   /* half an order would put the unread part behind the read part for no reason */
}
/* the two orders joined by rank; what was not read again keeps its place behind */
export function joined(ids, S, k = 8) { if (!S) return ids; const R = ids.filter(x => S.has(x)), L = R.slice().sort((a, b) => S.get(b) - S.get(a)), m = new Map(); L.forEach((x, i) => m.set(x, 1 / (k + i))); R.forEach((x, i) => m.set(x, m.get(x) + .5 / (k + i))); return R.sort((a, b) => m.get(b) - m.get(a)).concat(ids.filter(x => !S.has(x))); }
