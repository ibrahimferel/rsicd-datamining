"""Mengisi src/data/demo.json dengan hasil API sungguhan.

Pemakaian:
  python scripts/make_demo.py http://localhost:8000 farmland park storagetanks
API lokal tanpa token. Untuk API Modal, set env MODAL_TOKEN.
"""
import json, os, sys, pathlib, urllib.request, uuid

base = sys.argv[1].rstrip("/")
keys = sys.argv[2:] or ["farmland", "park", "storagetanks"]
root = pathlib.Path(__file__).resolve().parent.parent
out = []
for k in keys:
    img = (root / "public" / "classes" / f"{k}.webp").read_bytes()
    b = uuid.uuid4().hex
    body = (f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{k}.webp\"\r\n"
            "Content-Type: image/webp\r\n\r\n").encode() + img + f"\r\n--{b}--\r\n".encode()
    h = {"Content-Type": f"multipart/form-data; boundary={b}"}
    if os.environ.get("MODAL_TOKEN"):
        h["Authorization"] = "Bearer " + os.environ["MODAL_TOKEN"]
    res = json.load(urllib.request.urlopen(urllib.request.Request(base + "/predict", body, h), timeout=90))
    ok = res["label"] == k
    out.append({"id": k, "image": f"/classes/{k}.webp", "trueLabel": k,
                "summary": "Benar" if ok else "Salah", "result": res})
(root / "src" / "data" / "demo.json").write_text(
    json.dumps({"dummy": False, "note": "", "samples": out}, ensure_ascii=False, indent=2), encoding="utf-8")
print("ditulis", len(out), "contoh")
