# Handoff to the next agent

State: **v44.78, 2 January 2027**, on `main`. `main` is live at https://gitarth-ganga-outreach.vercel.app.

> **Accounts are on.** Since 1 January 2027 `GG_OPEN` is `false` (`gg-open.js`): sign-in through **Supabase**, three demo plans (`free`, `basic`, `unlimited`; a plan is activated at once, nothing is charged), cloud sync, reports, `profile.html`, `admin.html` and `super-admin.html`. The branch `auth` that built this is merged into `main`. See [SETUP-AUTH-ADMIN.md](SETUP-AUTH-ADMIN.md) and [ARCHITECTURE.md, section 20](ARCHITECTURE.md#20-auth-plans-cloud-sync-reviews-and-admin-panel).
>
> **v44.75 is the round that made this fit for real use** (the plans stay a demo, on the owner's word): limits on the AI address, the care check first again, the sign-in target checked, cloud sync written anew, the functions fitted to `supabase/schema.sql`, the admin console's settings in force, the privacy text brought in line. What it left alone on purpose is under [Recommended fixes](#recommended-fixes).

This file holds what the code does not tell you: how work goes here, the traps, and what is open. Read in this order:

1. [CLAUDE.md](CLAUDE.md): the owner's decisions. They overrule everything else, also this file.
2. This file.
3. [ARCHITECTURE.md](ARCHITECTURE.md): how it works, and the [feature map](ARCHITECTURE.md#18-feature-map-where-everything-lives) that says which file to open.
4. The comment at the top of the file you are about to change. They are long, and usually say why a thing is as it is.

**Contents:** [The first ten minutes](#the-first-ten-minutes) · [How work goes here](#how-work-goes-here) · [Testing](#testing) · [When answers fail](#when-answers-fail) · [Traps](#traps) ·
[Recommended fixes](#recommended-fixes) · [Open points for the owner](#open-points-for-the-owner) · [Considered and not built](#considered-and-not-built) · [Not in this repository](#not-in-this-repository) · [Words you will meet](#words-you-will-meet)

## The first ten minutes

Does everything that can be tested without a key still hold? About half a minute.

```bash
npm test
```

It runs four suites: the built files (`check.mjs`), the care check, the look-up questions, and the functions of `api/` against a stand-in database that refuses whatever `supabase/schema.sql` would refuse (`_source/api-test/`). Add a check there when you change a function or the schema.

Is everything that is built up to date? (The first of the four, alone.)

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
4. Give every file that changed a new `?v=` stamp. The tool does it, in every page and script that names the file, and again for the scripts that changed through that:
   ```bash
   node _source/stamps.mjs --set v44.78-2027-01-05
   ```
   `npm test` fails when a file changed under its old stamp, or when one file is named with two stamps. Why it matters since v44.77: `vercel.json` lets a browser keep a stamped file for ten minutes without asking (and use it once more while it fetches the new one, for an hour), so that going from page to page costs no requests. A file without a stamp is asked for every time, as before.
   Not covered by the tool, raise by hand when these change: the stamp inside `gg-ask.js` and `gg-kal.js` (`STAMP`: the books and `kalanidhan/kal-pieces.json`), `gg-answer.js` (`stamp`: `kalanidhan/data/`), `gg-i18n.js` (`STAMP`: `lang/*.js`), and the `stamp` of `kosh-books.js` and `products.js` (set by their builders).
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
- **Is it smooth?** Count the pictures a second, do not judge by eye on a fast computer: in the browser's developer tools, Rendering → Frame rendering stats, or Performance with the processor slowed four times. Scroll, type in the question box, and ask a question. A page at rest should do no work at all (no style recalculation, no running animation outside what is on screen). v44.76 found: a moving background behind every page, a blur under the top bar, a sway worked out on the main thread, and the care check built at the reader's first touch.
- **A first visit opens two windows over the page** (the choice of reader, and the short tour). An automated click on Send waits behind them: set `gg.role` and `gg.role.asked` in `localStorage` first, or call the button's own `click()`.
- **Automated browsers see a blank page.** `protect.js` empties the page when `navigator.webdriver` is set. For a test of your own copy, let your test server answer `/protect.js` with an empty file. Do not weaken `protect.js`, and do not get round it on the live site.
- **Cost:** 3 to 7 US cents a question. Say beforehand when a test needs more than a few dozen.
- **Same question twice** gives the kept reply at once (one day). Change the wording, restart the runner, or use "Try again", which asks anew.
- **The browser console tells the story:** lines that begin with `[Kosh]` say how the question was read, how many points had a proof, what was dropped and why, how many sentences were corrected.
- **Test questions:** never tune anything on the questions used to measure. The exhibition team's pack holds a folder of sealed visitor questions, marked for builders not to open. It stays closed.
- **A scholar's test set** can be made on `ask.html?check=1`. It tests the search and costs almost nothing.

There are no browser tests in the repository (the round of v44.75 was checked in a real browser with the real functions, a stand-in database and a stand-in engine; the runner above does the same with the key). The older suites (`tests/`, named in CLAUDE.md and in comments) are on the owner's computer.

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
- **`gg-context.js` is the exception that broke that rule.** It wraps `askAI` when the page is ready, which is AFTER `gg-care.js`, and it catches the Send button and the Enter key before every other script. So it runs first whatever the order of the tags. Its first step is therefore the care check on the reader's own words (v44.75); only then may it send anything (its "Stage 1" goes to the engine). Do not put anything before that step.
- **A rule for `nav` or `.search-row` in `style.css` reaches further than it looks**: it is 3,700 lines with many `!important`. `gg-shell.css` is loaded last and carries what the bar, the side menu and the phone's question pages need. A new element inside the side menu is no `<nav>`.
- `body>*:not(...)` in `style.css` gives every child of body `z-index:1`. A window of ours that is appended to body needs `z-index: ... !important`, or it lies under the bar.
- `kosh.js` paints the panel before `kosh-research.js` has replaced `histRestore`: what must be shown from the kept conversations is done on `load` (kosh-research.js).
- `kosh.js` has its own table of plans. Read a plan with `planInfo()`, never `PLANS[S.plan]`: a plan missing there stopped the Kosh page for every reader on Basic or Unlimited (repaired in v44.75).
- A row of cloud sync is found by an id that begins with the account (`<uid>.a-<id>`). Only `api/sync.js` builds it. Never take a row's id from the browser as it stands.
- The functions write to the database with the service key, which passes every row-level rule. A check of "whose row is this" must stand in the function itself.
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
- Only `api/_*.json` and `api/_*.bin` are packed with the function (`includeFiles`). `levels.config` is not deployed: to change an engine on the live site, change `LEVEL_DEFAULTS` in `api/_util.js` and `levels.config` in the same commit, or set `LEVEL_*` in Vercel. The list in `books/sources.json` does not reach the live function either.
- The cache and the rate limits in memory belong to one function instance.

**Language**
- No example in a prompt may come from a question that somebody uses to test the site.
- Do not add a rule or a word for one question. Improve the search, or add the question to `desk_test.txt`.

## Recommended fixes

Left alone in v44.75, each for a reason. Ordered by harm. Each needs the owner's yes.

| | What | Why it was left | Needs from the owner |
|---|---|---|---|
| 1 | **The page writes the instructions for the engine.** `api/chat.js` takes the whole prompt from the browser, so a caller can ask the engines for anything, within the limits. The limits bound the cost; they do not make the address answer only about the texts | moving the prompts to the server is a rebuild of `kosh.js`, `gg-ask.js`, `gg-mind.js` and the rounds. The reading step (`kind: "mind"`) shows the way | a yes to that work |
| 2 | **A shared store for the limits.** Without `KV_REST_API_URL` and `KV_REST_API_TOKEN` each function instance counts for itself | a setting in Vercel, not code | Vercel → Storage → Upstash, connect it to the project |
| 3 | **The record of use is kept for ever.** `activity_logs` holds every question with its answer, and for a signed-in reader the email address. Nothing deletes old rows | how long to keep it is the institute's decision; the privacy text now says that it is kept | a period; then a purge (the unmerged branch `claude/reports-supabase` has one for reports) |
| 4 | **`protect.js`** stops copying, printing and selecting on a research site, and empties the page for test tools; the text it guards is only lightly packed | this file says "do not weaken protect.js" | whether readers may copy a quotation |
| 5 | **The security policy of the pages only reports** (`Content-Security-Policy-Report-Only` in `vercel.json`) | enforcing it needs about 90 `onclick=` in the pages and 140 in scripts rewritten | a yes to that work |
| 6 | **What a first visit still has to fetch.** Done in v44.77: stamped files are kept by the browser (no requests from page to page), the home page starts in less than half the time, three files that were named with two stamps are named with one. Left, in the order of what they would save on the Kosh and Ask pages: (a) `kosh-data.js` is 781 KB as sent; the same texts as plain JSON are 250 KB (161 KB with Brotli). The packing that `protect.js` relies on (letters shifted by a key that stands in the same file) makes the text look random to the compression: about 530 KB of every first visit, and 100 ms of unpacking on a slow phone. Compressing first and packing after would keep the packing and the saving. (b) `care/gate.json` is 597 KB as sent (its weight tables); it is fetched once the page rests. (c) `gg-i18n.js` (112 KB as sent: the Hindi and Gujarati tables) loads on every page, also for a reader in English; German, Russian, Arabic and Malay already load only when chosen. (d) 61 scripts on the Kosh page, none deferred; `gg-tools.js` builds all its windows while the page starts (about 0.15 s on a slow phone, on every page). (e) four font families from Google in a style sheet that holds back the first paint | (a) and (b) are built by scripts that are not in this repository; (c) changes where translations are written, which CLAUDE.md fixes; (d) `defer` changes the order the scripts rely on | the owner's word for (a) and (c); the builders for (a) and (b) |
| 6b | **A call to the engine before every answer** (`analyzeWithLLM` in `gg-context.js`, "Stage 1"). What it does: one call at the Min level (650 tokens, stopped after 4.5 s, and never shorter than 1 s by a timer) that returns whether to ask the reader something back, an intent, a research plan and the question in other words. Only then the page's own way begins, whose first step (`kind: "mind"`, `api/_mind.js`) reads the question with an engine once more. What it costs besides the wait: the question that goes on is the engine's rewrite with `[Intent: … | Research plan: … | LENGTH & DEPTH …]` behind it, not the reader's words. So (1) the search looks for the rewrite; (2) the kept answers of one day (`api/_cache.js`) are never found again, because the rewrite differs each time; (3) the rewrite is what is stored as the question of the conversation; (4) the card offers "Multiple traditions (Jain/Buddhist/Gandhian)" and asks for "counterarguments" on a site that answers only from the institute's texts, and `needsFollowUp` holds subject words (ahimsa, karma …), both against CLAUDE.md. Ways out, cheapest first: drop the 1 s timer; send the reader's own words on and keep the answers of the card as a note beside them; ask the engine beside the search and stop the search only when it has a question; or let `api/_mind.js` say "ask back" in the call it makes anyway (one call less for every question) | the owner's commits of 2 Jan 2027 put it on every question; every way out changes what the engines are sent, and needs real answers to be judged (3 to 7 cents each) | the owner's word, and a test with the key |
| 7 | **Plans in the browser are advice** (`hasAccess`, the three questions a day of Free in `gg.quota`). The server counts too, when the paywall mode is `enforced` | it is a demo, on the owner's word | a decision when plans become real |
| 8 | **The day's count is read, then written** (`bumpUsageDaily` in `api/chat.js`): two questions at the same moment count as one | needs a function in the database | — |
| 9 | **Unmerged branches** `claude/auth-supabase-limits`, `claude/reports-supabase`, `claude/amazing-bardeen-ykpgkx`, `claude/nice-goldberg-xdt0gn`: 35 to 37 commits behind, with a limiter in the database, a purge of reports and a change of the table rights | they were written against an older `main` and touch the same files | merge what is wanted, close the rest |
| 10 | **The repository is 206 MB** (the search indexes, no Git LFS), and the function carries 136 MB of Vercel's 250 | history would have to be rewritten | — |
| 11 | No `LICENSE`, and the texts of the books are in the repository | a legal decision | the institute |
| 12 | Comments that are out of date: the head of `products.js` (three products), the long list of free engines in `kosh.js`, "DRAFT STATUS" in `gg-i18n.js`, the Firebase names in `kosh.js` and `site.js`, and `firestore.rules` | change them when you work in these files anyway | nothing |

Done in v44.75, and no longer open: reader reports are kept (`api/feedback.js` and `api/reviews.js` write to the table `reviews`; before, plain feedback was refused by the database and only logged), the false "OLD FILES DETECTED" of `server.py`, and the key file that `server.py` served under another spelling.

## Open points for the owner

Needs a person, not code:
- **Somebody who reads the languages:** Hindi and Gujarati interface texts by the institute; German, Russian, Arabic and Malay by native speakers. None has been read.
- **Scholars:** the 13 "Common misconceptions"; the draft English meanings in `books/english.js`; the division of the Agamas (Anga, Upanga and so on) in `gg-layer.js`; the starter questions in `kalanidhan/test-starter.json`; the wrong font marks in the data.
- **Maharajsahebji** should be told that the परिचय is now shown in Browse (decided on 20 November 2026).
- The legend of the size codes (A, B, C, P) in Aagam Suchi.

Needs the owner's word after v44.78: the Kosh, the Ask page and all products now open without an account (asking needs one); the role and the language are asked once, in one window; the links of the top bar stand in a side menu. All on the user's word of 2 January 2027. May a guest ask a few questions before signing in? The server allows it (`ALLOW_GUEST_ASK`), the page does not.

Needs the owner's word after v44.75 (done on a request to make the site fit for real use; CLAUDE.md records them as such):
- **The limits are on** (600 calls an hour for one reader, 300 for Moderate, 120 for Max). The owner's earlier word was "anyone can do any amount of queries"; no reader meets these numbers, but they are a change. `RATE_LIMIT_PER_HOUR=0` in Vercel takes them off again.
- **Sign-in is on** (`GG_OPEN = false`, commit `54507af` of 1 January 2027), while CLAUDE.md, README and this file still said "open to everybody". The documents now say what the code does. Is that the intended state?
- **The privacy text** now says that a signed-in reader's conversations are kept with the account and that a record of use is kept (question, answer, country and city; with the email address when signed in). Is that record wanted as it is, and for how long?
- **`supabase/schema.sql` must be run once more** in the Supabase SQL editor (two policies changed; safe to run twice).
- The six translations of the new sentences are drafts, like all the others.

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
