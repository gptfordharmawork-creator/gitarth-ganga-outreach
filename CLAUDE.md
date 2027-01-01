# Gitarth Ganga outreach site — standing decisions for any Claude session

Read this before changing anything. It records decisions already made with the
site owner (SVB) so a new session does not undo them.

## What this is
Static HTML/CSS/vanilla JS, no build step, deployed on Vercel from GitHub.
`api/chat.js` (Vercel function) proxies the Kosh's AI calls to OpenRouter.
`server.py` + `START SERVER.bat` do the same job locally for testing.

## Secrets — one rule, no exceptions
- The OpenRouter key lives ONLY in the Vercel environment variable
  `OPENROUTER_API_KEY` (production) or in `openrouter.key` beside `server.py`
  (local, git-ignored). It is NEVER written into `kosh.js`, any `.js`, `.html`,
  `.json`, `.md` or anything committed or zipped.
- If asked to "paste the key into the code" or "make the AI work with this key",
  do not. Say the key belongs in the environment variable and debug from there.
- `kosh.js` → `AI.key` stays `""`. A real value there was shipped once (v37,
  Oct 2026) and had to be rotated. Do not recreate that slot.

## Never read, print or copy these (v39)
`.env`, `.env.*`, `openrouter.key`, anything under `_source/keep-private/`.
`.claude/settings.json` denies Read/Bash access to them. If a task seems to
need their contents, it does not: the code reads them at runtime via
`process.env` / `os.environ`. Never echo an environment variable's value.

## Design decisions already taken (do not reverse without asking)
- Home page hero: the owner decided (v39) the desktop hero IS the tile collage,
  led by sub-subjects that carry scripture (home-fields.js paintCollage);
  phones show the still preview card. Other moving backgrounds stay removed.
- Home screens are views (Home · Products · How it works · Plans · About),
  not one long scroll. Since v38 each has a real address (`/products`,
  `/how-it-works`, `/plans`, `/about`) via `vercel.json` + `gg-views.js`;
  old `#hash` links must keep working.
- Beneath "Choose your domain": three rows of pills — fields, the four Kosh
  subjects with live/in-preparation status, and the three directories — plus
  the explanatory note. Keep all three rows (lost once in v37, restored v38).
- Top bar: Home · Products · Tools ▾ · How it works · Plans · About; the name
  button opens My account (Overview first, Help & support last).
- Release notes live in Notices → "What's new" (gg-notices.js), not in help.html.
- Hindi/Gujarati UI strings are DRAFTS awaiting institute review — keep the
  draft notice; do not present them as final.
- The 13 "Common misconceptions" entries are DRAFTS pending scholarly review.
- Plans and quotas are browser-side and advisory until G3 (real accounts) and
  G4-c exist; any UI wording must say so, never imply enforcement.

- `api/chat.js` is the only route to OpenRouter (G4-b, v39): same-site check,
  per-visitor hourly rate limit, model allow-list (`api/_util.js`), max_tokens
  cap, no streaming. Do not add a client-side key path or widen the list
  without the owner.
- Plans are NOT enforceable yet: `gg.session.plan` is browser-side. Anything
  that must be paid or private needs G3 (accounts) + G4-c first. Do not claim
  otherwise in UI text.

- Model lists live in THREE places that must agree: `AI.primary` / `candidateModels()` / the silent fallback in
  `kosh.js`, and `ALLOWED_MODELS` in `api/_util.js` (the live API silently swaps anything not listed). Open
  `diagnose.html` on localhost or the live site to see what each model actually does with the current key.
- An answer with substantive text but little Devanagari is KEPT, not rejected (v39.4): the passage cards come from the Kosh data.

## Delivery format (owner's instruction, Oct 2026)
- Deliver the FULL zip only. No patch zip unless the owner asks for one.
- Every FULL zip contains a ready `.env` with an EMPTY `OPENROUTER_API_KEY=` line for the owner to fill in.
  Never put a real key in it. No `.env.example`.
- A browser can hold an old saved model choice (localStorage `gg.model`). With no model picker
  (`showModelChoice:false`) kosh.js clears it on load - keep it that way: a stale choice once bypassed the paid chain.

## Translation (v40)
- gg-i18n.js holds every interface string: about 590 exact entries plus about 80 patterns for text with numbers
  or a sub-subject name. All Hindi and Gujarati text is a DRAFT awaiting the institute's review.
- Never translated, by the owner's rule: Kosh content (passages, sub-subject descriptions and glosses, AI
  answers) and Dictionary entries. Keep them in SKIP or inside the data containers.
- Any new interface text must get a Hindi and a Gujarati entry in the same change.
- Letter-spacing is switched off for Hindi and Gujarati (html[data-lang]); it breaks Devanagari letters apart.

## AI grounding (v40)
- verifyQuotes() in kosh.js checks every quoted Devanagari passage against the references that answer was
  given; a quote not found there is removed and the engine is rejected. Do not remove or loosen it.
- Short follow-ups reuse the previous question's references (isFollowUp, S.lastRefs).
- systemPrompt() has a separate no-quote prompt when no matched sub-subject has recorded passages.

## Owner's rules settled on 16 Oct 2026 (v41)
- WHAT THE READER SEES FIRST on every answer = the स्वरूप passage(s) of the matched sub-subject (the "old swarop"
  cards), placed by the PAGE (leadText/leadPassages in kosh.js, SWAROOP_SHOW = 2), not left to the AI.
- The book's परिचय box (the passage the data types परिचय; Gujarati then Hindi) is CONTEXT FOR THE AI ONLY: it keeps
  the AI inside the sub-subject. It is never displayed as a card (findEntry skips it) and is excluded from the
  quotable list. The AI gets ONE sub-subject; other matches are "see also" chips. Do not widen this.
- OWNER'S DECISION, 20 Nov 2026 (v44.7, task A4c) - it changes ONE part of the rule above: the sub-subject's परिचय IS now shown
  to the reader, in one place only: at the top of the sub-subject's page in Browse, above the group headings. It is shown
  exactly as stored (Vishay 1: its passage of type परिचय, Gujarati then Hindi; Vishays 2-7: the `parichay` field of the book
  file, Gujarati then Hindi), labelled परिचय, never translated, folded like a long card. It is NOT a reference card: no
  count beside it, no granth chip, not one of the groups. A sub-subject with no परिचय text shows nothing (today only 1.14
  तीर्थंकरअदत्त). Everything else in the rule above stands: on the Ask page the परिचय is still context for the AI only
  (findEntry skips it for cards, the quotable list excludes it, verifyQuotes is untouched). The book files still carry
  `ai_context_only: true`; that flag is data and was not edited.
  TO DO FOR THE OWNER: Maharajsahebji should be told of this change (the परिचय is the institute's own text and was, until
  now, kept for the AI only).
- Books are public: new Parts load as separate data files per subject, fetched only when that subject opens.
  No database is needed for the books; the database (G3) is for accounts and payments later.
- Testing mode: ACCESS_CODES in .env / Vercel switches it on; /api/chat then requires X-GG-Access; the page asks
  once and stores the code; plans are hidden and every tester has every feature.
- Institute citation form has no product name, address or access date.
- Ask a scholar was REMOVED completely in v41.2 (the monks cannot answer reliably). The code is archived in
  _source/removed/ask-a-scholar.js.txt and gg-answers.js.txt. Do not re-add it unless the owner asks.

## Owner's decisions of 20 Nov 2026 (v44.7, task A4c)
- owner 20 Nov 2026: the label stays स्वरूप. The display label पाठ (v44.2 - v44.3) is withdrawn: every stored type is shown
  as it is stored. `ggTypeShow` in gg-arrange.js stays as the one function for a type label, with an empty map. Do not
  rename the label again without the owner.
- ONE ORDER for every list of Vishays or Kosh subjects on the site: by Vishay number, 1 to 7, so अरिहंत (Vishay 7) is last.
  It is held in one place, `GG_VISHAY_ORDER` / `ggVishaySort` in gg-arrange.js. Vishays are not renumbered and addresses do
  not change (/browse/7 stays). A new list of Vishays must use the same order.
- Vishay 4 is SHOWN as अनशन (Latin "Anashan", Gujarati અનશન) and nothing longer: owner's decision of 20 Nov 2026 (v44.8,
  task A4d), which replaces the longer name "अनशन एवं संलेखना" shown for a few hours in v44.7. The data (kosh-data.js,
  books/*, home-data.js) still stores मरण एवं संलेखना and is not edited for this: the one display-name override is
  `ggVishayShow` in gg-arrange.js (`VISHAY_DISPLAY` in kosh.js gives the same अनशन on the Ask page). Anything sent to the
  AI keeps the name the data holds.
- The stamp v44.6 is RESERVED for the owner's separate book-upload round. Never use it for anything else.

## Aagam Kalanidhan Volume 1 as draft text (v44.6, 23 Nov 2026)
- Owner's decision 23 Nov 2026, "Publish as draft": Volume 1's text is on the product page as a READER, labelled draft
  (machine-read from the printed book, checked twice, NOT proofread by the institute). See `_notes/CHANGELOG-v44.6.md`.
- `kalanidhan/data/*.json` is BUILT data (by `Aagam Kalanidhan\_inventory\build_kal_data.py`), never typed by hand. Pages on
  the owner's do-not-publish list (colophon, price, contacts, sponsors, letters, portraits, acknowledgements) are stubs with
  no text; keep it that way.
- (Changed on 30 Dec 2026, see v44.17: the Ask page now has a SEPARATE Kalanidhan answer.) The Kalanidhan text is still never put among the Kosh's
  references, cards or quotable list. No search box on that page.
- Book text sits in `[data-no-i18n]`; only the labels around it are translated (DRAFTS, like all Hindi/Gujarati).

## Search index (v44.9, task A6, 21 Nov 2026)
- `search-index.js` is BUILT data, never typed by hand: per sub-subject its Vishay, name, reference number and "N granth"; per
  granth name the Vishays and sub-subjects it occurs in. Rebuild it after any change to kosh-data.js or books/ with
  `node a6_build_index.mjs` (the script is in the owner's Work\scripts folder, outside the site; `--check` only checks).
- A granth NAME is the address line before its first "," or ">", exactly as stored: nothing is merged in the data or in the
  index, a परिचय passage is not counted, later addresses after ";" are kept as a separate number. Since v44.10 the "N granth"
  SHOWN on a page counts ROWS: the same names, except that the spellings listed in `granth-aliases.js` count once (see below).
  The index holds both numbers (names as stored: the A5 audit number; rows shown).
- It is fetched only when needed, through `ggIndex()` in gg-arrange.js (Vishay cards, a sub-subject's count line, the home search
  box) - never with the page. The reference numbers still come from books/names.js (`ggBrowseCounts`); do not type a granth number.

## Search, filters, granth picker (v44.10, task A7, 21 Nov 2026)
- `gg-find.js` (home and Ask/Browse pages): a search-only key that reads Devanagari, Gujarati and English letters alike, the
  ranking (same text, starts with, holds, same sound, then "Did you mean" for one or two letters away), the granth picker
  (letter strips, type-to-find, 8 rows a page) and the counts for the filters. It never touches the verse / passage search.
- Filters in Browse (`gg-v44.js`): Vishay, type, granth at the top (counts from the index); type and granth inside a sub-subject
  (counts from that sub-subject's own passages). The stored types are shown as stored, the misspelt `वयुत्पत्तिअर्थ` too.
- `granth-aliases.js` is BUILT (owner's decision D-11, DISPLAY ONLY): spellings of one granth shown as one row, named by the
  commonest. Only the audit's "spacing" and "one or two letters" cases that themselves differ that way; never the "extra word"
  cases, never a name with a verse or page number in it, never two different works. Rebuild, in this order, after the data or
  the audit changes: `node a7_build_aliases.mjs`, then `node a6_build_index.mjs` (both in Work\scripts; `--check` only checks).
- Publisher / year: a hook only. If the institute's sheet is saved as `granth-sheet.js` (`window.GG_GRANTH_SHEET = { rows:{ "<granth
  name>":{ publisher, year } } }`) and the alias file is rebuilt, a field carried by 60 percent of the granths in scope becomes a
  filter. Never type such values by hand.

## Sort, first letter, Kalanidhan tiles, view counter (v44.11, task A8, 1 Dec 2026)
- A-Z in Browse uses ONE rule, `ggFind.compare` in gg-find.js: the browser's Hindi rule `Intl.Collator('hi')` (anusvara first, then vowels,
  consonants, each consonant's matras, conjuncts last), with `devKey` as the same order where a browser has no Hindi rule. Never sort
  Devanagari names with a plain `.sort()` or with a collator that names no language (it differs in 56 places on the 507 names).
  Inside every Vishay the Kosh's own numbers are already in this order, so A-Z changes a list only at the top of Browse.
- The first-letter strip is a filter (chip, live counts, "Clear all"); the Sort buttons are not a filter and "Clear all" leaves them.
  Both live in the page only (`FS` in gg-v44.js): no address, no storage. The granth picker keeps its own letter strips.
- `achaurya.html?gq=<words>#browse` opens the granth picker holding those words (the home box's "See all N in Granths cited in the Kosh");
  `?g=<granth>` still chooses one granth.
- Aagam Kalanidhan: the reader stands FIRST in the Volumes area as 13 tiles (12 books + Flow Chart), labelled "Draft text, not proofread".
  All of it is inside the v44.6 reader block of site.js (`ggKalReader`); site.js must stay unchanged outside that block and the A8-P1 rule
  below (a7_test A7-19, a8_test A8-7). The card says "Volume 1 of the series (12 books)" and that the other volumes are not on the site: no dates.
- OWNER'S DECISION, 1 Dec 2026 (A8-P1): the Aagam Kalanidhan page opens WITHOUT an account. It is the only one. The rule is
  `ggNoAccountPage` in site.js (one marked block beside `GATED_PAGES`, one marked line in `requireAccess`, one in `guardProductLinks`);
  it lets a product through only when its entry in products.js says `noAccount:true`. Every other product page, the Ask page and
  Browse still send a visitor with no account to the home page and its account dialog. Do not set the flag on another product, and
  do not open the Ask page or Browse, without the owner. With this, site.js differs from its pre-v44.6 copy in two places only: the
  reader block and this rule (a8_test A8-7 counts 1 block and 2 lines; A8-19 and A8-20 check the rule in a browser).
- `gg-analytics.js` is THE ONE place for the view counter (Vercel Web Analytics): it adds `/_vercel/insights/script.js` only on an https
  address that is not local, not automated and not a Vercel preview address; `LIVE_HOSTS` in that file is empty until the owner gives the
  live address. It removes search words from the address that is counted. Do not add a counter tag to any page or other file.
- Every script and style tag of the five pages carries one stamp (`tests\_a8\a8_stamps.mjs` lists or writes them).
- v44.12 A9 (2 Dec 2026): Kalanidhan tiles first; cover thumbnail + website link (small text, last) BELOW them in "About the book" (`#kalAbout`, reader block of site.js); tighter header there (`kal-hero`).
- v44.13 (3 Dec 2026): a result list (`.results`) is a grid whose column is `minmax(0,1fr)` and whose rows may break a long word - never a bare one-column grid (it ran 83 px off phones). The line above the Kosh page's title takes its totals from `ggBrowseCounts` (two lines of kosh.js marked `v44.13 C-S2`; a8_test A8-7 allows only those). A new `?v=` stamp must be added to EIGHT suites' accepted lists (a8, a7, v446, k1, k2, a6, a4c, browse_owner_server).

## v44.14 (23 Dec 2026): the 17 approved fixes (`_notes/CHANGELOG-v44.14.md`)
- (Changed by the owner on 31 Dec 2026, see v44.44: Claude at every level.) The order must agree in levels.config, api/_util.js, server.py, kosh.js, round10.js, round13.js, suchi-ai.js.
- `api/_util.js` `ownVercelHosts()`: only this project's own vercel.app addresses are accepted. A new address goes into ALLOWED_ORIGINS, never a wildcard.
- `diagnose.html` is in `.vercelignore`: localhost only. Set-up instructions are shown on localhost only (site.js `aiKeyHelp`).
- kosh.js: `ggBacked` drops summary sentences the shown points do not support; `ggProofPart` shows part of an over-long quote, and only after the whole quote was
  found. Neither touches `verifyQuotes`. "The Kosh text does not answer this" is said only when the engine said so.
- The page's own words inside the answers box carry `data-i18n-own` (kosh.js `ggOwnWords`) and are translated; AI answers never are. `.ac-policy` is translated too.
- A pattern in gg-i18n.js may give a function instead of a text (`ggDates`, `ggParts`).
- Privacy policy (gg-tools.js): facts in it must match the code. Any change to where data goes changes that text, in three languages.
- Older suites compare fixed files through `tests/_v4414/approved.mjs`: after an APPROVED change to one of its files, run it with `--record <site>`.

## v44.15 (24 Dec 2026): "Delete my data from this device" (`_notes/CHANGELOG-v44.15.md`)
- `accountWipe` (gg-tools.js) removes every `gg.*` name in localStorage and sessionStorage, empties the notes in IndexedDB (`gg-notes`) and signs
  out of Firebase. `gg.quota` stays on purpose. A new storage name must begin with `gg.`; a new IndexedDB store must be added to `rnWipe`.

## v44.16 (30 Dec 2026): hybrid search
- Three ways of finding the place, joined: names and words (as before), MEANING (`api/_search.js`), and the reader's own words
  (`ggQuoted` in gg-hybrid.js: a verse pasted into the question is found word for word and shown as stored). Search only decides WHERE to look;
  what is shown is still decided by `groundCheck` and `verifyQuotes`. Never let a search result reach the page without them.
- The meaning search goes through `api/chat.js` (`kind: "search"`), so that file is still the only route to OpenRouter. It has its own rate bucket.
  It uses `baai/bge-m3`; the same model made `api/_kosh-vectors.*`, so changing one means rebuilding the other. It is not in ALLOWED_MODELS
  (that list is for answers). If it fails, the page goes on with the word search.
- `api/_kosh-vectors.*` is BUILT data: rebuild it after a change to kosh-data.js, books/, english.js or everyday.js (`_source/hybrid-search/README.md`).
- The परिचय is used to FIND a sub-subject; it is not a passage of the index, not a card and not quotable (rule of 16 Oct 2026 unchanged).
- OWNER'S DECISIONS, 30 Dec 2026 (they change the 16 Oct rule "the AI gets ONE sub-subject"):
  1. A question that NAMES or COMPARES several sub-subjects is answered from all of them, up to 4 (`S.multi`; the router's `compare`). Every point
     carries its sub-subject; one with no checked passage is named as missing. Every other question still gets one, plus the verses found across the Kosh.
  2. ARTICLE MODE (`gg-article.js`): offered when the question asks for an article or a thesis. Section by section, each through `groundCheck`. The AI's own
     reasoning stands only in the block "AI reasoning, not from the Kosh" (`ggAnalysis`), never among the points. The outline counts as one question;
     sections have their own limit (`RATE_LIMIT_ARTICLE`, 24 calls an hour).
  3. A question in English or Hinglish (Latin letters) is answered in PURE ENGLISH, never in Hinglish.
- `ggExactQuotes` (kosh.js): a quotation inside a sentence is exact, or the Kosh's own spelling replaces it, or it is not shown as a quotation.
  It runs before `verifyQuotes`, which is unchanged. Do not loosen it.

## v44.17 (30 Dec 2026): Aagam Kalanidhan on the Ask page, as a separate draft source
- Asked for in the session of 30 Dec 2026 ("can you add this in rag? the book and all the listed artifacts"): all 12 books and the Flow Chart of Volume 1.
  THE SITE OWNER'S OWN OK TO GO LIVE IS TO BE CONFIRMED: it changes the rule of 23 Nov 2026.
- `gg-kal.js`: after the Kosh's answer (or when it has none) it searches `kalanidhan/kal-pieces.json`, makes ONE more call (`kind: "kal"`, own hourly limit
  `RATE_LIMIT_KAL`) and shows its own box, only when a point passes `groundCheck` against the pieces sent. The box and every quotation say "draft, not proofread".
- Keep the two apart: Kalanidhan text never goes into the Kosh's prompt, cards, proofs, articles, or the conversation that is sent back.
- `kalanidhan/kal-pieces.json` and `api/_kal-vectors.*` are BUILT (`_source/hybrid-search/README.md`). Rebuild both after any change to `kalanidhan/data/`.
  The do-not-publish pages hold no text there, so they are not in it. A table row is written out as "row — column: value"; an arrow is resolved to the cell
  on its left and a ditto mark to the cell above, by the book's own key.
- When the institute has proofread a book, correct `kalanidhan/data/`, rebuild, and only then ask the owner whether the draft wording may go.

## v44.18 (30 Dec 2026): one search, learned weights, nothing hand-set
- The user's instruction of 30 Dec 2026: "nothing should be hardcoded", and use the data in the exhibition team's Drive folder. `_source/hybrid-search/sources.json` is
  THE ONE list of sources: what each may be used for (`live`, `draft`, `search-only`, `held`) and until when. `collect.py` stops if a held source is opened early.
- `api/_rag.json` (how much each list counts) is LEARNED by `learn.py` from the team's training questions, and carries the measured results. Never edit it by hand, and
  never choose anything by looking at the test questions. Do not add keyword rules for single questions: improve the lists or the training questions, and rebuild.
- `api/_words.js` reads Gujarati, Devanagari and English letters alike; `server.py` holds the same rule. Change both, then rebuild `api/_kosh-words.*`.
- The study cards and everyday questions behind the index were written by AI for the exhibition team. They only FIND a place: their text is never shown, never quoted,
  never sent to the AI and never committed (only numbers are in `api/`). `groundCheck`, `verifyQuotes` and `ggExactQuotes` are unchanged.
- (Changed the same day, see v44.20.) HELD, not in the site or the repository: Manthan 1 to 5, the 13 Kosh introduction, the 17 charts, Dharmatirth 1 and 4 (23,144 lines). The team's pack says: private until
  13 January 2027, and Manthan 1 shown to nobody before Maharaj Saheb's word. Opening one needs that date AND a named yes in `approvedBy`.
- The team's rule is also that Aagam Kalanidhan is not used for AI answers until checked. `"ask": false` in its settings (then `kal.py`) switches that box off.
- No vector database, on purpose: see `_source/hybrid-search/README.md`.

## v44.19 (30 Dec 2026): a person in need comes first
- Owner's yes of 30 Dec 2026. `gg-care.js` is the LAST wrapper of `askAI`, so it runs first: before a question is searched or sent it asks whether somebody does not want to live,
  is hurt or is in danger. Then the page shows helplines (112, 14416, 181, 1098) and no passage. Do not remove it, load anything after it that wraps `askAI`, or send its result anywhere.
- It is the exhibition team's check (gg.py, rule 6). `care/gate.json` is BUILT by `_source/hybrid-search/care.py`; never edit it, never loosen a number to let a harmless question through.
- (Changed by the owner on 31 Dec 2026, see v44.29: it acts only on a personal statement.) A held question is not kept, counted or sent. "sounds" offers "This is a question about the texts"; "stop" does not. It is a net, not a safety check.

## v44.20 (30 Dec 2026): the institute's other books on the Ask page
- Owner's word of 30 Dec 2026: "All books are available for u ... you have to embed it and work on it properly". This replaces "HELD, not in the repository" of v44.18.
  Manthan 1 to 5, the 13 Kosh introduction, the charts, Dharmatirth 1 and 4: 23,144 lines, `api/_books.json` (BUILT by `_source/hybrid-search/books.py`, letter for letter).
- The pack says private until 13 January 2027, and Manthan 1 not before Maharaj Saheb's word. The owner was told of both and answered on 30 Dec 2026: "open them all". All nine are
  OPEN from that day (`opens` in `sources.json`). To close one again: `BOOKS_CLOSED=M1` (ids, or `all`) in Vercel and redeploy. A NEW book stays closed until the owner says so.
- `api/_books.json` must never be served as a file or moved out of `api/`: pages get only the few pieces near a question. `gg-books.js` shows them in their own box, through `groundCheck`,
  never among the Kosh's references, cards or conversation. A remedy, mantra or omen is reported as what an old text records, never as advice; another religion without contempt.
- Lines with a phone number, web or email address are left out by the build.

## v44.21 (30 Dec 2026): four faults from an outside review, each reproduced first
- `groundCheck` gives `verifyQuotes` the cross-Kosh verses that were sent (kind `verse`), so a true quotation of one no longer costs the point. `verifyQuotes` itself is unchanged; the परिचय is not added.
- `ggBacked`: the question's own words are left out of the count; they used to count as support, so a loaded question could come back as a statement. It is still a word check: it cannot see a wrong "not".
- `contextBlock`: the verses take at most half of the room, and the passages shown above the answer are always among those sent.
- A follow-up keeps the verses of the answer it follows (`S.lastVerseHits`).

## v44.22 (30 Dec 2026): the AI may say "none" the second time
- OWNER'S DECISION, 30 Dec 2026: when the first reply says that the Kosh does not answer, the second reading (`S.mayNone`) may say so too. It replaces the insisting of step 4b 5
  (`S.verseInsist`, removed). The first reading still looks for the nearest principle. Do not bring back an instruction that forbids "none" on the second reading.

## v44.23 (31 Dec 2026): each product answers from its own source, one bar asks them all
OWNER'S WORD, 31 Dec 2026; where an older section says otherwise (v44.6, v44.17, v44.18, v44.20), this one stands.
- Nothing on the site is shown as demo or draft: the draft labels of Aagam Kalanidhan, the Hindi/Gujarati interface, the misconceptions list and the privacy
  policy are gone. ONE line stays under quotations from the books: "Compare with the printed book before citing." Payments are still said not to be live: that is a fact.
- A product answers ONLY from its own source. `ask.from` in products.js is the one place that says which: the Ask page of the Kosh asks for no other source
  and loads neither gg-kal.js nor gg-books.js; Manthan 1 to 5 belong to Aagam Kalanidhan; Dharmatirth 1 and 4, the 13 Kosh introduction and the charts are
  the sixth product, "Other Books" (`other-books`). The three directories list their own records, as before.
- `ask.html` + `gg-ask.js`: `?in=<product>` = that product alone, without it = all together (the bar above the cards on the home page). Sign-in is needed, as on the Ask page.
  Its question travels as `?ask=` (round6.js reads `?q=`). Same check as always: ggKal.checked -> groundCheck. gg-care.js stays the last wrapper there too.
- The server gives a separate source only to a page that names it (`from` in the search request; api/_search.js `askedFor`, the same in server.py).
- server.py had lost its request handler in v44.18 and did not start; it is whole again. After an edit of it, start it once.

## v44.24 (31 Dec 2026): the book's own pointers, and conversations on ask.html
- `kalanidhan/kal-pieces.json` has `hooks` (BUILT by `kal.py`, it replaces `follow`): piece -> [from, to, mark, target]. A mark ([M3], [A], [4], a footnote), "Analytical remark no. N"
  or "see the remark of the ... dvar" leads to the text the book means. `find()` sends that text too; the PAGE (not the AI) shows it under the answer ("The book itself points to").
  Never edit it by hand and never add a pointer for one question. The pieces and their order did not change, so the vectors did not either.
- Every point carries a `role`; only "answer" is shown ("repeats" and "background" are left out). It is the engine's own judgement, not a proof check: `groundCheck` still decides.
- If `ggBacked` drops the first sentence of the summary, the whole summary is dropped and the first point leads: a leftover sentence once stood there as the answer.
- Conversations of ask.html are in `gg.asks` (40, this browser only, not while Saving is off), apart from the Kosh's `gg.chats`; each belongs to one product (`in`). What is kept is
  what was shown (`ggKal.show(view)`), so reopening costs no AI call. A question held by gg-care.js is not kept.

## v44.25 (31 Dec 2026): more to do with an answer (owner's yes: R1 R2 R3 S1 to S5; G1, real accounts, is for later)
- `gg-verify.js` (`ggSecond`, kind "verify", own hourly limit `RATE_LIMIT_VERIFY`): a second, short AI call judges every point that `groundCheck` passed: does its quotation say
  that, and does it answer the question? It only takes points away. If it fails, the answer is shown without it. Not for articles, overviews and "Explain in more detail".
- `gg-answer.js`: the row under an answer (right / wrong, copy, notes, WhatsApp, share) and the source beside it (`panel`). Reports go to Firestore `answer_reports` once the rule in
  `_source/firestore-answer-reports.rules.txt` is published in the Firebase console, and always to `/api/feedback` (a log that is kept only for a short time). A report carries the
  account number, not the name or email; the privacy text says so.
- `gg-tests.js`: the scholars' test set, `ask.html?in=<product>&check=1` (not linked from the site). It tests the SEARCH, not the written answer. `kalanidhan/test-starter.json` was
  written by the AI assistant: not a measure until a scholar has confirmed it.
- `gg-voice.js`: the browser's own speech recognition, no service of ours; it never asks by itself. `Permissions-Policy` in vercel.json must keep `microphone=(self)`.
- A window of ours that closes on Escape must catch the key on `window` first: the site's own Escape goes back a page. Anything placed directly in `body` needs `position:...!important`.

## v44.26 (31 Dec 2026): cite note (owner's wish)
- `gg-cite.js` (`ggCite`): "Cite note" under an answer, in the page beside it and in the Cite window. It writes the citation and an English letter to mygg@gitarthganga.com, and opens
  the reader's OWN mail (mailto or Gmail) or WhatsApp. The site sends and keeps nothing. Every plan has it; the older Cite window (APA, MLA, Chicago) still follows the plan.
- It cites the source and its own words, never the AI's sentences. The Kosh keeps the institute's own citation form (`citePlain`).
- Long quotations are shortened to fit in a mail link (about 2,000 letters on Windows; an Indian letter takes nine). The link in the letter leads to the whole passage.

## v44.27 (31 Dec 2026): the book's own questions, the map, a shorter mail (owner's wish)
- `asks()` in gg-kal.js: the questions that the BOOK asks, word for word, chosen by rule (a sentence with "?" in the passages quoted, then the Analytical remark they lead to, then the
  Remarks found; 40 letters or more; same script). No AI and no list by hand: do not add one. A press starts a new conversation; `askNew` in gg-ask.js.
- `gg-map.js` draws an answer as a map in the side panel (`ggAnswer.board`), only from what the checked answer shows. It opens by itself after such a question on a wide screen,
  not on a phone, where it would hide the answer.
- The mail of a cite note is the quotation, its source, a link and one line. A mail link can carry plain text only. For Aagam Kalanidhan the link has `?cite=<length>.<checksum>`:
  `gg-mark.js` on product.html finds the words by it and marks them. The quotation itself is not in the address.

## v44.28 (31 Dec 2026): reading, and a picture that suits (owner's wish)
- `ggKalPageHTML` (site.js, reader block): lines of print are joined into sentences, but NO letter may be lost or changed. Notes of the typist about the print stand folded under the page.
  A "Tree diagram (indentation ...)" note is drawn as the tree it is; the trees typed with arrows stay text, because their shape would have to be guessed.
- `gg-read.js`: marks open their note, size of letters (`gg.readsize`), height of the top bar (`--navh`) for the reader's bar.
- `gg-map.js` `suit()`: which picture opens first is a rule: the book's diagram on a quoted page, its table when a table is quoted, the map when the answer is linked to other things,
  else a card with the quotation. NO image made by an AI or taken from the web: what is drawn is the book's own words. Printed drawings need the institute's own scans.

## v44.29 (31 Dec 2026): the care check acts only when somebody speaks of themselves
- OWNER'S DECISION: "use them only if someone is actively saying that I am feeling this ... not in the terms". `speaksOfSelf` in gg-care.js is that condition, on top of the team's check
  (`care/gate.json` is unchanged): "I" / "my husband" / "my friend", a wish said without "I" ("jivvu nathi"), or a request for a way to do it. A question about suicide, poison, killing
  or santhara is answered. No helpline line stands under answers on death or Vishay 4 any more, only under a flagged STATEMENT without a person.
- After any change run `node _source/hybrid-search/care_test.cjs`: the terms must pass, the personal lines must be held.

## v44.30 (31 Dec 2026): nothing twice, and a hook instead of a pointer (owner's wish)
- `gg-kal.js`: a summary or a sentence that only says its quotation again gives way to the quotation (`same`); a "point" that only asks or says "see remark no. 2" is not shown (`sends`, `solid`).
  This is display only: `groundCheck` and `ggSecond` are unchanged.
- `lure` makes the ONE hook under an answer: the question that the book asks there and the first lines of the remark that answers it, word for word, by rule. `core` cuts off "here the question arises that".
  Never a number ("Analytical remark no. 2") in a hook or a suggested question, and never words of ours or of the AI as the book's. A matantar is one line that opens (`other`).
- A question that names a remark or a printed page gets those pages (`named`); a pressed hook sends its remark along (`REMARK` in gg-ask.js, `&remark=` in the address).
- An AI reply that was cut off keeps its complete points (`rescue`), which go through the same checks. Without a usable answer the page offers the places in the book and "Try again".

## v44.31 (31 Dec 2026): every book is a product, seven languages, a folding top bar (owner's word)
Where v44.23 says that Manthan 1 to 5 belong to Aagam Kalanidhan and that "Other Books" holds four works, this section stands instead.
- 27 products (list at the end of products.js, `SHELVES`, `ggRelated`). EVERY BOOK ANSWERS FROM ITSELF ONLY: M1 ... DT4, and one book of Volume 1 as K001 ... K012, KFC (`ONLY` in gg-kal.js;
  `nearestPieces(..., only)` in api/_search.js, the same in server.py; K13 is the introduction to the 13 Kosh). Only the bar "Ask all products at once" joins them. Never merge two books again.
  Aagam Kalanidhan itself = Volume 1 as a whole, with the reader. The Kosh stays ONE workspace. `other-books` is gone; its address leads to the Products page, its conversations stand under all products.
- LANGUAGES: English, Hindi and Gujarati in gg-i18n.js; German, Russian, Arabic, Malay in `lang/<code>.js`, fetched when used, made by the AI and not yet read by a native speaker.
  A new interface text needs an entry in all of them; without one it stands in English. Release notes are English for the four. Arabic turns the page right to left; the books' words keep their own direction.
  A first visit takes the browser's language when it is one of the four. The choice is in the top bar (gg-nav.js): it replaces "no switch in the header" of v43.
- THE ANSWER IS IN THE LANGUAGE OF THE QUESTION (`answerLang` in kosh.js; `askLang` stays for the matching rules). Hindi or Gujarati in Latin letters is still answered in English. Quotations are never translated.
- gg-care.js: `ELSE` = what somebody says of themselves in Russian, Arabic, German, Malay; other countries get findahelpline.com.
- NO REPEATED MEANING: the second reading (gg-verify.js) also says of each point whether an earlier point ("same") or the summary ("told") says it already; the first is left out, of the second only the
  passage is shown. Not when several sub-subjects are compared.
- gg-nav.js: the bar folds on scrolling down, comes back on scrolling up, with the keyboard or with the small tab. `html.nav-up` sets `--navh` to 0.

## v44.32 (31 Dec 2026): open to everyone, no accounts for now
- OWNER'S WORD, 31 Dec 2026: "remove the entire auth logic, anyone can do any amount of queries, we will add auth later". It overrides every older rule here about sign-in, plans, quotas and rate limits.
- `gg-open.js` is THE ONE switch (`GG_OPEN`), first script of every page. While true: a guest session with every feature, Firebase is not loaded, plans / payment / sign-in / log-out are hidden, the name
  button says "My research". Nothing was deleted: set it to false and accounts and plans are back. Texts: `.when-open` / `.when-plans`.
- Server limits: 0 = no limit, and 0 is the default now (`api/_util.js`, `server.py`). A number in Vercel under the same `RATE_LIMIT_*` name switches a limit on again. The same-site check, the model list, the
  length caps and ACCESS_CODES are unchanged. Nothing but the credit limit at OpenRouter now holds the cost.

## v44.33 (31 Dec 2026): any language, by translation (owner's word: "keep the logic really simple", for the event)
- `gg-lang.js` is all of it: a question not in English, Hindi or Gujarati is translated into English, answered and checked as any English question, and the checked answer is translated back (`ggLang.out`, called
  after every check in gg-kal.js and kosh.js). English, Hindi, Gujarati and both in Latin letters never trigger it (`plain`, no call); an unclear Latin text costs one call, which then says "English".
- A translated text is used only when every number and every word in Indian letters is still in it (`whole`); otherwise that text stays in English. Quotations are never translated. Articles stay in English.
- If the first translation fails, the older way answers directly in the language (`answerLang`, v44.31). gg-care.js reads the translation once more (`ggCare.again`) and stays the last wrapper.

## v44.34 (31 Dec 2026): quotation, summary for the reader, next question (owner's word)
Where v44.30 describes a separate hook box and a summary above the quotation, this section stands instead.
- Order of every answer: the quotation(s), then ONE summary for a student, teacher or researcher (`gg.role`, changed by the three buttons there), whose last sentence ("lead" + "ask") is the next question; pressing
  it asks it in the same conversation. Not for overviews, comparisons of several sub-subjects, articles and "Explain in more detail".
- `gg-sum.js` makes it with one short call (kind "verify") AFTER groundCheck and the second reading: the AI sees only the points and quotations that passed. `check` drops every sentence the points do not carry
  (`ggBacked`, `ggExactQuotes`, numbers); too little left, or no reply: the checked sentences themselves are the summary (`plain`). Do not loosen it.
- The question must be one of `cand`: the book's own questions, those a sent piece answers (`next`), on the Kosh page the neighbouring sub-subjects (`ggRelatedList`). The AI may only put it into the reader's words.
  The translation (gg-lang.js) comes last and keeps the English in `base` for another reader.

## v44.35 (31 Dec 2026): clearer answers (owner's word)
- No "The book itself asks:" before the last question of a summary. When the first reply has no usable summary or question, `make` asks ONCE more and says what was wrong; only then the book's own question
  stands there as a plain link. `again` (gg-sum.js) leaves out a sentence that brings nothing new.
- The line for a matantar is "Another opinion in the book (મતાંતર)". `ended` (gg-kal.js) lets a quotation end before a last sentence that only sends the reader to a remark; the rest is letter for letter.

## v44.36 (31 Dec 2026): "will I get paap for it?" is a question about the teaching
- gg-care.js: `VERDICT` (will I get paap / go to hell) and `DEED` beside `OTHERS` (self-defence, an insect, an animal) are taken out before "I" is looked for, never when `OWN` names a harm to oneself. What is
  left still decides: "my husband beats me, can I kill him in self defence" stays held. `care/gate.json` is unchanged. A present attack in English ("he is attacking me") is held now.
- `releases`: a reply made only of words like "it is only about text", right after a card with the button, does what the button does. Not after a "stop" card.

## v44.37 (31 Dec 2026): four faults seen in real answers
- `toEnd` (gg-kal.js): a quotation goes on to the end of its sentence, letter for letter from the piece; `ggProofPart` knows the full stop. `CUT` (gg-sum.js): "p. 38" ends no sentence; a sentence that only names the source is left out.
- `asks`: a question from another page found must share two words with the answer (`near`). With nothing to go on with, `soft` entries (what other pieces speak of) are given to the AI only, never shown as they stand.
- The lead of the last question may not use a word of the reader's question of which the points do not speak: "killing in self-defence is sin" was our claim, not the book's.

## v44.38 (31 Dec 2026): the last question reads ON (owner's word)
- Every question that can be pressed keeps the piece that answers it (`at`: gg-kal.js `keepUnit`; for a question of the book also the pieces that follow it). A press (`askMore`, `MORE`, `forced` in gg-ask.js) puts
  that piece first and names the quotations already read; `groundCheck` gets them as `prev`, so a point that only rests on them is dropped. Nothing new found: the places in the book are offered.
- `nextOnes`: a question is suggested only when NO piece under its label was used in the answer. A press in "All products" stays in the same conversation.

## v44.39 (31 Dec 2026): the next answer lies ready, and no dead end (owner's word)
- ask.html only. After every answer `ready` (gg-ask.js) answers the question at its end in the background: same search, `groundCheck`, second reading, summary (`ggKal.checked` with `C.run`: nothing on the page is
  touched). Only a question with a found answer stays (`only`, `hookAsk`, `ggSum.fix`); else the next of the list, then what earlier answers left open; last, `onInBook`: the book's next passage word for word.
  A press shows it at once (`release`) and the one after it is made. It is kept with the conversation (`m.ready`), so reopening costs no AI call. A typed question stops it.
- It roughly DOUBLES the AI calls of a question. If the cost is too high, make `ready` run only on a press.
- A typed or changed question goes to the AI with the whole conversation (`talk`), as context, never as a source. "Edit question" replaces the question and what came after it.

## v44.40 (31 Dec 2026): no example from a tester's question in a prompt
- "Nothing hardcoded" holds for prompts too: an example in an instruction to the AI must not come from a question that somebody uses to test the site. Describe the form instead.

## v44.41 (31 Dec 2026): the instructions depend on the question, the length on the reader (owner's word)
- ask.html. The router says what is asked (`kind`: differ, why, article, what; `parts`), never a keyword list. `KIND` and `READER` in gg-ask.js are the two sets of instructions.
- `differ`: each thing is searched by itself (`eachPart`), every point carries its `part`, one missing thing = one more try (gg-kal.js `checked`), then the page says that no passage was found.
- Researcher = the whole passage with the quotation marked, teacher = the sentences around it, student = the quotation (`span`, `blocks`, `paintQuotes`). The words come from the source, never from the AI; two
  quotations of one passage stand in it once. The passage is not kept with the conversation: it is read from the book again.
- `article`: material from several sides, `ggAnalysis` in its own block "AI reasoning, not from the books", and "Write the article" leads to the Kosh's article mode.

## v44.42 (31 Dec 2026): "not able to answer at the moment" had a cause on our side
- `detectProxy` (kosh.js): when the start-up check of /api/health had no answer, the page called OpenRouter directly without a key until it was reloaded. Without a key of its own it now always asks /api/chat.
- `groundCall` tries once more after a single 401 / 402. The message ends in (401), (402) or (no key), and no longer says that the institute was notified: nothing notifies anybody.
- `api/chat.js` logs OpenRouter's status and reason (Vercel > Logs), never a question or a key.

## v44.43 (31 Dec 2026): answering by number
- ask.html: after a reply that was late, cut off or misquoted, the nearest pieces are sent again with every sentence numbered (`numbered`, `byNumber` in gg-kal.js); the engine names numbers, the page puts
  in the source's own sentence, and `groundCheck` follows unchanged. Three tries at most. "Not a usable answer" now ends in what went wrong: (time), (format), (quotation), (network) or the server's number.

## v44.44 (31 Dec 2026): Claude writes the answers (owner's word: "lets use claude haiku and other claude models")
- Min = `anthropic/claude-haiku-5.5`, then `anthropic/claude-haiku-4.5`, then `anthropic/claude-sonnet-5.6`; Moderate = Sonnet 5.6, then Haiku 5.5; Max = Opus 5.6, then Sonnet 5.6. Why: GPT-4.1 mini and Gemini both answered 404 on the live site.
  `LEVEL_*` in Vercel still wins over `levels.config`. The meaning search stays on `baai/bge-m3`: Claude has no such model.
- `shape()` (api/_util.js, the same in server.py): no temperature for Claude; low or medium thinking, with room for it added to max_tokens. Without it the short calls come back empty or are refused.
- "(404 site)" under a failed answer = our own /api did not answer; "(404)" = OpenRouter refused the model.

## v44.45 (31 Dec 2026): counting, memory, respect (owner's word, six points)
- COUNTED, NOT GUESSED (`gg-all.js`, `api/_all.js`, the same in `server.py`; `kind: "all"`, no engine): "how many", "find all", "list every" looks through the WHOLE text of the page's sources. `want()` and `words()`
  read by rule what is asked and for which words. `places` = the list itself is the answer; `kinds` = the list, and the AI gets it as a fact (`facts`). A place counts when the word stands there by itself or with a
  short ending; inside a longer word it is shown apart. An English word is put to the engine once for its spellings (`gg.words`). A checked "how many kinds" answer comes back unchanged (`gg.found`; `gg.asks` on ask.html).
- `api/_all-words.json` is BUILT (`node _source/hybrid-search/all-words.mjs`; `--check` only checks): rebuild it after a change to kosh-data.js, books/, `kalanidhan/data/` or `api/_books.json`. The परिचय is not counted.
- MEMORY: `ggTurns` / `ggTalk` (kosh.js) and `talk` (gg-ask.js) send the whole conversation, older turns in short. It is context, never a source. `api/chat.js` keeps the first message and the last 23.
- `gg-guard.js`: (1) RESPECT: an insult to a Maharaj Saheb or Jainism, or the question whether one said something bad about Jainism, gets one calm sentence; nothing is searched, kept or repeated. Plain cases by rule, unclear
  ones by one short call, because the texts themselves speak of false teachers. (2) NAMES: `ggNoNames` takes the names of Maharaj Sahebs out of the AI's sentences; quotations, references and directory records keep them.
  `teacher-names.js` is BUILT (`teacher-names.mjs`) from the directories. (3) `ggRules`: the common sentences of every instruction. gg-care.js stays the last wrapper.
- Unchanged: `verifyQuotes`, `ggExactQuotes`, the परिचय rule, and Aagam Kalanidhan, which the Kosh's own page still never uses.

## v44.46 (31 Dec 2026): "types of" shows the types
- A question for the kinds of a thing shows the sub-subjects whose name ends in it (`family` in gg-all.js, read from the names, no list by hand); where the word stands is folded below. The AI gets the passage that
  names most of them (`listed`) and must correct a wrong number in the question instead of saying "none". No "none answers" stands below a list of what was found (`noneText`).
- all-words.mjs: a word for the whole group (papasthanak) never stands for one of its members.

## v44.47 (31 Dec 2026): the desk: a question is read before anything is searched (owner's word)
- "You have to understand the type of questions and what answers to give; they will not get queried from a single embedding file." `gg-desk.js` (`ggDesk`) decides what is asked and sends it to the part that answers it exactly:
  `look` (the passages the Kosh RECORDS on a thing, under their heads, for each of its kinds, or only from one granth), `granths`, `granth`, `map`, `kinds` / places (gg-all.js), `contents` and one part of a book
  (`contents()` in api/_search.js, the same in server.py), a greeting, "yes", "source?", the last answer in simpler words or another language (`ggDeskPage.again`), several questions in one message. Everything else goes to search and AI as before.
- The Kosh is a TABLE: sub-subject, head (`t`), passage, granth. "All 8 types" of a thing means its 8 HEADS when it does not have 8 kinds; the number of heads is read from the data. v44.46 had read it as a wrong number of kinds.
- A look-up is shown complete and word for word; an empty head is named ("The Kosh records nothing here under"), and only when the passages were really loaded. The परिचय is never a head. Only the plan is kept with a conversation (`m.look`).
- The AI then gets exactly the passages shown (`hits`) and explains them; its proofs are folded (`lean`). `groundCheck`, `verifyQuotes`, `ggExactQuotes`, the second reading and the summary check are unchanged.
- RULES ACT ONLY WHEN SURE (`sure`: every word of the question was understood). Else the router says `look`, `asks`, `kind` talk / again / unclear, and the page finds the sub-subject itself (`of`, `withSubs`). An English word counts only when it is the FIRST
  keyword of a sub-subject. The word lists are words of the languages ("definition", "all"), never a subject. After any change: `node _source/hybrid-search/desk_test.cjs`; add new questions there instead of a rule for one question.
- `kosh-also.js` is BUILT (`also-names.mjs`). gg-desk.js is loaded after gg-lang.js and before gg-care.js, which stays the last wrapper of `askAI`.

## v44.48 (31 Dec 2026): one engine for every question (owner's word: "plan the architecture ... all cross edge cases are covered")
Where v44.16, v44.41, v44.43 describe the router call, the numbered second try or `KIND`/`READER` in gg-ask.js, this section stands instead.
- READ FIRST. `api/_mind.js` (`kind: "mind"`, one request): two readings of the question at the same time (`agree` joins them), each with the contents of the page's sources in front of it (`api/_contents.json`, BUILT:
  `contents.mjs`). A reading gives the question in the words of the scriptures, guesses of how a passage would say it, the sub-subjects, the parts of a comparison. All of that is searched and joined (`fuse`, `gather`).
  The guesses only FIND a place; they are never shown or sent as a source. "Outside" and "talk" count only when both readings say so.
- ANSWER BY NUMBERS. `gg-mind.js` (`ggMind.answer`) is the one loop for both pages: every sentence that is sent has a number, the engine names numbers, the PAGE puts in the source's own sentence, `groundCheck` follows. If something is
  lacking the engine says what, and ONE more search is made. At most 3 failures and 5 calls. `ggMind.kosh` = the Ask page; the older way (`groundAttempts`) stays for articles, overviews, "Explain in more detail" and when the reading fails.
- THE परिचय is background without a number in the new prompt: it can never be named as a proof. The rules of 16 Oct and 20 Nov 2026 are unchanged.
- THE FAST ENGINE WRITES, THE STRONG ENGINE CHECKS. `ggWeigh` (gg-verify.js, `kind: "check"`, `LEVEL_CHECK` in levels.config = Sonnet 5.6): every sentence of the finished summary, the short answer, the gaps and the points are held against the
  quotations and the passages around them; a wrong one is corrected or left out (`settle` in gg-sum.js). Why: the word rules cannot see a sentence that turns the passage round; in 36 summaries of real questions 1 sentence in 14 was wrong,
  one said "may be stored" where the text says "is not allowed even in illness". Haiku found less than half of these, also when it thinks longer: do not put it there. It adds about 5 seconds and 2 cents. If it fails the text stands as before.
- On ask.html the checked passages appear while the summary is written (`early`). They are removed when the answer takes their place.
- COUNT IN ONE GRANTH: `ggDesk.granthOf` / `onlyOf`, used by `ggAll.run`; "which of them are in the ...?" counts the same words again in that granth.
- server.py has no `kind: "mind"`: the local site goes the older way.
- Why no Lambdas, Step Functions or LangGraph: the steps are few, short, and each needs what the page shows; the loop, the limits and the retries stand in one file, and Vercel runs the calls side by side.

## v44.49 (1 Jan 2027): whose word is it, closed world, one search for every script (two specifications sent by the user)
Where v44.45 says that no name of a Maharaj Saheb stands in the AI's sentences, this section stands instead: the COMMENTATOR named in the address of a passage that a sentence rests on may be named; every other name still goes out.
- LAYERS. `gg-layer.js` reads the address and the marks of a passage (मू॰ निर्यु॰ भा॰ चू॰ टी॰ व्या॰ अव॰ छा॰): root text, Niryukti, Bhashya, Churni, commentary, by whom, canonical group. It stands under every quotation, goes to the engine with every passage, and makes the
  Browse filters "Text layer" and "Commentator". Read by rule from what is stored; no list of passages by hand. The table of the canonical groups waits for the institute's confirmation. After a change of this file rebuild the text index.
- CLOSED WORLD. `api/_gate.json` (BUILT by `gate.py` from `gate-questions.json`) stops a question about other things before any engine answers; "Search anyway" stays. It never stops a question because of low scores alone: that stopped real questions.
- NAMES ARE CHECKED LIKE QUOTATIONS. `ggNamed.strange` (gg-guard.js): a scripture, commentator or verse number in a sentence that its own sources do not have takes the sentence out. `groundCheck`, `verifyQuotes` and `ggExactQuotes` are not loosened.
- ONE SEARCH FOR EVERY SCRIPT. `api/_skt.js` (letters, endings, compounds, sound laws) and `api/_text.*` (BUILT: `text-index.mjs`): Devanagari, Gujarati, IAST, ITRANS, plain Latin; Sanskrit and Prakrit forms joined; compounds split. Pairs are learned from
  the texts; the list GRAMMAR there holds only irregular words of the grammar. Do not add a word for one question.
- `api/_rank.js` = the second reading of the first 60 places by a re-ranking engine. It is joined when it comes in time and never waited for. `api/_cache.js` = replies to word-for-word the same request, kept one day, never inside a conversation. No
  cache by similar meaning, on purpose: "anger" and "anger of a monk" are near each other and have different answers.
- FIRST PASSAGES after about two seconds (`o.onFirst`, `firstBox`), then the checked ones, then the answer. They are the stored text. The engine's own words are never streamed: they are shown only when they are checked. When the answer is there the स्वरूप stands first, as since 16 Oct 2026;
  for a sub-subject that was not asked for and only holds the passage, it is folded (`ggAside`).
- WHOLE VERSES. `verseSpans` (kosh.js) and `verses` (gg-mind.js): nothing may be cut inside a verse. "।।" and "॥" are the same mark.
- The small numbers in a summary lead to the quotation that carries the sentence (`refs`, `link` in gg-sum.js).
- After any change: `node _source/hybrid-search/check.mjs` (is every built file up to date), `bench.mjs` (the checklist, measured; `--net` with the gate). `vectors.py ... --reuse` embeds only what is new.
- server.py has none of this search (no `kind: "mind"`): the local site goes the older way.

## Folder layout (task T1, 21 Nov 2026)
- The site is the files of this folder plus `books/`, `api/`, `kalanidhan/` and `_source/`. Not the site: `_backups/` (backup copies), `_notes/` (every `CHANGELOG-vNN.md`, old and new), `_audit-a5/` (audit output). Tests are in `..\tests\`; test output goes to `..\_test-runs\`.
- A backup of a changed site file now goes to `_backups/<round>/<file>.bak_before_<round>` (for example `_backups/a6/kosh.js.bak_before_a6`), never beside the file.
- The full zip, and anything uploaded, must NOT include `_backups`, `_notes`, `_audit-a5`, `_test-runs` or `tests`. `.gitignore` lists the three that are in this folder; `vercel.json` does not block them (its rule blocks `CHANGELOG-*` only at the top of the site).

## How work is delivered
- Investigate to root cause; watch for regressions (a CSS "fix" once hid UI).
- Verify in a real browser (Playwright click-through), not only by reading code.
- Each round: FULL zip + minimal PATCH zip of changed files + CHANGELOG-vNN.md.
- Keep "done" separate from "proposed"; the owner approves by ID (B3, D1…).
- Bump the `?v=vNN-YYYY-MM-DD` cache stamp on every script/style tag you touch.

## Files worth knowing
- `kosh.js` workspace · `kosh-research.js` chats/notes glue · `kosh-plus.js`
  prompt/i18n extras · `gg-tools.js` tools, account, notes, cite · `gg-dash.js`
  (v38) dashboard, compare, bibliography, collections · `gg-views.js` home
  screens/routing · `home-fields.js` pills · `gg-notices.js` notices + release
  notes · `gg-i18n.js` languages · `kosh-data.js` packed corpus (do not edit;
  rebuild from `_source`).
- Browser storage keys: `gg.session gg.rnotes gg.chats gg.chatCur gg.quota
  gg.read gg.persp gg.role gg.lang gg.notices.seen`.
