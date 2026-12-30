"""Step 3 of the meaning index: vectors -> api/_kosh-vectors.json + .bin (numbers only, no Kosh text).
python pack.py <texts.json> <vectors.npy> <check.npy>     check.npy = the vector of CHECK, made with vectors.py from [{"s": CHECK}]"""
import sys, json, os, numpy as np
CHECK = "Taking what is not given is theft. अदत्तादान"
if __name__ == "__main__":
    X = json.load(open(sys.argv[1], encoding="utf-8")); V = np.load(sys.argv[2]); C = np.load(sys.argv[3])[0]
    assert len(X) == len(V)
    nos = list(dict.fromkeys(x["no"] for x in X)); at = {n: i for i, n in enumerate(nos)}
    B = np.round(V * (127 / np.abs(V).max(axis=1, keepdims=True))).astype(np.int8)
    A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "api")
    json.dump({"model": "baai/bge-m3", "dim": V.shape[1], "check": {"text": CHECK, "vec": [round(float(x), 5) for x in C]}, "nos": nos, "rows": [[at[x["no"]], x["i"]] for x in X]},
              open(os.path.join(A, "_kosh-vectors.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    B.tofile(os.path.join(A, "_kosh-vectors.bin")); print(len(X), "vectors,", B.nbytes // 1024, "KB")
