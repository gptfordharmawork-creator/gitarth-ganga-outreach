// The word index: node words.mjs <lex.json> [_book-words]  ->  api/_kosh-words.json + .bin   (numbers only: a word is stored as its hash, no text)
// lex.json = { list: { "1.1": "all texts of this list", ... }, ... }, made by collect.py. Lists and their weights are named in api/_rag.json.
import fs from 'fs'; import { fileURLToPath } from 'url'; import { words, hash } from '../../api/_words.js';
const NAME = process.argv[3] || '_kosh-words', API = fileURLToPath(new URL('../../api/', import.meta.url)), F = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const nos = [...new Set(Object.values(F).flatMap(d => Object.keys(d)))].sort((a, b) => { const x = a.split('.'), y = b.split('.'); return x[0] - y[0] || x[1] - y[1]; });
const meta = { nos, lists: {} }, bufs = []; let at = 0;
const put = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = Buffer.alloc((4 - b.length % 4) % 4); const o = at; bufs.push(b, pad); at += b.length + pad.length; return o; };
for (const f in F) {
  const tf = new Map(), len = nos.map(() => 0);
  nos.forEach((n, i) => { for (const t of words(F[f][n] || '')) { len[i]++; const h = hash(t); let m = tf.get(h); if (!m) tf.set(h, m = new Map()); m.set(i, (m.get(i) || 0) + 1); } });
  const keys = [...tf.keys()].sort((a, b) => a - b), K = new Uint32Array(keys), S = new Uint32Array(keys.length + 1), sub = [], cnt = [];
  keys.forEach((k, j) => { for (const [i, c] of tf.get(k)) { sub.push(i); cnt.push(Math.min(255, c)); } S[j + 1] = sub.length; });
  meta.lists[f] = { n: keys.length, p: sub.length, k: put(K), s: put(S), sub: put(new Uint16Array(sub)), cnt: put(new Uint8Array(cnt)), len };
}
fs.writeFileSync(API + NAME + '.bin', Buffer.concat(bufs)); fs.writeFileSync(API + NAME + '.json', JSON.stringify(meta));
console.log(nos.length + ' sub-subjects, ' + Math.round(at / 1024) + ' KB', Object.entries(meta.lists).map(([k, v]) => k + ' ' + v.n).join(', '));
