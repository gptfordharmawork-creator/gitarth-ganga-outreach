# Handoff to the next agent

State: **v44.49, 1 January 2027.** `main` is live at https://gitarth-ganga-outreach.vercel.app and nothing is half done.

This file holds what the code does not tell you: how work goes here, the traps, and what is open. Read in this order:

1. [CLAUDE.md](CLAUDE.md): the owner's decisions. They overrule everything else, also this file.
2. This file.
3. [ARCHITECTURE.md](ARCHITECTURE.md): how it works, and the [feature map](ARCHITECTURE.md#18-feature-map-where-everything-lives) that says which file to open.
4. The comment at the top of the file you are about to change. They are long, and usually say why a thing is as it is.

**Contents:** [The first ten minutes](#the-first-ten-minutes) · [How work goes here](#how-work-goes-here) · [Testing](#testing) · [When answers fail](#when-answers-fail) · [Traps](#traps) ·
[Documents that are still old](#documents-that-are-still-old) · [Known faults, not repaired](#known-faults-not-repaired) · [Open points for the owner](#open-points-for-the-owner) · [Considered and not built](#considered-and-not-built) · [Not in this repository](#not-in-this-repository) · [Words you will meet](#words-you-will-meet)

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

## Documents that are still old

`ARCHITECTURE.md`, this file and `_source/hybrid-search/README.md` were written or brought up to date on 1 January 2027. The others were not. Until they are, believe ARCHITECTURE.md:

| Document | What is no longer true |
|---|---|
| `README.md` | "v44.23", the product "Other Books", "Hindi and Gujarati drafts", two languages instead of six for new text. Starting the site and the rules about keys are right |
| `README-DEPLOY.md` | written for v14: the zip for GitHub, the example file for variables, the chain of engines, free engines as a reserve. The key in Vercel and `/api/health` are right |
| `README-LOCAL.md` | written for v16: "references in preparation" (all seven Vishays are complete), products "not on the site". The part about the directories is right |
| `SETUP-openrouter-key.md` | "no key is present" (there is one) and the free engines. The steps are right |
| `HOW-TO-ADD-OR-CHANGE-A-PART.md` | the steps are right but end too early: after a change of texts **every index must be built again**, see [section 16](ARCHITECTURE.md#16-built-files-and-how-to-rebuild-them) |
| `CLAUDE.md` | in force, but written round by round. Where two sections differ, **the later one holds** |

**Rules in CLAUDE.md that a later section of the same file has replaced.** Do not bring the old ones back:

| Older rule | Replaced by |
|---|---|
| Draft notices on Hindi, Gujarati, misconceptions, Volume 1 (v39, v44.6) | no draft labels (v44.23). In fact nobody has checked these texts yet, so do not say that they are approved |
| The AI gets one sub-subject (v41) | up to 4 when they are named or compared (v44.16); the whole Kosh is searched (v44.48) |
| Aagam Kalanidhan is not searched, or has its own box on the Kosh page (v44.6, v44.17) | it answers on `ask.html` only; the Kosh page uses the Kosh alone (v44.23) |
| Manthan belongs to Aagam Kalanidhan; "Other Books" (v44.23) | every book is its own product (v44.31) |
| The other books are held back (v44.18) | all nine are open (v44.20) |
| Sign-in, plans, limits for each hour; only one page without an account | open to everyone (v44.32) |
| Model lists in three places; `diagnose.html` on the live site | seven places (v44.14, v44.44); localhost only (v44.14) |
| The hook box under an answer, the summary above the quotation (v44.30) | quotation, one summary, next question (v44.34) |
| `KIND` and `READER` in `gg-ask.js`, the numbered second try (v44.41, v44.43) | `gg-mind.js` (v44.48) |
| No name of a Maharaj Saheb in an answer (v44.45) | the commentator of the source may be named (v44.49) |
| No language switch in the top bar (v43) | it is there (v44.31) |
| A helpline line under answers on death (v44.19) | only when somebody speaks of themselves (v44.29) |
| A full zip **and** a patch zip for each round (last part of the file) | the full zip only (delivery format, October 2026) |

## Known faults, not repaired

Found while these documents were written. The task was documents only, so the code was left alone.

1. **`levels.config` can be opened on the live site** (`/levels.config`). It holds engine names, no key. Its own comment says that it is not served. To repair: add it to `.vercelignore`, after making sure that `LEVEL_DEFAULTS` in `api/_util.js` says the same.
2. Reports on answers have no lasting copy while the site is open without accounts: the Firestore rule asks for a signed-in reader, and the log of `/api/feedback` is kept only for a short time.
3. `server.py` prints an old build name, and its build check expects six products. So it always says "OLD FILES DETECTED". The server works.
4. Comments that are out of date: the head of `products.js` (three products), the long list of free engines in `kosh.js` (not used), "DRAFT STATUS" in `gg-i18n.js` (still true, but no longer shown on the site).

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
