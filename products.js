/* ============================================================
   GITARTH GANGA — PRODUCT LIST  (v15: three products; v44.5: five, see PRODUCTS below)
   ------------------------------------------------------------
   The catalogue began (v15) as the three products described here. PRODUCTS below is the
   current list: the Jain Kruti Parivarik Kosh was added later, and the Aagam Kalanidhan book
   series (v44.4, status "not-on-site": not searchable, not given to the AI). v44.5 K2. v44.6: Volume 1 readable as draft text.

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
    href: "achaurya.html",          /* ONE workspace: a single AI covering every subject */
    dev: "आर्य युग विषय कोश",
    latin: "Arya Yug Vishay Kosh",
    strand: "coral",
    tag: "One AI · every subject inside",
    /* v44.7 A4c (owner 20 Nov 2026): subjects are named in the one Vishay order, अरिहंत last; the sample rows below too */
    blurb: "One AI workspace holding every subject — Achaurya, 18 Paap Sthanak, 18000 Shilang Rath, Anashan, Anuyog Shaili, Aparigrah, Arihant and the Kruti Parivarik Kosh.",
    about: "The institute's own encyclopedic classification of 1,000+ authentic scriptures, arranged by 108 vishays (subjects). Seven subjects are open today — Achaurya, 18 Paap Sthanak, 18,000 Shilang Rath, Anashan, Anuyog Shaili, Aparigrah and Arihant: 507 sub-subjects with 11,042 references; further vishays follow as they are opened. AI-assisted, because the value here is scholarly — the model reads the references the Kosh returns and draws the line to law, criminology, ethics or whatever field the question comes from, always quoting the scripture verbatim first.",
    placeholder: "Ask a research question, or search a term — e.g. mens rea, aparigraha, arihanta",
    samples: [
      { ref: "अचौर्य (Vishay 1)",     source: "41 sub-subjects · 546 references",  snippet: "Non-theft. Etymology, definition, intention-level treatment, connection to modern IP law and criminology." },
      { ref: "अनुयोग शैली (Vishay 5)", source: "101 sub-subjects · 2,108 references",                 snippet: "Fourfold expository method — dravya, kṣetra, kāla, bhāva — as a research framework." },
      { ref: "अपरिग्रह (Vishay 6)",   source: "49 sub-subjects · 1,131 references",  snippet: "Non-possession. Mūrchā as attachment; numerical limits on wealth; parigraha-parimāṇa vows." }
    ]
  },

  /* v44.4 K1 (20 Nov 2026): a book series whose books are NOT on the site. Its page (product.html?id=aagam-kalanidhan)
     says what the series is and nothing more: no search box, no samples, no AI, no counts. Facts come only from the
     owner's brief; Volume 2 is not named because it is not known.
     v44.6 (23 Nov 2026, owner: "Publish as draft"): Volume 1's text is on the page as a READER - machine-read from the
     printed book, checked twice, NOT proofread by the institute, and labelled so. Still no search box, no AI, no counts:
     `status` stays "not-on-site" because it means "not searchable / not given to the AI" for the page code. The reader's
     data is kalanidhan/data/ (built outside the site by _inventory/build_kal_data.py); pages on the owner's
     do-not-publish list are stubs with no text. */
  {
    id: "aagam-kalanidhan",
    status: "not-on-site",
    noAccount: true,   /* A8-P1 (owner's decision, 1 Dec 2026): this page opens without an account (ggNoAccountPage in site.js). No other product has this. */
    dev: "आगम कलानिधान",
    latin: "Aagam Kalanidhan",
    strand: "orange",
    tag: "Book series · Volume 1 as draft text",
    /* v44.11 A8 (1 Dec 2026): the card says plainly what is on the site - Volume 1 of the series (its 12 books) - and that the
       other volumes are not. The reader's data stamp is raised so that no browser keeps the text of before 28 Nov. */
    open: "Read Volume 1 →",
    blurb: "A book series published under the Aagam Ratnakar Manthan series. On the site: Volume 1 of the series (12 books), as draft text that is not yet proofread. The other volumes are not on the site yet.",
    reader: { index: "kalanidhan/data/index.json", base: "kalanidhan/data/", stamp: "v44.11-2026-12-01" },   /* v44.6; stamp v44.11 */
    about: "A book series, आर्ययुग आगमकलानिधान, published under the Aagam Ratnakar Manthan series.",   /* v44.5 K2: the series name joins the header */
    cover: { src: "kalanidhan/kal-cover.jpg", w: 1240, h: 1202,
             alt: "Cover illustration of the book, with its title in Hindi" },
    notOnSite: "Volume 1 is on the site as draft text, not yet proofread by the institute.",   /* v44.6 */
    /* v44.12 A9 (2 Dec 2026): shortened so the tiles come up into the first screen. Its first sentence ("Volume 1 has 12 books and a
       Flow Chart: choose one below to read it page by page.") is dropped: the line right above the tiles says the same
       ("12 books and the Flow Chart. Choose one to read it here."). */
    notOnSiteSub: "The other volumes of the series are not on the site yet. The text cannot be searched or asked about here.",   /* v44.11 A8; v44.12 A9 */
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
        link: { href: "https://agamkalanidhan.gitarthganga.com/", label: "The book's own website" } },
      { label: "Volume 3",
        title: "श्री बृहत्कल्पसूत्र : संक्षिप्त संकलन कोश",
        note: "Not on the site yet." }   /* v44.11 A8 */
    ]
  }

];
