"""Learns how much each list counts and writes api/_rag.json. Nothing in it is set by hand.
python learn.py <texts.json> <texts.npy> <folder with train.jsonl, train.npy, train.words.json and test.jsonl, test.npy, test.words.json>
A question file: one JSON a line, {"q", "sub" or "expect", "id" (the passage that answers), "part": "learn" | "blind"}.
Weights are learned on "learn"; "blind" and the test set are only measured. The test set must never be used to choose anything."""
import json, os, sys, numpy as np
SCALE = 10
def load(f): return [json.loads(l) for l in open(f, encoding="utf-8") if l.strip()]
def fit(X, Y, steps=900, lr=.05, l2=1e-3):
    """softmax: the right place should score above the others. X: questions x places x lists, Y: 1 for a right place. Weights are never negative."""
    w = np.full(X.shape[2], .5); m = np.zeros_like(w); v = np.zeros_like(w)
    for t in range(1, steps + 1):
        z = X @ w; p = np.exp(z - z.max(1, keepdims=True)); p /= p.sum(1, keepdims=True); r = p * Y; r /= np.maximum(r.sum(1, keepdims=True), 1e-12)
        d = np.einsum("ij,ijk->k", p - r, X) / len(X) + l2 * w
        m = .9 * m + .1 * d; v = .999 * v + .001 * d * d; w = np.maximum(0, w - lr * (m / (1 - .9 ** t)) / (np.sqrt(v / (1 - .999 ** t)) + 1e-8))
    return w
def report(name, S, Y, keep=None):
    k = Y.any(1) if keep is None else Y.any(1) & keep
    r = np.array([(s > s[y > 0].max()).sum() for s, y in zip(S[k], Y[k])]); a = [round(100 * float((r < t).mean()), 1) for t in (1, 3, 5, 10)]
    print("%-46s %5d questions   first %5.1f   three %5.1f   five %5.1f   ten %5.1f" % (name, len(r), *a)); return a
if __name__ == "__main__":
    T = json.load(open(sys.argv[1], encoding="utf-8")); V = np.load(sys.argv[2]); D = sys.argv[3]
    V = np.round(V * (127 / np.abs(V).max(1, keepdims=True))).astype(np.float32); V /= np.linalg.norm(V, axis=1, keepdims=True)   # as stored
    sets = {}
    for s in ("train", "test"):
        w = json.load(open(f"{D}/{s}.words.json")); sets[s] = dict(q=load(f"{D}/{s}.jsonl"), v=np.load(f"{D}/{s}.npy"), w=w)
        sets[s]["v"] = sets[s]["v"][:len(sets[s]["q"])]
    nos = w["nos"]; at = {n: i for i, n in enumerate(nos)}; WL = list(w["scores"]); ML = list(dict.fromkeys(t["list"] for t in T))
    no = np.array([at[t["no"]] for t in T]); li = np.array([ML.index(t["list"]) for t in T]); pl = np.array([t["i"] for t in T])
    P = sorted({(int(a), int(b)) for a, b in zip(no, pl) if b >= 0}); pat = {p: i for i, p in enumerate(P)}; pk = np.array([pat.get((a, b), -1) for a, b in zip(no.tolist(), pl.tolist())]); psub = np.array([p[0] for p in P])
    def best(sim, key, n):
        out = np.full((len(sim), n), -1, np.float32); o = np.argsort(key, kind="stable"); u, st = np.unique(key[o], return_index=True)
        out[:, u] = np.maximum.reduceat(sim[:, o], st, axis=1); return out
    for s, x in sets.items():
        q, F, H = x["q"], [], []
        for l in range(len(ML)):
            m = li == l; sim = x["v"] @ V[m].T; b = best(sim, no[m], len(nos)); F.append((b - b.max(1, keepdims=True)) * SCALE)
            if (pk[m] >= 0).any(): H.append((ML[l], best(sim[:, pk[m] >= 0], pk[m][pk[m] >= 0], len(P)) * SCALE))
        for f in WL: a = np.array(x["w"]["scores"][f], np.float32); F.append(a / np.maximum(a.max(1, keepdims=True), 1e-6))
        x["F"] = np.stack(F, 2); x["H"] = H; Y = np.zeros((len(q), len(nos)), np.float32); Z = np.zeros((len(q), len(P)), np.float32)
        for i, c in enumerate(q):
            for e in c.get("expect", [c.get("sub")]):
                if e in at: Y[i, at[e]] = 1
            g = str(c.get("id") or c.get("line") or "")
            if "-" in g:
                a, b = g.split("-"); k = (at.get(a), int(b) - 1)
                if k in pat: Z[i, pat[k]] = 1
        x["Y"], x["Z"] = Y, Z; x["learn"] = np.array([c.get("part") != "blind" for c in q])
    tr, te = sets["train"], sets["test"]; L = tr["learn"] & tr["Y"].any(1); B = ~tr["learn"]
    names = ML + WL
    for k, n in enumerate(names): report("one list alone: " + n + ", test", te["F"][:, :, k], te["Y"])
    w = fit(tr["F"][L], tr["Y"][L]); wo = fit(tr["F"][L][:, :, len(ML):], tr["Y"][L])
    measured = {"blind": report("ALL LISTS, blind", tr["F"] @ w, tr["Y"], B), "test": report("ALL LISTS, test", te["F"] @ w, te["Y"])}
    measured["testWordsOnly"] = report("words only (engine down), test", te["F"][:, :, len(ML):] @ wo, te["Y"])
    for lang in sorted({c["lang"] for c in te["q"]}): report("   test, " + lang, te["F"] @ w, te["Y"], np.array([c["lang"] == lang for c in te["q"]]))
    def passages(x):
        t = x["F"] @ w; t = t - t.max(1, keepdims=True); return np.stack([t[:, psub]] + [h for _, h in x["H"]], 2)
    X = passages(tr); k = np.where(L & tr["Z"].any(1))[0]; k = k[::max(1, len(k) // 600)]     # 600 questions are plenty for four weights
    g = fit(X[k], tr["Z"][k], steps=250); measured["passageBlind"] = report("THE PASSAGE ITSELF, blind", X @ g, tr["Z"], B); measured["passageTest"] = report("THE PASSAGE ITSELF, test", passages(te) @ g, te["Z"])
    r = lambda a: round(float(a), 3)
    old = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../api/_rag.json"), encoding="utf-8")).get("books")   # learned apart, by learn_books.mjs
    json.dump({**({"books": old} if old else {}), "_about": "BUILT by _source/hybrid-search/learn.py from training questions: not to be edited by hand. measured = right place first / among 3 / 5 / 10, of 100.",
               "bm25": w_["bm"] if (w_ := tr["w"]) else None, "scale": SCALE, "weights": {"meaning": {n: r(a) for n, a in zip(ML, w)}, "words": {n: r(a) for n, a in zip(WL, w[len(ML):])}},
               "weightsWordsOnly": {"meaning": {}, "words": {n: r(a) for n, a in zip(WL, wo)}}, "passage": {"perSub": 12, "sub": r(g[0]), **{n: r(a) for (n, _), a in zip(te["H"], g[1:])}},
               "measured": measured, "questions": {"learned": int(L.sum()), "blind": int(B.sum()), "test": int(te["Y"].any(1).sum())}},
              open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../api/_rag.json"), "w", encoding="utf-8"), indent=1)
    print("weights", dict(zip(names, w.round(2))), "words only", dict(zip(WL, wo.round(2))), "passage", g.round(2))
