// THE ?v= STAMPS, CHECKED. Since v44.77 a file asked for with a stamp ("kosh.js?v=v44.75-2027-01-02") is kept by the reader's browser for ten minutes
// without asking again (vercel.json). That makes going from page to page fast, and it makes one thing matter: A FILE THAT CHANGES MUST GET A NEW STAMP,
// or readers go on with the old file for a while beside new ones.
//
//   node _source/stamps.mjs            checks (npm test runs it). It fails when
//                                        - a file changed and its stamp did not            -> give it a new stamp
//                                        - one file is asked for with two different stamps  -> one file, one stamp
//                                        - the list below (stamps.json) is not up to date   -> run with --write
//   node _source/stamps.mjs --write    writes stamps.json after you raised the stamps
//   node _source/stamps.mjs --set v44.78-2027-01-05
//                                      gives that stamp to every file that changed since stamps.json was written, everywhere it is named,
//                                      and again to the files that changed through that (a script that names another file's stamp), then writes stamps.json
//
// It knows the files that are named with their stamp in one piece:  name.js?v=stamp  in a page or a script. Files loaded through a stamp kept apart
// (the books of the Ask page, lang/*.js, kalanidhan/data) are not checked here: they are built, and their builders stamp them.
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), LIST = join(ROOT, "_source", "stamps.json");
const REF = /(?<![\w/-])((?:[\w-]+\/)*[\w.-]+\.(?:js|css|json|png|jpe?g|svg))\?v=([\w.-]+)/g;
const holders = () => readdirSync(ROOT).filter(f => /\.(html|js)$/.test(f) && !/^vendor-|-data\.js$|^search-index\.js$/.test(f));
const sha = f => createHash("sha256").update(readFileSync(join(ROOT, f))).digest("hex").slice(0, 16);

function scan() {
  const by = new Map();   // file -> Map(stamp -> [holders])
  for (const h of holders()) {
    const text = readFileSync(join(ROOT, h), "utf8");
    for (const m of text.matchAll(REF)) {
      if (!existsSync(join(ROOT, m[1]))) continue;
      if (!by.has(m[1])) by.set(m[1], new Map());
      const s = by.get(m[1]); if (!s.has(m[2])) s.set(m[2], []);
      if (!s.get(m[2]).includes(h)) s.get(m[2]).push(h);
    }
  }
  return by;
}
const now = by => Object.fromEntries([...by].sort((a, b) => a[0].localeCompare(b[0])).map(([f, s]) => [f, { v: [...s.keys()].sort().join(" | "), sha: sha(f) }]));
const read = () => { try { return JSON.parse(readFileSync(LIST, "utf8")); } catch (e) { return null; } };
const write = o => writeFileSync(LIST, JSON.stringify(o, null, 1) + "\n");

const arg = process.argv.slice(2);
if (arg[0] === "--set") {
  const stamp = arg[1];
  if (!/^v[\w.-]+$/.test(stamp || "")) { console.error("say which stamp:  node _source/stamps.mjs --set v44.78-2027-01-05"); process.exit(2); }
  const old = read() || {}; let changed = new Set(), rounds = 0;
  for (;;) {
    const cur = now(scan()), next = Object.keys(cur).filter(f => !changed.has(f) && old[f] && old[f].sha !== cur[f].sha);
    if (!next.length || ++rounds > 8) break;
    next.forEach(f => changed.add(f));
    for (const h of holders()) {
      const text = readFileSync(join(ROOT, h), "utf8");
      const out = text.replace(REF, (all, f) => changed.has(f) ? f + "?v=" + stamp : all);
      if (out !== text) writeFileSync(join(ROOT, h), out);
    }
  }
  write(now(scan()));
  console.log(changed.size ? "new stamp " + stamp + " for: " + [...changed].sort().join(", ") : "nothing changed since _source/stamps.json was written");
  process.exit(0);
}

const by = scan(), cur = now(by), old = read(), bad = [];
for (const [f, s] of by) if (s.size > 1) bad.push(`two stamps for one file: ${f}  ` + [...s].map(([v, hs]) => `${v} (in ${hs.join(", ")})`).join("  and  "));
if (arg[0] === "--write") {
  if (bad.length) { bad.forEach(b => console.error("FAIL   " + b)); process.exit(1); }
  write(cur); console.log("ok     _source/stamps.json written: " + Object.keys(cur).length + " files"); process.exit(0);
}
if (!old) bad.push("_source/stamps.json is missing: run  node _source/stamps.mjs --write");
else {
  for (const f of Object.keys(cur)) {
    const o = old[f];
    if (!o) bad.push(`${f} is new in the pages: run  node _source/stamps.mjs --write`);
    else if (o.sha !== cur[f].sha && o.v === cur[f].v) bad.push(`${f} changed but still carries the stamp ${o.v}: give it a new one  (node _source/stamps.mjs --set <stamp>)`);
    else if (o.sha !== cur[f].sha || o.v !== cur[f].v) bad.push(`${f} has a new stamp; _source/stamps.json is behind: run  node _source/stamps.mjs --write`);
  }
}
if (bad.length) { bad.forEach(b => console.error("FAIL   " + b)); process.exit(1); }
console.log("ok     stamps: " + Object.keys(cur).length + " files, each with one stamp, none changed without a new one");
