"""Uji kecocokan: apakah pipeline yang dideploy menghasilkan prediksi yang sama dengan notebook?

Memproses seluruh citra TEST RSICD dan membandingkan dengan hasil yang disimpan notebook (hasil/S5_tambahan/).
Yang dibutuhkan (dari output Kaggle dan dataset RSICD):
  --split-csv  hasil/data_split.csv
  --ref        hasil/S5_tambahan/proba_parsial_retrieval_D_test.npy      (probabilitas final 2a, urutan = baris test)
  --images     folder berisi citra RSICD (boleh ada subfolder)

Dua mode:
  --mode local : memanggil src.inference langsung (membandingkan seluruh vektor probabilitas)
  --mode api   : memanggil endpoint HTTP (--url, --token). Respons API hanya memuat top-3, jadi yang dibandingkan
                 adalah label dan probabilitas teratas.

Harapan: macro-F1 ~0,9216 dan akurasi ~0,9231 (angka di notebook), kecocokan label ~100%.
"""
import argparse
import sys
import time
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, f1_score

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mode', choices=['local', 'api'], default='local')
    ap.add_argument('--split-csv', required=True)
    ap.add_argument('--ref', required=True)
    ap.add_argument('--images', required=True)
    ap.add_argument('--models', default='models')
    ap.add_argument('--config', default='final_config_2a.json')
    ap.add_argument('--url', help='alamat dasar API, mis. http://127.0.0.1:8000 atau URL Modal')
    ap.add_argument('--token', default=None)
    ap.add_argument('--limit', type=int, default=None, help='hanya N citra pertama (uji cepat)')
    a = ap.parse_args()

    df = pd.read_csv(a.split_csv)
    te = df[df.split == 'test'].reset_index(drop=True)
    ref = np.load(a.ref)
    assert len(te) == len(ref), f'jumlah baris test ({len(te)}) berbeda dari berkas referensi ({len(ref)})'
    classes = sorted(df.label.unique())
    n = min(len(te), a.limit or len(te))

    files = {p.name: p for p in Path(a.images).rglob('*') if p.suffix.lower() in ('.jpg', '.jpeg', '.png')}
    missing = [f for f in te.filename[:n] if f not in files]
    assert not missing, f'{len(missing)} citra tidak ditemukan di {a.images}, contoh: {missing[:3]}'

    if a.mode == 'local':
        from PIL import Image
        from src.inference import load_artifacts, predict
        art = load_artifacts(a.models, cache_dir='cache', device='cpu', pretrained=True, config=a.config)
        assert art.classes == classes, 'urutan kelas di config berbeda dari data_split.csv'
        predict_one = lambda f: predict(Image.open(files[f]).convert('RGB'), art)['p_final']
    else:
        import requests
        headers = {'Authorization': f'Bearer {a.token}'} if a.token else {}
        sess = requests.Session()

        def predict_one(f):
            with open(files[f], 'rb') as fh:
                r = sess.post(a.url.rstrip('/') + '/predict', files={'file': (f, fh)}, headers=headers, timeout=120)
            r.raise_for_status()
            return r.json()

    pred, lat, max_diff, top_diff = [], [], 0.0, 0.0
    t0 = time.time()
    for i in range(n):
        s = time.perf_counter()
        out = predict_one(te.filename[i])
        lat.append(time.perf_counter() - s)
        if a.mode == 'local':
            pred.append(int(np.argmax(out)))
            max_diff = max(max_diff, float(np.abs(out - ref[i]).max()))
        else:
            pred.append(classes.index(out['label']))
            top_diff = max(top_diff, abs(out['confidence'] - float(ref[i].max())))
        if (i + 1) % 100 == 0 or i + 1 == n:
            print(f'  {i + 1}/{n} citra ({time.time() - t0:.0f} dtk)', flush=True)

    y = te.label_id.values[:n] if 'label_id' in te else np.array([classes.index(l) for l in te.label[:n]])
    ref_pred = ref[:n].argmax(1)
    pred = np.array(pred)
    print('\n=== Hasil ===')
    print(f'citra diuji            : {n}')
    print(f'macro-F1               : {f1_score(y, pred, average="macro"):.4f}   (notebook: 0.9216 bila seluruh test)')
    print(f'accuracy               : {accuracy_score(y, pred):.4f}   (notebook: 0.9231 bila seluruh test)')
    print(f'label sama dgn notebook: {(pred == ref_pred).mean():.2%}  ({int((pred != ref_pred).sum())} beda)')
    if a.mode == 'local':
        print(f'selisih probabilitas maks: {max_diff:.2e}')
    else:
        print(f'selisih prob. teratas maks: {top_diff:.2e}  (pembulatan API 1e-6)')
    print(f'waktu/citra (median)   : {np.median(lat) * 1000:.0f} ms | p95: {np.percentile(lat, 95) * 1000:.0f} ms')


if __name__ == '__main__':
    main()
