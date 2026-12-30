# The meaning index (v44.16)

`api/_kosh-vectors.json` and `.bin` are BUILT. Rebuild them after a change to `kosh-data.js`, `books/`, `books/english.js` or `books/everyday.js`:

1. `node texts.mjs all.json`
2. `python vectors.py all.json all.npy <model folder>` (about 90 minutes on 4 cores), and once for the check sentence (`CHECK` in `pack.py`, saved as `[{"s": "..."}]`)
3. `python pack.py all.json all.npy check.npy`

A passage is found by its place in its sub-subject, so an index that is older than the data points to the wrong passage.
It can never put wrong words on the page (the text always comes from the Kosh data), but the search gets worse.

The first build (30 Dec 2026): the texts of the sub-subjects with the full model, the passages with an 8-bit copy of the same model
(cosine 0.98 with the full one).

## Aagam Kalanidhan (v44.17), a separate source

After a change to `kalanidhan/data/`:

1. `python kal.py kal.json` (writes `kalanidhan/kal-pieces.json` too)
2. `python vectors.py kal.json kal.npy <model folder>`
3. `python pack.py kal.json kal.npy check.npy _kal-vectors`

Do all three: the vectors name a piece by its place in `kal-pieces.json`.

`questions.json`: twisted questions in English, Hindi and Gujarati with the sub-subjects that should answer them. They were written by the AI
assistant, not by the institute: a scholar should correct and extend them.
