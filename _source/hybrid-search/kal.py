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
def add(book, page, head, kind, s):
    for x in split(clean(s) if kind != 'table' else s):
        if len(IND.findall(x)) + len(LAT.findall(x)) < 15: continue
        P.append([book, page, head, kind, x]); T.append({'no': book, 'i': len(P) - 1, 's': (NAMES[book] + '. ' + head + ': ' + (x[:350] if kind == 'table' else x)).strip()})
NAMES = {}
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
        head, buf, fresh = [title] if title else [], '', True
        def flush():
            nonlocal buf
            if buf: add(book, page, ' · '.join(dict.fromkeys(head[-3:]))[:220], 'text', buf); buf = ''
        for b in bl:
            if b['type'] == 'heading':
                flush(); t = clean(b['text'])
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
                flush(); add(book, page, ' · '.join(dict.fromkeys(head[-3:]))[:220], 'footnote', t); continue
            t = clean(t)
            if re.match(r'Labels\b', t): continue
            if buf and len(buf) + len(t) > LIM: flush()
            buf += (' ' if buf else '') + t; fresh = False
        flush()
    # a piece that says "Analytical remark no. 2" leads to that remark: found here once, so the page needs no rule about this book
    follow = {i: int(m.group(1)) for i, x in enumerate(P) for m in [re.search(r'Analytical remark no\.?\s*(\d)', x[4], re.I)] if m}
    here = os.path.dirname(os.path.abspath(__file__)); conf = next(s for s in json.load(open(here + '/sources.json', encoding='utf-8'))['sources'] if s['id'] == 'kalanidhan')['settings']
    json.dump({'status': 'machine-read, checked twice, NOT proofread', 'books': NAMES, 'settings': conf, 'follow': follow, 'remarks': REM, 'pieces': P}, open(R + '/kal-pieces.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(T, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False)
    print(len(P), 'pieces', {k: sum(x[3] == k for x in P) for k in ('text', 'table', 'footnote')}, os.path.getsize(R + '/kal-pieces.json') // 1024, 'KB')
main()
