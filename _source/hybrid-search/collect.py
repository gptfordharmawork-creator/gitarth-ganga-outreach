"""Everything the search is built from, gathered in one step.   python collect.py <kosh.json from texts.mjs> <incoming folder> <out folder>
Writes  texts.json (what becomes vectors: {no, i, list, s})  and  lex.json (what becomes the word index).
sources.json decides what may be used. A held source stops the build if someone changes its state without a date that has passed and a name."""
import json, glob, re, os, sys, collections, datetime
HERE = os.path.dirname(os.path.abspath(__file__))
def allowed(today=None):
    today = today or datetime.date.today().isoformat(); ok = {}
    for s in json.load(open(os.path.join(HERE, "sources.json"), encoding="utf-8"))["sources"]:
        if s.get("heldUntil") and s["state"] != "held" and (today < s["heldUntil"] or not s.get("approvedBy")):
            sys.exit("%s is held until %s and needs approvedBy: nothing was built" % (s["name"], s["heldUntil"]))
        ok[s["id"]] = s["state"]
    return ok
def rows(pattern):
    for f in sorted(glob.glob(pattern, recursive=True)):
        for l in open(f, encoding="utf-8"):
            if l.strip(): yield json.loads(l)
if __name__ == "__main__":
    kosh, inc, out = sys.argv[1:4]; ok = allowed(); T = []; F = collections.defaultdict(lambda: collections.defaultdict(list))
    have = collections.defaultdict(set)
    for x in json.load(open(kosh, encoding="utf-8")):
        # the raw Sanskrit and Prakrit passages are not turned into vectors: measured on 30 Dec 2026, they found nothing the plain meanings did not (51.1 of 100 among five without them, 50.5 with them)
        if x["i"] < 0: T.append(dict(x, list="names")); F["names"][x["no"]].append(x["s"])
        else: have[x["no"]].add(x["i"])
    if ok.get("cards") == "search-only":
        for c in rows(inc + "/**/cards/cards_S*.jsonl"):
            no, line = re.match(r"(\d+\.\d+)[-/](\w+)", c["id"]).groups(); i = int(line) - 1 if line.isdigit() else -1   # card 1.1-01 = passage 0
            F["cards"][no].append(" ".join([c.get("gu", ""), c.get("hi", ""), c.get("en", "")] + c.get("says", []) + c.get("asks", []) + c.get("words", [])))
            if i >= 0 and i not in have[no]: continue     # the parichay of Vishay 1 is counted as a line there; it is no passage here
            T.append(dict(no=no, i=i, list="mean", s=(c.get("en", "") + " " + " ".join(c.get("says", [])))[:1200]))
            T.append(dict(no=no, i=i, list="asks", s=" ".join(c.get("asks", []) + c.get("words", []))[:900]))
    if ok.get("guest") == "search-only":
        for c in rows(inc + "/**/everyday-guest.jsonl"):
            F["guest"][c["no"]] += c["q"]; T += [dict(no=c["no"], i=-1, list="guest", s=q) for q in c["q"]]
        for f in ("everyday-words-en", "guest_words_*"):
            for c in rows(inc + "/**/" + f + ".jsonl"): F["gloss"][c["no"]] += [w for v in c.values() if isinstance(v, list) for w in v]
        for c in rows(inc + "/**/glossary*.jsonl"):
            for no in c.get("subs", []): F["gloss"][no].append(c["term"])
    T = [t for t in T if t["s"].strip()]
    json.dump(T, open(out + "/texts.json", "w", encoding="utf-8"), ensure_ascii=False)
    json.dump({k: {n: " \n ".join(v) for n, v in d.items()} for k, d in F.items()}, open(out + "/lex.json", "w", encoding="utf-8"), ensure_ascii=False)
    print(collections.Counter(t["list"] for t in T), {k: len(v) for k, v in F.items()})
