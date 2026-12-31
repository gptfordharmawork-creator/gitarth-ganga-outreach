/* ============================================================
   GITARTH GANGA — PRODUCT LIST  (v15: three products; v44.23: six, see PRODUCTS below)
   ------------------------------------------------------------
   The catalogue began (v15) as the three products described here. PRODUCTS below is the
   current list. v44.23 (owner's word of 31 Dec 2026): every product is live and answers ONLY from its own source. `ask.from` says
   which sources those are: "kosh" (the seven Vishays), "kal" (Aagam Kalanidhan, Volume 1), a book name of api/_books.json
   (M1 ... DT4), or a directory's own id. The search bar above the cards (ask.html without ?in=) asks all of them together.

     1. Aagam Suchi          — structured directory of PUBLICATIONS
                               (from AGAM_PRAKASHAN_SUCHI.pdf)
                               Non-AI: exact bibliographic lookup.
     2. Kruti Suchi          — structured directory of AUTHORS/KRITIS
                               (from 1_Kruti_parichay_P_1-90.doc)
                               Non-AI: exact author/text lookup.
     3. Arya Yug Vishay Kosh — the encyclopedia itself, all subject
                               strands together (Achaurya = Vishay 1,
                               Arihant, Aparigrah, Anuyog Shaili,
                               Ashtak Prakaran, Anashan, 18 Paap
                               Sthanak, 18000 Shilang Rath ...).
                               AI-assisted: scholarly cross-reference.

   THIS IS THE ONLY FILE YOU NEED TO EDIT TO CHANGE A PRODUCT.
   ============================================================ */

var PRODUCTS = [

  {
    id: "aagam-suchi",
    ask: { from: ["aagam-suchi"] },
    dev: "आगम सूचि",
    latin: "Aagam Suchi",
    strand: "green",
    tag: "Directory · AI-assisted",
    blurb: "Every published edition of every Āgama — publisher, series, editor, year, size — in one place.",
    about: "A complete bibliographic catalogue of printed Agamic literature, drawn from the institute's Āgama Prakāśana Sūcī. Search by Āgama sūtra, by editor or by publisher and see every recension, commentary and translation that has appeared in print, with the series, year (Vikram Saṁvat), page count and edition size for each. Every fact comes from the printed catalogue — structured search keeps it exact. AI helps you read it: ask in plain language, get any record explained, or translate it into English or Hindi. 1,798 publication entries indexed across the canonical corpus.",
    placeholder: "Search an Āgama or editor — e.g. Nishitha, Ācārāṅga, Bhadrabāhu, Sāgarānanda",
    samples: [
      { ref: "Ācārāṅga Sūtra — Śīlāṅka's Vṛtti",   source: "Aṅga 1 · Kruti 4 · Ed. Sāgarānanda Sūri",  snippet: "Sanskrit prose, śruta 2. c. Vikram 925. Grantha 12,000. 14 editions catalogued in print." },
      { ref: "Bṛhatkalpa Sūtra — Mūla",            source: "Chedasūtra · Bhadrabāhu · Vīra sadī 2",    snippet: "Prākṛta prose. 6 uddeśas, 206 sūtras, grantha 437. 27 published editions on record." },
      { ref: "Niśītha Sūtra — Līlambāī's Anuvāda", source: "Guru Prāṇa Foundation · V.S. 2062",        snippet: "Gujarati translation with vivecana. 392 pages, size B. Ratna 35 series." }
    ]
  },

  {
    id: "kruti-suchi",
    ask: { from: ["kruti-suchi"] },
    dev: "कृति सूचि",
    latin: "Kruti Suchi",
    strand: "royal",
    tag: "Directory · AI-assisted",
    blurb: "Trace any kṛti to its author — mūla, niryukti, cūrṇi, ṭīkā, bhāṣya, sajjhāya — across centuries and languages.",
    about: "A structured index of the composed works (kṛtis) that make up the Agamic tradition. For each Āgama sūtra, every recognised kṛti is listed with its type (mūla, niryukti, cūrṇi, ṭīkā, bhāṣya, sajjhāya, chāyā, śabda-anuvāda, śodha-grantha and so on), the author, the date, the language (Prākṛta, Sanskrit, Gujarati, Hindi, Māru-Gurjara, English), the metrical form, the opening and closing verses, and the publication numbers in the Aagam Suchi. Every fact comes from the printed catalogue; AI helps you read it — plain-language search, per-record explanation, and translation into English or Hindi.",
    placeholder: "Search a kṛti or author — e.g. Bhadrabāhu, Śīlāṅka, Ācārāṅga niryukti",
    samples: [
      { ref: "Ācārāṅga — Mūla",     source: "Kṛti #1 · Sudharmāsvāmī · V.S. -30 Vaiśākha",  snippet: "Prākṛta, prose & verse. Śruta 2, sūtras 804, grantha 2644. Opens \"suyaṁ me āusaṁ...\"." },
      { ref: "Ācārāṅga — Niryukti", source: "Kṛti #2 · Bhadrabāhusvāmī · Vīra sadī 2",      snippet: "Prākṛta verse. 356 gāthās, grantha 450. 21 publication numbers cross-referenced." },
      { ref: "Bṛhatkalpa — Bhāṣya", source: "Kṛti #841 · Saṅghadāsagaṇi Kṣamāśramaṇa · c.5-6",  snippet: "Called Laghubhāṣya. Prākṛta verse, 6490 gāthās, grantha 7600." }
    ]
  },

  {
    id: "jain-kruti-parivarik-kosh",
    ask: { from: ["jain-kruti-parivarik-kosh"] },
    dev: "जैन कृति पारिवारिक कोष",
    latin: "Jain Kruti Parivarik Kosh",
    strand: "royal",
    tag: "Directory · AI-assisted",
    blurb: "2,046 kṛtis across 315 Jain works — Āgamic, commentarial, devotional — with author, date, language and publication cross-references.",
    about: "A family index of composed works across the whole of Jain literature. For each named work, every kṛti is listed with its type (mūla, ṭīkā, bhāṣya, bālāvabodha, anuvāda, sājjhāya, and 76 more), the author, the saṁvat date, the language, extent (prose/verse, grantha count), opening and closing words, and the publication number in the Aagam Suchi. Covers Āgamic sūtras, commentaries, devotional verse, philosophical treatises, legal texts, biographical works and miscellaneous Jain literature — 315 named works from अकबरसहस्रनाममाला to औपाशमिक-क्षायिक-क्षायोपशमिक. Every fact comes from the printed volume; AI helps you read it — plain-language search, per-record explanation, and translation.",
    placeholder: "Search 2,046 kritis — work name, author, type or alternative title",
    samples: [
      { ref: "अंतकृद्दशांगसूत्र — मूल", source: "Kṛti #12 · Sudharmāsvāmī · V.S. −5000", snippet: "Prākṛta prose-verse. 27 sūtras, grantha 790. 79 kṛtis in this family." },
      { ref: "अध्यात्मसार — मूल", source: "Kṛti #229 · Yaśovijayajī Upādhyāya · V.S. 1701", snippet: "Sanskrit verse. 7 prabandhas, 21 adhikāras, 949 ślokas. 32 kṛtis in this family." },
      { ref: "अढारसहस शीलांग रथ — मूल", source: "Kṛti #147 · Yaśovijayajī Upādhyāya · V.S. 1701", snippet: "Prākṛta verse. 19 gāthās, grantha 290. Opens: जे नो करंति मणसा…" }
    ]
  },

  {
    id: "arya-yug-vishay-kosh",
    ask: { from: ["kosh"] },
    href: "achaurya.html",          /* ONE workspace: a single AI covering every subject */
    dev: "आर्य युग विषय कोश",
    latin: "Arya Yug Vishay Kosh",
    strand: "coral",
    tag: "One AI · every subject inside",
    /* v44.7 A4c (owner 20 Nov 2026): subjects are named in the one Vishay order, अरिहंत last; the sample rows below too */
    blurb: "One AI workspace holding every subject — Achaurya, 18 Paap Sthanak, 18000 Shilang Rath, Anashan, Anuyog Shaili, Aparigrah and Arihant. Its answers come only from the Kosh.",
    about: "The institute's own encyclopedic classification of 1,000+ authentic scriptures, arranged by 108 vishays (subjects). Seven subjects are open today — Achaurya, 18 Paap Sthanak, 18,000 Shilang Rath, Anashan, Anuyog Shaili, Aparigrah and Arihant: 507 sub-subjects with 11,042 references; further vishays follow as they are opened. AI-assisted, because the value here is scholarly — the model reads the references the Kosh returns and draws the line to law, criminology, ethics or whatever field the question comes from, always quoting the scripture verbatim first.",
    placeholder: "Ask a research question, or search a term — e.g. mens rea, aparigraha, arihanta",
    samples: [
      { ref: "अचौर्य (Vishay 1)",     source: "41 sub-subjects · 546 references",  snippet: "Non-theft. Etymology, definition, intention-level treatment, connection to modern IP law and criminology." },
      { ref: "अनुयोग शैली (Vishay 5)", source: "101 sub-subjects · 2,108 references",                 snippet: "Fourfold expository method — dravya, kṣetra, kāla, bhāva — as a research framework." },
      { ref: "अपरिग्रह (Vishay 6)",   source: "49 sub-subjects · 1,131 references",  snippet: "Non-possession. Mūrchā as attachment; numerical limits on wealth; parigraha-parimāṇa vows." }
    ]
  },

  /* v44.4: a book series. v44.6: Volume 1 as a reader. v44.23 (owner's word of 31 Dec 2026: "nothing shall be in the demo or draft, every
     kosh should be live"): the draft wording is gone, the page has a question box, and Manthan 1 to 5 belong to this product.
     `page: "books"` = ggBooksPage() in site.js paints it (question box, what is included, the reader), not the directory page.
     Volume 1's text here was read by machine from the printed book: one line, "Compare with the printed book before citing.", stays.
     The reader's data is kalanidhan/data/ (built, never typed); pages on the owner's do-not-publish list are stubs with no text. */
  {
    id: "aagam-kalanidhan",
    page: "books",
    noAccount: true,   /* A8-P1 (owner's decision, 1 Dec 2026): this page opens without an account (ggNoAccountPage in site.js). No other product has this. Its question box leads to ask.html, which asks for one. */
    dev: "आगम कलानिधान",
    latin: "Aagam Kalanidhan",
    strand: "orange",
    tag: "Book series · AI-assisted",
    open: "Read and ask →",
    ask: { from: ["kal", "M1", "M2", "M3", "M4", "M5"], ph: "Ask Aagam Kalanidhan, in English, Hindi or Gujarati",
           line: "Answers come only from Aagam Kalanidhan: Volume 1 and Manthan 1 to 5.",
           eg: ["Why are yugalik animals only countable in number?", "What is the bone structure (sanghayan) of the gods?"] },
    blurb: "A book series published under the Aagam Ratnakar Manthan series. Included: Manthan 1 (Aryayug Agam Kalanidhan, 12 books to read page by page), 2 (Alpbahutva Kosh), 3 (Sankshipt Sankalan Kosh), 4 (Kram Kosh) and 5 (Bhed-Prabhed Kosh).",
    reader: { index: "kalanidhan/data/index.json", base: "kalanidhan/data/", stamp: "v44.11-2026-12-01" },   /* v44.6; stamp v44.11 */
    about: "A book series, आर्ययुग आगमकलानिधान, published under the Aagam Ratnakar Manthan series.",   /* v44.5 K2: the series name joins the header */
    included: ["Manthan 1, Aryayug Agam Kalanidhan", "Manthan 2, Alpbahutva Kosh", "Manthan 3, Sankshipt Sankalan Kosh", "Manthan 4, Kram Kosh", "Manthan 5, Bhed-Prabhed Kosh"],
    cover: { src: "kalanidhan/kal-cover.jpg", w: 1240, h: 1202,
             alt: "Cover illustration of the book, with its title in Hindi" },
    volumes: [
      { label: "Volume 1 · Series book no. 336",
        title: "आगमरत्नाकर मंथन-1, श्रीभगवतीसूत्र चतुर्विंशतितम शतक (Charts)",
        /* v44.5 K2: from the book's brochure (page 3) only */
        notes: [
          "The charts present the information on “aagati in the 24 dandaks” given in the 24th Shatak of the Bhagwati Sutra.",
          "A “Descriptive Remarks” section explains the charts in simple words, with their reasons and the views of other texts.",
          "Where texts differ, their statements are set side by side and reconciled with references; an example is on page 411 of the book."
        ],
        image: { src: "kalanidhan/kal-chart-page.jpg", w: 1240, h: 1755, caption: "From the book's brochure",
                 alt: "A page of the book's brochure, in Hindi: a sample chart and the features of the Descriptive Remarks" },
        link: { href: "https://agamkalanidhan.gitarthganga.com/", label: "The book's own website" } }
    ]
  },

  /* v44.23 (owner's answer of 31 Dec 2026): the institute's books that belong to none of the products above. Their text stays on the server
     (api/_books.json); the page has a question box and says which books are included. */
  {
    id: "other-books",
    page: "books",
    dev: "अन्य ग्रंथ",
    latin: "Other Books",
    strand: "green",
    tag: "Books · AI-assisted",
    open: "Ask these books →",
    ask: { from: ["DT1", "DT4", "K13", "C17"], ph: "Ask these books, in English, Hindi or Gujarati",
           line: "Answers come only from these four works: Dharmatirth 1 and 4, the Introduction to the 13 Kosh and the one-page charts.",
           eg: ["What makes a dharmatirth?", "What are the thirteen Kosh?"] },
    blurb: "Four works of the institute in one place. Included: Dharmatirth Part 1, Dharmatirth Part 4, the Introduction to the 13 Kosh and the one-page charts.",
    about: "Four works of the institute, answering together. Ask in the language of your own field; every point is shown with its exact words and the place in the book.",
    included: ["Dharmatirth, Part 1", "Dharmatirth, Part 4", "Introduction to the 13 Kosh", "The one-page charts"]
  }

];
