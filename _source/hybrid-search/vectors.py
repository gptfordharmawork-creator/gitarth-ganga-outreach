"""Step 2 of the meaning index: texts -> vectors.   python vectors.py <texts.json> <out.npy> <folder with the model> [first] [last] [--reuse _kosh-vectors]
--reuse (v44.49): a text that stands in the last built index word for word keeps its vector; only new and changed texts go through the model. rows/<name>.bin holds a short
fingerprint (8 bytes, no text) of every text of that index, in its order; pack.py writes it.
The model is BAAI/bge-m3 (https://huggingface.co/BAAI/bge-m3: tokenizer.json, onnx/model.onnx, onnx/model.onnx_data in one folder);
it must stay the same as EMBED_MODEL in api/_search.js. Needs: pip install "tokenizers<1" onnxruntime numpy"""
import sys, json, os, time, numpy as np
from rows import known
A = sys.argv[1:]; old = None
if "--reuse" in A: k = A.index("--reuse"); old = known(A[k + 1]); del A[k:k + 2]
texts, out, D = A[:3]
X = [x["s"] for x in json.load(open(texts, encoding="utf-8"))]
X = X[int(A[3]) if len(A) > 3 else 0:int(A[4]) if len(A) > 4 else None]
ALL = None
if old:
    from rows import key
    ALL = np.zeros((len(X), 1024), np.float32); todo = []
    for i, t in enumerate(X):
        v = old(key(t))
        if v is None: todo.append(i)
        else: ALL[i] = v
    print(len(X) - len(todo), "texts unchanged,", len(todo), "to be read by the model", flush=True); X = [X[i] for i in todo]
    if not todo: np.save(out, ALL); sys.exit()
import onnxruntime as ort
from tokenizers import Tokenizer
tok = Tokenizer.from_file(os.path.join(D, "tokenizer.json")); tok.enable_truncation(1024)
ses = ort.InferenceSession(os.path.join(D, "model.onnx"), providers=["CPUExecutionProvider"])
enc = tok.encode_batch(X); order = sorted(range(len(X)), key=lambda i: len(enc[i].ids)); V = np.zeros((len(X), 1024), np.float32); t0 = time.time()
for b in range(0, len(order), 16):
    ix = order[b:b + 16]; m = max(len(enc[i].ids) for i in ix)
    ids = np.array([enc[i].ids + [1] * (m - len(enc[i].ids)) for i in ix], np.int64)
    att = np.array([[1] * len(enc[i].ids) + [0] * (m - len(enc[i].ids)) for i in ix], np.int64)
    v = ses.run(None, {"input_ids": ids, "attention_mask": att})[0]; v = v[:, 0] if v.ndim == 3 else v
    V[ix] = v / np.linalg.norm(v, axis=1, keepdims=True)
    if b % 800 == 0: print(b, "of", len(order), round(time.time() - t0), "s", flush=True)
if ALL is not None: ALL[todo] = V; V = ALL
np.save(out, V)
