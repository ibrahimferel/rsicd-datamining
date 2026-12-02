import numpy as np

from src.imgmodel import load_head, predict_image_proba, save_head, train_head
from src.utils import SEP, caps_of


def _data(n=120, d=8, classes=(0, 1, 3), seed=0):
    rng = np.random.default_rng(seed)
    y = rng.choice(classes, n)
    X = rng.normal(size=(n, d)) + y[:, None] * 2
    return X, y


def test_proba_k_kolom_dan_jumlah_satu():
    X, y = _data()
    P = predict_image_proba(train_head(X, y), X, k=5)
    assert P.shape == (len(X), 5)
    assert np.allclose(P.sum(1), 1)


def test_kelas_yang_tidak_ada_saat_latih_berprobabilitas_nol():
    X, y = _data()
    P = predict_image_proba(train_head(X, y), X, k=5)
    assert (P[:, 2] == 0).all() and (P[:, 4] == 0).all()


def test_simpan_dan_muat_memberi_prediksi_sama(tmp_path):
    X, y = _data()
    head = train_head(X, y)
    save_head(head, tmp_path / 'head.joblib')
    P1 = predict_image_proba(head, X, k=4)
    P2 = predict_image_proba(load_head(tmp_path / 'head.joblib'), X, k=4)
    assert np.allclose(P1, P2)


def test_caps_of_membuang_caption_kosong():
    assert caps_of(f'a{SEP}b{SEP}') == ['a', 'b']
