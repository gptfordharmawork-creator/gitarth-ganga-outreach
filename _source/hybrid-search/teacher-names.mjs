// The names of Maharaj Sahebs that the page keeps out of an AI's own sentences (gg-guard.js): node teacher-names.mjs [--check]  ->  teacher-names.js
// Taken from the author and editor fields of the three directories (aagam-data.js, kruti-data.js, pariv-data.js), never typed by hand. Only a name that carries a title of a monk or nun counts.
import fs from 'fs'; import vm from 'vm'; import { fileURLToPath } from 'url'; import { latinOf, wordKey, loadAll } from '../../api/_all.js';
const R = fileURLToPath(new URL('../../', import.meta.url)), OUT = R + 'teacher-names.js', c = { atob, TextDecoder, Uint8Array, console }; c.window = c; vm.createContext(c);
for (const f of ['aagam-data.js', 'kruti-data.js', 'pariv-data.js', 'books/names.js']) vm.runInContext(fs.readFileSync(R + f, 'utf8').replace(/^\s*(const|let) /gm, 'var '), c);
const TITLE = 'सूरीश्वरजी|सूरीश्वर|सूरिजी|सूरि|विजयजी|विजय|सागरजी|सागर|गणिजी|गणि|मुनिजी|मुनि|ऋषिजी|ऋषि|स्वामीजी|स्वामी|श्रीजी|वाचक|क्षमाश्रमण', WORD = /^(?:आचार्य|उपाध्याय|उपा\.?|पंन्यास|उपप्रवर्तक|प्रवर्तक|महाराज|साध्वी|महासती(?:जी)?|मुनि|गणि|युवाचार्य|महत्तर|क्षमाश्रमण|वाचक|दिवाकर|स्वामी)$/;
/* the Tirthankaras are no Maharaj Sahebs: their names stay. So do words that the Kosh uses as terms */
const KEEP = new Set('ऋषभ आदिनाथ अजित संभव अभिनंदन सुमति पद्मप्रभ सुपार्श्व चंद्रप्रभ सुविधि शीतल श्रेयांस वासुपूज्य विमल अनंत धर्म शांति कुंथु अर मल्लि मुनिसुव्रत नमि नेमि अरिष्टनेमि पार्श्व पार्श्वनाथ महावीर वर्धमान वीर जिन जिनेश्वर जिनेन्द्र तीर्थंकर प्रशमरति'.split(' ').map(wordKey));
const D = loadAll(), works = [...c.KRUTI.map(r => r.a), ...c.AAGAM.map(r => r.a), ...c.PARIV.map(r => r.w)].map(s => wordKey(String(s || '').split(/\s+/)[0])), monk = new Set(), terms = new Set(c.KOSH_NAMES.k.flatMap(e => e.d.split(/[\s(){}]+/)).map(wordKey)), S = new Set();
for (const s of [...c.AAGAM.map(r => r.ed), ...c.KRUTI.map(r => r.au), ...c.PARIV.map(r => r.au)]) for (const x of String(s || '').replace(/\([^)]*\)|\{[^}]*\}/g, ' ').split(/[,;\/\n\-]|\.(?=\S)/)) {
  const w = x.trim().split(/\s+/).filter(Boolean); if (!w.length || w.length > 4) continue;
  const m = w[0].match(new RegExp('^([\\u0900-\\u097f]{3,}?)(?:' + TITLE + ')$')), titled = w.slice(1).some(y => WORD.test(y)) || w[0].endsWith('मुनि'), stem = m ? m[1] : titled ? w[0].replace(/(?:बाई|जी)$/, '') : '';
  const k = wordKey(stem); if (k.length < 4 || KEEP.has(k) || terms.has(k) || !/^[\u0900-\u097f]+$/.test(k)) continue; S.add(k); if (m || /दिवाकर|वाचक/.test(x)) monk.add(k);
}
/* how often a word stands there, and whether a book is called so: then only the title beside it makes it a name */
/* how often the bare word stands in the books: a common word (ज्ञान, कमल) is a name only beside a title */
const often = k => D.W.has(k) ? D.W.get(k).split(' ').length : 0, all = [...S].sort(), bare = all.filter(k => monk.has(k) && latinOf(k).length >= 7 && often(k) <= 40 && !/[ेि]ंद्र$/.test(k) && !works.some(x => x.startsWith(k)));
const text = '/* BUILT by _source/hybrid-search/teacher-names.mjs from the directories; never edit by hand. Used by gg-guard.js: s = names (Devanagari without title), b = the same, known also without a title */\nwindow.GG_TEACHERS = ' + JSON.stringify({ s: all.join(' '), l: [...new Set(all.map(latinOf))].join(' '), b: bare.join(' '), bl: [...new Set(bare.map(latinOf))].join(' ') }) + ';\n';
if (process.argv[2] === '--check') { const same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === text; console.log(same ? 'up to date' : 'OUT OF DATE'); process.exit(same ? 0 : 1); }
fs.writeFileSync(OUT, text); console.log(all.length + ' names, ' + bare.length + ' also without a title, ' + Math.round(text.length / 1024) + ' K letters');
if (process.argv[2] === '--show') console.log(bare.join(' '), '\n\nONLY WITH TITLE', all.filter(k => !bare.includes(k)).join(' '));
