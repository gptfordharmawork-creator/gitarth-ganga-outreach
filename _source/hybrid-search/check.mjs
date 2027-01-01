// IS EVERYTHING THAT IS BUILT UP TO DATE?   node check.mjs            says for each built file whether the texts behind it have changed since, and what to run
//                                          node check.mjs --record kosh|kal|books     after the vectors of that source were built again (pack.py)
// The word files are built again in memory and compared. The vectors need the language model, so for them the fingerprint (SHA-256) of their texts is kept in built-from.json.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { fileURLToPath } from 'url'; import { execFile } from 'child_process';
const H = path.dirname(fileURLToPath(import.meta.url)), R = path.join(H, '../..'), OUT = path.join(H, 'built-from.json');
const sha = L => { const h = crypto.createHash('sha256'); L.forEach(x => h.update(x).update('\0')); return h.digest('hex').slice(0, 32); }, read = f => fs.readFileSync(path.join(R, f)), dir = d => fs.readdirSync(path.join(R, d)).filter(f => /\.js$/.test(f)).sort().map(f => read(d + '/' + f));
const SRC = {
  kosh: { of: () => sha([read('kosh-data.js'), ...dir('books')]), files: 'api/_kosh-vectors.*, api/_kosh-words.*', run: 'README, "Rebuild", with vectors.py ... --reuse _kosh-vectors' },
  kal: { of: () => sha(JSON.parse(read('kalanidhan/kal-pieces.json')).pieces.map(p => JSON.stringify(p))), files: 'api/_kal-vectors.*', run: 'README, "Aagam Kalanidhan", with vectors.py ... --reuse _kal-vectors' },
  books: { of: () => sha(JSON.parse(read('api/_books.json')).pieces.map(p => JSON.stringify(p))), files: 'api/_book-vectors.*, api/_book-words.*', run: 'README, "The institute\'s other books", with vectors.py ... --reuse _book-vectors' } };
const was = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
if (process.argv[2] === '--record') { const k = process.argv[3]; was[k] = SRC[k].of(); fs.writeFileSync(OUT, JSON.stringify(was, null, 1) + '\n'); console.log('recorded: ' + k); process.exit(0); }
const say = (ok, what, run) => { console.log((ok ? 'ok     ' : 'STALE  ') + what + (ok ? '' : '   -> ' + run)); if (!ok) process.exitCode = 1; };
for (const k in SRC) say(was[k] === SRC[k].of(), SRC[k].files, SRC[k].run);
for (const [f, what] of [['text-index.mjs', 'api/_text.json, api/_text.bin, api/_kosh-text.bin'], ['all-words.mjs', 'api/_all-words.json'], ['contents.mjs', 'api/_contents.json'], ['also-names.mjs', 'kosh-also.js'], ['teacher-names.mjs', 'teacher-names.js']])
  execFile(process.execPath, [path.join(H, f), '--check'], { cwd: R }, (e, o) => say(!e && /up to date/.test(o) && !/not up to date/i.test(o), what, 'node _source/hybrid-search/' + f));
