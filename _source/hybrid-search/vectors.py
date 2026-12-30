"""Step 2 of the meaning index: texts -> vectors.   python vectors.py <texts.json> <out.npy> <folder with the model> [first] [last]
The model is BAAI/bge-m3 (https://huggingface.co/BAAI/bge-m3: tokenizer.json, onnx/model.onnx, onnx/model.onnx_data in one folder);
it must stay the same as EMBED_MODEL in api/_search.js. Needs: pip install "tokenizers<1" onnxruntime numpy"""
import sys, json, os, time, numpy as np, onnxruntime as ort
from tokenizers import Tokenizer
texts, out, D = sys.argv[1:4]
X = [x["s"] for x in json.load(open(texts, encoding="utf-8"))]
X = X[int(sys.argv[4]) if len(sys.argv) > 4 else 0:int(sys.argv[5]) if len(sys.argv) > 5 else None]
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
np.save(out, V)
