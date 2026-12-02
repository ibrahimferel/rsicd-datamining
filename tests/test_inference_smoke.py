import json

import numpy as np
import pytest

pytest.importorskip('torch')
pytest.importorskip('torchvision')
pytest.importorskip('timm')

from PIL import Image

from src.imgmodel import save_head, train_head
from src.inference import load_artifacts, predict, top_k
from src.retrieval import l2, save_bank
from src.textmodels import tfidf_model
from src.textproc import LEMMA, preprocess

CLASSES = ['airport', 'beach', 'farmland']
TOPIK = {0: 'planes on the runway near the terminal', 1: 'waves and sand near the sea', 2: 'crops in the green farm field'}


def _bangun_artefak(folder):
    """Artefak kecil sintetis (backbone acak, tanpa unduhan) untuk menguji jalur prediksi ujung ke ujung."""
    import joblib
    rng = np.random.default_rng(0)
    d, n = 1280, 30                                    # dimensi fitur mobilenetv3_large_100
    y = np.repeat([0, 1, 2], n // 3)
    feats = rng.normal(size=(n, d)) + y[:, None]
    save_head(train_head(feats, y), folder / 'final_image_head.joblib')
    caps = [[TOPIK[c], f'{TOPIK[c]} number {i}'] for i, c in enumerate(y)]
    save_bank(folder / 'final_retrieval_bank.npz', l2(feats), caps)
    joblib.dump(tfidf_model('lr').fit([preprocess(c) for c in caps], y), folder / 'final_text.joblib')
    cfg = {'backbone': 'mobilenetv3_large_100', 'backbone_url': '', 'aug': 'A_tanpa_aug', 'text_model': 'tfidf_lr',
           'text_level': 'D_masking', 'lemmatizer': LEMMA, 'caption_source': 'retrieval (k=3)',
           'method': 'C_soft_voting', 'w_img': .5, 'classes': CLASSES}
    (folder / 'final_config.json').write_text(json.dumps(cfg), encoding='utf-8')


def test_prediksi_satu_citra_ujung_ke_ujung(tmp_path):
    _bangun_artefak(tmp_path)
    art = load_artifacts(tmp_path, cache_dir=tmp_path / 'cache', pretrained=False)
    img = Image.fromarray(np.random.default_rng(1).integers(0, 255, (224, 224, 3), dtype=np.uint8))
    out = predict(img, art)
    assert out['p_final'].shape == (3,) and np.isclose(out['p_final'].sum(), 1)
    assert len(out['captions']) > 0
    best = top_k(out['p_final'], art.classes, 2)
    assert len(best) == 2 and best[0][1] >= best[1][1]
