# Gitarth Ganga outreach site: standing decisions for any Claude session

> **Read next: [HANDOFF.md](HANDOFF.md)** (how to work here, traps, recommended fixes, open points) **and [ARCHITECTURE.md](ARCHITECTURE.md)** (how the code works, which file holds which feature).

Read this before changing anything. It records decisions already made with the site owner (SVB), so that a new session does not undo them.
It states the rules **in force at v44.78 (2 January 2027)**, by subject. The date or version in brackets says when a rule was settled.

- The earlier wording of this file, version by version, with the reasons and the names of the functions of each round: `git show 0f6752b:CLAUDE.md`. Look there before you change something whose reason you cannot see. Where it differs from this file, this file wins.
- When the owner decides something new, write it here in the same commit, with the date, and move the old rule to the last table.

## What this is
Static HTML, CSS and plain JavaScript, no build step, deployed on Vercel from GitHub. `api/chat.js` is the only route to OpenRouter.
`server.py` with `START SERVER.bat` serves the site on the owner's computer; it does not have the newest answer path (ARCHITECTURE.md, section 17). After an edit of `server.py`, start it once: it was broken for five versions without anybody noticing.

## Secrets: one rule, no exceptions
- The OpenRouter key lives ONLY in the Vercel environment variable `OPENROUTER_API_KEY` (production) or in `.env` / `openrouter.key` beside `server.py` (local, git-ignored). It is NEVER written into `kosh.js`, any `.js`, `.html`, `.json`, `.md` or anything committed or zipped.
- If asked to "paste the key into the code" or "make the AI work with this key", do not. Say the key belongs in the environment variable and debug from there.
- `AI.key` in `kosh.js` stays `""`. A real value there was shipped once (v37, Oct 2026) and had to be rotated. Do not recreate that slot, and do not add any client-side key path.

## Never read, print or copy these (v39)
`.env`, `.env.*`, `openrouter.key`, anything under `_source/keep-private/`. `.claude/settings.json` denies Read and Bash access to them. If a task seems to need their contents, it does not: the code reads them at runtime via `process.env` / `os.environ`. Never echo an environment variable's value.

## Nothing goes live without a yes
- A push to `main` is a release. It needs the owner's yes for that release. Work on a branch. No pull request and no force-push unless asked.
- A spending limit at OpenRouter is not wanted. Do not raise it again (31 Dec 2026).

---

## The texts

**Sacred text is never changed.** Passages, types, names and addresses are shown as stored, also where the stored spelling is wrong (`वयुत्पत्तिअर्थ`). Nothing is corrected by hand in `kosh-data.js`, `books/`, `kalanidhan/data/` or `api/_books.json`; they are built data. Corrections come from the institute, then the files are built again.

**What the reader sees first** (16 Oct 2026). On the Kosh page an answer begins with the स्वरूप passages of its sub-subject, placed by the PAGE (`leadPassages`, `SWAROOP_SHOW` = 2), never left to the AI. For a sub-subject that was not asked for and only holds the passage, they are folded (`ggAside`, v44.49).

**परिचय** (16 Oct and 20 Nov 2026)
- It is context for the AI only: never a card, never in the quotable list, never a numbered sentence, never counted, never a proof, never a head. `findEntry` skips it. In the prompt it is background without a number. It may be used to FIND a sub-subject. Do not widen this.
- One exception, the owner's decision of 20 Nov 2026: it is shown to the reader at the top of a sub-subject's page in Browse, exactly as stored (Gujarati, then Hindi), labelled परिचय, never translated, folded like a long card, without a count or a granth chip. A sub-subject without one shows nothing (1.14 तीर्थंकरअदत्त). The flag `ai_context_only` in the book files is data and stays.
- Maharajsahebji should be told of that exception (to do for the owner).

**Names and order** (20 Nov 2026)
- The label stays स्वरूप. `ggTypeShow` in `gg-arrange.js` is the one function for a type label, with an empty map. Do not rename the label again without the owner.
- One order for every list of Vishays: by number, 1 to 7, so अरिहंत is last (`GG_VISHAY_ORDER`, `ggVishaySort`). Vishays are not renumbered; addresses do not change.
- Vishay 4 is SHOWN as अनशन (Anashan, અનશન) and nothing longer (`ggVishayShow`, `VISHAY_DISPLAY`). The data stores मरण एवं संलेखना and is not edited. Anything sent to the AI keeps the stored name.
- The institute's citation form has no product name, address or access date.

**Granth names** (v44.9, v44.10)
- A granth name is the address before its first `,` or `>`, as stored. Nothing is merged in the data or the index.
- Spellings of one granth are shown as one row through `granth-aliases.js` (decision D-11, display only): only differences of spacing or of one or two letters, never an extra word, never a name with a verse or page number, never two different works.
- `search-index.js` and `granth-aliases.js` are built (aliases first, then the index). Never type a granth number; the "N granth" shown counts rows. The index is fetched only when needed, through `ggIndex`.
- Publisher and year may become filters only from the institute's own sheet (`granth-sheet.js`, the hook is ready). Never type such values by hand.

**Aagam Kalanidhan.** Pages on the owner's do-not-publish list (colophon, price, contacts, sponsors, letters, portraits, acknowledgements) are stubs with no text. Keep it that way. The reader may join printed lines and fold the typist's notes, but no letter may be lost or changed. The card says "Volume 1 of the series (12 books)" and that the other volumes are not on the site; no dates, no price, no stock.

**Other books.** Lines with a phone number, web or email address are left out by the build.

**No picture made by an AI or taken from the web.** What is drawn is the book's own words, diagrams and tables (31 Dec 2026). A tree whose shape would have to be guessed stays text.

**Same mark, two ways of typing:** `।।` and `॥`. A verse is never cut in half (`verseSpans`, v44.49).

**Where the texts are kept.** The books are public files, loaded only when a subject is opened. No database is needed for them; one is for accounts later (G3).

## Products and sources (31 Dec 2026)
- Every book is a product of its own: 27 products, `products.js`. **Every product answers ONLY from its own source** (`ask.from`, the one place that says which). Never merge two books again. Only the bar "Ask all products at once" (`ask.html` without `in=`) joins them. The server gives a separate source only to a page that names it.
- The Kosh stays ONE workspace. Its own page never looks into Aagam Kalanidhan or any other book: their text never goes into its prompt, cards, proofs, articles or conversation.
- `api/_books.json` stays in `api/` and is never served as a file. Pages get only the pieces near a question, or one chapter that was asked for. All nine books are open by the owner's word ("open them all", 30 Dec 2026; told before of the pack's date and of Maharaj Saheb's word for Manthan 1). To close one: `BOOKS_CLOSED` in Vercel and a new deployment. A NEW book stays closed until the owner says so.
- `_source/hybrid-search/sources.json` is the one list of sources for the search, with who approved each. `collect.py` stops if one is used early.
- Nothing on the site is labelled demo or draft. ONE line stays under quotations from the books: "Compare with the printed book before citing." Payments are still said not to be live: that is a fact.
- To take Aagam Kalanidhan off the answers: `"ask": false` in its settings in `sources.json`, then `kal.py`.
- A remedy, mantra or omen is reported as what an old text records, never as advice. Another religion is spoken of without contempt.
- The three directories: the AI never states a bibliographic fact.

## What the AI may say
These are the rules the institute's trust rests on. Do not loosen one to make an answer come through.

- **Only from the institute's texts** (closed world, v44.49). No answer from general knowledge. `WIDER_KNOWLEDGE` and `WEB_SEARCH` stay 0. A question about other things is told so; "Search anyway" stays. The gate never stops a question because of low scores alone: that stopped real questions.
- **Quotations are exact.** The engine names sentences by number, the page puts in the source's words. `groundCheck`, `verifyQuotes` and `ggExactQuotes` in `kosh.js` may not be removed or loosened. Every quotation shown was found letter for letter in the text that was sent.
- **Search only finds a place.** No search result reaches the page without these checks. The sentences that the reading step guesses, the study cards and the everyday questions are never shown, quoted or given as a source, and the team's texts are never committed.
- **Names are checked like quotations** (`ggNamed.strange`): a scripture, commentator or verse number that the sentence's own sources do not have takes the sentence out.
- **Whose word it is** (`gg-layer.js`): root text and commentary are told apart, under every quotation and in the prompt. Read by rule from what is stored; no list of passages by hand.
- **No name of a Maharaj Saheb in the AI's sentences** (`ggNoNames`), except the commentator of a passage that the sentence rests on (v44.49). Quotations, references and directory records keep their names.
- **Respect:** an insult to a Maharaj Saheb or to Jainism, or the question whether one said something bad about Jainism, gets one calm sentence. Nothing is searched, kept or repeated. A hard question in good faith is answered.
- **The fast engine writes, the stronger engine checks** (`ggWeigh`, `LEVEL_CHECK`). Haiku found less than half of the sentences that turned a passage round: do not put it there. The second reading and the check only take away or correct.
- **The AI may say "none"** when nothing answers (30 Dec 2026). No instruction may forbid it. "The Kosh text does not answer this" is said only when the engine said so.
- **An answer with substance but little Devanagari is kept** (v39.4): the passages come from the data.
- **Counted, not guessed:** "how many", "find all", "list every" go through the whole text (`gg-all.js`, `api/_all.js`) without an engine. A word inside a longer word is shown apart. A wrong number in a question is corrected, not answered with "none".
- **Looked up, complete and word for word** (`gg-desk.js`): what the Kosh records on a thing. "All 8 types" may mean its 8 heads. An empty head is named as empty, and only when the passages were really loaded. Rules act only when every word of the question was understood; the word lists hold words of the languages, never a subject.
- **Memory:** the whole conversation is sent, as context, never as a source.
- **What is shown and kept as the question is what the reader typed** (v44.78). `gg-context.js` may send the engines other words; it must name them to `ggLang.typed(sent, typed)`, and everything that shows or stores a question goes through `ggLang.said`. Before, the bubble, the list and the stored conversation held the engine's wording with "[Intent: ...]" behind it.
- **Its own reasoning** stands only in the marked block of an article or of material for one ("AI reasoning, not from the Kosh" / "from the books"), never among the points.
- **Several sub-subjects:** up to 4 are answered together when they are named or compared; every point carries its own; one without a checked passage is named as missing (30 Dec 2026).

**Nothing hardcoded** (30 Dec 2026). No rule, word or example for a single question, also not in a prompt. Weights and the gate are learned, never edited by hand. Nothing is chosen by looking at the test questions; the team's sealed questions stay sealed.

## The form of an answer (owner's wishes, 31 Dec 2026)
- On `ask.html`: quotations first, then ONE summary for a student, teacher or researcher, and its last sentence is the next question, which can be pressed. On the Kosh page the स्वरूप passages come before it.
- The length follows the reader: researcher the whole passage with the quotation marked, teacher the sentences around it, student the quotation.
- Nothing twice: a sentence that only repeats its quotation or an earlier point is left out.
- The next question leads ON to a passage not yet read, and its answer is prepared in the background. Never a dead end, never a remark number or page number in it, never words of ours given as the book's. No "The book itself asks" before it. The engine may only put a question into the reader's words, not invent one.
- Another opinion in the book is one line that opens: "Another opinion in the book (મતાંતર)".
- The engine's words are never shown before they are checked. Only the first passages, which are the stored text, go ahead.
- The answer is in the language of the question. Hindi or Gujarati in Latin letters is answered in PURE ENGLISH, never in Hinglish (30 Dec 2026). Other languages through a translation there and back, used only when every number and every Indian word is still in it. Articles in English. Quotations are never translated.
- Cite notes cite the source, never the AI's sentences. The reader sends the letter; the site sends and keeps nothing.
- The questions that a book asks are taken word for word by rule; pointers of the book are built by `kal.py`. Do not add one by hand.
- A kept conversation opens again without a new AI call.
- The map opens by itself only on a wide screen; on a phone it would hide the answer.

## A person in need comes first (30 and 31 Dec 2026)
- `gg-care.js` is the LAST wrapper of `askAI`, so it runs first. Do not remove it, and load nothing after it that wraps `askAI`. `care/gate.json` is built; never loosen a number to let a harmless question through.
- What `gg-context.js` puts in place of the page's own parts (the waiting cards, the rewritten prompt in the question bubble) must be hidden BEFORE the browser paints them: in the observer's own call (`quick`) or by the style sheet (`html.gg-ctx`), never by a timer. A timer of 80 ms made every stage of an answer flash a white card (v44.76).
- `gg-context.js` catches the Send button and wraps `askAI` after the page is ready, so it runs before `gg-care.js` whatever the order of the tags. Its FIRST step is the care check on the reader's own words (v44.75): held, uneasy or not loadable, it sends nothing and rewrites nothing, and the words go on to `gg-care.js` as typed. For five versions its own call to the engine ran before the check. Never put anything before that step.
- It acts only when somebody speaks of themselves or of a person near them, or asks for a way to do it: "use them only if someone is actively saying that I am feeling this ... not in the terms". A question about suicide, killing, santhara or "will I get paap for it?" is answered.
- "sounds" offers the button "This is a question about the texts"; "stop" does not. A held question is not kept, counted or sent. It is a net, not a guarantee. A reply such as "it is only about text" right after the card does what the button does, but not after "stop".
- After any change: `node _source/hybrid-search/care_test.cjs`.

## Accounts and demo plans (1 and 2 Jan 2027)
- **The state of the code:** `GG_OPEN` in `gg-open.js` is `false` since 1 Jan 2027 (commit "enable auth"): sign-in through Supabase and three plans are on. `GG_OPEN` is still the one switch; `true` brings back the open site of 31 Dec 2026 ("remove the entire auth logic, anyone can do any amount of queries, we will add auth later").
- **Plans are a demo and stay one** (user's word in the production round, 2 Jan 2027: "this is for demo only so payment plan keep it that way"). A plan is activated at once by `POST /api/plan`; `BILLING_ENABLED` is false; nothing is charged. Do not build payment, and do not take the instant activation away, without the owner.
- **Limits are on by default** (v44.75, 2 Jan 2027, in the same round; the owner should confirm): 600 calls an hour for one reader (one account when signed in), 300 for Moderate, 120 for Max, and a count of what one visitor may write (`WRITE_LIMIT_*`). They stand far above what a reader needs, so "any amount of queries" still holds for readers; they bound what one script can spend. 0 in Vercel takes one off. The same-site check, the list of engines, the length caps and `ACCESS_CODES` stay. Same-site means this project's own addresses only (`ownVercelHosts`); a new one goes into `ALLOWED_ORIGINS`, never a wildcard.
- **What the server must check itself** (v44.75): the functions write with the service key, which passes every rule of the database. Whose row it is, which tenant, which role: the function checks it. A row of cloud sync is named by the server (`<account>.<id>`), never by the browser. A client admin never reaches a user of another client or a super admin, on any method.
- **The functions write only what `supabase/schema.sql` has.** `node _source/api-test/run.mjs` fails when they do not. Change both in one commit, and tell the owner to run the schema again.
- **Cloud sync** is `gg-sync.js` and nothing else: whole, merged, never written over; deleted stays deleted; what one account left in a browser is not sent into the next one's account.
- **Built on branch `auth`, which is merged into `main`** (Phase 0–5, Supabase migration): Auth, 3-tier plans (`free` $0 / 3 q/day, `basic` $1 / 10 q/day, `unlimited` $8 / unlimited, with instant mock activation and `BILLING_ENABLED=false`), cloud sync (`api/sync.js`), unified reviews (`api/reviews.js`), `profile.html`, and `admin.html` live on **Supabase** (`supabase/schema.sql`, `supabase-config.js`, `gg-supabase.js`, `plans-config.js`, `api/_auth.js`, `api/_db.js`, `api/_rate.js`). Authorization uses `accessRole` (`super_admin` | `client_admin` | `member` | `guest`) — NEVER collide with scholarly reading `role` (`student` | `teacher` | `researcher`). `PAYWALL_MODE` is `'preview'` unless the environment or the admin console says otherwise (`api/_settings.js`). See [SETUP-AUTH-ADMIN.md](SETUP-AUTH-ADMIN.md) and [ARCHITECTURE.md, section 20](ARCHITECTURE.md#20-auth-plans-cloud-sync-reviews-and-admin-panel).
- When accounts come back: plans and counts in the browser are advice, not protection. Nothing may be called paid or private before the server checks accounts (G3, G4-c). Every page opens without an account since v44.78; asking needs one.
- Testing mode: `ACCESS_CODES` in Vercel or in the local key file; the page asks once for the code, plans are hidden, and every tester has every feature.

## Engines (31 Dec 2026: "lets use claude haiku and other claude models")
- Min Haiku 5.5, Moderate Sonnet 5.6, Max Opus 5.6, check Sonnet 5.6. The lists in `levels.config`, `api/_util.js`, `server.py`, `kosh.js`, `round10.js`, `round13.js` and `suchi-ai.js` must agree. Do not widen `ALLOWED_MODELS` without the owner.
- Visitors see only level names, never engine names. There is no model choice (`showModelChoice: false`), and a saved old choice (`gg.model`) is cleared on load: one once went round the paid chain.
- The search stays on `baai/bge-m3`; another model means building every vector file again. No vector database, on purpose.
- No cache by similar meaning, on purpose. Nothing may wait for the re-ranker.
- The older way of answering (`groundAttempts`, `ggRoute`) stays: articles, overviews and every failure of the reading step use it.
- `diagnose.html` is for localhost only (v44.14): it spends the institute's credit.

## Design decisions (do not reverse without asking)
- The desktop hero of the home page IS the collage of tiles, led by sub-subjects that carry scripture (`paintCollage`, v39). Phones show the still card. Other moving backgrounds stay removed.
- **The sky behind every page stands still, and nothing that moves is blurred** (v44.76, 2 Jan 2027, after the user's word that the site lagged on desktop and phone; the owner should confirm the look). The rings, dots and colour pools of `.sky` are drawn as before but no longer move: moving, they made the browser put the whole window together again for every frame (about 10 pictures a second without a graphics card, 60 at rest). The top bar and the first-visit window have no `backdrop-filter`. A section that is off the screen rests (`gg-still`, `motion.js`). Before adding motion: it may animate only `transform` or `opacity`, never a blurred thing, never the full window, and it is measured (HANDOFF.md, Testing).
- The home screens are views (Home, Products, How it works, Plans, About) with real addresses (v38), not one long scroll. Old `#hash` links must keep working.
- Beneath "Choose your domain": three rows of pills (fields; the subjects of the Kosh with their counts; the directories and books) and the note. Keep all three rows; they were lost once.
- **The top bar stands still, and the links stand in a menu at the side** (v44.78, user's word of 2 Jan 2027: behind three lines, as ChatGPT has it, on the entire website; no bar that folds or is pushed sideways). `gg-nav.js` with `gg-shell.css`, the same markup on every page. The side menu holds: New chat, where to go, Tools, ALL conversations of this browser in one list, the language, the colours, the account. Do not build a second menu and no row of links in the bar. The name button opens My account: Overview first, Help & support last.
- **One welcome window, two steps** (answer language, then student / teacher / researcher), in `gg-outlang.js`: only on a page with a question box, only when nothing else is open, never on the home page, never for somebody who arrives with a question. Nothing else may open by itself on a first visit. No second floating button beside the guide's.
- **A page never sends a visitor away to sign in** (v44.78, user's word: a click on the Kosh led to another page). Every page opens for everybody; the account is asked for when a question is put, in a window over the page, and the question is kept and asked right after (`gg.pendingQ`). This replaces A8-P1.
- **On a phone the question pages are an app**: bar, conversation, question box fixed below (language, level, microphone, round send button), the conversation without cards (`gg-shell.css`).
- **Addresses have no `.html`** (v44.78; `cleanUrls` in `vercel.json`). Links are written without it (`ask?in=...`, `/achaurya`, `/#products`). Old addresses lead to the new ones. A test of an address accepts both (`/\/achaurya(\.html)?$/`).
- Release notes live in Notices, "What's new" (`gg-notices.js`), not in `help.html`.
- Aagam Kalanidhan: the tiles of the books first, "About the book" below them, small (v44.12).
- "Ask a scholar" was REMOVED (v41.2); the monks cannot answer reliably. The code is in `_source/removed/`. Do not bring it back unless asked.
- A-Z of Devanagari names uses ONE rule, `ggFind.compare`. Never a plain `.sort()`.
- In Browse the first-letter strip is a filter, the Sort buttons are not; "Clear all" leaves them.
- Counts of Vishays, sub-subjects and references come from `ggBrowseCounts`, never typed.
- `gg-analytics.js` is the one place for the view counter. It takes search words out of the address, and runs only on a public address. Nothing may be added to a page for counting.

**Learned from faults**
- A result list (`.results`) is a grid with the column `minmax(0,1fr)`; a bare column ran off phones (v44.13).
- A window of ours that closes on Escape must catch the key on `window` first: the site's own Escape goes back a page.
- Anything placed directly in `body` needs `position: ... !important`.
- `Permissions-Policy` in `vercel.json` must keep `microphone=(self)`, or voice stops working. Voice never asks by itself.

## Interface text and languages
- New interface text needs an entry in Hindi and Gujarati (`gg-i18n.js`) **and** in German, Russian, Arabic and Malay (`lang/`) in the same change. Release notes are English for the last four.
- Never translated, by the owner's rule: Kosh content, dictionary entries, quotations. Keep them in `[data-no-i18n]` or in `SKIP`. The page's own words inside an answer carry `data-i18n-own`.
- No letter-spacing in Hindi and Gujarati; it breaks Devanagari apart. Arabic runs right to left, the books' words keep their own direction.
- None of these texts has been read by the institute or a native speaker. They are not labelled as drafts on the site, but do not tell anybody that they are approved. The same holds for the 13 "Common misconceptions".
- The privacy text in `gg-tools.js` must match the code. A change in where data goes changes that text, in all languages. A report on an answer carries no name and no email address (the server leaves the address out since v44.75; before, it stored it). The text names the record of use (`activity_logs`: question, answer, country and city; with the account when signed in) and what is kept with an account.

## Browser storage
Every name begins with `gg.`, so that "Delete my data from this device" finds it (v44.15). A new IndexedDB store must be added to `rnWipe`. `gg.quota` stays on purpose.

## How work is delivered
- Investigate to the root cause. Watch for regressions: a CSS "fix" once hid part of the page.
- Verify in a real browser, by clicking through, not only by reading code.
- `npm test` before every push: the built files, the care check, the look-up questions, and the functions of `api/` against the schema.
- Keep "done" separate from "proposed". The owner approves by ID (B3, D1 ...).
- **A file that changes gets a new `?v=` stamp, and one file has one stamp on every page** (v44.77). It matters more than before: a file asked for with a stamp is now kept by the reader's browser for ten minutes without asking again (`vercel.json`), so a changed file under an old stamp would be served old beside new ones. `node _source/stamps.mjs --set <stamp>` gives the stamp to every file that changed and to what names it; `npm test` fails when one was missed. The stamp v44.6 is RESERVED for the owner's book upload and is never used for anything else.
- Built files are rebuilt, never edited. `node _source/hybrid-search/check.mjs` says what is stale. After a change of `gg-desk.js`, `gg-all.js` or the names: `desk_test.cjs`; add new questions to `desk_test.txt` instead of a rule for one question.
- Delivery format (owner's instruction, Oct 2026): the FULL zip only, with a ready `.env` whose `OPENROUTER_API_KEY=` line is EMPTY. No `.env.example`, no patch zip unless asked. Never `_backups`, `_notes`, `_audit-a5`, `_test-runs` or `tests` in it. Since v44.16 rounds have been delivered by pushing to GitHub; whether a zip is still wanted with each round is a question for the owner (HANDOFF.md).
- On the owner's computer, not in this repository: a backup of a changed file goes to `_backups/<round>/`, changelogs to `_notes/`, test output to `..\_test-runs\`. Eight of the owner's suites keep a list of accepted stamps, and the older ones compare files through `tests/_v4414/approved.mjs`: tell the owner of a new stamp.

## Replaced decisions: do not bring these back

| Old rule | Replaced by |
|---|---|
| Hindi and Gujarati texts, misconceptions, privacy text and Volume 1 carry a draft notice (v39, v44.6) | no draft labels (v44.23) |
| The AI gets ONE sub-subject (v41) | up to 4 when they are named or compared (v44.16); the whole Kosh is searched (v44.48) |
| The label पाठ for स्वरूप (v44.2); "अनशन एवं संलेखना" for Vishay 4 (v44.7) | स्वरूप; अनशन (v44.7, v44.8) |
| Aagam Kalanidhan is not searched; then: a second box on the Kosh page (v44.6, v44.17) | its own answers on `ask.html` only (v44.23) |
| Manthan 1 to 5 inside Aagam Kalanidhan; the product "Other Books" (v44.23) | every book is a product (v44.31) |
| The institute's other books are held back (v44.18) | open (v44.20) |
| Sign-in needed, three free questions a day, 30 calls an hour | open to everyone (v44.32) |
| Only the Aagam Kalanidhan page opens without an account (A8-P1, 1 Dec 2026) | every page does; asking needs one (v44.78) |
| The top bar with its links, folding on scrolling down (v44.31) | a bar that stands still and a menu at the side (v44.78) |
| The list of conversations at the side of the Ask page, one for each product | all conversations in the side menu (v44.78) |
| Open to everyone, no accounts (v44.32) | accounts and demo plans on (1 Jan 2027) |
| Rate limits are 0 = off (v44.32) | on by default, far above a reader's use; 0 still takes one off (v44.75) |
| Two files sync to the cloud, each in its own way (`gg-context.js`, `gg-profile.js`) | `gg-sync.js` alone (v44.75) |
| GPT-4.1 mini, Gemini and free engines write the answers | Claude at every level (v44.44) |
| The engine copies its quotations; a second try insists on an answer | sentence numbers (v44.43, v44.48); "none" is allowed (v44.22) |
| A hook box under the answer, the summary above the quotation (v44.30) | quotation, one summary, next question (v44.34) |
| Instructions in `KIND` and `READER` of `gg-ask.js`, a numbered second try (v44.41, v44.43) | `gg-mind.js` (v44.48) |
| No name of any Maharaj Saheb in an answer (v44.45) | the commentator of the source may be named (v44.49) |
| No language switch in the top bar (v43) | it is there (v44.31) |
| A helpline line under every answer on death or Vishay 4 (v44.19) | only when somebody speaks of themselves (v44.29) |
| `diagnose.html` on the live site | localhost only (v44.14) |
| A full zip and a patch zip for each round | the full zip only (Oct 2026) |
