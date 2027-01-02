"""
Gitarth Ganga — local research server (v14)
Double-click "START SERVER.bat" (or run: python server.py).
Serves the site on http://localhost:8100 and opens the home page.

This is the SAME code that runs on Vercel (api/health.js, api/chat.js,
api/models.js) — this file just plays their part on your own PC, using
openrouter.key instead of a Vercel environment variable, so you can check
everything here before pushing to GitHub.

OPTIONAL — keep the OpenRouter key out of the browser (WAY C in kosh.js):
  1. Create a plain text file called   openrouter.key   in this folder.
  2. Paste the key inside it (one line, starts with sk-or-v1-). Save.
  3. Start the server. The page notices and sends questions through
     /api/chat; the key never leaves this computer.
"""
import http.server, webbrowser, threading, os, json, re, urllib.request, urllib.error, socket

PORT_PREFERRED = 8100
FOLDER = os.path.dirname(os.path.abspath(__file__))
KEYFILE = os.path.join(FOLDER, "openrouter.key")
OR_CHAT   = "https://openrouter.ai/api/v1/chat/completions"
OR_MODELS = "https://openrouter.ai/api/v1/models"

os.chdir(FOLDER)

def find_free_port(preferred, tries=15):
    """Use the preferred port if free. Otherwise try the next ones up.
    This guarantees a NEW server always starts fresh, even if an old
    server.py window from a previous session was left running and is
    still holding the old port — that stale process can never again
    silently serve outdated files without you noticing."""
    for p in range(preferred, preferred + tries):
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 0)
        try:
            s.bind(("localhost", p))
            s.close()
            return p
        except OSError:
            s.close()
            continue
    return None

PORT = find_free_port(PORT_PREFERRED)
if PORT is None:
    print(f"Could not find a free port near {PORT_PREFERRED}. Close other")
    print("programs (or old 'server.py' windows) and try again.")
    input("Press Enter to exit.")
    raise SystemExit(1)

URL = f"http://localhost:{PORT}/"

ENV_NOTES = []   # what the loader found, printed in the start-up banner (never the key itself)

def load_dotenv():
    """v39.1: read KEY=VALUE lines from .env beside this file into the environment.
    Tolerant of what Windows editors do: a UTF-8 BOM, CRLF line ends, an 'export '
    prefix, spaces around '=', and quotes around the value. Existing environment
    variables win. .env is git-ignored and never served."""
    path = os.path.join(FOLDER, ".env")
    if not os.path.exists(path):
        # the commonest Windows slip: Notepad saved it as ".env.txt" (extensions are hidden)
        for alt in (".env.txt", "env", "env.txt", ".env.example.txt"):
            if os.path.exists(os.path.join(FOLDER, alt)):
                ENV_NOTES.append("found '%s' but the file must be named exactly  .env  (no .txt) - rename it" % alt)
        ENV_NOTES.append("no .env file in this folder (%s)" % FOLDER)
        return
    try:
        with open(path, encoding="utf-8-sig") as f:
            lines = f.read().splitlines()
    except Exception as e:
        ENV_NOTES.append(".env could not be read: %s" % e); return
    seen = False
    for line in lines:
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if line.lower().startswith("export "):
            line = line[7:].strip()
        if "=" not in line:
            ENV_NOTES.append("a line in .env has no '=' and was skipped"); continue
        k, v = line.split("=", 1)
        k = k.strip(); v = v.strip().strip('"').strip("'").strip()
        if not k: continue
        if k == "OPENROUTER_API_KEY":
            seen = True
            if not v:
                ENV_NOTES.append("OPENROUTER_API_KEY is in .env but its value is empty - paste the key after the = on the same line")
        if v and (k not in os.environ or not os.environ.get(k, "").strip()):
            os.environ[k] = v
    if not seen:
        ENV_NOTES.append(".env was read but has no line starting OPENROUTER_API_KEY=")
load_dotenv()

def key_status():
    """One line for the start-up banner. Shows whether a key was found and how long it
    is - never the key itself."""
    k = read_key()
    if not k:
        return "NOT FOUND"
    kind = "looks right" if k.startswith("sk-or-") else "does not start with sk-or- (check it was copied whole)"
    return "found (%d characters, %s)" % (len(k), kind)

def access_codes():
    """v41 (N5): ACCESS_CODES=code1,code2 in .env switches on testing mode."""
    return [c.strip() for c in os.environ.get("ACCESS_CODES", "").split(",") if c.strip()]

LIMIT_DEFAULTS = {"RATE_LIMIT_PER_HOUR": 0, "RATE_LIMIT_MIN": 0, "RATE_LIMIT_MODERATE": 0, "RATE_LIMIT_MAX": 0, "MAX_TOKENS": 9000, "ALLOW_MODEL_PICK": 0,
                  "WIDER_KNOWLEDGE": 0, "WEB_SEARCH": 0, "WHY_LINE": 0, "SOURCES_FILE_ONLY": 0, "RATE_LIMIT_ARTICLE": 0, "RATE_LIMIT_KAL": 0, "RATE_LIMIT_VERIFY": 0}   # v44.32: 0 = no limit (as api/_util.js)   # v43 round 9: Beyond-the-Kosh section and web search exist only where set to 1; round 11: the why line, approved sites only
def setting(name):
    """v43 Batch 1A: environment variable first, then limits.config beside this file, then the default (same as api/_util.js)."""
    v = os.environ.get(name, "").strip()
    if v.isdigit():
        return int(v)
    try:
        for raw in open(os.path.join(FOLDER, "limits.config"), encoding="utf-8-sig"):
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, _, val = line.partition("=")
            if k.strip() == name and val.strip().isdigit():
                return int(val.strip())
    except OSError:
        pass
    return LIMIT_DEFAULTS.get(name)

_BUCKETS = {}
LEVELS = ["min", "moderate", "max"]
LEVEL_DEFAULTS = {"min": ["anthropic/claude-haiku-5.5", "anthropic/claude-haiku-4.5", "anthropic/claude-sonnet-5.6"],
                  "moderate": ["anthropic/claude-sonnet-5.6", "anthropic/claude-haiku-5.5"],
                  "max": ["anthropic/claude-opus-5.6", "anthropic/claude-sonnet-5.6"],
                  "check": ["anthropic/claude-sonnet-5.6"]}   # v44.48: checks the finished text (kind "check")
ALLOWED = ["anthropic/claude-haiku-5.5", "anthropic/claude-haiku-4.5", "anthropic/claude-sonnet-5.6", "anthropic/claude-opus-5.6", "openai/gpt-4.1-mini", "google/gemini-2.5-flash", "anthropic/claude-sonnet-5.5",
           "deepseek/deepseek-chat-v3-0324", "deepseek/deepseek-chat-v3.2", "minimax/minimax-m2", "minimax/minimax-m2.5",
           "qwen/qwen3-235b-a22b-2507", "qwen/qwen3-30b-a3b"]   # the same allow-list as api/_util.js, without the free model

def sources_list():
    """v43 round 11: the approved sites for the web section - books/sources.json, else books/sources.default.json (same as api/_util.js)."""
    malformed = False
    for name in ("sources.json", "sources.default.json"):
        p = os.path.join(FOLDER, "books", name)
        if not os.path.exists(p):
            continue
        try:
            o = json.load(open(p, encoding="utf-8-sig"))
            sites = o.get("sites") if isinstance(o, dict) else None
            ok = isinstance(sites, list) and sites and all(isinstance(x, dict) and isinstance(x.get("domain"), str) and re.match(r"^[a-z0-9.-]+\.[a-z]{2,}$", x["domain"], re.I)
                                                   and x.get("use") in ("answer", "verify") and (x.get("path") is None or (isinstance(x.get("path"), str) and x["path"].startswith("/"))) for x in sites)
            if ok:
                return {"domains": [x["domain"].lower().removeprefix("www.") + (x.get("path") or "") for x in sites], "from": name, "malformed": malformed, "n": len(sites)}
        except Exception:
            pass
        if name == "sources.json":
            malformed = True
    return {"domains": [], "from": "none", "malformed": malformed, "n": 0}


def level_models(level):
    """v43 levels: environment LEVEL_<NAME>, then levels.config, then the defaults (as api/_util.js levelModels)."""
    if level not in LEVELS and level != "check":
        level = "min"
    name = "LEVEL_" + level.upper()
    raw = os.environ.get(name, "").strip()
    if not raw:
        try:
            for line in open(os.path.join(FOLDER, "levels.config"), encoding="utf-8-sig"):
                k, _, v = line.strip().partition("=")
                if k.strip() == name:
                    raw = v.strip()
        except OSError:
            pass
    lst = [m.strip() for m in raw.split(",") if m.strip()] if raw else list(LEVEL_DEFAULTS[level])
    lst = [m for m in lst if m in ALLOWED and not m.endswith(":free")]
    return lst or list(LEVEL_DEFAULTS[level])

def rate_limited(handler, level=None, attempt=0, search=False, section=False, kal=False, verify=False):
    """v43: the same soft limits as api/_util.js - overall per hour, per answer level, and a retry bucket.
    Counts live in this process; a restart resets them. Returns (refused, remaining, scope)."""
    import time as _t
    now = _t.time(); overall = setting("RATE_LIMIT_PER_HOUR")
    ip = handler.client_address[0]; vid = handler.headers.get("X-GG-Visitor", "")[:64]
    checks = []
    for w in ["ip:" + ip] + (["v:" + vid] if vid else []):
        if search:
            checks.append((w + "|search", overall * 3, "hour")); continue   # v44.16: the meaning search has its own bucket (as api/_util.js)
        if verify:
            checks.append((w + "|verify", setting("RATE_LIMIT_VERIFY"), "verify")); continue   # v44.25: the second check of an answer
        if kal:
            checks.append((w + "|kal", setting("RATE_LIMIT_KAL"), "kal")); continue   # v44.17: the Aagam Kalanidhan part of an answer
        if section:
            checks.append((w + "|article", setting("RATE_LIMIT_ARTICLE"), "article")); continue   # v44.16: the sections of an article (as api/_util.js)
        checks.append((w + ("|retry" if attempt else ""), overall, "hour"))
        if level and not attempt:
            checks.append((w + "|L:" + level, setting("RATE_LIMIT_" + level.upper()), "level"))
    refused, remaining, scope = False, None, ""
    for k, lim, sc in checks:
        if not lim:
            continue   # v44.32: 0 = no limit
        b = _BUCKETS.get(k)
        if not b or b["reset"] <= now:
            b = {"n": 0, "reset": now + 3600}; _BUCKETS[k] = b
        b["n"] += 1
        left = max(0, lim - b["n"])
        if b["n"] > lim and (not refused or sc == "hour"):   # the hour wins: another level would not help
            refused, remaining, scope = True, 0, sc
        elif not refused and (remaining is None or left < remaining):
            remaining, scope = left, sc
    return refused, remaining, scope

def read_key():
    # .env / environment first (same name as on Vercel: OPENROUTER_API_KEY),
    # then the older openrouter.key file. Either way the key never enters a
    # file that is committed or served.
    k = os.environ.get("OPENROUTER_API_KEY", "").strip()
    if k:
        return k
    try:
        return open(KEYFILE, encoding="utf-8").read().strip()
    except OSError:
        return ""

# v44.18: the hybrid search, the same as api/_search.js and api/_words.js (which explain it). Numbers only, no text.
EMBED_MODEL = "baai/bge-m3"
OR_EMBED = "https://openrouter.ai/api/v1/embeddings"
_VEC = {}
def _api(name, mode="r"):
    with open(os.path.join(FOLDER, "api", name), mode, encoding=None if "b" in mode else "utf-8") as f:
        return f.read()
def _vec_load(name="_kosh-vectors"):   # or "_kal-vectors": Aagam Kalanidhan, a separate source (v44.17)
    if name not in _VEC:
        import array, math
        from operator import mul
        meta = json.loads(_api(name + ".json"))
        raw = array.array("b", _api(name + ".bin", "rb"))
        dim = meta["dim"]
        if meta["model"] != EMBED_MODEL or len(raw) != dim * len(meta["rows"]):
            raise ValueError("vector file does not match")
        rows = [raw[o:o + dim] for o in range(0, len(raw), dim)]
        _VEC[name] = dict(meta=meta, rows=rows, len=[math.sqrt(sum(map(mul, r, r))) or 1 for r in rows])
    return _VEC[name]

_CONS = dict(zip("कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहळ", "kkggnccjjnttddnttddnppbbmyrlvssshl"))
_INIT = dict(zip("अआऑइईएऐऍउऊओऔ", "AAAIIIIIUUUU"))
_squeeze = lambda s: re.sub(r"(.)\1+", r"\1", s)
def _sound_dev(w):
    o = ""
    for c in w.replace("\u091c\u094d\u091e", "\u0917\u094d\u092f"):
        if c in _CONS: o += _CONS[c]
        elif c in _INIT: o = o or _INIT[c]
        elif c in "\u090b\u0943": o += "r"
        elif c in "\u0902\u0901": o += "n"
    return _squeeze(o)
def _sound_lat(w):
    w = re.sub(r"([kgcjtdpbs])h", r"\1", re.sub(r"jn|dny", "gy", w).replace("chh", "c"))
    for a, b in (("x", "ks"), ("f", "p"), ("w", "v"), ("z", "j"), ("q", "k")): w = w.replace(a, b)
    v = re.match(r"[aeiou]+", w); o = ""
    if v:
        a = v.group(); w = w[len(a):]
        o = "I" if a.startswith("ai") else "U" if a.startswith("au") else "A" if a[0] == "a" else "I" if a[0] in "ie" else "U"
    return _squeeze(o + re.sub(r"[aeiou]", "", w))
def search_words(text):
    import unicodedata
    s = re.sub("[\u0300-\u036f\u093c\u0abc\u200b-\u200f\ufeff]", "", unicodedata.normalize("NFD", str(text or "").lower()))
    s = re.sub("[\u0a80-\u0aff]", lambda m: chr(ord(m.group()) - 0x180), s); out = []
    for w in re.split("[^a-z0-9\u0900-\u0963\u0966-\u096f]+", s):
        if not w: continue
        k = _sound_dev(w) if re.search("[\u0900-\u097f]", w) else _sound_lat(w)
        out.append(w)
        if len(k) >= 2: out.append("~" + k)
    return out
def _hash(t):
    h = 0x811c9dc5
    for c in t: h = ((h ^ ord(c)) * 0x01000193) & 0xffffffff
    return h
_WORDS = {}
def _words_load(name="_kosh-words"):
    if name not in _WORDS:
        import array
        meta = json.loads(_api(name + ".json")); b = _api(name + ".bin", "rb"); L = {}
        def arr(t, o, n):
            a = array.array(t); a.frombytes(b[o:o + n * a.itemsize]); return a
        for f, x in meta["lists"].items():
            L[f] = dict(keys=arr("I", x["k"], x["n"]), start=arr("I", x["s"], x["n"] + 1), sub=arr("H", x["sub"], x["p"]), cnt=arr("B", x["cnt"], x["p"]), len=x["len"], avg=sum(x["len"]) / len(x["len"]))
        _WORDS[name] = dict(nos=meta["nos"], L=L)
    return _WORDS[name]
def _word_scores(text, x, n, bm):
    import math, bisect
    out = [0.0] * n
    for t in dict.fromkeys(search_words(text)):
        h = _hash(t); at = bisect.bisect_left(x["keys"], h)
        if at >= len(x["keys"]) or x["keys"][at] != h: continue
        a, b = x["start"][at], x["start"][at + 1]; idf = math.log(1 + (n - (b - a) + .5) / (b - a + .5))
        for i in range(a, b):
            c, s = x["cnt"][i], x["sub"][i]; out[s] += idf * c * (bm["k"] + 1) / (c + bm["k"] * (1 - bm["b"] + bm["b"] * x["len"][s] / x["avg"]))
    return out
def _search(text, q=None):
    from operator import mul
    R = json.loads(_api("_rag.json")); W = _words_load(); nos = W["nos"]; n = len(nos); total = [0.0] * n; w = R["weights"] if q else R["weightsWordsOnly"]; hits = []; within = {}
    for f, g in w["words"].items():
        if g:
            s = _word_scores(text, W["L"][f], n, R["bm25"]); m = max(s)
            if m > 0: total = [t + g * x / m for t, x in zip(total, s)]
    if q:
        ix = _vec_load(); meta = ix["meta"]; names = meta["lists"]; at = {k: i for i, k in enumerate(nos)}; to = [at[k] for k in meta["nos"]]
        L = [[-1.0] * len(to) for _ in names]; P = {}
        for (no, place, l), row, ln in zip(meta["rows"], ix["rows"], ix["len"]):
            s = sum(map(mul, q, row)) / ln
            if s > L[l][no]: L[l][no] = s
            if place >= 0:
                p = P.setdefault((no, place), [-1.0] * len(names))
                if s > p[l]: p[l] = s
        for l, name in enumerate(names):
            g = w["meaning"].get(name, 0)
            if g:
                m = max(L[l])
                for i, s in enumerate(L[l]): total[to[i]] += g * (s - m) * R["scale"]
        best = max(total); g = [R["passage"].get(x, 0) for x in names]
        hits = [["%s#%d" % (meta["nos"][no], place), R["passage"]["sub"] * (total[to[no]] - best) + sum(a * b * R["scale"] for a, b in zip(g, p))] for (no, place), p in P.items()]
        hits.sort(key=lambda x: -x[1])
        for k, _ in hits:
            no, i = k.split("#"); w = within.setdefault(no, [])
            if len(w) < R["passage"]["perSub"]: w.append(int(i))
        hits = [[k, round(s, 3)] for k, s in hits[:30]]
    subs = [[nos[i], round(s, 3)] for i, s in sorted(enumerate(total), key=lambda x: -x[1])[:20]]
    return {"subs": subs, "hits": hits, "within": {no: within[no] for no, _ in subs if no in within}}

# v44.20: the institute's other books, the same as searchBooks in api/_search.js (which explains it)
_BOOKS = {}
def open_books(books):
    import datetime
    names = lambda k: [x for x in re.split(r"[\s,]+", os.environ.get(k, "")) if x]
    yes, no = names("BOOKS_OPEN"), names("BOOKS_CLOSED"); has = lambda L, i: "all" in L or i in L
    today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=5, minutes=30)).strftime("%Y-%m-%d")
    return [i for i, b in books.items() if not has(no, i) and (has(yes, i) or (re.fullmatch(r"\d{4}-\d\d-\d\d", b["opens"]) and today >= b["opens"]))]
def asked_for(x):
    return [i for i in map(str, x[:20]) if re.fullmatch(r"[A-Za-z0-9]{1,6}", i)] if isinstance(x, list) else []   # v44.23
# v44.47: what a book holds, the same as contents() in api/_search.js (which explains it)
def book_contents(book, head="", letters=14000):
    if not _BOOKS: _BOOKS.update(json.loads(_api("_books.json")))
    if book not in open_books(_BOOKS["books"]): return {"ok": False}
    top = lambda h: str(h or "").split(" · ")[0].strip(); P = [p for p in _BOOKS["pieces"] if p[0] == book]
    if head:
        H = [p for p in P if top(p[2]) == head]; size = sum(len(p[3]) for p in H); k = max(1, int(len(H) * letters / size * .9)) if size > letters else len(H); n = 0; out = []
        for i in range(k):
            p = H[i * len(H) // k]; n += len(p[3])
            if n <= letters * 1.2: out.append(p)
        return {"ok": True, "book": _BOOKS["books"][book], "of": len(H), "pieces": out}
    M = {}
    for p in P:
        t = top(p[2])
        if t: M.setdefault(t, [t, p[1], 0])[2] += 1
    return {"ok": True, "book": _BOOKS["books"][book], "contents": list(M.values())[:400]}
# v44.45: every place of a word, the same as api/_all.js (which explains it)
_ALL = {}
_AL = dict(zip("कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहळ", "kkggnccjjnttddnttddnppbbmyrlvssshl")); _AV = dict(zip("अआइईउऊऋएऐऑओऔ", "a a i i u u ri e ai o o au".split())); _AS = dict(zip("ािीुूृेैॉोौ", "a i i u u ri e ai o o au".split()))
_ATAIL = re.compile("^(?:[ािीुूेैोौंः]{1,2}|[नमसय][ािीुूेैोौं]{0,2}|न[ुू]ं|मां|थी|ओ|ओं|ओना|ओने|ओनी|ओनो|ओनुं|ओमां|स्य|भिः|भ्यः|णं|हिं|सु|स्स|णि|णां|नां|त्)$")
def _all_key(w):
    import unicodedata
    w = unicodedata.normalize("NFD", re.sub("[\u0a81-\u0aef]", lambda m: chr(ord(m.group()) - 0x180), unicodedata.normalize("NFC", str(w))))
    w = re.sub("[\u093c\u0903\u093d\u200b-\u200f\u0951-\u0954]", "", w).replace("\u0901", "\u0902")
    return re.sub("\u094d$", "", re.sub("[ङञणनम]\u094d(?=[क-ह])(?![ङञणनमयरलवह])", "\u0902", w))
def _all_tidy(s): return re.sub("(?<=..)a$", "", re.sub(r"(.)\1+", r"\1", re.sub("n(?=[pb])", "m", s)))
def _all_latin(k):
    k = k.replace("ज्ञ", "ग्य"); o = ""; i = 0
    while i < len(k):
        c = k[i]; n = k[i + 1] if i + 1 < len(k) else ""
        if c in _AL:
            o += _AL[c]
            if n in _AS and n: o += _AS[n]; i += 1
            elif n == "\u094d": i += 1
            else: o += "a"
        elif c in _AV: o += _AV[c]
        elif c == "\u0902": o += "n"
        i += 1
    return _all_tidy(o)
def _all_typed(w):
    import unicodedata
    w = re.sub("[^a-z]", "", re.sub("[\u0300-\u036f]", "", unicodedata.normalize("NFD", re.sub("[ṛṝ]", "ri", w.lower()))))
    for a, b in (("jn|dny|gny", "gy"), ("chh|ch", "c"), ("sh", "s"), ("([kgjtdpb])h", r"\1"), ("w", "v"), ("z", "j"), ("ph|f", "p"), ("x", "ks"), ("q", "k"), ("ee", "i"), ("oo", "u"), ("m(?=[kgcjtdsvlh])", "n")): w = re.sub(a, b, w)
    return _all_tidy(w)
def _all_load():
    if not _ALL:
        j = json.loads(_api("_all-words.json")); W = {}; L = {}
        for line in j["W"].split("\n"):
            k, _, v = line.partition(" "); W[k] = v; L.setdefault(_all_latin(k), []).append(k)
        _ALL.update(places=j["places"], names=j["names"], eng=j["eng"], W=W, L=L)
    return _ALL
def every_place(j):
    D = _all_load(); uniq = lambda x: list(dict.fromkeys(x)); is_list = lambda x: x if isinstance(x, list) else []
    typed = [str(w)[:60] for w in is_list(j.get("words"))[:6]]; src = [str(x) for x in is_list(j.get("from"))[:40]]; F = j.get("forms") if isinstance(j.get("forms"), dict) else {}
    def single(w): return w[:-3] + "y" if len(w) > 4 and w.endswith("ies") else w[:-1] if len(w) > 3 and w.endswith("s") and not w.endswith("ss") else w
    def read(w):
        if re.search("[\u0900-\u097f\u0a80-\u0aff]", w): return [_all_key(w)]
        t = w.lower().strip(); l = _all_typed(t); one = not re.search(r"\s", t)
        if len(l) > 2 and one:
            n = [k for k in D["names"] if _all_latin(k) in (l, _all_typed(single(t)))]
            if n: return n
        e = D["eng"].get(t) or D["eng"].get(single(t))
        if e: return uniq(e)
        return D["L"].get(l, []) if j.get("last") and one else None
    R = []; i = 0
    while i < len(typed):
        n = min(3, len(typed) - i); k = None
        while n > 1:
            p = " ".join(typed[i:i + n]).lower()
            if p in D["eng"]: k = uniq(D["eng"][p]); break
            n -= 1
        R.append([" ".join(typed[i:i + n]), k or read(typed[i])]); i += n
    for r in R:
        if not r[1]:
            f = [k for k in (_all_key(str(x)[:60].strip()) for x in is_list(F.get(r[0]))[:8]) if re.fullmatch("[\u0900-\u097f]{2,}", k)]
            if f: r[1] = f
    unknown = [r[0] for r in R if r[1] is None]
    if unknown: return dict(ok=True, unknown=unknown)
    def at(k):
        n = 0; o = []
        for x in D["W"][k].split(" "): n += int(x, 36); o.append(n)
        return o
    whole, part, words = [], [], []
    for r in R:
        base = [k for k in uniq(r[1]) if len(k) > 1]; A, B = set(), set()
        for k in D["W"]:
            for b in base:
                p = k.find(b)
                if p < 0: continue
                if k == b or (p == 0 and _ATAIL.match(k[len(b):])): A.update(at(k)); break
                elif len(b) > 2: B.update(at(k))
        whole.append(A); part.append(B); words.append(base)
    if not _BOOKS: _BOOKS.update(json.loads(_api("_books.json")))
    opened = open_books(_BOOKS["books"]); vol = [x[1:] for x in src if re.fullmatch(r"K(\d{3}|FC)", x)]
    may = lambda p: "kosh" in src if p[0] == "kosh" else ("kal" in src or p[1] in vol) if p[0] == "kal" else p[0] in src and p[0] in opened
    P = D["places"]; ok = [i for i, p in enumerate(P) if may(p)]; hit, held = [], []
    for i in ok if R else []:
        if all(i in A for A in whole): hit.append(P[i])
        elif all(i in A or i in B for A, B in zip(whole, part)): held.append(P[i])
    return dict(ok=True, typed=[r[0] for r in R], words=words, looked=len(ok), total=len(hit), places=hit, inside=len(held), insidePlaces=held, each=[sum(1 for i in ok if i in A) for A in whole])
def search_books(text, q, only):
    from operator import mul
    if not _BOOKS: _BOOKS.update(json.loads(_api("_books.json")))
    B, P = _BOOKS["books"], _BOOKS["pieces"]; opened = [i for i in open_books(B) if i in only]
    if not opened: return None
    R = json.loads(_api("_rag.json")); w = R["books"]; n = len(P); ok = [p[0] in opened for p in P]; ids = [i for i in range(n) if ok[i]]; total = [0.0] * n; near = [-1.0] * n
    W = _words_load("_book-words"); where = [int(k[2:]) for k in W["nos"]]
    for f, g in w["words"].items():
        if g:
            at = [0.0] * n
            for i, s in zip(where, _word_scores(text, W["L"][f], n, R["bm25"])): at[i] = s
            m = max(at[i] for i in ids)
            if m > 0:
                for i in ids: total[i] += g * at[i] / m
    ix = _vec_load("_book-vectors"); names = ix["meta"]["lists"]; L = [[-1.0] * n for _ in names]
    for (_, i, l), row, ln in zip(ix["meta"]["rows"], ix["rows"], ix["len"]):
        if ok[i]: L[l][i] = s = sum(map(mul, q, row)) / ln; near[i] = max(near[i], s)
    for l, name in enumerate(names):
        g = w["meaning"].get(name, 0)
        if g:
            m = max(L[l][i] for i in ids)
            for i in ids: total[i] += g * (L[l][i] - m) * R["scale"]
    order = sorted(ids, key=lambda i: (-total[i], i)); best = max(near[i] for i in order[:10])
    out = []; size = [0]
    def add(i):
        if not 0 <= i < n or i in out or size[0] + len(P[i][3]) > w["letters"]: return
        size[0] += len(P[i][3]); out.append(i)
    for i in order[:6]: add(i)
    for i in order[:3]:
        for j in (i + 1, i - 1):
            if 0 <= j < n and P[j][0] == P[i][0] and P[j][2].split(" · ")[0] == P[i][2].split(" · ")[0]: add(j)
    for i in order[6:30]:
        if len(out) < w["send"]: add(i)
    return dict(near=round(best, 3), enough=best >= w["near"], books={P[i][0]: B[P[i][0]] for i in out}, pieces=[P[i] for i in out])

def hybrid_search(text, key, source=()):
    out = _meaning_search(text, key, source)
    if out["ok"]:
        return dict(out, mode="both")
    try:
        return dict(ok=True, mode="words", why=out["why"], **_search(text))
    except Exception:
        return out
def _meaning_search(text, key, source):
    import math
    from operator import mul
    try:
        ix = _vec_load()
    except Exception:
        return {"ok": False, "why": "no-index"}
    meta = ix["meta"]; dim = meta["dim"]
    def unit(a):
        a = [float(x) for x in a[:dim]]; n = math.sqrt(sum(map(mul, a, a))) or 1
        return [x / n for x in a]
    try:
        req = urllib.request.Request(OR_EMBED, method="POST", data=json.dumps({"model": EMBED_MODEL, "input": [meta["check"]["text"], text], "encoding_format": "float"}).encode("utf-8"),
            headers={"Content-Type": "application/json", "Authorization": "Bearer " + key, "HTTP-Referer": "https://gitarthganga.com", "X-Title": "Gitarth Ganga - Arya Yug Vishay Kosh"})
        with urllib.request.urlopen(req, timeout=8) as r:
            d = sorted(json.loads(r.read().decode("utf-8")).get("data") or [], key=lambda x: x.get("index", 0))
    except urllib.error.HTTPError as e:
        return {"ok": False, "why": "engine-%d" % e.code}
    except Exception:
        return {"ok": False, "why": "unreachable"}
    if len(d) != 2 or len(d[1].get("embedding") or []) < dim:
        return {"ok": False, "why": "bad-reply"}
    if sum(map(mul, unit(d[0]["embedding"]), unit(meta["check"]["vec"]))) < 0.97:
        return {"ok": False, "why": "engine-differs"}
    q = unit(d[1]["embedding"]); out = dict(ok=True, **_search(text, q))
    try:
        vol = [] if "kal" in source else [i[1:] for i in source if re.fullmatch(r"K(\d{3}|FC)", i)]   # v44.31: one book of Volume 1 by itself
        if "kal" in source or vol:
            kx = _vec_load("_kal-vectors")
            k = sorted(((round(sum(map(mul, q, row)) / ln, 3), i) for (n, i), row, ln in zip(kx["meta"]["rows"], kx["rows"], kx["len"]) if not vol or kx["meta"]["nos"][n] in vol), key=lambda x: (-x[0], x[1]))
            out["kal"] = [[i, s] for s, i in k[:40]]
    except Exception:
        pass   # no Kalanidhan index: its word search works alone
    try:
        b = search_books(text, q, source) if any(i != "kal" and not re.fullmatch(r"K(\d{3}|FC)", i) for i in source) else None
        if b: out["books"] = b
    except Exception as e:
        print("books:", e)
    return out

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    # Force the browser to always re-fetch HTML/CSS/JS so an old cached
    # copy can never mask a newly installed build.
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    # never serve the key file, .env, or the private source folder
    def translate_path(self, path):
        p = super().translate_path(path)
        rel = os.path.relpath(p, FOLDER).replace("\\", "/")
        # v44.75 (2 Jan 2027): the check read the name as typed. Windows opens OPENROUTER.KEY, "openrouter.key." and .ENV as the same files, so the key
        # could be fetched under another spelling. Now the name is compared as Windows reads it (small letters, no closing dots or spaces), and nothing
        # hidden (.git, .env, .claude ...), nothing outside the folder and no name with a colon (a Windows data stream) is served.
        parts = [seg.lower().rstrip(". ") for seg in rel.split("/")]
        low = "/".join(parts)
        if (rel.startswith("..") or ":" in rel or any(seg.startswith(".") for seg in parts if seg)
                or parts[0] in ("_source", "api", "_backups", "_notes", "_audit-a5", "node_modules", "supabase")
                or low in ("openrouter.key", "limits.config", "levels.config", "server.py", "start server.bat", "firestore.rules", "package.json", "package-lock.json")
                or low.startswith("env")):
            return os.path.join(FOLDER, "__blocked__")
        return p

    # v44.75: only this computer's own browser, on this server's own address. Without this check a web page open in another tab could post to
    # http://localhost:PORT/api/chat and spend the key's credit, and a prepared domain name that points at 127.0.0.1 could read the pages.
    def _local_only(self):
        ok_hosts = ("localhost", "127.0.0.1", "[::1]")
        host = (self.headers.get("Host") or "").strip().lower()
        name = host.rsplit(":", 1)[0] if host.count(":") == 1 or host.startswith("[") and "]:" in host else host
        if name not in ok_hosts:
            return False
        origin = (self.headers.get("Origin") or "").strip().lower()
        if origin and origin != "null":
            m = re.match(r"^https?://(\[[0-9a-f:]+\]|[^/:]+)(:\d+)?$", origin)
            if not m or m.group(1) not in ok_hosts:
                return False
        return True

    def _json(self, code, obj):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if not self._local_only():
            return self._json(403, {"error": {"message": "This server answers only on this computer (localhost)."}})
        # v38: the home page's screens have real addresses (vercel.json does
        # the same rewrite on the live site).
        # v44.78: pages have addresses without .html (vercel.json, cleanUrls): /ask.html leads to /ask, and /ask is the file ask.html
        _p, _sep, _q = self.path.partition("?")
        if re.match(r"^/[\w-]+\.html$", _p) and os.path.isfile(os.path.join(FOLDER, _p[1:])) and _p != "/diagnose.html":
            self.send_response(302)
            self.send_header("Location", ("/" if _p == "/index.html" else _p[:-5]) + _sep + _q)
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        if re.match(r"^/[\w-]+$", _p) and os.path.isfile(os.path.join(FOLDER, _p[1:] + ".html")) and not os.path.exists(os.path.join(FOLDER, _p[1:])):
            self.path = _p + ".html" + _sep + _q
            return super().do_GET()
        if self.path.split("?")[0].split("#")[0].rstrip("/") in ("", "/home", "/products", "/how-it-works", "/plans", "/about"):
            self.path = "/index.html"
        # v44.3: Browse has real addresses too - /browse, /browse/<vishay>, /browse/<vishay>/<sub-subject> are the Ask page
        # (vercel.json does the same rewrite on the live site). The page's files still load from the site root.
        elif re.match(r"^/browse(/\d+(/\d+\.\d+)?)?/?$", self.path.split("?")[0].split("#")[0]):
            self.path = "/achaurya.html"
        # These three routes stand in for api/health.js, api/models.js
        # (and, via POST below, api/chat.js) while you work locally.
        if self.path.startswith("/api/health"):
            return self._json(200, {"ok": True, "key": bool(read_key()), "v": "43", "testing": bool(access_codes()),
                                    "wider": setting("WIDER_KNOWLEDGE") == 1, "web": setting("WIDER_KNOWLEDGE") == 1 and setting("WEB_SEARCH") == 1,   # v43 round 9: one switch turns both off
                                    "why": setting("WHY_LINE") == 1, "sources": dict(sources_list(), only=setting("SOURCES_FILE_ONLY") == 1)})   # v43 round 11
        if self.path.startswith("/api/models"):
            try:
                with urllib.request.urlopen(OR_MODELS, timeout=20) as r:
                    data = r.read()
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers(); self.wfile.write(data)
            except Exception as e:
                self._json(502, {"error": {"message": str(e)}})
            return
        return super().do_GET()

    def do_POST(self):
        if not self._local_only():
            return self._json(403, {"error": {"message": "This server answers only on this computer (localhost)."}})
        if not self.path.startswith("/api/chat"):
            return self._json(404, {"error": {"message": "not found"}})
        # v44.75: a length that is no number, or larger than the live site takes (api/_util.js, MAX_BODY_BYTES), and a body that is no object, are refused
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return self._json(400, {"error": {"message": "Bad request"}})
        if length < 0 or length > 120 * 1024:
            return self._json(413, {"error": {"message": "Request too large"}})
        body = self.rfile.read(length)
        try:
            _p = json.loads(body.decode("utf-8", "replace"))
        except Exception:
            return self._json(400, {"error": {"message": "Bad request"}})
        if not isinstance(_p, dict):
            return self._json(400, {"error": {"message": "Bad request"}})
        # v43 levels: the page sends a level name and the attempt number; the engine comes from levels.config
        route = _p.get("kind") == "route"   # v43 round 10: the routing call - always the Min engine, counted like a retry
        level = ("moderate" if _p.get("level") == "moderate" else "min") if route else (_p.get("level") if _p.get("level") in LEVELS else "min")   # v43 round 13: the retry at Moderate
        try:
            attempt = max(0, min(3, int(_p.get("attempt") or 0)))
        except Exception:
            attempt = 0
        # v43 round 9: the Beyond-the-Kosh call is allowed only where WIDER_KNOWLEDGE=1 (web: WEB_SEARCH=1); counted like a retry
        beyond = _p.get("kind") == "beyond"
        if beyond and setting("WIDER_KNOWLEDGE") != 1:
            return self._json(403, {"error": {"code": "wider-off", "message": "The wider-knowledge section is switched off on this server."}})
        web = beyond and _p.get("web") is True
        if web and setting("WEB_SEARCH") != 1:
            return self._json(403, {"error": {"code": "web-off", "message": "Web search is switched off on this server."}})
        refused, remaining, scope = rate_limited(self, level, 1 if (beyond or route) else attempt, search=_p.get("kind") in ("search", "all"), verify=_p.get("kind") in ("verify", "check"), section=_p.get("kind") == "article" and bool(_p.get("section")), kal=_p.get("kind") == "kal")
        self._gg_left = remaining
        if refused:
            if scope == "level":
                return self._json(429, {"error": {"code": "level-limit", "level": level, "message": "You have used this answer level's questions for this hour. Choose another level, or try again later."}})
            return self._json(429, {"error": {"code": 429, "message": "You have asked the Kosh many questions in the last hour. Please try again in a little while."}})
        if _p.get("kind") == "mind":   # v44.48: reading and searching in one call is api/_mind.js (Node); here the page goes the older way
            return self._json(200, {"ok": False, "why": "none"})
        if _p.get("kind") == "all":   # v44.45: every place of a word (as api/chat.js): no engine
            _codes = access_codes()
            if _codes and (self.headers.get("X-GG-Access", "").strip() not in _codes):
                return self._json(403, {"error": {"code": "access", "message": "This copy of the Kosh is in testing; an access code is required."}})
            return self._json(200, book_contents(str(_p["contents"])[:8], str(_p.get("head") or "")[:400]) if _p.get("contents") else every_place(_p))
        key = read_key()
        if not key:
            return self._json(500, {"error": {"message": "OPENROUTER_API_KEY is not set (openrouter.key is missing next to server.py)"}})
        if _p.get("kind") == "search":   # v44.16: hybrid search, the meaning leg (as api/chat.js)
            _codes = access_codes()
            if _codes and (self.headers.get("X-GG-Access", "").strip() not in _codes):
                return self._json(403, {"error": {"code": "access", "message": "This copy of the Kosh is in testing; an access code is required."}})
            _q = " ".join(str(_p.get("q") or "").split())[:1200]
            return self._json(200, hybrid_search(_q, key, asked_for(_p.get("from")))) if _q else self._json(400, {"error": {"message": "No question"}})
        pick = setting("ALLOW_MODEL_PICK") == 1
        lst = level_models("check" if _p.get("kind") == "check" else level)
        model = _p.get("model") if (pick and _p.get("model") in ALLOWED) else lst[min(attempt, len(lst) - 1)]
        _cap = setting("MAX_TOKENS")
        try:
            _mt = min(int(_p.get("max_tokens") or _cap), _cap)
        except Exception:
            _mt = _cap
        clean = {"model": model, "messages": _p.get("messages") or [], "max_tokens": _mt,
                 "temperature": _p.get("temperature", 0.3), "stream": False}
        if web:
            clean["plugins"] = [{"id": "web", "max_results": 5}]   # OpenRouter web search
            if setting("SOURCES_FILE_ONLY") == 1 or _p.get("approved") is True:   # v43 round 11: the approved sites on the first pass
                _sl = sources_list()
                if _sl["domains"]:
                    clean["plugins"][0]["include_domains"] = _sl["domains"]
        if model.startswith("anthropic/"):   # v44.44: as shape() in api/_util.js
            clean.pop("temperature", None)
            if any(("claude-%s-5" % x) in model for x in ("haiku", "sonnet", "opus")):
                _deep = "haiku" in model and _p.get("kind") not in ("route", "verify", "beyond", "answer", "check")
                clean["reasoning"] = {"effort": "medium" if _deep else "low", "exclude": True}
                clean["max_tokens"] += 6000 if _deep else 3000
        body = json.dumps(clean).encode("utf-8")
        codes = access_codes()
        if codes and (self.headers.get("X-GG-Access", "").strip() not in codes):
            return self._json(403, {"error": {"code": "access", "message": "This copy of the Kosh is in testing; an access code is required."}})
        import time as _t; _t0 = _t.time()
        req = urllib.request.Request(OR_CHAT, data=body, method="POST", headers={
            "Content-Type": "application/json",
            "Authorization": "Bearer " + key,
            "HTTP-Referer": "https://gitarthganga.com",
            "X-Title": "Gitarth Ganga - Arya Yug Vishay Kosh",
        })
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                data = r.read(); code = r.status
        except urllib.error.HTTPError as e:
            data = e.read(); code = e.code
        except Exception as e:
            print("  [chat] could not reach OpenRouter: %s" % e)
            return self._json(502, {"error": {"message": str(e)}})
        # v39.3: show EVERY attempt, not only failures - a paid model can answer 200 with
        # nothing usable (empty content, a refusal, a provider error embedded in a 200), and
        # until now that was invisible here. Never prints the key or the full answer text.
        try:
            _model = json.loads(body.decode("utf-8", "replace")).get("model", "?")
        except Exception:
            _model = "?"
        if code == 200:
            try:
                _d = json.loads(data.decode("utf-8", "replace"))
                _choice = (_d.get("choices") or [{}])[0]
                _content = ((_choice.get("message") or {}).get("content") or "")
                _finish = _choice.get("finish_reason", "?")
                _usage = _d.get("usage", {})
                print("  [chat] %-38s 200 %5.1fs  finish=%-7s chars=%-5d tokens(in/out)=%s/%s  preview: %s" % (
                    _model, _t.time() - _t0, _finish, len(_content), _usage.get("prompt_tokens", "?"), _usage.get("completion_tokens", "?"),
                    _content[:90].replace("\n", " ") or "(EMPTY)"))
            except Exception as e:
                print("  [chat] %-42s 200  (could not parse the reply: %s)" % (_model, e))
        else:
            print("  [chat] %-38s %d %5.1fs: %s" % (_model, code, _t.time() - _t0, data[:240].decode("utf-8", "replace").replace("\n", " ")))
            if code == 401: print("         -> the key was refused: wrong, revoked or incomplete")
            if code == 402: print("         -> the key's account has no credit for this model")
        if setting("ALLOW_MODEL_PICK") != 1:   # v43 levels: visitors never see engine names
            try:
                _j = json.loads(data.decode("utf-8", "replace")); _j.pop("model", None); _j.pop("provider", None); _j["level"] = level
                data = json.dumps(_j).encode("utf-8")
            except Exception:
                pass
        try:
            self.send_response(code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            if remaining is not None:
                self.send_header("X-RateLimit-Remaining", str(remaining))
            self.send_header("Content-Length", str(len(data)))
            self.end_headers(); self.wfile.write(data)
        except (ConnectionAbortedError, BrokenPipeError, ConnectionResetError):
            # v39.5: the page had already moved on (another engine answered first, or it stopped waiting).
            # One plain line instead of a page of traceback.
            print("         -> (arrived after the page had stopped waiting for it)")

def open_browser():
    import time; time.sleep(0.8)
    webbrowser.open(URL)

def self_check():
    """Tells you at a glance whether this folder has the v14 fixes."""
    checks = []
    try:
        html = open(os.path.join(FOLDER, "index.html"), encoding="utf-8").read()
        checks.append(("logo in nav",        "logo-circle.png" in html))
        checks.append(("three plans",        'id="pricing"' in html or "plans-config.js" in html))   # v44.75: was the five plans of v14 ("Tiny", "Partner"), which are gone: a false OLD FILES alarm
        checks.append(("products rail",      'class="prod-grid rail"' in html))
        checks.append(("hero collage",       'heroCollage' in html))   # v39.6: was 'class="collage"', a marker the page no longer uses - caused a false OLD FILES alarm
        checks.append(("entrance + circle logo", 'id="curtain"' in html and os.path.exists(os.path.join(FOLDER, "logo-circle.png"))))
        checks.append(("sign-in",            "gg-supabase.js" in html))   # v44.75: was openReg(, which the page no longer has
        checks.append(("v15: deep panel contrast", ".panel.deep :is(h1,h2" in open("style.css",encoding="utf-8").read()))
    except OSError:
        checks.append(("index.html found", False))
    try:
        ach = open(os.path.join(FOLDER, "achaurya.html"), encoding="utf-8").read()
        checks.append(("parichay removed",   'id="tmPar"' not in ach and 'id="aiVishay"' not in ach))
    except OSError:
        checks.append(("achaurya.html found", False))
    try:
        kj = open(os.path.join(FOLDER, "kosh.js"), encoding="utf-8").read()
        checks.append(("search cap",         "CAP = 8" in kj))
        checks.append(("Free/Tiny plans",    "tiny:" in kj and "partner:" in kj))
        checks.append(("v14: first-ask race fixed",  "proxyReady" in kj))
        checks.append(("v14: 402 -> free fallback",  "nocredit" in kj))
    except OSError:
        checks.append(("kosh.js found", False))
    try:
        pj = open(os.path.join(FOLDER, "products.js"), encoding="utf-8").read()
        want = ["arya-yug-vishay-kosh", "aagam-kalanidhan", "manthan-5", "dharmatirth-4", "13-kosh", "charts", "kal-flow-chart"]
        checks.append(("v44.31: every book is a product", all('"%s"' % p in pj for p in want)))
    except OSError:
        pass
    for f, label in (("suchi.js", "v16: glossary + transliteration"),
                     ("suchi-ai.js", "v16: AI layer (explain/translate)")):
        checks.append((label, os.path.exists(os.path.join(FOLDER, f))))
    kd = os.path.join(FOLDER, "kruti-data.js")
    ad = os.path.join(FOLDER, "aagam-data.js")
    checks.append(("v15b: kruti data (1568 kritis)", os.path.exists(kd) and os.path.getsize(kd) > 500000))
    checks.append(("v15c: aagam data (1798 pubs)",   os.path.exists(ad) and os.path.getsize(ad) > 1000000))
    checks.append(("v15c: kosh hub page",            os.path.exists(os.path.join(FOLDER, "kosh.html"))))
    try:
        sj = open(os.path.join(FOLDER, "site.js"), encoding="utf-8").read()
        checks.append(("v15b: kruti browser",  "function krutiSearch" in sj))
        checks.append(("v15c: aagam browser",  "function aagamSearch" in sj))
        checks.append(("v15c: subject cards",  "vishayGrid" in sj))
        checks.append(("v16: seven subjects",  "KOSH_SUBJECTS" in sj and sj.count("latin:'A") >= 4))
        checks.append(("v16: readable records", "What the shorthand means" in sj))
        checks.append(("v16: plain-language ask", "askInPlainLanguage" in sj))
        checks.append(("v15b: no re-register",  "never ask" in sj))
    except OSError:
        pass
    try:
        mj = open(os.path.join(FOLDER, "motion.js"), encoding="utf-8").read()
        checks.append(("v16a: back-button restore fix", "pageshow" in mj))
    except OSError:
        pass
    pv = os.path.join(FOLDER, "pariv-data.js")
    checks.append(("v16b: Parivarik Kosh data (2046 kritis)", os.path.exists(pv) and os.path.getsize(pv) > 1000000))
    try:
        sj2 = open(os.path.join(FOLDER, "site.js"), encoding="utf-8").read()
        checks.append(("v16b: Parivarik browser", "function parivSearch" in sj2))
        checks.append(("v17: one AI, all subjects",  "every subject searchable" in open(os.path.join(FOLDER,"kosh.js"),encoding="utf-8").read()))
        checks.append(("v17: subject strip",         "subjectStrip" in sj2 or "subjectStrip" in open(os.path.join(FOLDER,"achaurya.html"),encoding="utf-8").read()))
        checks.append(("v17: AI help message",       "aiKeyHelp" in sj2))
        kjs = open(os.path.join(FOLDER,"kosh.js"),encoding="utf-8").read()
        checks.append(("v17a: suggestions from data",  "buildSuggestions" in kjs))
        checks.append(("v17a: honest no-reference reply", "subjectWithoutRefs" in kjs))
    except OSError:
        pass
    return checks

print("=" * 52)
print("  Gitarth Ganga - Achaurya Research Platform")
print("  Local server for the site (pages, Browse, counting; older answer path)")
print("=" * 52)
if PORT != PORT_PREFERRED:
    print()
    print(f"  *** Port {PORT_PREFERRED} was already in use — probably an old  ***")
    print(f"  *** server.py window left open from before. This new server   ***")
    print(f"  *** is using port {PORT} instead so you always get the new files. ***")
    print(f"  *** Close that old black window too, then use the URL below.  ***")
    print()
print(f"  Serving: {FOLDER}")
print(f"  URL:     {URL}")
print()
print("  This local server stands in for the three Vercel functions under")
print("  /api (health, models, chat) so Ask works here exactly as it will")
print("  once deployed. It is NOT part of the deployment itself — the /api")
print("  folder (for Vercel) and this file are two separate ways of serving")
print("  the same front-end.")
print()
print("  Build check:")
_all_ok = True
for name, ok in self_check():
    print(f"    [{'OK ' if ok else 'MISSING'}] {name}")
    if not ok:
        _all_ok = False
if _all_ok:
    print()
    print("  All files are present.")
else:
    print()
    print("  *** SOMETHING EXPECTED WAS NOT FOUND (see MISSING above) ***")
    print("  If this folder was unpacked from a zip over an older copy, unpack the zip")
    print("  again into a NEW, empty folder and start the server there.")
    print("  Do NOT delete this folder: it may hold your .env / openrouter.key, and,")
    print("  if it is a git checkout, your work. In a git checkout:  git status")
    print(f"  Also check there is no nested folder inside: {FOLDER}")
print()
print("  AI key (OPENROUTER_API_KEY):  " + key_status())
for _n in ENV_NOTES:
    if "OPENROUTER" in _n or "named exactly" in _n or "empty" in _n or "no .env" in _n or "could not be read" in _n or "no '='" in _n:
        if read_key() and "no .env" in _n: continue      # key came from openrouter.key or the system: fine
        print("    ! " + _n)
if not read_key():
    print("    Where the server looks:  " + os.path.join(FOLDER, ".env"))
    print("    Fix: create that file, one line:   OPENROUTER_API_KEY=sk-or-v1-...   then close this window and start again.")
    print("    Check it:  open http://localhost:%d/api/health  -  it should say  \"key\": true" % PORT)
print()
print("  Keep this window open while you work.  Ctrl+C stops it.")
print("=" * 52)

threading.Thread(target=open_browser, daemon=True).start()

with http.server.ThreadingHTTPServer(("localhost", PORT), Handler) as srv:
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\n  Server stopped.")
