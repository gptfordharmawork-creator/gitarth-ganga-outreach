// v44.47: is a question read in the right way? node desk_test.cjs            (after any change to gg-desk.js, gg-all.js, kosh-also.js or the names)
// desk_test.txt: one line for each question: what the page must do with it, a tab, the question. "ai" = no rule may act; the search and the AI answer it.
//   node desk_test.cjs --show <file with questions>   prints the reading of new questions, to be looked at and then added
const fs=require('fs'),vm=require('vm');process.chdir(require('path').join(__dirname, '..', '..'));
const c={console,setTimeout,clearTimeout,location:{pathname:'/ask.html'},document:{getElementById:()=>({value:''})},localStorage:{getItem:()=>null,setItem(){}}};c.window=c;vm.createContext(c);
vm.runInContext('function askAI(){};var S={},AI={};function answerLang(){return "English"}',c);
for(const f of['books/names.js','books/english.js','kosh-also.js','search-index.js','gg-match.js','teacher-names.js','gg-guard.js','gg-all.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const m=fs.readFileSync('kosh.js','utf8').split('\n');const i0=m.findIndex(l=>/^var TR_CONS/.test(l)),i1=m.findIndex((l,i)=>i>i0&&l==='}'&&m.slice(i0,i).some(z=>z.startsWith('function ggTranslit')));vm.runInContext(m.slice(i0,i1+1).join('\n'),c);
c.KN_BY={};c.KOSH_NAMES.k.forEach(e=>c.KN_BY[e.no]=e);const I=c.GG_SEARCH_INDEX;c.ggIndex=async()=>({data:I});
vm.runInContext(fs.readFileSync('gg-desk.js','utf8'),c);
c.GG_ASK_PAGE = true;
const D = c.ggDesk, nm = n => c.KN_BY[n].d;
async function read(q){
  const t = D.talk(q) || (D.on(q) ? 'on' : '') || (D.source(q) ? 'source' : ''); if (t) return t;
  const a = D.again(q); if (a) return 'again ' + [a.role, a.lang].filter(Boolean).join(' '); const s = D.several(q); if (s.length > 1) return 'several ' + s.length;
  const p = await D.plan(q, { subs:['2.9'] }); if (p) return [p.k, p.subs.map(n => n).join(','), p.groups.length ? 'group:' + p.groups : '', p.heads.length ? 'heads:' + p.heads : '', p.eight ? 'all-heads' : '', p.each ? 'each' : '', p.max ? 'first:' + p.max : '', p.granth ? 'granth:' + p.granth : '', p.on ? 'of-the-last' : '', p.sure ? '' : 'ask-router'].filter(Boolean).join(' ');
  if (D.contents(q)) return 'contents'; const w = c.ggAll.want(q); return w ? 'count-' + w + ' ' + c.ggAll.words(q).join('+') : 'ai';
}
(async () => {
  const show = process.argv.indexOf('--show'), L = fs.readFileSync(show > -1 ? process.argv[show + 1] : require('path').join(__dirname, 'desk_test.txt'), 'utf8').split('\n').filter(x => x.trim() && x[0] !== '#'); let bad = 0;
  for (const l of L) { if (show > -1) { console.log((await read(l.replace(/\\n/g, '\n'))) + '\t' + l); continue; } const [e, q] = l.split('\t'), r = await read(q.replace(/\\n/g, '\n')); if (r !== e) { bad++; console.log('WRONG ' + q + '\n   is:     ' + r + '\n   should: ' + e); } }
  if (show < 0) { console.log(L.length + ' questions, ' + bad + ' read in another way than they should'); process.exit(bad ? 1 : 0); }
})();
