// The word lists' scores for a set of questions, by the site's own code:  node wordscores.mjs <questions.jsonl> <out.json>
import fs from 'fs'; import { loadWords, wordScores } from '../../api/_search.js';
const W = loadWords(), bm = { k: 1.2, b: 0.6 }, Q = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).q), out = {};
for (const f in W.L) out[f] = Q.map(q => [...wordScores(q, f, W, bm)].map(x => +x.toFixed(3)));
fs.writeFileSync(process.argv[3], JSON.stringify({ nos: W.nos, bm, scores: out }));
