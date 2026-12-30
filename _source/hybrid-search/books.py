"""The institute's other books -> pieces for the Ask page.   python -I books.py <folder with GG_BOOKS/<id>/> <work folder>
Writes api/_books.json (the text, letter for letter, one line of the book per line; it stays on the server, and api/_search.js gives out a piece only when its
book is open) and, in the work folder: texts.json (for vectors.py), lex.json (for words.mjs), questions.json (for learn_books.py).
Which books, their names, state and opening day stand in sources.json and nowhere else. The study cards were written by AI: they only help to FIND a piece
(their meaning becomes numbers); their text is not written to api/."""
import json, re, sys, os, glob
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, WORK = sys.argv[1], sys.argv[2]; LIM = 1100
CONF = [s for s in json.load(open(HERE + '/sources.json', encoding='utf-8'))['sources'] if s.get('kind') == 'book']
CONTACT = re.compile(r'https?://|www\.|\S+@\S+\.\w|(?<!\d)(?:\+91[ -]?)?[6-9]\d{4}[ -]?\d{5}(?!\d)')
HEAD = re.compile(r'PDF pages (\d+)-(\d+) \(book pages (\d+)-(\d+)\)')
def split(s):
    while len(s) > LIM * 1.3:
        h = s[:LIM]; cut = max((h.rfind(m) + len(m) for m in ('॥', '।', '. ', '? ', ' | ') if h.rfind(m) > LIM * .5), default=0) or h.rfind(' ') + 1 or LIM
        yield s[:cut].strip(); s = s[cut:]
    yield s.strip()
P, T, LEX, WHERE, left = [], [], {'text': {}, 'cards': {}}, {}, 0
for c in CONF:
    b = c['id']; d = glob.glob(f'{SRC}/**/{b}/lines_{b}.txt', recursive=True)[0]; cards = {}
    for l in open(d.replace('lines_', 'cards_').replace('.txt', '.jsonl'), encoding='utf-8'): x = json.loads(l); cards[x['id']] = x
    chap, maps, rows, sub = '', [], [], ''
    for l in open(d, encoding='utf-8'):
        l = l.rstrip('\n')
        if l.startswith('==='): chap, sub = re.sub(r'^=== \S+ ', '', l).split(' | ')[0].strip(), ''; continue
        if l.startswith('# Chapter:'):
            chap, sub = re.split(r' — | \(|\. PDF', l[11:])[0].strip(), ''
            maps += [tuple(map(int, m)) for m in HEAD.findall(l.replace('PDF pages 72-78', 'PDF pages 72-78'))]; continue
        m = re.match(r'\[([^\]]+)\] ?(.*)', l)
        if not m: continue
        i, s = m.groups(); kind = ''
        if c['kinds'] and (k := re.match(r'\((\w+)\) ?(.*)', s)): kind, s = k.groups()
        if CONTACT.search(s) or i in c.get('leave', []): left += 1; continue
        q = re.search(r'\.p(x?)(\w+)\.', i); page = ''
        if q and not q[1]:
            page = q[2].lstrip('0')
            if maps: page = next((str(int(page) - a + p) for a, z, p, _ in maps if a <= int(page) <= z), '')
        if kind == 'heading' and not s.count(' | '): sub = s[:120]
        rows.append((chap, page, sub, kind, i, s))
    buf = []
    def flush():
        global buf
        if not buf: return
        text = '\n'.join(r[5] for r in buf); n = len(P); head = ' · '.join(dict.fromkeys(x for x in (buf[0][0], next((r[2] for r in buf if r[2]), '')) if x))[:240]
        cs = [cards.get(r[4], {}) for r in buf]
        P.append([b, buf[0][1], head, text]); en = ' '.join(x.get('en', '') for x in cs)
        T.append({'no': str(n), 'i': n, 'list': 'text', 's': (head + ': ' + text)[:850]}); T.append({'no': str(n), 'i': n, 'list': 'mean', 's': (head + ': ' + en)[:1300]})
        LEX['text'][f'0.{n}'] = head + ' ' + text
        LEX['cards'][f'0.{n}'] = ' '.join(' '.join(y if isinstance(y, list) else [y]) for x in cs for y in (x.get('en', ''), x.get('gu', ''), x.get('hi', ''), x.get('asks', []), x.get('words', [])))
        for r in buf: WHERE.setdefault(r[4], n)
        buf = []
    for r in rows:
        if buf and (r[:2] != buf[0][:2] or sum(len(x[5]) for x in buf) + len(r[5]) > LIM or r[3] == 'heading' and sum(len(x[5]) for x in buf) > 500): flush()
        if len(r[5]) > LIM * 1.3:
            flush()
            for x in split(r[5]): buf = [(*r[:5], x)]; flush()
        else: buf.append(r)
    flush(); print(b, sum(p[0] == b for p in P), 'pieces', sorted({len(x) for x in [p[1] for p in P if p[0] == b]}))
Q = []
for c in CONF:
    for f in glob.glob(f"{SRC}/**/{c['id']}/everyday_{c['id']}.jsonl", recursive=True):
        for l in open(f, encoding='utf-8'):
            x = json.loads(l)
            if x['id'] in WHERE: Q.append({'q': x['q'], 'lang': x['lang'], 'book': c['id'], 'is': WHERE[x['id']]})
api = HERE + '/../../api/'
json.dump({'books': {c['id']: {k: c.get(k, '') for k in ('title', 'note', 'opens', 'pageWord')} for c in CONF}, 'pieces': P}, open(api + '_books.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
for n, o in (('texts', T), ('lex', LEX), ('questions', Q)): json.dump(o, open(f'{WORK}/{n}.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(P), 'pieces,', left, 'lines with a contact left out,', len(Q), 'questions,', os.path.getsize(api + '_books.json') // 1024, 'KB')
