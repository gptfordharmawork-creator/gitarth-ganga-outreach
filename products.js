/* ============================================================
   GITARTH GANGA — PRODUCT LIST  (v15: three products; v44.31: every book is one, see the list at the end)
   ------------------------------------------------------------
   The catalogue began (v15) as the three products described here. PRODUCTS below is the
   current list. v44.23 (owner's word of 31 Dec 2026): every product is live and answers ONLY from its own source. `ask.from` says
   which sources those are: "kosh" (the seven Vishays), "kal" (Aagam Kalanidhan, Volume 1), a book name of api/_books.json
   (M1 ... DT4), one book of Volume 1 (K001 ... KFC), or a directory's own id. The search bar above the cards (ask.html without ?in=) asks all of them together.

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
     kosh should be live"): the draft wording is gone, the page has a question box. v44.31: Manthan 1 to 5 are products of their own.
     `page: "books"` = ggBooksPage() in site.js paints it (question box, what is included, the reader), not the directory page.
     Volume 1's text here was read by machine from the printed book: one line, "Compare with the printed book before citing.", stays.
     The reader's data is kalanidhan/data/ (built, never typed); pages on the owner's do-not-publish list are stubs with no text. */
  {
    id: "aagam-kalanidhan",
    shelf: "manthan",
    page: "books",
    noAccount: true,   /* A8-P1 (owner's decision, 1 Dec 2026): this page opens without an account (ggNoAccountPage in site.js). No other product has this. Its question box leads to ask.html, which asks for one. */
    dev: "आगम कलानिधान",
    latin: "Aagam Kalanidhan",
    strand: "orange",
    tag: "Book series · AI-assisted",
    open: "Read and ask →",
    ask: { from: ["kal"], ph: "Ask Aagam Kalanidhan, in your own language",
           line: "Answers come only from Aagam Kalanidhan, Volume 1: its 12 books and the Flow Chart.",
           eg: ["Why are yugalik animals only countable in number?", "What is the bone structure (sanghayan) of the gods?"] },
    blurb: "Volume 1 of the series, to read page by page and to ask as a whole: 12 books and a Flow Chart on who is born where, after the 24th Shatak of the Bhagavati Sutra.",
    reader: { index: "kalanidhan/data/index.json", base: "kalanidhan/data/", stamp: "v44.11-2026-12-01" },   /* v44.6; stamp v44.11 */
    about: "A book series, आर्ययुग आगमकलानिधान, published under the Aagam Ratnakar Manthan series.",   /* v44.5 K2: the series name joins the header */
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
  }
];

/* v44.31 (owner's word of 31 Dec 2026: "keep all the books as a different concept ... give manthan and other books their own cards and their own rag so that they
   answer from that book only"): EVERY BOOK IS A PRODUCT. One line for each: its address, its name in Devanagari and in English, its source, its shelf, what it is,
   and a question to begin with. Sources: M1 ... DT4 = a book of api/_books.json; K002 ... KFC = one book of Aagam Kalanidhan, Volume 1. `page` = where the reader opens. */
[
  ["manthan-1", "आगमरत्नाकर मंथन 1", "Manthan 1, Aryayug Agam Kalanidhan", "M1", "manthan", "The newer, verified text of the subject of Volume 1, with English headings: seven analytical remarks and the charts of rebirth.", "Why are devas born as one-sensed beings?"],
  ["manthan-2", "अल्पबहुत्व कोश", "Manthan 2, Alpbahutva Kosh", "M2", "manthan", "Which living beings are fewer and which are more: 98 steps, each with its scriptural text.", "Which living beings are the fewest in number?"],
  ["manthan-3", "संक्षिप्त संकलन कोश", "Manthan 3, Sankshipt Sankalan Kosh", "M3", "manthan", "Short collections on astrology, medicine, psychology, culture, polity, monastic living and education in the Agamas.", "When should a monk ask a physician?"],
  ["manthan-4", "क्रम कोश", "Manthan 4, Kram Kosh", "M4", "manthan", "Things that the scriptures set in an order, step by step, from the Brihatkalpa Sutra.", "What is said of one who lives only for himself?"],
  ["manthan-5", "भेद-प्रभेद कोश", "Manthan 5, Bhed-Prabhed Kosh", "M5", "manthan", "The kinds and sub-kinds of living beings, from earth-bodied beings to devas, with their names.", "What kinds of two-sensed beings are named?"],
  ["dharmatirth-1", "धर्मतीर्थ, भाग 1", "Dharmatirth, Part 1", "DT1", "works", "The greatness and the meaning of dharmatirth, and its living forms: the guru, the scripture and the fourfold sangh.", "What makes a dharmatirth?"],
  ["dharmatirth-4", "धर्मतीर्थ, भाग 4", "Dharmatirth, Part 4", "DT4", "works", "How to regard other dharmatirths, and the guardian deities of the Jain order.", "How should other dharmatirths be regarded?"],
  ["13-kosh", "13 कोश परिचय", "Introduction to the 13 Kosh", "K13", "works", "Thirteen ways of presenting the Agamas, each explained in Hindi and English.", "What are the thirteen Kosh?"],
  ["charts", "एक पृष्ठ के चार्ट", "The one-page charts", "C17", "works", "Charts on Ayurveda, sociology, psychology, criminology and biology as the scriptures speak of them.", "What are the properties of the five tastes?"],
  ["kal-mangal-presthan", "मंगल प्रस्थान", "Mangal Presthan", "K001", "volume", "The opening pages: the preface, the Bhagavati Sutra and an introduction to its 24th Shatak.", "What is the 24th Shatak of the Bhagavati Sutra about?"],
  ["kal-narak", "नरक", "Narak", "K002", "volume", "Who is born as a hell being. Charts 1 to 4.", "Who can be born as a hell being?", 3],
  ["kal-bhavanpati", "भवनपति", "Bhavanpati", "K003", "volume", "Who is born as a bhavanpati deva. Charts 5 to 7.", "Who can be born as a bhavanpati deva?", 27],
  ["kal-ekendriy", "एकेन्द्रिय", "Ekendriy", "K004", "volume", "Who is born as a one-sensed being. Charts 8 to 17.", "Who can be born as an earth-bodied being?", 49],
  ["kal-viklendriy", "विकलेन्द्रिय", "Viklendriy", "K005", "volume", "Who is born with two, three or four senses. Charts 18 to 23.", "Who can be born as a two-sensed being?", 177],
  ["kal-tiryanch-panchendriy", "तिर्यंच पंचेन्द्रिय", "Tiryanch Panchendriy", "K006", "volume", "Who is born as a five-sensed animal. Charts 24 and 25.", "Who can be born as a five-sensed animal?", 243],
  ["kal-manushya", "मनुष्य", "Manushya", "K007", "volume", "Who is born as a human being. Charts 26 and 27.", "Who can be born as a human being?", 283],
  ["kal-vyanter", "व्यंतर", "Vyanter", "K008", "volume", "Who is born as a vyantar deva. Charts 28 and 29.", "Who can be born as a vyantar deva?", 327],
  ["kal-jyotish", "ज्योतिष", "Jyotish", "K009", "volume", "Who is born as a jyotishka deva. Charts 30 and 31.", "Who can be born as a jyotishka deva?", 339],
  ["kal-vaimanik", "वैमानिक", "Vaimanik", "K010", "volume", "Who is born as a vaimanika deva. Charts 32 and 33.", "Who can be born as a vaimanika deva?", 351],
  ["kal-remarks", "आगम कलानिधान", "Remarks", "K011", "volume", "The charts explained in plain words, with reasons, other opinions and the analytical remarks.", "Why are yugalik animals only countable in number?", 396],
  ["kal-annexure", "आगम कलानिधान", "Annexure", "K012", "volume", "The abbreviations and symbols of the charts, and further tables.", "What do the symbols for leshya mean?"],
  ["kal-flow-chart", "आगम कलानिधान", "Flow Chart", "KFC", "volume", "The whole 24th Shatak at a glance, chapter by chapter.", "Which charts speak of birth in hell?"]
].forEach(function(b){
  PRODUCTS.push({ id:b[0], page:"books", dev:b[1], latin:b[2], shelf:b[4], strand:{ manthan:"orange", works:"green", volume:"royal" }[b[4]], tag:"Book · AI-assisted", open:"Ask this book →",
    ask:{ from:[b[3]], ph:"Ask this book, in your own language", line:"Answers come only from this book.", eg:[b[6]] }, blurb:b[5], about:b[5],
    read:b[4] === "volume" ? "product.html?id=aagam-kalanidhan" + (b[7] ? "#kal-" + b[3].slice(1) + "-" + b[7] : "") : "" });
});
/* the shelves of the Products page, in this order; a product without `shelf` stands on the first */
var SHELVES = [["", "The Kosh and the directories"], ["manthan", "Aagam Kalanidhan and the Manthan series"], ["volume", "Aagam Kalanidhan, Volume 1, book by book"], ["works", "Dharmatirth and other works"]];
/* "other products" under a product: those of its own shelf, then the first of every other shelf */
function ggRelated(p){
  var own = PRODUCTS.filter(function(x){ return x.id !== p.id && (x.shelf || "") === (p.shelf || ""); });
  return own.concat(SHELVES.filter(function(s){ return s[0] !== (p.shelf || ""); }).map(function(s){ return PRODUCTS.filter(function(x){ return (x.shelf || "") === s[0] && (s[0] || x.id === "arya-yug-vishay-kosh"); })[0]; }).filter(Boolean));
}
/* "Other Books" (v44.23 to v44.30) held four books together: its old address leads to the shelves */
if (typeof location !== "undefined" && /product\.html$/.test(location.pathname) && /[?&]id=other-books(&|$)/.test(location.search)) location.replace("index.html#products");
