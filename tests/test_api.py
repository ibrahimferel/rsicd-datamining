import io

import numpy as np
import pytest

pytest.importorskip('torch')
pytest.importorskip('timm')
pytest.importorskip('fastapi')
pytest.importorskip('httpx')
pytest.importorskip('multipart')

from fastapi.testclient import TestClient
from PIL import Image

from modal_app.api import build_app
from src.inference import load_artifacts
from tests.test_inference_smoke import _bangun_artefak

TOKEN = 'rahasia-uji'


@pytest.fixture(scope='module')
def client(tmp_path_factory):
    folder = tmp_path_factory.mktemp('models')
    _bangun_artefak(folder)
    art = load_artifacts(folder, cache_dir=folder / 'cache', pretrained=False)
    return TestClient(build_app(art, token=TOKEN, model_version='uji', max_bytes=200_000))


def _img_bytes(fmt='JPEG', mode='RGB', size=(64, 64)):
    arr = np.random.default_rng(0).integers(0, 255, (*size, 3 if mode == 'RGB' else 4), dtype=np.uint8)
    buf = io.BytesIO()
    Image.fromarray(arr, mode).save(buf, format=fmt)
    return buf.getvalue()


def _post(client, data, name='a.jpg', token=TOKEN, ctype='image/jpeg'):
    headers = {'Authorization': f'Bearer {token}'} if token else {}
    return client.post('/predict', files={'file': (name, data, ctype)}, headers=headers)


def test_health_tanpa_token(client):
    r = client.get('/health')
    assert r.status_code == 200
    j = r.json()
    assert j['status'] == 'ok' and j['n_classes'] == 3 and j['method'] == 'C_soft_voting'


def test_prediksi_bentuk_respons(client):
    r = _post(client, _img_bytes())
    assert r.status_code == 200
    j = r.json()
    assert set(j) == {'label', 'confidence', 'top_k', 'image_model_top', 'text_model_top', 'captions', 'method',
                      'w_img', 'model_version', 'latency_ms'}
    assert j['label'] == j['top_k'][0]['label'] and j['confidence'] == j['top_k'][0]['prob']
    probs = [t['prob'] for t in j['top_k']]
    assert probs == sorted(probs, reverse=True) and abs(sum(probs) - 1) < 1e-3     # 3 kelas: top-3 menjumlah 1
    assert len(j['captions']) > 0 and j['model_version'] == 'uji' and j['latency_ms'] >= 0


def test_png_dengan_alpha_diterima(client):
    r = _post(client, _img_bytes('PNG', 'RGBA'), 'a.png', ctype='image/png')
    assert r.status_code == 200


def test_tanpa_token_atau_token_salah_ditolak(client):
    assert _post(client, _img_bytes(), token=None).status_code == 401
    assert _post(client, _img_bytes(), token='salah').status_code == 401


def test_berkas_bukan_citra(client):
    r = _post(client, b'ini bukan gambar', 'a.jpg')
    assert r.status_code == 400 and r.json()['detail']['error'] == 'invalid_image'


def test_berkas_kosong(client):
    r = _post(client, b'', 'a.jpg')
    assert r.status_code == 400 and r.json()['detail']['error'] == 'empty_file'


def test_format_tidak_didukung(client):
    r = _post(client, _gif(), 'a.gif', ctype='image/gif')
    assert r.status_code == 415 and r.json()['detail']['error'] == 'unsupported_format'


def test_berkas_terlalu_besar(client):
    r = _post(client, b'x' * 300_000)
    assert r.status_code == 413 and r.json()['detail']['error'] == 'file_too_large'


def _gif():
    buf = io.BytesIO()
    Image.new('P', (8, 8)).save(buf, format='GIF')
    return buf.getvalue()
