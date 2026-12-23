# Gitarth Ganga — local reference build (v16)

1. Put your key in `openrouter.key` next to `server.py` (one line, `sk-or-v1-…`).
2. Double-click **START SERVER.bat** → http://localhost:8100/index.html
3. The terminal prints a Build check; every line should read OK.

---

## 1. How the two directories are now designed

The problem with the old record was that it showed the source volume's own
shorthand — `आचा.सूत्र सह निर्युक्ति`, `अप्रदर्शित`, `size A`, `V.S. 1936 (अ.)`,
`Kritis: 1, 2, 4, 5, 7`. That is written for a specialist. Every record now has
four layers, in this order:

1. **Identity** — the title as printed, then a mechanical Roman
   transliteration (`Ācārāṅga Jī Sūtra Prathamāṅga`) so a non-Devanagari
   reader can pronounce and cite it.
2. **What is actually in the volume** — the `{ }` note broken into a list
   ("the Ācārāṅga Sūtra, together with: Niryukti / Śīlāṅkī Ṭīkā / …").
3. **The source fields**, each labelled in English and expanded:
   `V.S. 1936 (1879–1880 CE)`, `edition number not stated`,
   `not stated in the source` instead of a bare `अप्रदर्शित`.
4. **"What the shorthand means"** — every abbreviation in that record
   expanded to its full Devanagari and explained in one English line
   (`बा.बो. — बालावबोध · Balavabodha — a plain vernacular gloss`).

Cross-references are now clickable in both directions and carry real titles:
a publication lists `#2 निर्युक्ति — भद्रबाहुस्वामी` rather than `2`, and clicking
it opens that kruti. A kruti lists the printed editions of itself.

## 2. Where the AI sits — and the rule it follows

**The AI is never allowed to state a bibliographic fact.** Publishers, years,
page counts, authors and cross-references come only from the parsed catalogues.
The model does three jobs where *language*, not fact, is the difficulty:

| Feature | What happens | Why it is safe |
|---|---|---|
| **Ask in plain language** | "Nishith Sutra editions printed after 2000" → the model returns only *filter values* as JSON; the search then runs on the real data | Facts never come from the model. The reader is shown "Read as: …" with chips for each filter applied, plus a **clear** link |
| **Explain in plain English** | 70–120 word note on what this volume/work is | Given only the record's own fields, instructed never to add a name or date; output labelled **AI note · explanation of the fields above**, shown *beside* the source fields, never replacing them |
| **Translate** | title, contents note, opening words → English / Hindi / Gujarati | Labelled **AI translation**; the source text stays on screen above it |

## 3. Translation — how to remove it later, safely

Translation lives entirely in `suchi-ai.js` → `translateRecord()`, plus the
three buttons in `site.js` marked `data-ai="translate"`. Delete those and
everything else — the directories, the search, the explain note, the
transliteration — keeps working. **The English transliteration is not part of
this**: it is mechanical (`iast()` in `suchi.js`), needs no AI and no network,
so English readers keep readable titles even with translation removed.

## 4. The seven subjects of Arya Yug Vishay Kosh

Taken from the product list on the deployed site. `kosh.html` shows all seven,
each stating its true data position rather than looking broken:

| Subject | In the database | Card says |
|---|---|---|
| Achaurya | 41 sub-subjects, 546 references | AI-assisted · references live |
| 18 Paap Sthanak | 44 sub-subjects | references in preparation |
| 18000 Shilang Rath | 18 sub-subjects | references in preparation |
| Anashan | 56 sub-subjects (the data stores it as मरण एवं संलेखना; the site shows अनशन everywhere, v44.8) | references in preparation |
| Anuyog Shaili, Aparigrah, Arihant | not yet classified | In preparation |

Clicking a subject with data opens `achaurya.html?v=N` — the AI workspace,
scoped and retitled to that subject.

## 5. One honest gap

The `कद` format codes (A / B / C / P) and the `(अ.)` edition marker are shown
verbatim as **"format code A"**, because the legend explaining them sits in the
PDF's front matter, which uses a non-Unicode font I cannot read. Send that one
legend page (or tell me the meanings) and I will expand them properly. I have
not guessed.

## Data provenance

- `kruti-data.js` — 1,568 of 1,571 entries from `1_Kruti_parichay_P_1-90.doc`
- `aagam-data.js` — 1,798 of 1,799 entries from `2_Prakashan_parichay_P_91-282.doc`
- `3_Author_P_1-36.doc` / `4_PRakashak_P_37-59.doc` are alphabetical indexes;
  the author/editor/publisher fields they index are already searchable inside
  the two datasets. They would add browse-by-author and browse-by-publisher
  landing views — say the word.

## Products whose books are not on the site (v44.5 K2)

A product in `products.js` with `status: "not-on-site"` gets a plain page at `product.html?id=<id>`: no search box, no results, no plans box and no AI; it shows only what its entry gives (about, the not-on-site lines, volumes, and an optional cover, page image and website link).
