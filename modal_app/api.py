"""Lapisan HTTP untuk model final (FastAPI). Tidak bergantung pada Modal, jadi bisa diuji dan dijalankan lokal.

Kontrak lengkap ada di docs/API.md. Ringkasnya:
  GET  /health
  POST /predict   (multipart/form-data, field "file" berisi JPEG atau PNG)
"""
import hmac
import io
import threading
import time
from typing import Optional

import numpy as np
from fastapi import FastAPI, File, Header, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

from src.inference import predict, top_k

MAX_BYTES = 5 * 1024 * 1024        # batas ukuran berkas unggahan
MAX_PIXELS = 25_000_000            # batas jumlah piksel (mencegah citra raksasa menghabiskan memori)
ALLOWED_FORMATS = {'JPEG', 'PNG'}


def _err(status, code, message):
    return HTTPException(status_code=status, detail={'error': code, 'message': message})


def build_app(art, token=None, model_version='dev', max_bytes=MAX_BYTES):
    """Bangun aplikasi FastAPI di atas artefak yang sudah dimuat (`art` dari src.inference.load_artifacts).

    token: bila diisi, setiap permintaan /predict harus membawa header `Authorization: Bearer <token>`.
    """
    app = FastAPI(title='RSICD land-use classifier', version=model_version)
    lock = threading.Lock()        # satu prediksi pada satu waktu per proses (model PyTorch dipakai bersama)

    def check_auth(authorization):
        if token is None:
            return
        given = (authorization or '').removeprefix('Bearer ').strip()
        if not hmac.compare_digest(given.encode(), token.encode()):
            raise _err(401, 'unauthorized', 'Token tidak valid.')

    @app.get('/health')
    def health():
        return {'status': 'ok', 'model_version': model_version, 'method': art.cfg['method'],
                'n_classes': len(art.classes), 'image_model': art.cfg.get('image_model', {}).get('mode', 'frozen')}

    @app.post('/predict')
    def predict_endpoint(file: UploadFile = File(...), authorization: Optional[str] = Header(None)):
        check_auth(authorization)
        raw = file.file.read(max_bytes + 1)
        if len(raw) > max_bytes:
            raise _err(413, 'file_too_large', f'Ukuran berkas maksimal {max_bytes // (1024 * 1024)} MB.')
        if not raw:
            raise _err(400, 'empty_file', 'Berkas kosong.')
        try:
            img = Image.open(io.BytesIO(raw))
            fmt = img.format
            if img.width * img.height > MAX_PIXELS:
                raise _err(413, 'image_too_large', 'Dimensi citra terlalu besar.')
            if fmt not in ALLOWED_FORMATS:
                raise _err(415, 'unsupported_format', 'Format harus JPEG atau PNG.')
            img.load()
        except HTTPException:
            raise
        except (UnidentifiedImageError, OSError, ValueError):
            raise _err(400, 'invalid_image', 'Berkas bukan citra yang valid.')
        if img.mode in ('RGBA', 'LA', 'P'):                 # alpha dilebur ke latar putih, bukan hitam
            rgba = img.convert('RGBA')
            bg = Image.new('RGBA', rgba.size, (255, 255, 255, 255))
            img = Image.alpha_composite(bg, rgba)
        img = img.convert('RGB')

        t0 = time.perf_counter()
        with lock:
            out = predict(img, art)
        latency_ms = round((time.perf_counter() - t0) * 1000, 1)

        classes = art.classes
        fmt_top = lambda p, k=3: [{'label': c, 'prob': round(pr, 6)} for c, pr in top_k(p, classes, k)]
        best = fmt_top(out['p_final'], 3)
        return {
            'label': best[0]['label'],
            'confidence': best[0]['prob'],
            'top_k': best,
            'image_model_top': fmt_top(out['p_img']),
            'text_model_top': fmt_top(out['p_txt']),
            'captions': list(out['captions']),
            'method': art.cfg['method'],
            'w_img': art.cfg.get('w_img'),
            'model_version': model_version,
            'latency_ms': latency_ms,
        }

    return app
