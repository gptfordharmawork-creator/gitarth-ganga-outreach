# Handoff to the next agent

State: **v44.49, 1 January 2027.** `main` is live at https://gitarth-ganga-outreach.vercel.app and nothing is half done.

This file holds what the code does not tell you: how work goes here, the traps, and what is open. Read in this order:

1. [CLAUDE.md](CLAUDE.md): the owner's decisions. They overrule everything else, also this file.
2. This file.
3. [ARCHITECTURE.md](ARCHITECTURE.md): how it works, and the [feature map](ARCHITECTURE.md#18-feature-map-where-everything-lives) that says which file to open.
4. The comment at the top of the file you are about to change. They are long, and usually say why a thing is as it is.

**Contents:** [The first ten minutes](#the-first-ten-minutes) · [How work goes here](#how-work-goes-here) · [Testing](#testing) · [When answers fail](#when-answers-fail) · [Traps](#traps) ·
[Recommended fixes](#recommended-fixes) · [Open points for the owner](#open-points-for-the-owner) · [Considered and not built](#considered-and-not-built) · [Not in this repository](#not-in-this-repository) · [Words you will meet](#words-you-will-meet)

## The first ten minutes

Is everything that is built up to date?

```bash
node _source/hybrid-search/check.mjs
```

Does the search still measure as it should? About 20 seconds, no key needed.

```bash
node _source/hybrid-search/bench.mjs
```

Is the live site healthy? `key` must be `true` and `cache` should be `"shared"`.

```bash
curl -s https://gitarth-ganga-outreach.vercel.app/api/health
```

## How work goes here

**Who decides.** The site belongs to a Jain research institute in Ahmedabad. The texts are sacred to the people who use it, and scholars check every letter. The owner wants short, plain answers, sees the site on the live address, and often reports a fault with one screenshot. Find the cause before you
change anything, and say honestly what is measured and what is not. Never promise "no mistakes".

**Branches.** Work on a branch, never on `main`. A push to `main` goes live within minutes, so it needs the owner's yes **for that release**. An earlier yes does not count for the next one. No pull request unless asked. No force-push.

**A change, step by step**
1. Look up the feature in the feature map; read the top comment of the file, and the rule in CLAUDE.md.
2. Make the change. New interface text: Hindi and Gujarati in `gg-i18n.js`, and all four files in `lang/`. Without them it stands in English there.
3. If data or a source file of an index changed, run `check.mjs` and do what it says.
4. Raise the `?v=` stamp everywhere (it also stands inside five scripts):
   ```bash
   grep -rl --include=*.html --include=*.js "v44.49-2027-01-01" . | xargs sed -i "s/v44.49-2027-01-01/NEW-STAMP/g"
   ```
5. Test in a real browser, on a phone width too, with real answers if the answers are touched.
6. Write the release note: newest first in `gg-notices.js`.
7. Update CLAUDE.md if the owner decided something, and ARCHITECTURE.md if the structure changed. In the same commit.
8. Push the branch, say what changed and what was measured, and ask whether it may go live.

**Going live**
```bash
git fetch origin main
```
```bash
git merge-base --is-ancestor origin/main HEAD && echo "safe to push"
```
```bash
git push origin HEAD:main
```
Then wait about two minutes and check `/api/health`, one page, and that the new stamp is served.

**Going back.** In Vercel: Deployments → the last good one → Instant Rollback. Then `git revert` on `main`, so that the next push does not bring the fault back.

## Testing

`server.py` is good for pages, Browse, design and counting. **It does not have the present answer path** (see [section 17](ARCHITECTURE.md#17-local-and-production)). A Vercel preview has no AI unless `OPENROUTER_API_KEY` is also ticked for Preview.

To test answers, run the real functions with this small file. Save it outside the repository as `run-site.mjs`; it was tried with v44.49.

```js
// The site with the real functions of api/ on this computer:  node run-site.mjs <folder of the site> [port]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const SITE = path.resolve(process.argv[2] || '.'), PORT = +process.argv[3] || 8200;
const api = {}; for (const n of ['chat', 'health', 'models', 'feedback']) api[n] = (await import(pathToFileURL(path.join(SITE, 'api', n + '.js')))).default;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };
const HIDE = /^\/(\.|_source|api\/|openrouter\.key|limits\.config|server\.py)/;
http.createServer(async (q, r) => {
  let u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  const m = /^\/api\/(\w+)$/.exec(u);
  if (m && api[m[1]]) {
    r.status = c => { r.statusCode = c; return r; }; r.send = x => r.end(x); r.json = o => { r.setHeader('Content-Type', 'application/json'); r.end(JSON.stringify(o)); };
    if (m[1] === 'feedback') { let b = ''; for await (const c of q) b += c; q.body = b; }
    return api[m[1]](q, r);
  }
  if (/^\/(home|products|how-it-works|plans|about)?$/.test(u)) u = '/index.html'; else if (/^\/browse(\/|$)/.test(u)) u = '/achaurya.html';
  const f = path.join(SITE, u);
  if (HIDE.test(u) || !f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end('not found'); }
  r.setHeader('Content-Type', (TYPE[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8'); r.setHeader('Cache-Control', 'no-store'); fs.createReadStream(f).pipe(r);
}).listen(PORT, () => console.log('http://localhost:' + PORT + (process.env.OPENROUTER_API_KEY ? '' : '   (no OPENROUTER_API_KEY: answers are off)')));
```

```bash
OPENROUTER_API_KEY=... node run-site.mjs /path/to/the/site 8200
```

- **Node behind a proxy** (a cloud session): also set `NODE_USE_ENV_PROXY=1`, or every AI call fails with 502.
- **Automated browsers see a blank page.** `protect.js` empties the page when `navigator.webdriver` is set. For a test of your own copy, let your test server answer `/protect.js` with an empty file. Do not weaken `protect.js`, and do not get round it on the live site.
- **Cost:** 3 to 7 US cents a question. Say beforehand when a test needs more than a few dozen.
- **Same question twice** gives the kept reply at once (one day). Change the wording, restart the runner, or use "Try again", which asks anew.
- **The browser console tells the story:** lines that begin with `[Kosh]` say how the question was read, how many points had a proof, what was dropped and why, how many sentences were corrected.
- **Test questions:** never tune anything on the questions used to measure. The exhibition team's pack holds a folder of sealed visitor questions, marked for builders not to open. It stays closed.
- **A scholar's test set** can be made on `ask.html?check=1`. It tests the search and costs almost nothing.

There are no browser tests in the repository. The older suites (`tests/`, named in CLAUDE.md and in comments) are on the owner's computer.

## When answers fail

A failed answer ends with the reason in brackets.

| On the page | Means | Look at |
|---|---|---|
| (no key), or `"key": false` in `/api/health` | the variable is missing, or there was no new deployment after it was set | [SETUP-openrouter-key.md](SETUP-openrouter-key.md) |
| (401) | OpenRouter refused the key | make a new key |
| (402) | no credit, **or the limit of this one key is used up**, or a request larger than the credit that is left | OpenRouter → Credits, and Keys |
| (404) | OpenRouter does not offer this engine to this account | `ALLOWED_MODELS`, and the account's privacy settings at OpenRouter |
| (404 site) | our own `/api` did not answer | the deployment |
| (429) | a rate limit, ours or OpenRouter's | `/api/health` → `limits` |
| (time), (format), (network) | too slow, broken reply, no connection | Vercel → Logs |
| (quotation) | the engine named no sentence that proves its points | the console of the browser |
| "No passage was found" on a question that the books do answer | the search missed it | the console: which sub-subjects and passages were sent? |

Vercel → Logs shows OpenRouter's status and reason as `[Kosh] OpenRouter ...`. Questions are never logged, except when a reader sends feedback.

## Traps

**Code**
- The scripts are not modules. Files share globals, and **the order of the tags decides the behaviour**. A file that wraps `askAI` and is loaded later runs earlier. `gg-care.js` must stay last.
- Two pages ask the AI (`achaurya.html`, `ask.html`) and do not load the same files. A fix in `gg-ask.js` does not reach the Kosh page; one in `gg-mind.js` reaches both.
- `groundAttempts`, `ggRoute`, `round10.js` and `round13.js` look old but are still used: articles, overviews, and every question when the reading step fails.
- `HN()` in `kosh.js` takes spaces and invisible letters out before texts are compared. Compare quotations with it, never with `===`.
- The double danda is typed `।।` in most places and `॥` in few. Both mean the same.
- `⟦…⟧` marks in the data are left-overs of the font reader. They are taken out when a passage is loaded; the data keeps them.
- `/api/health` says `v: "43"`. It is a marker for the page, not the version.
- Rules repeated in `server.py` must be changed there too.

**Data**
- A passage is named by its place (`5.12#3`). Put in or take out one passage and every later place moves: all indexes of the Kosh must be built again.
- `books/english.js` and `books/everyday.js` belong to the fingerprint of the Kosh, although they are only drafts for the search.
- `gg-layer.js` and `api/_skt.js` are read while the text index is built. After a change there, run `text-index.mjs`.
- `kalanidhan/kal-pieces.json` and its vectors belong together by place. Build all three steps or none.
- The team's study cards and everyday questions were written by AI. They help to find a place. Their text may not be shown, sent to an engine, or committed.

**Engines**
- Claude refuses `temperature`, and its thinking counts in `max_tokens`. `shape()` handles both. A new engine family needs its own line there.
- A short call that comes back empty nearly always means too little room for thinking.
- The fast engine writes well but does not find its own mistakes. In a test it noticed less than half of the sentences that turned a passage round; that is why `LEVEL_CHECK` is the stronger one.
- The re-ranker and the vectors are sometimes slow. Nothing may wait for the re-ranker.
- The vectors were made with `baai/bge-m3`. Another embedding model means building all three vector files and the gate again.

**Vercel**
- `.vercelignore` is what keeps files off the site. The rewrite to `/404` in `vercel.json` does not hide a file that is deployed.
- Only `api/_*.json` and `api/_*.bin` are packed with the function (`includeFiles`). The live function reports that it finds no list in `books/sources.json`, so **do not expect it to read `levels.config` either**: change `LEVEL_DEFAULTS` in `api/_util.js` in the same commit, or set `LEVEL_*` in Vercel.
- The cache and the rate limits in memory belong to one function instance.

**Language**
- No example in a prompt may come from a question that somebody uses to test the site.
- Do not add a rule or a word for one question. Improve the search, or add the question to `desk_test.txt`.

## Recommended fixes

Found while these documents were written and left alone, because that task was documents only. Ordered by harm. Number 2 takes five minutes and may go first.
Each needs the owner's yes before it goes live. The code below was tried on a copy of v44.49, outside this repository; the steps in Vercel were not.

| | Fix | Files | Needs from the owner |
|---|---|---|---|
| 1 | Reader reports are lost | `api/feedback.js`, new `api/_store.js`, `gg-v44.js`, `gg-tools.js`, translations | a yes to a small paid or free store, and to the privacy text |
| 2 | `/levels.config` can be opened by anybody | `.vercelignore`, `levels.config` | only the release |
| 3 | False "OLD FILES DETECTED" | `server.py` | nothing; it is never deployed |
| 4 | Old comments | see below | nothing |

### 1. Keep the reports of readers

**What is wrong.** A report on an answer (👍 / 👎) goes to `/api/feedback`, which only writes a line to the function's log. Vercel keeps that log for about an hour on the Hobby plan and a day on Pro. The lasting copy in Firestore (`report` in `gg-firebase.js`) needs a signed-in reader, and nobody signs in while `GG_OPEN` is true.
The reader sees a thank-you all the same. Besides, "Report a wrong answer" in the More menu of the Kosh page (`openReport` in `gg-v44.js`) sends nothing at all: it only keeps a copy in the reader's browser, and says so.

**Steps**
1. Ask the owner. Suggested: a Redis store from the Vercel Marketplace (Upstash). It needs no new package and no accounts. In Vercel → Storage, connect it to this project; that sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Check the names there. Never copy their values into a file.
2. New file `api/_store.js` (a name with `_` is never a route):

   ```js
   // Keeps one report in the Redis store over its REST address. Without the two settings it does nothing.
   export async function keep(name, rec, url = process.env.KV_REST_API_URL, token = process.env.KV_REST_API_TOKEN) {
     if (!url || !token) return false;
     const r = await fetch(url, { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
       body: JSON.stringify(["LPUSH", name, JSON.stringify(rec)]), signal: AbortSignal.timeout(4000) });
     return r.ok;
   }
   ```

3. In `api/feedback.js`: put the record that is logged now into a variable, log it as before, then `const kept = await keep("gg:answer-reports", rec).catch(() => false)` (and `"gg:feedback"` for the other kind), and answer `{ ok: true, kept }`. Wait for it before answering, or the function may stop first. Keep `sameSite` and all length caps.
4. Protect the store: anybody can post to this address. Limit the calls for each visitor as `rateLimit` in `api/_util.js` does, and cut the lists (`LTRIM`) at, say, 10,000 entries.
5. In `gg-v44.js`, let `saveReport` send the report too (`k: 'answer'`, the same fields as `send` in `gg-answer.js`), and change the sentence "Nothing is sent from this page ...".
6. **The privacy text must match** (`gg-tools.js`, "When you rate an answer"): it speaks of an account number, which an open site does not have, and must now name the store and how long reports are kept. New sentences need all six translations.
7. Test: without the two settings everything works as today and `kept` is `false`; with them, send one report and read it in the store's own console.
8. Later, with accounts: publish the rule in `_source/firestore-answer-reports.rules.txt`, or stay with the store. Not both.

### 2. Lock `/levels.config`

**What is wrong.** https://gitarth-ganga-outreach.vercel.app/levels.config shows the names of the engines. There is no key in it, but visitors are not meant to see engine names. `vercel.json` rewrites the address to `/404`, but Vercel serves an existing file before it looks at a rewrite.

**Steps**
1. Make sure that `LEVEL_DEFAULTS` in `api/_util.js` says the same as `levels.config`. At v44.49 it does, so nothing changes for the answers.
2. Add one line to `.vercelignore`, below `/limits.config`:

   ```
   /levels.config
   ```

3. Correct the comment in `levels.config`: from now on only `server.py` reads it. On the live site the engines come from `LEVEL_*` in Vercel, else from `LEVEL_DEFAULTS`.
4. After the release this must say `404`, and a question must still be answered:

   ```bash
   curl -s -o /dev/null -w "%{http_code}\n" https://gitarth-ganga-outreach.vercel.app/levels.config
   ```

### 3. The false "OLD FILES DETECTED"

**What is wrong.** `self_check` in `server.py` has two lines that fail on a correct folder, and one failure is enough for the alarm:
- "six products" counts `id: "` in `products.js` and finds 5. There are 27 products, and most of them are made in a loop further down;
- "OpenRouter key found" fails when there is no key. That is not an old file, and the key has its own line at the end of the output.

**Steps**
1. Replace the two lines that begin with `n = pj.count(` and `checks.append(("six products` by:

   ```python
   want = ["arya-yug-vishay-kosh", "aagam-kalanidhan", "manthan-5", "dharmatirth-4", "13-kosh", "charts", "kal-flow-chart"]
   checks.append(("v44.31: every book is a product", all('"%s"' % p in pj for p in want)))
   ```

2. Delete the line `checks.append(("v17: OpenRouter key found ...`.
3. Change the two old names: "BUILD v17a - 2026-09-08 (local reference copy - 3-product catalogue)" and "All v14 fixes present".
4. Start the server once, with and without a key. Both times every line must say `OK`.
5. Take the note about the warning out of `README-LOCAL.md` and section 17 of `ARCHITECTURE.md`.

### 4. Comments that are out of date

The head of `products.js` (three products), the long list of free engines in `kosh.js` (not used), and "DRAFT STATUS" in `gg-i18n.js` (still true, but no longer shown on the site). Change them when you work in these files anyway, with a new stamp.

## Open points for the owner

Needs a person, not code:
- **Somebody who reads the languages:** Hindi and Gujarati interface texts by the institute; German, Russian, Arabic and Malay by native speakers. None has been read.
- **Scholars:** the 13 "Common misconceptions"; the draft English meanings in `books/english.js`; the division of the Agamas (Anga, Upanga and so on) in `gg-layer.js`; the starter questions in `kalanidhan/test-starter.json`; the wrong font marks in the data.
- **Maharajsahebji** should be told that the परिचय is now shown in Browse (decided on 20 November 2026).
- The legend of the size codes (A, B, C, P) in Aagam Suchi.

Needs a decision:
- v44.49 lets an answer name the **commentator** of the passage it rests on (Abhayadeva Suri, for example). Before, no name of a Maharaj Saheb was allowed. It follows from a specification the user sent; the owner has not confirmed it by itself.
- On the Kosh page the स्वरूप passages are folded when the sub-subject was not asked for and only holds the passage.
- Should the block "AI reasoning, not from the Kosh" in articles stay, now that answers come only from the books?
- Is `mygg@gitarthganga.com` the right address for cite notes?
- The next answer is prepared in the background on `ask.html`, which doubles the calls. Keep it?
- When accounts come back: who may see what, and which plans are real? Plans in the browser protect nothing.
- CLAUDE.md asks for a full zip with each round. Since v44.16 rounds were delivered by pushing to GitHub. Is a zip still wanted?

## Considered and not built

| Idea | Why not |
|---|---|
| A vector database | about 60,000 vectors are compared exactly in the function; a database finds the same and must be paid for and protected |
| LangChain, LangGraph, Lambdas, Step Functions | the steps are few and short, and each needs what the page shows. One function runs them side by side |
| Cache by similar meaning | "anger" and "anger of a monk" are close, and their answers differ |
| Showing the text while it is written | nothing may be seen before it is checked. The first passages come early instead |
| Roles for readers, upload of PDFs, reading scans | needs accounts and a place to store things |
| A spending limit | the owner does not want one. Do not raise it again |

## Not in this repository

- `_notes/` with every `CHANGELOG-vNN.md`, `_backups/`, `_audit-a5/`, `tests/`, and the scripts in `Work\scripts` that build `kosh-data.js`, `books/`, `search-index.js`, `granth-aliases.js` and `kalanidhan/data/`. Ask the owner.
- The packs of the exhibition team (study cards, training questions, the texts of the nine books). They go into `_source/hybrid-search/incoming/`, which git ignores.
- The embedding model for `vectors.py` and `gate.py`.
- The key. It is in Vercel. Nobody should send it to you, and you should not ask to see it.

## Words you will meet

| Word | Means |
|---|---|
| Kosh | an encyclopedia of original passages arranged by subject |
| Vishay | a subject; the Kosh has seven |
| Granth | a scripture or other work |
| परिचय (parichay) | the institute's introduction to a sub-subject |
| स्वरूप (swaroop) | the nature of a thing; the head of the passages that stand first |
| व्याख्या, व्युत्पत्तिअर्थ, पर्यायवाची, लक्षण | definition, derivation, synonyms, marks |
| Mula, Niryukti, Bhashya, Churni, Tika | the root text and the layers of commentary on it |
| मतांतर (matantar) | another opinion recorded in the book |
| Maharaj Saheb, Acharya, Suri, Gani | Jain monks and their titles |
| Suchi | a catalogue |
| G3, G4, D-11, A4c, F7 ... | numbers of tasks and decisions in the owner's own lists; G3 = real accounts |
| "the older way" | answers without `kind: "mind"`, see [section 7.6](ARCHITECTURE.md#76-the-older-ways-still-in-use) |
