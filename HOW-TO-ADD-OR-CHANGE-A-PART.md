# How to add or change texts

The texts are the institute's. Nobody corrects them on the site by hand: a correction is made in the source data, and the files are built again.

**Two places do the work:**
- the owner's computer, folder `Work\scripts`, builds the texts from the institute's data. **Those scripts are not in this repository**;
- `_source/hybrid-search/` in this repository builds everything that the search needs from the texts.

## A Part of the Kosh

A Part is one printed volume: a list file `books/partN.js`, a folder of passages `books/partN/`, and one line in `books/parts.js`.

**Add a Part**
1. Finish the Part in `Work`, with every count matching its page of contents.
2. Add one line for it to `PARTS` at the top of `build_v43_books.py`: part number, Vishays, range, name of the book. For a Vishay that is new on the site also its names in `NAMES`.
3. Run `python build_v43_books.py <site folder>` from `Work\scripts`. It writes the three things above and the side files in `books/`.
4. Do "After every change" below.

Several Parts may hold one Vishay: give them the same Vishay number, as Parts 4, 5 and 6 do for Vishay 7.

**A Vishay that is new on the site** also needs, in the code: its place in `home-fields.js` (the pills) and `home-data.js` (built), in the order in `gg-arrange.js`, and its name in the languages. Search the code for `अरिहंत` to find every place that lists the Vishays.

**Change a Part:** change the data in `Work\Part-N\output` with a record of what changed, run the script again, replace `books/partN.js` and `books/partN/`, and do "After every change".

**Take a Part off the site:** remove its line from `books/parts.js`, and do "After every change". Its files may stay; nothing loads them.

The word `status` in `books/parts.js` has no effect on the site. All six Parts say `test` and are live.

## After every change of the Kosh

Passages are found by their place (sub-subject and position). One passage more or less moves all that follow, so every index must be built again, **in this order**:

1. On the owner's computer: `books/verse-index.js` (`r16_build_verse_index.mjs`), `granth-aliases.js` (`a7_build_aliases.mjs`), then `search-index.js` (`a6_build_index.mjs`), and `home-data.js`.
2. A new `stamp` in `books/parts.js`, so that browsers fetch the new files.
3. In this repository: what is stale?

   ```bash
   node _source/hybrid-search/check.mjs
   ```

4. The quick ones, a few seconds each (the second about half a minute):

   ```bash
   node _source/hybrid-search/also-names.mjs
   ```
   ```bash
   node _source/hybrid-search/text-index.mjs
   ```
   ```bash
   node _source/hybrid-search/all-words.mjs
   ```
   ```bash
   node _source/hybrid-search/contents.mjs
   ```

5. The vectors and word lists: the steps in [_source/hybrid-search/README.md](_source/hybrid-search/README.md#the-vectors-and-words-of-the-kosh). With `--reuse` only new texts are computed.
6. Check: `check.mjs` says `ok` everywhere, then `bench.mjs` and `desk_test.cjs` in the same folder.
7. Raise the `?v=` stamp of the site, test in a browser, and ask before it goes live.

An index that is too old can never put wrong words on the page, because the words always come from the texts themselves. But it points to the wrong passage, and the answers get worse.

## Aagam Kalanidhan

The pages are in `kalanidhan/data/`, built by `build_kal_data.py` on the owner's computer. Pages that must not be published (price, contacts, sponsors, letters, portraits) are there without text and must stay so. After a change: the three steps under "Aagam Kalanidhan" in the README of the search, then `text-index.mjs`, `all-words.mjs` and `contents.mjs`.

## The nine other books

Their text comes as a pack from the exhibition team and is built into `api/_books.json`, which is never served as a file. The steps are under "The institute's other books" in the README of the search. A new book also needs an entry in `_source/hybrid-search/sources.json`, a product in `products.js`, and **the owner's yes** before it is opened.

## The directories

`aagam-data.js`, `kruti-data.js` and `pariv-data.js` are built from the institute's catalogues on the owner's computer. After a change run `teacher-names.mjs`.
