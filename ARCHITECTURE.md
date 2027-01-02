# Architecture

How the Gitarth Ganga research site works, written from the code of **v44.49 (1 January 2027)**.

- The rules that may not be broken: [CLAUDE.md](CLAUDE.md). Where this file and CLAUDE.md differ, CLAUDE.md wins.
- How to work on the site, traps, open points: [HANDOFF.md](HANDOFF.md).
- This file says what the code does. When you change the code, change this file in the same commit.

**Contents:** [1 Overview](#1-overview) · [2 Repository map](#2-repository-map) · [3 The Kosh as data](#3-the-kosh-as-data) · [4 Products and sources](#4-products-and-sources) ·
[5 Pages and routing](#5-pages-and-routing) · [6 Server API](#6-server-api) · [7 How a question is answered](#7-how-a-question-is-answered) · [8 The search](#8-the-search) ·
[9 The checks](#9-the-checks-what-may-be-shown) · [10 Parts of the site without AI](#10-parts-of-the-site-without-ai) · [11 Languages](#11-languages) · [12 Access and accounts](#12-access-and-accounts) ·
[13 Switches and settings](#13-switches-and-settings) · [14 Browser storage](#14-browser-storage) · [15 Outside services and privacy](#15-outside-services-and-privacy) ·
[16 Built files and how to rebuild them](#16-built-files-and-how-to-rebuild-them) · [17 Local and production](#17-local-and-production) · [18 Feature map](#18-feature-map-where-everything-lives) · [19 Measurements and limits](#19-measurements-and-known-limits) · [20 Auth, plans, sync, reviews, and admin](#20-auth-plans-cloud-sync-reviews-and-admin-panel)

---

## 1 Overview

A static site (plain HTML, CSS and JavaScript, no framework, no build step) with a few Vercel functions in `api/`. It lets readers browse a Jain scriptural encyclopedia (the Arya Yug Vishay Kosh), read one printed book, look things up in
three directories, and ask questions in any language. Answers are written by AI, but **a reader only sees a statement that rests on a quotation which the page itself took, letter for letter, from the institute's own texts.**

```mermaid
flowchart LR
  B[Browser: page and scripts] -->|"POST /api/chat"| C[api/chat.js]
  C --> M["api/_mind.js: reads the question, searches"]
  C --> A["api/_all.js: counts words, no AI"]
  M --> I[("index files in api/_*: vectors, words, texts")]
  C -->|key added here| O[OpenRouter]
  M --> O
  O --> R[Claude, bge-m3, re-ranker]
  B -->|static files| S[("Kosh passages: kosh-data.js, books/. Volume 1: kalanidhan/")]
```

Four ideas explain most of the design:

1. **Search only decides where to look.** The server sends back places (`5.12#3` = the passage with index 3 in sub-subject 5.12). The page reads the passage from the Kosh data itself.
2. **The AI names sentences by number; the page puts in the words.** No model ever copies scripture, so no letter can change.
3. **What can be looked up is looked up, not generated.** "How many", "all definitions of", "what does this book hold" are read from tables by rules.
4. **Every step may fail.** Without vectors the words search works, without the reading step the older way works, without a second check the first check still holds.

There is no database and no server state. Everything a reader keeps is in their own browser.

## 2 Repository map

```
index.html  achaurya.html  ask.html  product.html  kosh.html  help.html   the six pages
diagnose.html                 engine self-test, localhost only (not deployed)
style.css  gg-v44.css         styles (gg-v44.css: Browse and the Kosh page)
kosh.js                       core of every page that asks the AI: matching, prompts, calls, checks
kosh-*.js  round*.js  gg-*.js the features, one file each (section 18)
site.js                       shell of every page, product pages, reader of Volume 1, the sign-in gate
products.js                   the list of products and which source each one answers from
kosh-data.js  books/          the Kosh: names, passages, draft English meanings, verse index
kruti-data.js  aagam-data.js  pariv-data.js   the three directories
kalanidhan/                   Aagam Kalanidhan, Volume 1: pages, pieces for the search, images
care/gate.json                data of the check for a person in need
lang/                         interface texts in German, Russian, Arabic, Malay
api/*.js                      the functions. A name that begins with _ is a module or data, never a route
api/_*.json  api/_*.bin       the search indexes and the server-only books
levels.config                 which engine answers at which level
server.py  START SERVER.bat   local server that plays the part of api/ (incomplete, section 17)
vercel.json  .vercelignore    routes, headers, and what is never deployed
_source/                      build scripts and inputs, never deployed
```

Not in the repository, kept on the owner's computer: `_notes/` (the `CHANGELOG-vNN.md` files), `_backups/`, `_audit-a5/`, the `tests/` folder and `Work\scripts`. Comments in the code name files from there; you cannot open them here.

## 3 The Kosh as data

**Vishay** (subject, 7) → **sub-subject** (507, numbered `vishay.n`) → **passage** (11,042). A passage is stored as `{ t: head, s: text, g: [granth address] }`.

| Vishay | Shown as | Stored in the data as | Sub-subjects | Passages |
|---|---|---|---|---|
| 1 | अचौर्य (Achaurya) | अचौर्य | 41 | 546 |
| 2 | पापस्थानक (18 Paap Sthanak) | पापस्थानक | 44 | 918 |
| 3 | १८००० शीलांग रथ (18000 Shilang Rath) | अढारह हजार रथ | 18 | 197 |
| 4 | अनशन (Anashan) | मरण एवं संलेखना | 56 | 1,212 |
| 5 | अनुयोग शैली (Anuyog Shaili) | अनुयोगशैली संबंधी | 101 | 2,108 |
| 6 | अपरिग्रह (Aparigrah) | अपरिग्रह | 49 | 1,131 |
| 7 | अरिहंत (Arihant) | अरिहंत | 198 | 4,930 |

- **Names.** The stored name never changes. What the reader sees comes from `ggVishayShow` in `gg-arrange.js` and `VISHAY_DISPLAY` in `kosh.js`. Order everywhere: `ggVishaySort`, by number.
- **Head** (`t`): the kind of passage, such as स्वरूप, व्याख्या, व्युत्पत्तिअर्थ, पर्यायवाची, लक्षण. Shown exactly as stored.
- **Granth address** (`g`): "work commentator commentary, chapter, verse". The granth *name* is the part before the first `,` or `>`.
- **परिचय**: the institute's own introduction to a sub-subject (Gujarati, then Hindi). In Vishay 1 it is a passage of type परिचय; in Vishays 2 to 7 it is the field `parichay`. It is never a reference card, never countable, never quotable. It is shown only at the top of a sub-subject's page in Browse, and given to the AI only as background (`parichayText` in `kosh.js`).
- **Text layer**: root text, Niryukti, Bhashya, Churni, commentary, by whom. It is not stored; `gg-layer.js` reads it from the address and the marks inside a passage (मू॰ निर्यु॰ भा॰ चू॰ टी॰ व्या॰ अव॰ छा॰).

**Files.** `kosh-data.js` holds all names and the passages of Vishay 1. The printed Parts are in `books/`: `books/parts.js` lists them, `books/part1.js` … `books/part6.js` are their lists, and the folders `books/part1/` … `books/part6/` hold the passages, one or
more small files for each sub-subject, fetched only when it is opened or asked about (`ggPassages`, `ggEnsurePassages` in `kosh-books.js`). Part 1 = Vishays 2 to 4, Part 2 = Vishay 5, Part 3 = Vishay 6, Parts 4 to 6 = Vishay 7.
`books/names.js` has every name with its passage count and is the source of all counts on the site (`ggBrowseCounts` in `browse-data.js`). The `status: "test"` in `books/parts.js` is an old word with no effect; the Parts are live.

The passage files are packed (XOR and base64), which stops plain copying. That is not encryption and protects nothing secret.

## 4 Products and sources

`products.js` holds 27 products. `ask.from` is **the one place** that says which source a product may answer from.

| Group | Products | `ask.from` | Where the text is |
|---|---|---|---|
| The Kosh | `arya-yug-vishay-kosh` | `kosh` | public files, asked on `achaurya.html` |
| Directories | `aagam-suchi` (1,798 records), `kruti-suchi` (1,568), `jain-kruti-parivarik-kosh` (2,046) | their own id | `aagam-data.js`, `kruti-data.js`, `pariv-data.js` |
| Aagam Kalanidhan, Volume 1 | `aagam-kalanidhan` (the whole volume, with the reader) | `kal` | `kalanidhan/` |
| Its books one by one | `kal-mangal-presthan` … `kal-annexure`, `kal-flow-chart` (13) | `K001` … `K012`, `KFC` | the same pieces, limited to one book |
| Manthan | `manthan-1` … `manthan-5` | `M1` … `M5` | `api/_books.json`, server only |
| Other works | `dharmatirth-1`, `dharmatirth-4`, `13-kosh`, `charts` | `DT1`, `DT4`, `K13`, `C17` | `api/_books.json`, server only |

`K13` is the introduction to the 13 Kosh, **not** a book of Volume 1; the code always excludes it from the pattern `K` + three digits.

Every product answers from its own source only. `ask.html` without `?in=` asks all of them together (the thirteen single books are left out there, because `kal` contains them). The Kosh's own page never uses another source.

**Server-only books.** `api/_books.json` holds 5,277 pieces of nine books. A page gets only the pieces near a question, or one chapter that is asked for, and only from an open book (`openBooks` in `api/_search.js`). All nine are open; `BOOKS_CLOSED` closes one.

**Aagam Kalanidhan.** `kalanidhan/data/*.json` are the pages for the reader; `kalanidhan/kal-pieces.json` are 4,154 pieces for the search, with `hooks` (137 pieces carry pointers from the book itself: a mark, a footnote, "see remark no. 2"). Pages that must not be published are stubs without text.

## 5 Pages and routing

| Address | File | What it is |
|---|---|---|
| `/`, `/home`, `/products`, `/how-it-works`, `/plans`, `/about` | `index.html` | the home page; `gg-views.js` shows one view at a time. Old `#hash` links still work |
| `/achaurya.html` (`#ask`), `/browse`, `/browse/<vishay>`, `/browse/<vishay>/<n.m>` | `achaurya.html` | the Kosh: Ask and Browse |
| `/ask.html` | `ask.html` | ask all products, or one |
| `/product.html?id=` | `product.html` | a product's page, the directories, the reader of Volume 1 |
| `/kosh.html` | `kosh.html` | the seven subjects as cards |
| `/help.html` | `help.html` | help |

`cleanUrls` is off, so `/ask` and `/product` are 404. The `/browse` and home addresses are rewrites in `vercel.json`, repeated by hand in `server.py` (`do_GET`).

**Address parameters**

| Page | Parameter | Meaning |
|---|---|---|
| achaurya | `v=`, `no=` | open a Vishay, or one sub-subject |
| achaurya | `q=`, `qf=` | put a question in the box (it is not sent by itself) |
| achaurya | `chat=`, `field=`, `sel=` | open a conversation, choose a field, select a subject |
| achaurya `#browse` | `g=`, `gq=` | choose a granth, or open the granth picker with these words |
| ask | `in=` | the product; none = all |
| ask | `ask=` | the question, asked at once on a fresh visit; `chat=` a kept conversation |
| ask | `remark=`, `map=1` | the remark behind a pressed question; open the map |
| ask | `check=1` | the scholars' test page (`gg-tests.js`), not linked anywhere |
| product | `id=`, `q=`, `open=`, `cite=` | product, search words, one record, mark a cited quotation (`gg-mark.js`) |
| any | `auth=`, `next=` | sign-in links, only used when accounts are on |

**Scripts.** The pages load classic scripts in a fixed order; a later file wraps functions of an earlier one. The order in the HTML *is* the architecture. Three rules:
- `gg-open.js` is first on every page, before anything reads the session.
- On the two asking pages the order of the wrappers of `askAI` decides what runs first: the file loaded **last runs first**. `gg-care.js` is always the last wrapper.
- Every script and style tag has one `?v=` stamp, now `v44.49-2027-01-01`. The same stamp stands inside `gg-answer.js`, `gg-ask.js`, `gg-care.js`, `gg-i18n.js` and `gg-kal.js`, which fetch files themselves.

**Headers** (`vercel.json`): nothing is cached without asking the server again; `nosniff`, `SAMEORIGIN`, HSTS, `microphone=(self)` (voice needs it). `/api/_…` redirects to the home page. `robots.txt` and the meta tags keep search engines and AI crawlers out.

## 6 Server API

| Route | File | Does |
|---|---|---|
| `GET /api/health` | `api/health.js` | `{ ok, key, testing, cache, wider, web, why, sources, limits }`. `key` says whether the OpenRouter key is set. `v: "43"` is only a marker for the page, not the release |
| `POST /api/chat` | `api/chat.js` | everything that reaches OpenRouter, and the word count. The only route to it |
| `GET /api/models` | `api/models.js` | OpenRouter's public model list |
| `POST /api/feedback` | `api/feedback.js` | writes feedback and answer reports to the function's log |

**Order of the checks in `api/chat.js`:** POST only (404) → same site (403) → access code, if set (403) → size up to 120 KB (413) → switches for the wider section (403) → rate limit, if set (429) → key present (500).

**`kind` in the request body**

| `kind` | What happens | Engine |
|---|---|---|
| `mind` | reads the question and searches (`api/_mind.js`). With `stream: true` the first line is `{first}`, the last the whole reply | the level's first; at Moderate and Max its Sonnet |
| `answer` | writes the answer by sentence numbers | the level's |
| `check` | compares the finished text with the passages | `LEVEL_CHECK` |
| `verify` | second reading of the points; the summary | Min, or the level's for the summary |
| `all` | counts words in the whole texts, or gives the contents of a book | none, and no key needed |
| `search` | the older search by meaning and words | embeddings only |
| `route` | the older reading of a question | Min or Moderate |
| `article`, or no `kind` | sections of an article; overviews, "Explain in more detail" and other calls of the older way. (`kal` is still accepted, but no page sends it since v44.48) | the level's |
| `beyond` | the wider-knowledge section, **switched off** | the level's |

**What the server decides, whatever the page sends:** the engine (the page sends only a level and the attempt number), the length cap, no streaming of engine text, no engine names in the reply. `shape()` in `api/_util.js` adapts a request for Claude (no temperature, little
thinking, room for the thinking added to `max_tokens`). A failed call is logged with OpenRouter's status and reason, never with the question or the key.

**Levels** (`levelModels` in `api/_util.js`; environment variable, then `levels.config`, then `LEVEL_DEFAULTS` in the file. `levels.config` is not deployed, so on the live site only the first and the last count):

| Level | 1st engine | 2nd | 3rd |
|---|---|---|---|
| Min (default) | `anthropic/claude-haiku-5.5` | `anthropic/claude-haiku-4.5` | `anthropic/claude-sonnet-5.6` |
| Moderate | `anthropic/claude-sonnet-5.6` | `anthropic/claude-haiku-5.5` | |
| Max | `anthropic/claude-opus-5.6` | `anthropic/claude-sonnet-5.6` | |
| Check | `anthropic/claude-sonnet-5.6` | | |

Embeddings: `baai/bge-m3`. Re-ranking: `nvidia/nemotron-3.5-rerank-8b`. Both go through OpenRouter and are not in `ALLOWED_MODELS`, which is for answers.

**Cache** (`api/_cache.js`): a complete reply to exactly the same request is kept for one day, in the function's memory and, on Vercel, in the Runtime Cache (the only npm package, `@vercel/functions`). The key is a fingerprint of the request. Nothing asked inside a
conversation is kept. There is no cache by similar meaning, on purpose.

## 7 How a question is answered

### 7.1 Before anything is searched

`askAI` is wrapped several times. A question passes these in order; each may answer it and stop.

| Order | File | Asks |
|---|---|---|
| 1 | `gg-care.js` | Does somebody say that they do not want to live, are hurt or in danger? Then helplines, and nothing is sent or kept. Runs on the reader's device with `care/gate.json` |
| 2 | `gg-desk.js` | A greeting, "yes, go on", "source?", "say it more simply", several questions in one message? |
| 3 | `gg-lang.js` | Another language than English, Hindi or Gujarati? Translate it, and let the care check read the translation |
| 4 | `gg-guard.js` | An insult to a Maharaj Saheb or to Jainism? One calm sentence, nothing searched |
| 5 | `askAI` itself | `kosh.js` on the Kosh page (with small wrappers in `kosh-research.js` and `kosh-plus.js`), `gg-ask.js` on `ask.html` |

### 7.2 What kind of question is it?

`askAI` then tries, in this order, to answer without free search:

1. an article or a thesis → offers the article mode (`gg-article.js`);
2. a look-up: "definition of", "all synonyms", "what does this granth say on" → `ggDesk.plan` reads the Kosh as a table (sub-subject, head, passage, granth) and shows it complete. The AI then explains exactly those passages;
3. a count: "how many", "find all", "list every" → `gg-all.js` and `api/_all.js` go through the whole text. For places the list is the answer; for "how many kinds" the AI gets it as a fact;
4. an overview of a Vishay → built by the page from the names;
5. a verse pasted into the question → `ggQuoted` in `gg-hybrid.js` finds it word for word.

Rules act only when every word of the question was understood (`sure`). Everything else goes on.

### 7.3 Reading and searching: one request, `kind: "mind"`

`ggMind.read` in `gg-mind.js` calls `mind()` in `api/_mind.js`. All of this happens inside one function call:

```
at once      two readings of the question (the "librarian"), each with the full contents of the page's sources before it (api/_contents.json)
             the question as typed, and in its own letters when Hindi or Gujarati was typed in Latin letters, becomes vectors
then         gate: is this about other things altogether?  -> stop, offer "Search anyway"   (not inside a conversation)
then         first search by words and meaning -> the first passages go to the page as a line of their own, about 1 to 3 seconds after the question
meanwhile    the re-ranker reads the first 60 places again; used if it comes in time, never waited for
then         the two readings are joined: agree()
then         everything they wrote is searched too: the plain English question, three sentences "as the scripture would say it", technical terms, the parts of a comparison
then         all lists are joined by rank: fuse(), gather(). Passages of another layer of the same place are put beside them: kin()
```

A reading returns JSON: `asked`, `subs`, `lines`, `terms`, `lang`, and when they apply `outside`, `talk`, `again`, `unclear`, `respect`, `kind`, `parts`, `asks`, `look`, `works`, `persons`. `tidy()` drops everything that is not allowed. The sentences in `lines` only find a
place; they are never shown and never a source. "Outside" and "talk" count only when both readings say so, an insult when one does.

### 7.4 The answer: `ggMind.answer`

The same loop for both pages (`gg-mind.js`):

1. `units()` reads the passages from the Kosh data; of a long one, the parts that speak of the matter. On `ask.html`, `gather()` in `gg-ask.js` adds pieces of Volume 1 (`gg-kal.js`), of the server books (`gg-books.js`) and directory records.
2. `number()` gives every sentence a number (`#3.2`). A verse is never cut (`verseSpans` in `kosh.js`).
3. `prompt()` makes the instructions for this kind of question (a reason, a difference, an article) and this reader (student, teacher, researcher).
4. The engine replies with JSON: points, each with the numbers that prove it, a short answer, differences, gaps, and the next questions.
5. `fill()` puts in the source's own sentences for the numbers.
6. `groundCheck()` and the other checks of section 9 run.
7. If something is missing, the engine says what, and **one** more search is made. At most 3 failures and 5 calls.
8. The second reading (`ggSecond`) and the summary (`ggSum.add`) work side by side; `ggWeigh` compares every finished sentence with the passages.

The reader sees: first passages → the checked quotations → the whole answer. Engine text is never shown while it is being written.

### 7.5 What stands on the page

| Kosh page | `ask.html` |
|---|---|
| the स्वरूप passages of the sub-subject first, placed by the page (`showLeadCards`); folded when the sub-subject was not asked for (`ggAside`) | the quotations first |
| the points with their quotations | the summary for a student, teacher or researcher, with small numbers that lead to the quotations |
| the summary, related sub-subjects | a last question that can be pressed |

On `ask.html` the answer to that last question is prepared in the background (`ready` in `gg-ask.js`), so a press shows it at once. This roughly doubles the AI calls of a question.

### 7.6 The older ways, still in use

`groundAttempts` in `kosh.js` (the engine copies its quotations, which are then looked for) with the router `ggRoute` (`round13.js`) serves articles, overviews, "Explain in more detail", and every question when the reading step is not available, for example on `server.py`. Do not delete it.

**Articles** (`gg-article.js`): a plan with 4 to 7 sections, then each section through `groundAttempts` with its own search. The AI's own reasoning stands in one marked block ("AI reasoning, not from the Kosh"). The list of sources is made by the page.

**Wider knowledge and web search** (`round9.js`, `round11.js`): built, switched off (`WIDER_KNOWLEDGE=0`, `WEB_SEARCH=0`).

## 8 The search

| Index | Holds | Used for |
|---|---|---|
| `api/_kosh-vectors.*` | 46,097 vectors of 1,024 numbers: names, plain meaning of each passage, questions it answers, everyday questions | meaning |
| `api/_kosh-words.*` | a word index (BM25) of the same lists, words as hashes | words |
| `api/_kal-vectors.*`, `api/_book-vectors.*`, `api/_book-words.*` | the same for Volume 1 (4,154) and the server books (10,554) | meaning, words |
| `api/_text.json`, `api/_text.bin` | every word of every text by its stem, compounds split, 2,188 Sanskrit-Prakrit pairs, works and layers, passages of the same place | exact words in any script |
| `api/_kosh-text.bin` | the passages themselves, for the re-ranker; never sent to a page | second look |
| `api/_all-words.json` | every word with every place (13,309 places) | counting |
| `api/_contents.json` | names and short meanings of all sub-subjects, chapters of all books | reading the question |
| `api/_gate.json` | a small learned classifier | "is this about the books at all?" |
| `api/_rag.json` | the learned weights, and what was measured | joining the lists |

- **Weights are learned, not chosen** (`_source/hybrid-search/learn.py`, from training questions). Never edit `api/_rag.json` or `api/_gate.json` by hand.
- **Every vector call checks itself:** the first text of a call is a fixed sentence; if its vector differs from the stored one, the search goes on with words alone (`CHECK_MIN` in `api/_search.js` and `api/_mind.js`).
- **Scripts.** `api/_skt.js` brings Devanagari, Gujarati, IAST, ITRANS and plain Latin to one spelling, takes off endings, splits compounds and knows the sound laws between Sanskrit and Prakrit. `api/_words.js` is the older, simpler reading for the BM25 lists.
- **A named scripture** ("in the Bhagavati …") brings its passages forward, also where another work quotes it (`named`, `cites` in `api/_text.js`).
- **Joining:** reciprocal rank fusion with the constant `NEAR = 5` in `api/_mind.js`.
- **No vector database:** about 60,000 vectors are compared exactly in well under a second inside the function. See `_source/hybrid-search/README.md`.

## 9 The checks: what may be shown

In the order in which they run. Every one only takes away or corrects; none adds a source.

| Check | Where | What it stops |
|---|---|---|
| Care | `gg-care.js` | answering with passages when a person is in need |
| Respect | `ggGuard` in `gg-guard.js`, `respect` in the reading | insults, and claims that a Maharaj Saheb spoke against Jainism |
| Outside | `gate()` in `api/_rank.js`, then `outside` from both readings, then "no passage answers" | answers from general knowledge |
| Numbers | `fill()` in `gg-mind.js` | a changed letter in a quotation |
| Proof | `groundCheck()` in `kosh.js` | a point without a quotation of at least 15 letters found word for word in the text that was sent; repeats, filler, leaked instructions |
| Quotations in sentences | `ggExactQuotes()`, then `verifyQuotes()` in `kosh.js` | a quotation inside a sentence that the Kosh does not have |
| Names | `ggNamed.strange()` in `gg-guard.js` | a scripture, commentator or verse number that the sources of this sentence do not have |
| Maharaj Sahebs | `ggNoNames()` in `gg-guard.js`, list in `teacher-names.js` | their names in the AI's sentences, except the commentator of the passage the sentence rests on |
| Support | `ggBacked()` in `kosh.js` | summary sentences whose words the points do not carry |
| Second reading | `ggSecond()` in `gg-verify.js` | points whose quotation does not say that, or does not answer the question; repeated meaning |
| Summary | `check()` in `gg-sum.js` | sentences, numbers and names the points do not have |
| Against the original | `ggWeigh()` in `gg-verify.js`, by the stronger engine | a sentence that turns the passage round ("may" for "may not") |
| Translation | `whole()` in `gg-lang.js` | a translated text in which a number or an Indian word was lost |

If the two AI checks (second reading, `ggWeigh`) cannot be reached, the answer is shown as the rules left it. None of this makes a wrong explanation impossible; it makes a wrong *quotation* impossible and a wrong explanation rare. Never promise more than that.

## 10 Parts of the site without AI

- **Browse** (`gg-v44.js`, `browse-data.js`, `gg-find.js`, `gg-arrange.js`): Vishays, sub-subjects, passages under their heads; filters for Vishay, type, granth, text layer and commentator with live counts; first letter; sort; a granth picker. The counts of granths come from `search-index.js`, loaded only when needed. Spellings of one granth are shown as one row through `granth-aliases.js` (display only).
- **Alphabetical order** of Devanagari is always `ggFind.compare`.
- **Home search** (`omni.js`): one box across all products, without AI.
- **The directories** (`site.js` with `suchi.js`): every record shows the printed title, a transliteration, its parts and fields, and "What the shorthand means". The AI layer for them (`suchi-ai.js`) turns a plain sentence into filters, explains a record, or translates it. **It never states a bibliographic fact**; publishers, years and authors come only from the catalogues. The size codes (A, B, C, P) and the mark (अ.) are shown as they stand, because the page that explains them was never supplied in a readable form.
  Source: 1,568 of 1,571 kritis and 1,798 of 1,799 publications of the institute's two printed catalogues. The Roman spelling of titles is mechanical (`iast()` in `suchi.js`) and needs no AI; the translation is `translateRecord()` in `suchi-ai.js` and can be taken out without touching anything else.
- **The reader of Volume 1** (`ggKalReader`, `ggKalPageHTML` in `site.js`; `gg-read.js`): printed lines are joined to sentences without changing a letter; marks open their notes.
- **Tools** (`gg-tools.js`): research notes with export to Word and slides (`vendor-docx.js`, `vendor-pptxgen.js`), dictionary, misconceptions and glossary (`gg-clarifications.js`), citations, My account, privacy text, "Delete my data from this device". `gg-dash.js`: dashboard, coverage, compare, bibliography, collections.

## 11 Languages

- **Interface:** English in the pages; Hindi and Gujarati in `gg-i18n.js` (about 1,060 entries and the patterns for texts with numbers); German, Russian, Arabic and Malay in `lang/<code>.js`, loaded when used. A missing entry stays English. Arabic turns the page right to left.
- **What is never translated:** anything inside `[data-no-i18n]`, Kosh passages, dictionary entries, quotations, AI answers (they are written in the right language). The page's own words inside an answer carry `data-i18n-own`.
- **Answers:** in the language of the question (`answerLang` in `kosh.js`). Hindi or Gujarati typed in Latin letters is answered in plain English. Any other language is answered through a translation there and back (`gg-lang.js`). Articles are in English.
- All texts that are not English were written by AI and **have not been read by the institute or by native speakers**.

## 12 Access and accounts

**Since v44.78:** every page opens without an account (`requireAccess` in `site.js` lets everybody in); `askAI` asks for the account over the page and keeps the question (`gg.pendingQ`, asked again by `gg-nav.js` after the `gg-session` event). The bar and the side menu of every page are `gg-nav.js` and `gg-shell.css`; the welcome window is in `gg-outlang.js`. Addresses have no `.html` (`cleanUrls` in `vercel.json`; `server.py` does the same).

`gg-open.js` has one switch, `GG_OPEN`. **Since 1 January 2027 it is `false`: sign-in and the three demo plans are on** (Supabase, section 20; a plan is activated at once and nothing is charged). What follows in this paragraph describes `true`, the open site of v44.32 to v44.49: each visitor gets a guest session with every feature; Firebase is not loaded; plans, payment and sign-in are hidden by CSS (`html.gg-open`); two wordings of a text are marked `.when-open` and `.when-plans`.

Nothing was deleted. With `GG_OPEN = false`:
- `gg-firebase.js` loads Firebase Authentication (project `gg-research-355ac`; the web configuration in that file is public by design). Without it the old local demo accounts are used.
- `site.js` guards the pages in `GATED_PAGES`; only a product with `noAccount: true` (Aagam Kalanidhan) opens without an account (`ggNoAccountPage`).
- Plans are in `gg.session.plan` and the daily count in `gg.quota`, **both in the browser. They are advice, not protection.** Real limits need accounts that the server checks; the code calls this G3.

What does protect the site today: the key is only on the server, the same-site check, the fixed list of engines, the length caps, the credit at OpenRouter, and `ACCESS_CODES` if it is set.

## 13 Switches and settings

**Environment variables** (Vercel → Settings → Environment Variables; a change needs a new deployment). Numbers are read by `setting()` in `api/_util.js`: environment, then `limits.config`, then the default.

| Name | Default | Effect |
|---|---|---|
| `OPENROUTER_API_KEY` | none | **required.** Never anywhere else |
| `ACCESS_CODES` | empty | testing mode: every question needs one of these codes |
| `ALLOWED_ORIGINS` | empty | further domains that may call the API |
| `BOOKS_CLOSED`, `BOOKS_OPEN` | empty | close or open server books by id (`M1,DT4` or `all`); closed wins |
| `LEVEL_MIN`, `LEVEL_MODERATE`, `LEVEL_MAX`, `LEVEL_CHECK` | see section 6 | engines, separated by commas, only from `ALLOWED_MODELS` |
| `RATE_LIMIT_PER_HOUR`, `RATE_LIMIT_MIN`, `RATE_LIMIT_MODERATE`, `RATE_LIMIT_MAX`, `RATE_LIMIT_ARTICLE`, `RATE_LIMIT_KAL`, `RATE_LIMIT_VERIFY` | 600 an hour in all, 300 for Moderate, 120 for Max, 600 each for article sections, the Kalanidhan part and the check (v44.75; before: 0). 0 = no limit | calls per visitor and hour; a signed-in reader is counted by account. Counted in each function instance, and across all of them when `KV_REST_API_URL` and `KV_REST_API_TOKEN` are set (`api/_rate.js`). The admin console can set the hourly number (`api/_settings.js`) |
| `WRITE_LIMIT_FEEDBACK`, `WRITE_LIMIT_EVENTS`, `WRITE_LIMIT_PLAN`, `WRITE_LIMIT_SYNC` | 40, 900, 30, 240 | what one visitor may write in an hour (reports, the activity log, plan changes, cloud sync). On also when the limits on questions are 0 |
| `MAX_TOKENS` | 9000 | longest reply |
| `WIDER_KNOWLEDGE`, `WEB_SEARCH`, `SOURCES_FILE_ONLY`, `WHY_LINE` | 0 | features that are switched off |
| `ALLOW_MODEL_PICK` | 0 | only for a private test copy: the page may name an engine |

**Files:** `levels.config` (engines, local only, never deployed), `limits.config` (numbers, local only, never deployed), `books/sources.json` (sites for the web search, unused while it is off), `_source/hybrid-search/sources.json` (every source of the search and its opening day; read by the build).

**In the code:** `GG_OPEN` (`gg-open.js`); `AI` in `kosh.js` (`key` stays empty, `showModelChoice: false`); `SWAROOP_SHOW` in `kosh.js` (how many स्वरूप passages stand first, 2); `LIVE_HOSTS` in `gg-analytics.js` (empty = any public address of the site is counted).

**Model lists that must agree:** `AI.primary` and `MODELS` in `kosh.js`; `ALLOWED_MODELS` and `LEVEL_DEFAULTS` in `api/_util.js`; `ALLOWED` and `LEVEL_DEFAULTS` in `server.py`; `levels.config`; and the engine names in `round10.js`, `round13.js` and `suchi-ai.js` (used only when the key is in the page). The server silently takes the first allowed engine for one it does not know.

## 14 Browser storage

All names begin with `gg.`; "Delete my data" (`wipeStores` in `gg-tools.js`) removes them by that beginning. Only `gg.quota` is kept.

| Name | Holds |
|---|---|
| `gg.chats`, `gg.chatCur`, `gg.chatlog` | conversations of the Kosh page |
| `gg.asks` | conversations of `ask.html` (40), each with its product |
| `gg.hist` | whether conversations are saved |
| `gg.rnotes`, IndexedDB `gg-notes` | research notes (`gg.notes` is the older name; `gg.brief`, `gg.brief.full`, `gg.brief.paper` belong to the short notes of an answer) |
| `gg.session`, `gg.authsrc`, `gg.accounts`, `gg.planlog`, `gg.quota` | session, and the parts used only with accounts |
| `gg.lang`, `gg.theme`, `gg.role`, `gg.persp`, `gg.level`, `gg.readsize`, `gg.voice`, `gg.script`, `gg.fmt`, `gg.why`, `gg.know`, `gg.followups`, `gg.show.*`, `gg.sideopts` | the reader's choices |
| `gg.found`, `gg.words` | checked "how many kinds" answers; spellings of an English word that the engine gave once |
| `gg.read`, `gg.srchhist`, `gg.srchhist.on`, `gg.missed`, `gg.engineLog`, `gg.notices.seen` | reading history, searches, questions without an answer, small records |
| `gg.checks` | the scholars' test questions |
| `gg.reports`, `gg.feedback`, `gg.feedbacklog`, `gg.rating`, `gg.contrib` | what the reader sent, as their own copy |
| `gg.vid` | a random number that stands for this browser in the rate limit |
| `gg.access` | the access code, in testing mode |
| `gg.model`, `gg.orkey` | only for tests. `gg.model` is cleared while there is no model choice |

Session storage: `gg.next`, `gg.pendingQ`, `gg.browse.next`, `gg.testing`.

## 15 Outside services and privacy

| Service | Gets | When |
|---|---|---|
| OpenRouter, and the AI companies behind it | the question, the stated field, the conversation, the matched text | when a question is asked. Never a name or email address |
| Vercel | hosting, function logs, page views (`gg-analytics.js`, only on the live site, search words removed) | always |
| Google Fonts | the visitor's internet address | always |
| Firebase | account data | only with `GG_OPEN = false` |
| The browser's speech service | the sound | only when the microphone is used |

The privacy text stands in `gg-tools.js` ("Privacy policy") in all seven languages. **If you change where data goes, change that text in the same commit.**

Reports on answers go to `/api/feedback`, which is only a log that is kept for a short time. A lasting copy in Firestore (`answer_reports`) needs a signed-in reader and the rule in `_source/firestore-answer-reports.rules.txt`, so **with the site open, no lasting copy exists.**

## 16 Built files and how to rebuild them

Never edit a built file by hand. First ask what is stale:

```bash
node _source/hybrid-search/check.mjs
```

| Built file | Built by | After a change to |
|---|---|---|
| `api/_text.json`, `api/_text.bin`, `api/_kosh-text.bin` | `text-index.mjs` | Kosh data, `books/`, `kalanidhan/kal-pieces.json`, `api/_books.json`, `gg-layer.js`, `api/_skt.js` |
| `api/_all-words.json` | `all-words.mjs` | any text |
| `api/_contents.json` | `contents.mjs` | names, `books/english.js`, `products.js`, any text |
| `kosh-also.js` | `also-names.mjs` | Kosh data, `books/` |
| `teacher-names.js` | `teacher-names.mjs` | the three directories |
| `api/_kosh-vectors.*`, `api/_kosh-words.*`, `api/_rag.json` | the seven steps in `_source/hybrid-search/README.md` | Kosh data, `books/` (also `books/english.js`, `books/everyday.js`) |
| `kalanidhan/kal-pieces.json`, `api/_kal-vectors.*` | `kal.py`, `vectors.py`, `pack.py` | `kalanidhan/data/` |
| `api/_books.json`, `api/_book-vectors.*`, `api/_book-words.*` | `books.py`, `vectors.py`, `pack.py`, `words.mjs`, `learn_books.mjs` | a new pack of the books |
| `api/_gate.json` | `gate.py` | `gate-questions.json`, a new embedding model |
| `care/gate.json` | `care.py` | the exhibition team's check |
| `search-index.js`, `granth-aliases.js` | the owner's scripts `a7_build_aliases.mjs`, then `a6_build_index.mjs` | Kosh data, `books/`. **Not in this repository** |
| `kosh-data.js`, `books/part*`, `books/names.js`, `books/verse-index.js`, `home-data.js`, `kalanidhan/data/` | the owner's scripts | the institute's data. **Not in this repository** |

All scripts without a folder are in `_source/hybrid-search/`. The `.mjs` ones need only Node and take seconds (text index about 25 s); each has `--check`. The `.py` ones for vectors need the bge-m3 model and the input packs, which are not in the repository.

**Tests that are in the repository**

```bash
node _source/hybrid-search/check.mjs
```
```bash
node _source/hybrid-search/bench.mjs
```
```bash
node _source/hybrid-search/desk_test.cjs
```
```bash
node _source/hybrid-search/care_test.cjs
```

In this order: are the built files up to date; the measured checklist (scripts, Sanskrit and Prakrit, whole verses, layers, speed; `--net` adds the gate and needs a key); are 190 questions read in the right way; are personal statements held and questions about the texts let through.

## 17 Local and production

| | Vercel | `server.py` | Node with `api/` |
|---|---|---|---|
| Start | push to GitHub | `python server.py`, port 8100 | `vercel dev`, or the small runner in [HANDOFF.md](HANDOFF.md) |
| Key | environment variable | `.env` or `openrouter.key`, both ignored by git | environment variable |
| Reading and search (`kind: "mind"`) | yes | **no.** It answers `why: "none"` and the page goes the older way | yes |
| Gate, re-ranker, search in every script, first passages, cache | yes | no | yes (cache in memory) |
| Counting, contents of a book, older search | yes | yes, written again in Python | yes |
| `/api/feedback` | yes | no (404) | yes (written to the terminal) |
| `diagnose.html`, `limits.config`, set-up help | not deployed | yes | yes |
| Analytics | yes | no | no |
| Documents (`*.md`), `_source/` | not deployed | `_source/` blocked, documents are served | |

So: **test pages, Browse, design and counting with `server.py`; test answers with the real `api/` code.** An answer on `server.py` is not what the live site would say.

`server.py` repeats rules of `api/_util.js`, `api/_search.js`, `api/_words.js` and `api/_all.js`. Change both.

## 18 Feature map: where everything lives

| Feature | Files |
|---|---|
| Home views, tile collage, pills, counters | `index.html`, `gg-views.js`, `home-fields.js`, `home-data.js`, `gg-count.js`, `motion.js` |
| Search box on the home page | `omni.js`, `gg-find.js` |
| Top bar, language choice | `gg-nav.js`, `gg-i18n.js`, `lang/` |
| Windows, menus, dark mode, product pages, directories, reader of Volume 1 | `site.js`, `round6.js`, `round7.js` |
| Products, shelves, related products | `products.js` (`PRODUCTS`, `SHELVES`, `ggRelated`) |
| Browse: lists, filters, granth picker | `gg-v44.js`, `gg-v44.css`, `browse-data.js`, `gg-find.js`, `gg-arrange.js`, `search-index.js`, `granth-aliases.js` |
| How a passage card is arranged | `ggArrange` in `gg-arrange.js` |
| Text layer and commentator | `gg-layer.js` |
| Loading the passages of a sub-subject | `kosh-books.js`, `books/parts.js` |
| Ask page of the Kosh | `kosh.js` (`askAI`), `gg-mind.js` (`ggMind.kosh`) |
| Ask all products, one product | `ask.html`, `gg-ask.js`, `gg-kal.js`, `gg-books.js` |
| Reading a question, search, joining | `api/_mind.js`, `api/_search.js`, `api/_text.js`, `api/_skt.js`, `api/_rank.js` |
| Answer loop, instructions, numbers | `gg-mind.js` |
| Quotation and proof checks | `kosh.js` (`groundCheck`, `verifyQuotes`, `ggExactQuotes`, `ggBacked`) |
| Second reading, check against the original | `gg-verify.js` |
| Summary, reader's role, next question, small numbers | `gg-sum.js` |
| Next answer prepared in the background | `ready`, `release` in `gg-ask.js` |
| Look-ups, greetings, several questions | `gg-desk.js`, `kosh-also.js` |
| Counting | `gg-all.js`, `api/_all.js`, `api/_all-words.json` |
| Articles | `gg-article.js` |
| Helplines | `gg-care.js`, `care/gate.json` |
| Respect, names of Maharaj Sahebs, common rules of the prompts | `gg-guard.js`, `teacher-names.js` |
| Translation of questions and answers | `gg-lang.js` |
| Under an answer: right or wrong, copy, notes, share; the source beside it | `gg-answer.js`, `gg-mark.js` |
| Cite note, letter to the institute | `gg-cite.js` |
| Map and pictures of an answer | `gg-map.js` |
| Voice | `gg-voice.js` |
| Answer level | `kosh-layout.js`, `levels.config` |
| Chats, notes and passage cards on the Kosh page | `kosh-research.js`, `kosh-plus.js`, `kosh-layout.js`, `round6.js` |
| Older matching and router | `kosh.js` (`rank`, `retrieve`), `gg-match.js`, `gg-shortlist.js`, `gg-hybrid.js`, `round9.js` to `round13.js`, `verse-norm.js` |
| Notes, dictionary, misconceptions, account, privacy | `gg-tools.js`, `gg-dash.js`, `gg-clarifications.js` |
| Notices and release notes | `gg-notices.js` |
| Scholars' test page | `gg-tests.js`, `kalanidhan/test-starter.json` |
| Copy protection | `protect.js` |
| Accounts, the open switch | `gg-open.js`, `gg-firebase.js`, `site.js` |
| View counter | `gg-analytics.js` |

`round6.js` to `round13.js` are named after working rounds, not features; each begins with a comment that says what it does.

## 19 Measurements and known limits

Measured in the last days of December 2026 and on 1 January 2027, on questions kept apart from the learning questions unless it says otherwise.

| What | Result |
|---|---|
| The right passage among the first 5 / first 10 (48 questions written like a visitor's) | 68.8 / 77.1 of 100 |
| The right sub-subject first / among 5, older search alone (508 questions) | 55.9 / 80.9 of 100 |
| The right piece of the nine server books is sent / any piece of the right book (777) | 60 / 85 of 100 |
| Quotations letter for letter as stored, in 12 real answers | 72 of 72 |
| Questions about the books stopped by the gate | 0 of 508 |
| Questions about other things stopped by the gate, on topics it had not seen | 65 of 100; the later steps refuse the rest |
| First passages on the page | about 1 to 3 seconds |
| The whole answer | about 25 to 45 seconds |
| Cost of a question | about 3 to 5 US cents on the Kosh page, about 7 on `ask.html` |

**Known limits**
- Roughly three questions in ten do not have the best passage among the first five. The answer is then partial, or says that no passage was found.
- Hindi and Gujarati in Latin letters are weaker in the older search; the new one turns them into their own letters first.
- Rate limits count inside one function instance and are off.
- The function with its index files is about 145 MB. Vercel's limit is 250 MB unpacked: watch it when a large book is added.
- A conversation of the Kosh page opens again as text, without its small numbers; on `ask.html` it opens as it was.
- The reading of text layers follows rules: 99.9 of 100 passages have a work or a layer, 92.6 of 100 commentaries a known author.

## 20 Auth, plans, cloud sync, reviews, and admin panel

Phase 0–5 infrastructure on **Supabase** (Auth + Postgres/PostgREST). It was built on branch `auth`, which is merged into `main`; `GG_OPEN` is `false` since 1 January 2027, so it is in use. Plans stay a demo: `BILLING_ENABLED = false`, and `POST /api/plan` activates a plan at once. v44.75 (2 January 2027) made the functions write only what `supabase/schema.sql` has, closed the ways from one account or tenant into another, and put what the admin console saves in force; `node _source/api-test/run.mjs` guards all of it. See [SETUP-AUTH-ADMIN.md](SETUP-AUTH-ADMIN.md) for setup steps.

### Auth & tenant segregation (Supabase)

- **`api/_auth.js`**: Verifies Supabase access tokens (`HS256` locally via Node `crypto` when `SUPABASE_JWT_SECRET` is set; otherwise `GET ${SUPABASE_URL}/auth/v1/user`, cached in memory ~60 s for asymmetric ES256/RS256 keys). Enriches `{ uid, email, accessRole, clientId, plan }` from `profiles` via `api/_db.js` (never trusts client bodies or `user_metadata`). Exports `verifyIdToken`, `getAuthContext(req)`, and `requireAuth(req, res, { roles, allowGuest })`.
- **`accessRole` vs reading persona (`role`)**: Authorization uses `accessRole` (`super_admin` | `client_admin` | `member` | `guest`). The scholarly reading persona (`user.role`: `student`/`teacher`/`researcher`) is stored separately in `profiles.reader_role`.
- **`api/_db.js`**: Lightweight Supabase PostgREST client using `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`. Maps logical collection names (`users` -> `profiles`, etc.) and normalizes camelCase <-> snake_case. Exports `dbConfigured`, `dbGet`, `dbSet`, `dbAdd`, `dbUpdate`, `dbDelete`, `dbList`, and `auditLog`. Returns `{ ok: false, code: 'db-not-configured' }` safely when unconfigured.
- **`supabase/schema.sql`**: Complete Postgres schema with `clients`, `profiles`, `subscriptions`, `reviews`, `admin_logs`, `settings`, and Phase 4 sync tables (`conversations`, `notes_papers`, `bookmarks`, `read_log`, `usage_daily`), `handle_new_user()` trigger, `'public'` seed row, and strict **RLS** on every table. Replaces the deprecated `firestore.rules`.
- **`supabase-config.js`, `gg-supabase.js`, `gg-open.js`**: `supabase-config.js` holds the project's public `{ url, anonKey }` (never `service_role`). `gg-supabase.js` is a zero-CDN REST client for Supabase Auth storing session in `localStorage['gg.sb.session']` and exposing the `window.ggAuth` API (with graceful local/guest fallback). `gg-firebase.js` remains only as a thin deprecated shim. `gg-open.js` has `W.GG_OPEN = false` (accounts on), `W.GG_PAYWALL_MODE = 'preview'`, `W.GG_BILLING_ENABLED = false`, and guest `accessRole: 'guest'`, `clientId: 'public'`.
- **Server guards & security headers**: `api/me.js` serves/updates safe profile fields; `api/models.js` requires `GET` + `sameSite` + `super_admin`; `api/chat.js` checks optional auth context and `usage_daily` when enforced. `vercel.json` adds `Content-Security-Policy-Report-Only` and `X-Robots-Tag: noindex, nofollow` on `/admin.html` and `/api/admin/(.*)`.

### 3-plan model, instant mock activation & billing seam

- **`plans-config.js` & `api/_plans.js`**: Canonical 3-tier catalog: `free` ($0, 3 questions/day), `basic` ($1, 10 questions/day), and `unlimited` ($8, unlimited questions/day). Exposes `window.ggPaywall` in the browser.
- **`api/_entitlements.js`**: `checkEntitlement(ctx, feature, usage, opts)` evaluates tier/quota limits (`'preview'` soft-allows; `'enforced'` returns HTTP `402`). `opts` carries the mode and the plan limits the admin saved.
- **`api/_settings.js`** (v44.75): what the admin console saved (`settings` row `runtime`, column `data`): paywall mode, whether guests may ask, the hourly limit, and for each plan the questions a day and the highest level. Read at most once a minute; `api/chat.js`, `api/me.js` and `api/plan.js` use it. Without a saved row the environment decides, as before.
- **`api/_billing.js`**: Non-functioning billing seam (`BILLING_ENABLED = false`) exporting `createCheckoutSession`, `handleWebhook`, `cancelSubscription`, and `syncEntitlement` for future Stripe/Razorpay integration.
- **`api/plan.js`**: `GET` returns plan catalog and current entitlements; `POST` performs instant mock activation (`free`/`basic`/`unlimited`, `activated: true`, `billingEnabled: false`) and persists to `subscriptions` + `profiles` when Supabase is configured.

### Cloud sync, profile, unified reviews & admin panel

- **`gg-sync.js`** (v44.75): the one place in the browser for the cloud copy. Whole conversations and papers, merged and never written over, deleted stays deleted, one account for each browser's data, only what changed is sent. `gg-context.js` calls it after an answer and at sign-in (conversations), `gg-profile.js` on its two buttons (everything).
- **`api/sync.js`** (v44.75): `GET`, `POST` and `DELETE`. Every row's id begins with the account id, put there by the server, so no reader can name another reader's row. A conversation or paper is kept whole in the jsonb column; only columns of `supabase/schema.sql` are written.
- **`api/sync.js` & `profile.html` / `gg-profile.js`**: Authenticated Phase 4 cloud sync (`GET`/`POST /api/sync`) for `conversations`, `notes_papers`, `bookmarks`, `read_log`, and read-only `usage_daily` (size-capped, never accepts client writes to `usage_daily`, `accessRole`, `clientId`, or `plan`). `profile.html` hosts account details, plan activation ($0/$1/$8), daily quota status, **Sync to Cloud**, and **Pull from Cloud**.
- **`api/reviews.js` & `api/feedback.js`**: Unified review intake (`answer_report`, `rating`, `feedback`, `contribution`, `plan_event`) with tenant-scoped `GET` and admin `PATCH` (`new` -> `reviewed` -> `resolved` -> `archived`) + `auditLog`. Client submissions route via `ggAnswer.submitReport()` (`gg-answer.js` / `gg-v44.js`) and `postKind()` (`gg-tools.js`), falling back to `/api/feedback` on local `server.py`.
- **`api/admin.js` with `api/_admin/*`**: one function for nine resources (`overview`, `clients`, `users`, `reviews`, `settings`, `usage`, `logs`, `activity`, `prompts`), guarded by `sameSite` + `requireAuth` (`super_admin` or `client_admin`), tenant-scoped for `client_admin`, with `auditLog` on every mutation.
- **`admin.html`, `gg-admin.js`, `gg-admin.css`**: Standalone English-first (`data-no-i18n`, `noindex, nofollow`) console with 7 hash-routed tabs: `#overview`, `#clients`, `#users`, `#reviews` (with CSV/JSON and `gg-tests.js` test-question CSV export), `#plans`, `#health`, and `#audit`.
