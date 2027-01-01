# The search: building and measuring its files (v44.49)

How the search works on the site is described in [ARCHITECTURE.md, section 8](../../ARCHITECTURE.md#8-the-search). This page is about building its files.
Begin with `node _source/hybrid-search/check.mjs`. The commands below are run inside this folder.

| File | Holds | Built by |
|---|---|---|
| `api/_kosh-vectors.*`, `api/_kal-vectors.*`, `api/_book-vectors.*` | vectors (meaning), numbers only | `vectors.py`, `pack.py` |
| `api/_kosh-words.*`, `api/_book-words.*` | words as hashes, numbers only | `words.mjs` |
| `api/_rag.json` | the learned weights and the measured results | `learn.py`, `learn_books.mjs` |
| `api/_gate.json` | "is this about the books at all?" | `gate.py` |
| `api/_text.json`, `api/_text.bin`, `api/_kosh-text.bin` | **text**: words of all sources, and the passages for the second look | `text-index.mjs` |
| `api/_all-words.json`, `api/_contents.json` | **text**: words with their places; names and chapters | `all-words.mjs`, `contents.mjs` |
| `api/_books.json` | **text** of the nine other books | `books.py` |
| `kalanidhan/kal-pieces.json`, `care/gate.json`, `kosh-also.js`, `teacher-names.js` | public files | `kal.py`, `care.py`, `also-names.mjs`, `teacher-names.mjs` |

The files in `api/` are packed with the function and are never served by address. Keep them there: some hold text that is not public.

## The list of sources

`sources.json` names every source, what it may be used for, from which day, and who approved it. No other file lists sources.

## The vectors and words of the Kosh
After a change to `kosh-data.js`, `books/`, `sources.json`, or new files in `incoming/`. `incoming/` and `work/` are git-ignored.
Put the unzipped `GG_CARDS` pack (newest version) in `incoming/`, and `train.jsonl`, `test.jsonl` in `work/q/`. These come from the exhibition team and are **not in this repository**; neither is the model (`baai/bge-m3`).

1. `node texts.mjs work/kosh.json`
2. `python collect.py work/kosh.json incoming work`   (stops if a held source was opened too early or without a name)
3. `python vectors.py work/texts.json work/texts.npy <model folder>`   (about 46,000 texts; the slow step: about 25 minutes with the 8-bit model on 4 cores). Do the same for the questions, saved as `[{"s": "..."}]`: `work/q/train.npy`, `work/q/test.npy`; and once for the check sentence in `pack.py`: `work/check.npy`
4. `node words.mjs work/lex.json`
5. `node wordscores.mjs work/q/train.jsonl work/q/train.words.json`, and the same for `test`
6. `python learn.py work/texts.json work/texts.npy work/q`   (learns the weights, prints the measurement, writes `api/_rag.json`)
7. `python pack.py work/texts.json work/texts.npy work/check.npy`

A passage is found by its place in its sub-subject, so an index older than the data points to the wrong passage. It can never put
wrong words on the page (the text always comes from the Kosh data), but the search gets worse.

**Only some texts are new (v44.49).** `python vectors.py work/texts.json work/texts.npy <model folder> --reuse _kosh-vectors` takes the vectors of every text that did not change from the built file (found by the fingerprints in `rows/`) and runs the model only for the others. `pack.py` writes the new fingerprints; then `node check.mjs --record kosh` (or `kal`, `books`).

**Is everything up to date?** `node check.mjs` says `ok` or `STALE` for every built file, and what to run. `node bench.mjs` measures the checklist (scripts, Sanskrit and Prakrit, whole verses, layers, time); `node bench.mjs --net` also the gate.

## Rules
- The cards and everyday questions were written by AI for the exhibition team. They only help to FIND a place. Never show or quote them, and never commit their text.
- Weights come from `train.jsonl` only. Never choose anything by looking at `test.jsonl`, or its numbers stop meaning anything.
- A new book stays closed until its date in `opens` AND a named yes (`approvedBy`). All nine present books are open.
- Never edit a built file by hand, and never choose a weight by feeling.

## Why there is no database
Everything is about 60,000 vectors. Comparing a question with all of them takes a fraction of a second inside the Vercel function, and it is exact.
SurrealDB (or any vector database) would search the same vectors with the same model, so it would find the same places; it would add a server
to host, pay for and protect, because a database on somebody's own computer cannot be reached by the live site. Think again when the corpus passes
about a million vectors, or when texts must be edited live by several people.

`questions.json`: twisted questions written by the AI assistant, not by the institute.

## The institute's other books (v44.20), a separate source
Which books, their names and their opening day: `sources.json` (kind `book`). Rebuild after a new pack:
1. `python -I books.py <folder with the pack> <work>` -> `api/_books.json` (text, letter for letter) and texts / lex / questions in `<work>`
2. `python vectors.py <work>/texts.json <work>/v.npy`, then `python pack.py <work>/texts.json <work>/v.npy check.npy _book-vectors`
3. `node words.mjs <work>/lex.json _book-words`
4. vectors of the questions as float32 files, then `node learn_books.mjs ...` -> `books` in `api/_rag.json`, with the measured results

**Opening.** The server gives out a piece only from an open book: from its day in `opens` (Indian time), or when `BOOKS_OPEN` in Vercel names it (`M2,M5` or `all`).
`BOOKS_CLOSED` closes a book again and is the stronger. A change of a Vercel setting needs a redeploy. All nine are open since 30 December 2026, by the owner's word.

**Measured** on 777 everyday questions not used for the weights, all nine books open: the one right piece is among those sent for 60 of 100, some piece of the right book for 85.
Hindi or Gujarati in Latin letters is weak by itself (25 to 30 of 100); the page therefore searches again with the router's English wording (not measured: it needs the engine).
Dharmatirth 1 has no test questions in the pack.

## Aagam Kalanidhan (v44.17), a separate source

After a change to `kalanidhan/data/`, or to its settings in `sources.json` (then step 1 alone is enough):

1. `python kal.py kal.json` (writes `kalanidhan/kal-pieces.json` too)
2. `python vectors.py kal.json kal.npy <model folder>`
3. `python pack.py kal.json kal.npy check.npy _kal-vectors`

Do all three: the vectors name a piece by its place in `kal-pieces.json`.

## The count and the names (v44.45)
- `node all-words.mjs` -> `api/_all-words.json`: every word of every open source and the places it stands in. After any change to the texts. `--check` only checks.
- `node contents.mjs` -> `api/_contents.json` (v44.48): the contents of every source (507 sub-subjects, their heads, the chapters of the books), which stand before the engine that reads a question (`api/_mind.js`). Rebuild after a change to the names, the books or the data. `--check` only checks.
- `node also-names.mjs` -> `kosh-also.js` (v44.47): other names of each sub-subject, as the Kosh records them under विकल्पवाची and पर्यायवाची, for `gg-desk.js`. After a change to `kosh-data.js` or `books/`. `--check` only checks.
- `node desk_test.cjs`: is a question read in the right way? 190 questions with what must be done with each (`desk_test.txt`). After any change to `gg-desk.js`, `gg-all.js` or the names.
- `node teacher-names.mjs` -> `teacher-names.js`: names of Maharaj Sahebs from the directories, for `gg-guard.js`. After a change to the directories.

## The words of the texts, the gate and the second reading (v44.49)
- `node text-index.mjs` (25 seconds) builds `api/_text.json`, `_text.bin`, `_kosh-text.bin`: every word of the Kosh, Aagam Kalanidhan and the other books by its stem, compounds split, Sanskrit and Prakrit forms joined, works and layers, and the passages that speak of the same place of another layer.
- `python gate.py` builds `api/_gate.json` from `gate-questions.json` (written for this by an AI): does a question belong to these books at all? Measured on questions about subjects it had not seen: none of 508 about the books was stopped, 65 of 100 about other things were. The rest is refused by the reading of the question or by "no passage answers".
- `api/_rank.js` uses `nvidia/nemotron-3.5-rerank-8b` through OpenRouter. Of six engines measured on the learning questions it was the only one that helped in all the languages of the books.
- Measured on 48 questions kept apart until the end: the right passage among the first 5 for 60.4 of 100 before and 68.8 after, among the first 10 for 77.1.
