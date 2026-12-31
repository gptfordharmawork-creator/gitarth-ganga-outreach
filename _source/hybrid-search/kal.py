"""Aagam Kalanidhan Volume 1 (draft text) -> pieces for the Ask page.   python kal.py <texts-out.json>
Writes kalanidhan/kal-pieces.json (the text the page quotes from) and <texts-out.json> (the same pieces with their headings, for vectors.py).
Left out: pages on the owner's do-not-publish list (they hold no text), indexes, covers, pictures, and the notes of the person who typed the text.
A table row is written out as "row - column: value; ...". By the book's own key an arrow means "same as the cell to the left" and a ditto mark "same as above"."""
import json, re, sys, os, glob
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'kalanidhan')
SKIP = {'index', 'cover', 'title', 'divider', 'picture', 'illustration', 'banner', 'chart_title', 'chart_banner', 'section_title'}
IND, LAT = re.compile('[\u0900-\u097f\u0a80-\u0aff]'), re.compile('[A-Za-z]')
LIM = 900
def clean(s): return re.sub(r'\s+', ' ', re.sub(r'\*\*', '', str(s))).strip()
def cell(c): return (clean(c.get('t', '')), int(c.get('cs', 1)), int(c.get('rs', 1)), bool(c.get('h'))) if isinstance(c, dict) else (clean(c), 1, 1, False)
def grid(rows):
    G, H, hold = [], [], {}
    for r, row in enumerate(rows):
        line, col, cells = {}, 0, [cell(c) for c in row]
        def held(col):
            while (r, col) in hold: line[col] = hold[(r, col)]; col += 1
            return col
        for t, cs, rs, h in cells:
            col = held(col)
            for k in range(cs):
                line[col + k] = (t, k > 0)
                for d in range(1, rs): hold[(r + d, col + k)] = (t, k > 0)
            col += cs
        held(col); G.append([line.get(i, ('', False)) for i in range(max(line) + 1 if line else 0)]); H.append(bool(cells) and all(c[3] for c in cells))
    return G, H
def table(rows):
    G, H = grid(rows); n = 0
    while n < len(H) and H[n]: n += 1
    w = max((len(g) for g in G), default=0); G = [g + [('', False)] * (w - len(g)) for g in G]
    if not n or n == len(G): return ['; '.join(dict.fromkeys(t for t, _ in g if t)) for g in G]
    head = [' / '.join(dict.fromkeys(G[r][c][0] for r in range(n) if G[r][c][0])) for c in range(w)]
    # the columns under the first header text are the row's label
    lab = 1
    while lab < w and head[lab] == head[0]: lab += 1
    out, above = [], [''] * w
    for g in G[n:]:
        v = []
        for c in range(w):
            t = g[c][0]
            if t in ('→', '->') and c > 0: t = v[c - 1] if c > lab else t
            elif t in ('”', '"', '〃', '″'): t = above[c]
            v.append(t)
        above = v
        name = ' '.join(dict.fromkeys(x for x in v[:lab] if x)); same = {}
        for c in range(lab, w):
            if v[c] and v[c] != '-': same.setdefault(v[c], []).append(head[c])   # columns with one value are named together
        vals = [(', '.join(dict.fromkeys(h for h in hs if h)) + ': ' if any(hs) else '') + x for x, hs in same.items()]
        if vals: out.append((name + ' — ' if name else '') + '; '.join(vals))
        elif name: out.append(name)
    return out
def split(s):
    while len(s) > LIM * 1.25:
        h = s[:LIM]; cut = max((h.rfind(m) + len(m) for m in ('॥', '।', '. ', '? ') if h.rfind(m) > LIM * .5), default=0) or h.rfind(' ') + 1 or LIM
        yield s[:cut].strip(); s = s[cut:]
    yield s.strip()
P, T, REM = [], [], {}
DEF, SEC, PARA, REMARK, CHART = [], [], {}, set(), {}   # the notes a mark leads to (mark, book, page, piece, from, to); the sections (book, heading, first piece, page); where paragraphs begin, by piece
def add(book, page, head, kind, s):
    for x in split(clean(s) if kind != 'table' else s):
        if len(IND.findall(x)) + len(LAT.findall(x)) < 15: continue
        P.append([book, page, head, kind, x]); T.append({'no': book, 'i': len(P) - 1, 's': (NAMES[book] + '. ' + head + ': ' + (x[:350] if kind == 'table' else x)).strip()})
NAMES = {}
MARK = re.compile(r'(M\d+|[A-H]|\d{1,2})\.\s|Remark (\d+)\s*:|Footnote ([0-9०-९૦-૯]+)\s*:|([०-९૦-૯]{1,2})\s')
def mark(m): return next(g for g in m.groups() if g).translate({0x0AE6 + k: 0x0966 + k for k in range(10)})   # one script for the footnote numbers
def paras(first, ps):
    """remember where each paragraph of the pieces just added begins, and which of them is the note of a mark (M3., A., 4., Footnote ८:)"""
    j, at = first, 0
    for t in ps:
        k, n = t[:50], None
        for i in range(j, len(P)):
            n = P[i][4].find(k, at if i == j else 0)
            if n >= 0: break
        if n is None or n < 0: continue
        j, at = i, n + 1; m = MARK.match(t)
        PARA.setdefault(i, []).append((n, bool(m)))
        if m: DEF.append([mark(m), P[i][0], P[i][1], i, n])
def hooks():
    """the book's own pointers. piece -> [from, to, mark, ...]: the words from..to of the piece carry the mark, and it leads to
       a note        [.., piece, from, to]      M3 (another opinion), A, 4, a footnote: on the same page; an M mark also elsewhere in the same book
       a remark      [.., number]               "Analytical remark no. 2"
       a section     [.., first piece, last]    "see the remark of the ... dvar", "see '...' Descriptive Remark", "Remark Section Page No 411" """
    out, notes, by = {}, {}, {}
    for m, b, pg, i, n in DEF:
        ends = [x for x, isdef in PARA.get(i, []) if x > n and isdef]; notes.setdefault((b, m), []).append((i, n, ends[0] if ends else len(P[i][4]), pg))
    for i, x in enumerate(P): by.setdefault((x[0], x[1]), []).append(i)
    secs = [(b, re.sub(r'^\d+\.\s*(\([A-Z]\)\s*)?', '', h), i, bool(re.match(r'\d+\.\s', h)) and h.rstrip(' :').endswith('દ્વાર')) for b, h, i, _ in SEC]
    dvar = [s for s in secs if s[3]]
    def end(i, L): return next((s[2] - 1 for s in L if s[2] > i and s[0] == P[i][0]), None)
    for i, (b, pg, head, kind, t) in enumerate(P):
        H = []
        def unit(at):
            if kind == 'table': return t.rfind('\n', 0, at) + 1, (t.find('\n', at) + 1 or len(t) + 1) - 1
            st = [n for n, d in PARA.get(i, []) if d]; return max([n for n in st if n <= at], default=0), min([n for n in st if n > at], default=len(t))
        def put(at, mark, *to):
            h = [*unit(at), mark, *to]
            if h not in H: H.append(h)
        for m, x in ((m, x) for m in re.finditer(r'\[([^\[\]]{1,9})\]', t) for x in re.split('[,-]', m.group(1)) if re.fullmatch(r'M\d+|[A-H]|[0-9०-९૦-૯]{1,2}', x)):
            k = x.translate({0x0AE6 + d: 0x0966 + d for d in range(10)})
            c = [n for n in notes.get((b, k), []) if n[0] != i or not n[1] <= m.start() < n[2]]
            c = [n for n in c if n[3] == pg] or [n for n in c if k[0] == 'M'] or [n for n in c if n[0] in REMARK and CHART.get((b, pg)) and CHART.get((b, pg)) == CHART.get((b, n[3]))]
            if c: n = min(c, key=lambda n: (n[0] < i, abs(n[0] - i))); put(m.start(), k, n[0], n[1], n[2])
        for m in re.finditer(r'Analytical remark no\.?\s*(\d)', t, re.I): put(m.start(), m.group(0), int(m.group(1)))
        for m in re.finditer(r'(\S.{0,60}?દ્વાર)ની (?:\w+ )?remarks?', t, re.I):
            s = next((s for s in dvar if m.group(1).endswith(' ' + s[1]) or m.group(1) == s[1]), None)
            if s: put(m.end() - 1, s[1], s[2], end(s[2], dvar) or s[2])
        for m in re.finditer(r'‘([^’]{8,80})’ Descriptive Remark', t, re.I):
            s = next((s for s in secs if s[1].startswith(m.group(1))), None)
            if s: put(m.start(), s[1], s[2], next((s2[2] - 1 for s2 in secs if s2[2] > s[2] and re.match(r'\D', s2[1])), s[2]))
        for m in re.finditer(r'Remark Section,? Page No\.?\s*-?\s*(\d+)', t, re.I):
            c = next((by[k] for k in by if k[1] == m.group(1) and k[0] == '011'), None)
            if c: put(m.start(), 'p. ' + m.group(1), c[0], c[-1])
        if H: out[i] = H
    return out
def pages():
    for f in sorted(glob.glob(R + '/data/book-*.json')):
        d = json.load(open(f, encoding='utf-8')); NAMES[d['book']] = d['name']
        for p in d['pages']: yield d['book'], p
    d = json.load(open(R + '/data/flowchart.json', encoding='utf-8')); NAMES['FC'] = 'Flow Chart'
    for p in d['tiles']: yield 'FC', p
def main():
    title = ''
    for book, p in pages():
        bl, page = p.get('blocks') or [], str(p.get('book_page') or '')
        heads = [clean(b['text']) for b in bl if b['type'] == 'heading']
        if p.get('omitted') or not bl or not page: continue
        if p['page_type'] in ('banner', 'chart_title', 'chart_banner'): title = ' '.join(heads[-1:]); continue   # the title of the chart on the pages after it
        if p['page_type'] in SKIP: continue
        if p['page_type'] != 'chart': title = ''
        m = re.search(r'Analytical Remark\s*-\s*(\d)', p.get('chart') or '')
        if m: REM[book + ':' + page] = int(m.group(1))   # so that "see Analytical remark no. 2" can be followed
        head, buf, fresh, ps = [title] if title else [], '', True, []; note = None; CHART[(book, page)] = p.get('chart')
        def flush():
            nonlocal buf, note; n0 = len(P)
            if buf: add(book, page, ' · '.join(dict.fromkeys(head[-3:]))[:220], 'text', buf); paras(n0, ps); buf = ''
            if note and len(P) > n0: DEF.append([note.group(1), book, page, n0, 0]); REMARK.add(n0); note = None
            ps.clear()
        for b in bl:
            if b['type'] == 'heading':
                flush(); t = clean(b['text']); SEC.append((book, t, len(P), page)); note = re.match(r'(M\d+)\.\s', t) or re.match(r'(\d+)\. Remark\b', t)   # a note whose mark stands in its heading
                if not fresh: head = head[:1] if len(head) > 1 else []
                head.append(t); fresh = True; continue
            if b['type'] == 'table':
                flush(); part = ''
                for r in table(b['rows']):
                    if part and len(part) + len(r) > LIM: add(book, page, ' · '.join(dict.fromkeys(head[-3:]))[:220], 'table', part); part = ''
                    part += ('\n' if part else '') + r
                if part: add(book, page, ' · '.join(dict.fromkeys(head[-3:]))[:220], 'table', part)
                fresh = False; continue
            t = b['text']
            if b['type'] in ('note', 'footnote'):
                t = re.sub(r'^\s*[A-Za-z][^\n:]*:\s*\n', '', t) if re.match(r'\s*Tree diagram', t) else t
                if re.match(r'\s*(Green|Red|Blue|Arrow|Title|Logo|Columns?|Rows?|Right|Left|Top|Table|Part)\b', t): continue
                if b['type'] == 'note' and len(LAT.findall(re.sub('^Footnote', '', t))) >= len(IND.findall(t)): continue
                flush(); n0 = len(P); add(book, page, ' · '.join(dict.fromkeys(head[-3:]))[:220], 'footnote', t); paras(n0, [clean(t)]); continue
            t = clean(t)
            if re.match(r'Labels\b', t): continue
            if buf and len(buf) + len(t) > LIM: flush()
            buf += (' ' if buf else '') + t; ps.append(t); fresh = False
        flush()
    HK = hooks()
    here = os.path.dirname(os.path.abspath(__file__)); conf = next(s for s in json.load(open(here + '/sources.json', encoding='utf-8'))['sources'] if s['id'] == 'kalanidhan')['settings']
    json.dump({'status': 'machine-read, checked twice, NOT proofread', 'books': NAMES, 'settings': conf, 'hooks': HK, 'remarks': REM, 'pieces': P}, open(R + '/kal-pieces.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(T, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False)
    print(sum(map(len, HK.values())), 'pointers', len(P), 'pieces', {k: sum(x[3] == k for x in P) for k in ('text', 'table', 'footnote')}, os.path.getsize(R + '/kal-pieces.json') // 1024, 'KB')
main()
