"""Is a message about what the books can hold at all? Learns api/_gate.json (used by api/_rank.js, gate()).
python gate.py <folder with train.jsonl, train.npy> <gate.f32: the vectors of gate-questions.json, 1024 float32 each, same order> [--write]
One straight line through the vectors (weighted least squares): on one side the training questions of the team (part "learn") and the everyday questions marked "in", on the other
those marked "out". Measured on what it has not seen: the blind questions, and whole topics left out in turn. The limits are set so that no blind question is refused."""
import base64, json, os, sys, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); API = os.path.join(HERE, "..", "..", "api"); D = sys.argv[1]
G = json.load(open(os.path.join(HERE, "gate-questions.json"), encoding="utf-8"))["q"]; X = np.fromfile(sys.argv[2], np.float32).reshape(-1, 1024)[:len(G)]
T = [json.loads(l) for l in open(D + "/train.jsonl", encoding="utf-8") if l.strip()]; V = np.load(D + "/train.npy").astype(np.float32); V /= np.linalg.norm(V, axis=1, keepdims=True)
learn = np.array([t["part"] == "learn" for t in T]); blind = np.array([t["part"] == "blind" for t in T]); y = np.array([float(g[0] == "out") for g in G]); topic = np.array([g[1] for g in G])
def fit(X, y, lam=3.):
    c = np.where(y == 1, .5 / y.mean(), .5 / (1 - y.mean())); t = np.where(y == 1, 1., -1.); m = (X * c[:, None]).sum(0) / c.sum(); a = (t * c).sum() / c.sum(); Z = X - m
    w = np.linalg.solve((Z * c[:, None]).T @ Z + lam * np.eye(X.shape[1]), Z.T @ ((t - a) * c)); return w, a - m @ w
ix = json.load(open(API + "/_kosh-vectors.json", encoding="utf-8")); I = np.fromfile(API + "/_kosh-vectors.bin", np.int8).reshape(-1, 1024).astype(np.float32); I /= np.linalg.norm(I, axis=1, keepdims=True)
near = lambda A: np.concatenate([(A[i:i + 400] @ I.T).max(1) for i in range(0, len(A), 400)])
zero = np.zeros(learn.sum()); s = np.zeros(len(G)); fold = np.random.RandomState(1).permutation(topic.max() + 1)[topic] % 6
for k in range(6): w, b = fit(np.vstack([X[fold != k], V[learn]]), np.concatenate([y[fold != k], zero])); s[fold == k] = X[fold == k] @ w + b
w, b = fit(np.vstack([X, V[learn]]), np.concatenate([y, zero])); sb = V[blind] @ w + b; nb, ng = near(V[blind]), near(X)
OUT, NEAR, SURE = .3, .58, .55; stop = lambda s, n: (s > SURE) | ((s > OUT) & (n < NEAR)); pc = lambda x: round(100 * float(x.mean()), 1)
m = {"blind questions wrongly stopped": pc(stop(sb, nb)), "blind questions": int(blind.sum()), "highest blind score": round(float(sb.max()), 2), "everyday questions on topics it had not seen, wrongly stopped": pc(stop(s, ng)[y == 0]), "outside questions on topics it had not seen, stopped": pc(stop(s, ng)[y == 1]), "outside questions, all topics seen, stopped": pc(stop(X @ w + b, ng)[y == 1])}
print(json.dumps(m, indent=1)); q = np.round(w * (32000 / np.abs(w).max())).astype("<i2")
if "--write" in sys.argv: json.dump({"_about": "LEARNED by _source/hybrid-search/gate.py. Not to be edited by hand.", "model": ix["model"], "b": round(float(b), 5), "scale": float(np.abs(w).max() / 32000), "out": OUT, "near": NEAR, "sure": SURE, "measured": m, "w": base64.b64encode(q.tobytes()).decode()}, open(API + "/_gate.json", "w"), ensure_ascii=False); print("api/_gate.json written")
