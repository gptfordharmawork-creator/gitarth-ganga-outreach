# The search of the Ask page (v44.18)

**What is built:** `api/_kosh-vectors.*` (meaning), `api/_kosh-words.*` (words), `api/_rag.json` (how much each list counts). They hold numbers, never text.
**What decides:** `sources.json` names every source, what it may be used for and until when. No other file lists sources.

## Rebuild
After a change to `kosh-data.js`, `books/`, `sources.json`, or new files in `incoming/`. `incoming/` and `work/` are git-ignored.
Put the unzipped `GG_CARDS` pack (newest version) in `incoming/`, and `train.jsonl`, `test.jsonl` in `work/q/`.

1. `node texts.mjs work/kosh.json`
2. `python collect.py work/kosh.json incoming work`   (stops if a held source was opened too early or without a name)
3. `python vectors.py work/texts.json work/texts.npy <model folder>`   (about 46,000 texts; the slow step: about 25 minutes with the 8-bit model on 4 cores). Do the same for the questions, saved as `[{"s": "..."}]`: `work/q/train.npy`, `work/q/test.npy`; and once for the check sentence in `pack.py`: `work/check.npy`
4. `node words.mjs work/lex.json`
5. `node wordscores.mjs work/q/train.jsonl work/q/train.words.json`, and the same for `test`
6. `python learn.py work/texts.json work/texts.npy work/q`   (learns the weights, prints the measurement, writes `api/_rag.json`)
7. `python pack.py work/texts.json work/texts.npy work/check.npy`

A passage is found by its place in its sub-subject, so an index older than the data points to the wrong passage. It can never put
wrong words on the page (the text always comes from the Kosh data), but the search gets worse.

## Rules
- The cards and everyday questions were written by AI for the exhibition team. They only help to FIND a place. Never show or quote them, and never commit their text.
- Weights come from `train.jsonl` only. Never choose anything by looking at `test.jsonl`, or its numbers stop meaning anything.
- Books marked `held` stay out of the site and of this repository until their date AND a named yes (`approvedBy`).

## Why there is no database
Everything is about 50,000 vectors. Comparing a question with all of them takes a fraction of a second inside the Vercel function, and it is exact.
SurrealDB (or any vector database) would search the same vectors with the same model, so it would find the same places; it would add a server
to host, pay for and protect, because a database on somebody's own computer cannot be reached by the live site. Think again when the corpus passes
about a million vectors, or when texts must be edited live by several people.

`questions.json`: twisted questions written by the AI assistant, not by the institute.

## Aagam Kalanidhan (v44.17), a separate source

After a change to `kalanidhan/data/`, or to its settings in `sources.json` (then step 1 alone is enough):

1. `python kal.py kal.json` (writes `kalanidhan/kal-pieces.json` too)
2. `python vectors.py kal.json kal.npy <model folder>`
3. `python pack.py kal.json kal.npy check.npy _kal-vectors`

Do all three: the vectors name a piece by its place in `kal-pieces.json`.
