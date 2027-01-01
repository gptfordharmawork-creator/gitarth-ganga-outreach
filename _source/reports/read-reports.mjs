/* The reports of readers as a table for a spreadsheet (v44.50):   node read-reports.mjs answer > answers.csv      or: feedback
   Needs KV_REST_API_URL and KV_REST_API_READ_ONLY_TOKEN (or KV_REST_API_TOKEN) in the environment, from Vercel > Storage. It only reads.
   The table holds questions of readers: do not put it into the repository. */
const kind = process.argv[2] === "feedback" ? "feedback" : "answer", url = (process.env.KV_REST_API_URL || "").replace(/\/+$/, ""), token = process.env.KV_REST_API_READ_ONLY_TOKEN || process.env.KV_REST_API_TOKEN;
if (!url || !token) { console.error("KV_REST_API_URL and KV_REST_API_READ_ONLY_TOKEN are not set"); process.exit(1); }
const run = async c => { const r = await fetch(url, { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify(c) }); const j = await r.json(); if (!r.ok || j.error) throw new Error(j.error || r.status); return j.result; };
const keys = new Set(); let cur = "0"; do { const [n, k] = await run(["SCAN", cur, "MATCH", "gg:report:" + kind + ":*", "COUNT", 500]); k.forEach(x => keys.add(x)); cur = String(n); } while (cur !== "0");
const all = [...keys].sort(), rows = []; for (let i = 0; i < all.length; i += 100) rows.push(...(await run(["MGET", ...all.slice(i, i + 100)])).filter(Boolean).map(x => JSON.parse(x)));
const cols = kind === "answer" ? ["at", "verdict", "product", "level", "q", "why", "wrong", "right", "note", "direct", "shown"] : ["at", "kind", "about", "stars", "text", "lastQuestion", "user", "type", "title", "authors", "year", "lang", "abstract", "link"];
const cell = v => { let s = Array.isArray(v) ? v.join(" | ") : String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };   /* a text of a reader never becomes a formula */
process.stdout.write("\ufeff" + [cols.map(cell), ...rows.map(r => cols.map(c => cell(r[c])))].map(r => r.join(",")).join("\r\n") + "\r\n");
console.error(rows.length + " reports");
