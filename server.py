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

# v44.16: the meaning leg of the hybrid search - the same as api/_search.js (which explains it). Numbers only, no text.
EMBED_MODEL = "baai/bge-m3"
OR_EMBED = "https://openrouter.ai/api/v1/embeddings"
_VEC = {}
def _vec_load(name="_kosh-vectors"):   # or "_kal-vectors": Aagam Kalanidhan, a separate source (v44.17)
    if name not in _VEC:
        import array, math
        from operator import mul
        meta = json.load(open(os.path.join(FOLDER, "api", name + ".json"), encoding="utf-8"))
        raw = array.array("b", open(os.path.join(FOLDER, "api", name + ".bin"), "rb").read())
        dim = meta["dim"]
        if meta["model"] != EMBED_MODEL or len(raw) != dim * len(meta["rows"]):
            raise ValueError("vector file does not match")
        rows = [raw[o:o + dim] for o in range(0, len(raw), dim)]
        _VEC[name] = dict(meta=meta, rows=rows, len=[math.sqrt(sum(map(mul, r, r))) or 1 for r in rows])
    return _VEC[name]

def meaning_search(text, key):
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
    q = unit(d[1]["embedding"]); subs, hits = {}, {}
    for (n, i), row, ln in zip(meta["rows"], ix["rows"], ix["len"]):
        s = sum(map(mul, q, row)) / ln; no = meta["nos"][n]
        m, k = (subs, no) if i < 0 else (hits, "%s#%d" % (no, i))
        if s > m.get(k, -2): m[k] = s
    top = lambda m, n: [[k, round(s, 3)] for k, s in sorted(m.items(), key=lambda x: -x[1])[:n]]
    out = {"ok": True, "subs": top(subs, 20), "hits": top(hits, 30)}
    try:
        kx = _vec_load("_kal-vectors")
        k = sorted(((round(sum(map(mul, q, row)) / ln, 3), i) for (n, i), row, ln in zip(kx["meta"]["rows"], kx["rows"], kx["len"])), key=lambda x: (-x[0], x[1]))
        out["kal"] = [[i, s] for s, i in k[:40]]
    except Exception:
        pass   # no Kalanidhan index: its word search works alone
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
        if rel.startswith("_source") or rel in ("openrouter.key", ".env", ".env.example", "limits.config", "levels.config") or rel.startswith(".env") or rel.startswith(".claude") or rel.startswith("api/"):
            return os.path.join(FOLDER, "__blocked__")
        return p

    def _json(self, code, obj):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        # v38: the home page's screens have real addresses (vercel.json does
        # the same rewrite on the live site).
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
        if not self.path.startswith("/api/chat"):
            return self._json(404, {"error": {"message": "not found"}})
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length)
        try:
            _p = json.loads(body.decode("utf-8", "replace"))
        except Exception:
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
        refused, remaining, scope = rate_limited(self, level, 1 if (beyond or route) else attempt, search=_p.get("kind") == "search", section=_p.get("kind") == "article" and bool(_p.get("section")), kal=_p.get("kind") == "kal")
        self._gg_left = remaining
        if refused:
            if scope == "level":
                return self._json(429, {"error": {"code": "level-limit", "level": level, "message": "You have used this answer level's questions for this hour. Choose another level, or try again later."}})
            return self._json(429, {"error": {"code": 429, "message": "You have asked the Kosh many questions in the last hour. Please try again in a little while."}})
        key = read_key()
        if not key:
            return self._json(500, {"error": {"message": "OPENROUTER_API_KEY is not set (openrouter.key is missing next to server.py)"}})
        if _p.get("kind") == "search":   # v44.16: hybrid search, the meaning leg (as api/chat.js)
            _codes = access_codes()
            if _codes and (self.headers.get("X-GG-Access", "").strip() not in _codes):
                return self._json(403, {"error": {"code": "access", "message": "This copy of the Kosh is in testing; an access code is required."}})
            _q = " ".join(str(_p.get("q") or "").split())[:1200]
            return self._json(200, meaning_search(_q, key)) if _q else self._json(400, {"error": {"message": "No question"}})
        pick = setting("ALLOW_MODEL_PICK") == 1
        lst = level_models(level)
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
        checks.append(("5-tier pricing",     'class="plan">Tiny' in html and 'class="plan">Partner' in html))
        checks.append(("products rail",      'class="prod-grid rail"' in html))
        checks.append(("hero collage",       'heroCollage' in html))   # v39.6: was 'class="collage"', a marker the page no longer uses - caused a false OLD FILES alarm
        checks.append(("entrance + circle logo", 'id="curtain"' in html and os.path.exists(os.path.join(FOLDER, "logo-circle.png"))))
        checks.append(("plan flow",          'openReg(' in html))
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
        n = pj.count("id: \"")
        checks.append(("v17: four products (%d)" % n, n == 4))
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
    checks.append(("v17: OpenRouter key found (AI/translate need it)", bool(read_key())))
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
print("  BUILD v17a - 2026-09-08  (local reference copy - 3-product catalogue)")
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
    print("  All v14 fixes present. You are running the correct build.")
else:
    print()
    print("  *** OLD FILES DETECTED ***")
    print("  This folder still has files from an older build.")
    print("  Delete every file in this folder, then extract the zip here.")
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
