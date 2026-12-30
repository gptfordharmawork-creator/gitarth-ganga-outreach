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

URL = f"http://localhost:{PORT}/index.html"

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

LIMIT_DEFAULTS = {"RATE_LIMIT_PER_HOUR": 30, "RATE_LIMIT_MIN": 30, "RATE_LIMIT_MODERATE": 15, "RATE_LIMIT_MAX": 5, "MAX_TOKENS": 9000, "ALLOW_MODEL_PICK": 0,
                  "WIDER_KNOWLEDGE": 0, "WEB_SEARCH": 0, "WHY_LINE": 0, "SOURCES_FILE_ONLY": 0, "RATE_LIMIT_ARTICLE": 24, "RATE_LIMIT_KAL": 40}   # v43 round 9: Beyond-the-Kosh section and web search exist only where set to 1; round 11: the why line, approved sites only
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
LEVEL_DEFAULTS = {"min": ["openai/gpt-4.1-mini", "google/gemini-2.5-flash"],
                  "moderate": ["anthropic/claude-haiku-4.5", "openai/gpt-4.1-mini", "google/gemini-2.5-flash"],
                  "max": ["anthropic/claude-sonnet-5.5", "anthropic/claude-haiku-4.5"]}
ALLOWED = ["openai/gpt-4.1-mini", "google/gemini-2.5-flash", "anthropic/claude-haiku-4.5", "anthropic/claude-sonnet-5.5",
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
    if level not in LEVELS:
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

def rate_limited(handler, level=None, attempt=0, search=False, section=False, kal=False):
    """v43: the same soft limits as api/_util.js - overall per hour, per answer level, and a retry bucket.
    Counts live in this process; a restart resets them. Returns (refused, remaining, scope)."""
    import time as _t
    now = _t.time(); overall = setting("RATE_LIMIT_PER_HOUR")
    ip = handler.client_address[0]; vid = handler.headers.get("X-GG-Visitor", "")[:64]
    checks = []
    for w in ["ip:" + ip] + (["v:" + vid] if vid else []):
        if search:
            checks.append((w + "|search", overall * 3, "hour")); continue   # v44.16: the meaning search has its own bucket (as api/_util.js)
        if kal:
            checks.append((w + "|kal", setting("RATE_LIMIT_KAL"), "kal")); continue   # v44.17: the Aagam Kalanidhan part of an answer
        if section:
            checks.append((w + "|article", setting("RATE_LIMIT_ARTICLE"), "article")); continue   # v44.16: the sections of an article (as api/_util.js)
        checks.append((w + ("|retry" if attempt else ""), overall, "hour"))
        if level and not attempt:
            checks.append((w + "|L:" + level, setting("RATE_LIMIT_" + level.upper()), "level"))
    refused, remaining, scope = False, None, ""
    for k, lim, sc in checks:
        b = _BUCKETS.get(k)
        if not b or b["reset"] <= now:
            b = {"n": 0, "reset": now + 3600}; _BUCKETS[k] = b
        b["n"] += 1
        left = max(0, lim - b["n"])
        if b["n"] > lim and (not refused or sc == "hour"):   # the hour wins: another level would not help
            refused, remaining, scope = True, 0, sc
        elif not refused and (remaining is None or left < remaining):
            remaining, scope = left, sc
    return refused, (overall if remaining is None else remaining), scope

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
def search_books(text, q):
    from operator import mul
    if not _BOOKS: _BOOKS.update(json.loads(_api("_books.json")))
    B, P = _BOOKS["books"], _BOOKS["pieces"]; opened = open_books(B)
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
    if best < w["near"]: return None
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
    return dict(near=round(best, 3), books={P[i][0]: B[P[i][0]] for i in out}, pieces=[P[i] for i in out])

def hybrid_search(text, key):
    out = _meaning_search(text, key)
    if out["ok"]:
        return dict(out, mode="both")
    try:
        return dict(ok=True, mode="words", why=out["why"], **_search(text))
    except Exception:
        return out
def _meaning_search(text, key):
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
        kx = _vec_load("_kal-vectors")
        k = sorted(((round(sum(map(mul, q, row)) / ln, 3), i) for (n, i), row, ln in zip(kx["meta"]["rows"], kx["rows"], kx["len"])), key=lambda x: (-x[0], x[1]))
        out["kal"] = [[i, s] for s, i in k[:40]]
    except Exception:
        pass   # no Kalanidhan index: its word search works alone
    try:
        b = search_books(text, q)
        if b: out["books"] = b
    except Exception as e:
        print("books:", e)
    return out

