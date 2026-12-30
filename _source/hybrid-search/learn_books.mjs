// How much each list of the books counts:  node learn_books.mjs <questions.json> <vectors.f32> <none.json> <none.f32>  ->  "books" in api/_rag.json
// The everyday questions (each with the piece that answers it) are cut in two by their text: one half is used to choose the weights, the other only to measure.
import fs from 'fs'; import { fileURLToPath } from 'url'; import { loadBooks, loadIndex, loadWords, wordScores, settings } from '../../api/_search.js'; import { hash } from '../../api/_words.js';
const API = fileURLToPath(new URL('../../api/', import.meta.url)), [, , qf, vf, nf, nv] = process.argv, Q = JSON.parse(fs.readFileSync(qf)), f32 = f => { const b = fs.readFileSync(f); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const V = f32(vf), None = f32(nv), B = loadBooks(), n = B.pieces.length, ix = loadIndex('_book-vectors'), W = loadWords(undefined, '_book-words'), R = settings(), dim = 1024, names = [...ix.meta.lists.map(l => 'meaning:' + l), ...Object.keys(W.L).map(l => 'words:' + l)];
const lists = (text, q) => {
  const out = ix.meta.lists.map(() => new Float32Array(n).fill(-1)); ix.meta.rows.forEach(([, i, l], r) => { let s = 0; for (let d = 0, o = r * dim; d < dim; d++) s += q[d] * ix.vec[o + d]; out[l][i] = s / ix.len[r]; });
  const near = Math.max(...out.map(a => a.reduce((x, y) => Math.max(x, y), -1))); out.forEach(a => { const m = a.reduce((x, y) => Math.max(x, y), -1); for (let i = 0; i < n; i++) a[i] = (a[i] - m) * R.scale; });
  if (text) for (const f of Object.keys(W.L)) { const s = wordScores(text, f, W, R.bm25), a = new Float32Array(n); W.nos.forEach((k, i) => { a[+k.slice(2)] = s[i]; }); const m = Math.max(...a) || 1; out.push(a.map(x => x / m)); }
  return { out, near };
};
/* only the pieces that can win are kept: the best 60 of every list and the right one */
const D = Q.map((x, k) => { const { out, near } = lists(x.q, V.subarray(k * dim, (k + 1) * dim)), keep = new Set([x.is]); out.forEach(a => [...a.keys()].sort((p, q) => a[q] - a[p]).slice(0, 60).forEach(i => keep.add(i))); const ids = [...keep]; return { ...x, half: hash(x.q) % 2, near, ids, m: out.map(a => ids.map(i => a[i])) }; });
/* a neighbour (the piece before or after in the same book) holds the same passage's context and is sent along: it counts as found for "beside" */
const rank = (d, w) => { const s = d.ids.map((_, j) => w.reduce((t, g, l) => t + g * d.m[l][j], 0)), me = s[0]; return s.filter(x => x > me).length + 1; };
const mrr = (S, w) => S.reduce((t, d) => t + 1 / rank(d, w), 0) / S.length, train = D.filter(d => d.half), test = D.filter(d => !d.half);
let w = names.map(() => 1), best = mrr(train, w);
for (let round = 0; round < 4; round++) for (let l = 0; l < w.length; l++) for (const g of [0, .1, .25, .5, .75, 1, 1.5, 2, 3, 4, 6]) { const t = w.slice(); t[l] = g; const m = mrr(train, t); if (m > best + 1e-5) { best = m; w = t; } }
const at = (S, k) => Math.round(1000 * S.filter(d => rank(d, w) <= k).length / S.length) / 10, res = S => ({ questions: S.length, first: at(S, 1), five: at(S, 5), ten: at(S, 10) });
const nn = JSON.parse(fs.readFileSync(nf)).map((_, k) => lists('', None.subarray(k * dim, (k + 1) * dim)).near).sort((a, b) => a - b), an = train.map(d => d.near).sort((a, b) => a - b);
const near = Math.round(100 * an[Math.floor(an.length * .03)]) / 100;   /* 97 of 100 answerable training questions pass */
const o = { words: {}, meaning: {} }; names.forEach((x, i) => { const [a, b] = x.split(':'); o[a][b] = w[i]; });
R.books = { ...o, near, send: 14, letters: 14000, measured: { test: res(test), byLanguage: Object.fromEntries(['en', 'gu', 'hi'].map(l => [l, res(test.filter(d => d.lang === l))])), passNear: { answerable: Math.round(100 * test.filter(d => d.near >= near).length / test.length), notInBooks: Math.round(100 * nn.filter(x => x >= near).length / nn.length) } } };
fs.writeFileSync(API + '_rag.json', JSON.stringify(R, null, 1)); console.log(JSON.stringify(R.books, null, 1), 'train', res(train));
names.forEach((x, i) => { const z = names.map((_, j) => +(i === j)); console.log('alone', x, Math.round(1000 * mrr(test, z)) / 1000); });
