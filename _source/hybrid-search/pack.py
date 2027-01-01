"""Step 3 of the meaning index: vectors -> api/_kosh-vectors.json + .bin (numbers only, no Kosh text).
python pack.py <texts.json> <vectors.npy> <check.npy> [_kal-vectors]     check.npy = the vector of CHECK, made with vectors.py from [{"s": CHECK}]"""
import sys, json, os, numpy as np
from rows import write
CHECK = "Taking what is not given is theft. अदत्तादान"
if __name__ == "__main__":
    X = json.load(open(sys.argv[1], encoding="utf-8")); V = np.load(sys.argv[2]); C = np.load(sys.argv[3])[0]
    assert len(X) == len(V)
    if os.path.exists(R := os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "api", "_rag.json")) and len(sys.argv) < 5:   # a list that learned no weight is not stored
        J = json.load(open(R, encoding="utf-8")); use = {n for n, w in J["weights"]["meaning"].items() if w} | {n for n, w in J["passage"].items() if w}
        k = [i for i, x in enumerate(X) if x["list"] in use]; X = [X[i] for i in k]; V = V[k]
    lists = list(dict.fromkeys(x.get("list", "pieces") for x in X)); nos = list(dict.fromkeys(x["no"] for x in X)); at = {n: i for i, n in enumerate(nos)}
    B = np.round(V * (127 / np.abs(V).max(axis=1, keepdims=True))).astype(np.int8)
    N = sys.argv[4] if len(sys.argv) > 4 else "_kosh-vectors"
    A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "api")
    json.dump({"model": "baai/bge-m3", "dim": V.shape[1], "check": {"text": CHECK, "vec": [round(float(x), 5) for x in C]}, "nos": nos, "lists": lists, "rows": [[at[x["no"]], x["i"], lists.index(x.get("list", "pieces"))] for x in X]},
              open(os.path.join(A, N + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    B.tofile(os.path.join(A, N + ".bin")); write(N, [x["s"] for x in X]); print(len(X), "vectors,", B.nbytes // 1024, "KB")
