"""Fingerprints of the texts behind an index (v44.49), so that a later build reads only what is new or changed. 8 bytes for each text: no text can be read from them"""
import hashlib, os, json, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(H, "..", "..", "api")
def key(t): return hashlib.blake2b(t.encode("utf-8"), digest_size=8).digest()
def write(name, texts):
    os.makedirs(os.path.join(H, "rows"), exist_ok=True); open(os.path.join(H, "rows", name + ".bin"), "wb").write(b"".join(key(t) for t in texts))
def known(name):
    b = open(os.path.join(H, "rows", name + ".bin"), "rb").read(); J = json.load(open(os.path.join(A, name + ".json"), encoding="utf-8")); n = len(J["rows"]); d = J["dim"]
    assert len(b) == 8 * n, "the fingerprints do not belong to this index"
    V = np.memmap(os.path.join(A, name + ".bin"), np.int8, "r", shape=(n, d)); at = {b[8 * i:8 * i + 8]: i for i in range(n)}
    def get(k):
        i = at.get(k)
        if i is None: return None
        v = V[i].astype(np.float32); return v / np.linalg.norm(v)
    return get
