# Arya Yug Vishay Kosh v43 — how to add or change a Part

A Part is three things, all made by one script from the finished Part in `Work\Part-N\output`:
1. its list file, `books/partN.js`;
2. its passage folder, `books/partN/`;
3. one line in `books/parts.js`.

The site's code does not change.

**Add a new Part** (for example a Part 7 of the printed books):
1. Finish the Part in Work (the six stages, with every count matching its contents page).
2. Add one line for it to the `PARTS` list at the top of `Work\scripts\build_v43_books.py`: part number, the Vishay(s) it holds, the range, the book name. If it brings a Vishay that is new on the site, also add that Vishay's catalogue name and Latin name to `NAMES`.
3. Run `python build_v43_books.py <site folder>` from `Work\scripts`. It writes `books/partN.js`, `books/partN/`, the side files, and the line in `books/parts.js`.
4. Test the Vishay page (`Work\website-v43\tests\cdp_test43.mjs`), then deliver the data-only zip.

**Several Parts for one Vishay:** give them the same Vishay number, as Parts 4, 5 and 6 do for Vishay 7. The page loads all of them and shows one subject.

**Change a Part** (errata applied by a scholar, English names supplied by the institute, a corrected passage):
1. Change the Part's data in `Work\Part-N\output`, keeping the rules: a record of what changed, and the printed copies.
2. Run the script again.
3. Replace `books/partN.js` and the folder `books/partN/` on the site.
4. Change the `stamp` in `books/parts.js`, so browsers fetch the new files.

**Take a Part off the site:** remove its line from `books/parts.js`. Its files may stay; nothing loads them.

**Status words in `books/parts.js`:** `test` (this build), `live` (approved for the public site), `later`.
