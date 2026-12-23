/* ===========================================================
   BOOKS  —  books/parts.js  (v43 TEST)
   One line per printed Part: its list file, the Vishay(s) it holds, the range, its status and its counts
   (sub-subjects, passages per Vishay). To add a Part: put its list file and its passage folder in books/ and add
   one line here - no change to the site's code. 'names' gives the site's catalogue name for a Vishay that is
   new on the site (the book's own name stays in the data).
   =========================================================== */
window.KOSH_BOOKS = {
  stamp: 'v43-2026-10-19',
  parts: [
    {"part": "1", "book": "Arya Yug Part 1", "file": "books/part1.js", "vishay": [2, 3, 4], "range": "2.1-4.56", "status": "test", "counts": {"2": [44, 918], "3": [18, 197], "4": [56, 1212]}, "later": []},
    {"part": "2", "book": "Arya Yug Part 2", "file": "books/part2.js", "vishay": [5], "range": "5.1-5.101", "status": "test", "counts": {"5": [101, 2108]}, "later": []},
    {"part": "3", "book": "Arya Yug Part 3", "file": "books/part3.js", "vishay": [6], "range": "6.1-6.49", "status": "test", "counts": {"6": [49, 1131]}, "later": []},
    {"part": "4", "book": "Arya Yug Part 4", "file": "books/part4.js", "vishay": [7], "range": "7.1-7.76", "status": "test", "counts": {"7": [76, 1938]}, "later": [{"no": "7.87", "note": "Part 4's contents lists 7.87 as 'later volume' (*); it is printed in Part 5 as 7.87 तीर्थंकर {अरिहंत}, printed page 190."}, {"no": "7.146", "note": "Part 4's contents lists 7.146 as 'later volume' (*); it is printed in Part 6 as 7.146 बहुश्रुतवात्सल्यस्थानक {उपाध्यायपद}, printed page 136."}, {"no": "7.91", "note": "Part 4's contents lists 7.91 as 'later volume' (*); it is printed in Part 5 as 7.91 त्यागस्थानक {गोयमपद}, printed page 284."}]},
    {"part": "5", "book": "Arya Yug Part 5", "file": "books/part5.js", "vishay": [7], "range": "7.77-7.125", "status": "test", "counts": {"7": [49, 1262]}, "later": []},
    {"part": "6", "book": "Arya Yug Part 6", "file": "books/part6.js", "vishay": [7], "range": "7.126-7.198", "status": "test", "counts": {"7": [73, 1730]}, "later": []}
  ],
  names: {"5": {"show": "अनुयोग शैली", "latin": "Anuyog Shaili", "book": "अनुयोगशैली संबंधी"}, "6": {"show": "अपरिग्रह", "latin": "Aparigrah", "book": "अपरिग्रहमहाव्रत संबंधी"}, "7": {"show": "अरिहंत", "latin": "Arihant", "book": "अरिहंत संबंधी"}}
};
