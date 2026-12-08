import json

import numpy as np
import pytest

pytest.importorskip('torch')
pytest.importorskip('torchvision')
pytest.importorskip('timm')

import timm
import torch
from PIL import Image

from src.imgproc import get_transform
from src.inference import load_artifacts, predict, top_k
from src.retrieval import l2, save_bank
from src.textmodels import tfidf_model
from src.textproc import LEMMA, preprocess

CLASSES = ['airport', 'beach', 'farmland']
TOPIK = {0: 'planes on the runway near the terminal', 1: 'waves and sand near the sea', 2: 'crops in the green farm field'}
W = .65


def _bangun_artefak_2a(folder):
    """Artefak sintetis konfigurasi 2a: jaringan parsial acak + bank retrieval + model teks (tanpa unduhan)."""
    import joblib
    rng = np.random.default_rng(0)
    d, n = 1280, 30
    y = np.repeat([0, 1, 2], n // 3)
    feats = rng.normal(size=(n, d)) + y[:, None]
    caps = [[TOPIK[c], f'{TOPIK[c]} number {i}'] for i, c in enumerate(y)]
    save_bank(folder / 'final_retrieval_bank.npz', l2(feats), caps)
    joblib.dump(tfidf_model('lr').fit([preprocess(c) for c in caps], y), folder / 'final_text.joblib')
    torch.manual_seed(0)
    net = timm.create_model('mobilenetv3_large_100', pretrained=False, num_classes=3)
    torch.save(net.state_dict(), folder / 'final_image_parsial.pt')
    cfg = {'catatan': 'ALTERNATIF EKSPLORATIF',
           'image_model': {'backbone': 'mobilenetv3_large_100', 'mode': 'parsial', 'weights_file': 'final_image_parsial.pt',
                           'num_classes': 3},
           'retrieval': {'backbone': 'mobilenetv3_large_100', 'backbone_url': '', 'bank_file': 'final_retrieval_bank.npz', 'k': 3},
           'text_model': 'tfidf_lr', 'text_level': 'D_masking', 'lemmatizer': LEMMA, 'text_file': 'final_text.joblib',
           'method': 'D_weighted_voting', 'w_img': W, 'classes': CLASSES}
    (folder / 'final_config_2a.json').write_text(json.dumps(cfg), encoding='utf-8')
    return net


def _citra():
    return Image.fromarray(np.random.default_rng(1).integers(0, 255, (224, 224, 3), dtype=np.uint8))


def test_konfigurasi_2a_memuat_jaringan_parsial_tanpa_head_logistik(tmp_path):
    _bangun_artefak_2a(tmp_path)
    art = load_artifacts(tmp_path, cache_dir=tmp_path / 'cache', pretrained=False, config='final_config_2a.json')
    assert art.img_net is not None and art.img_head is None
    assert not art.img_net.training


def test_prediksi_2a_probabilitas_citra_dari_jaringan_parsial(tmp_path):
    net = _bangun_artefak_2a(tmp_path).eval()
    art = load_artifacts(tmp_path, cache_dir=tmp_path / 'cache', pretrained=False, config='final_config_2a.json')
    img = _citra()
    out = predict(img, art)
    with torch.no_grad():
        ref = torch.softmax(net(get_transform('A_tanpa_aug')(img).unsqueeze(0)), 1)[0].numpy()
    assert np.allclose(out['p_img'], ref, atol=1e-5)                       # citra = keluaran model parsial
    assert np.allclose(out['p_final'], W * out['p_img'] + (1 - W) * out['p_txt'])   # D_weighted_voting, w = 0,65
    assert np.isclose(out['p_final'].sum(), 1) and len(out['captions']) > 0
    assert len(top_k(out['p_final'], art.classes, 2)) == 2


def test_konfigurasi_resmi_tidak_berubah_perilakunya(tmp_path):
    # file config yang tidak punya kunci 'image_model' tetap memakai jalur resmi (Logistic Regression)
    from tests.test_inference_smoke import _bangun_artefak
    _bangun_artefak(tmp_path)
    art = load_artifacts(tmp_path, cache_dir=tmp_path / 'cache', pretrained=False)
    assert art.img_net is None and art.img_head is not None
    assert predict(_citra(), art)['p_final'].shape == (3,)
