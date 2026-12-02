import numpy as np

from src.ensemble import best_weight, combine, soft, stack_X
from src.utils import full_proba


def _probs(n=40, k=3, seed=0):
    rng = np.random.default_rng(seed)
    y = rng.integers(0, k, n)
    p_img = np.full((n, k), .1)
    p_img[np.arange(n), y] = .8
    p_img /= p_img.sum(1, keepdims=True)
    p_txt = np.full((n, k), 1 / k)
    return y, p_img, p_txt


def test_soft_voting_jumlah_satu_dan_bobot_ekstrem():
    _, p_img, p_txt = _probs()
    assert np.allclose(soft(p_img, p_txt, .5).sum(1), 1)
    assert np.allclose(soft(p_img, p_txt, 1.0), p_img)
    assert np.allclose(soft(p_img, p_txt, 0.0), p_txt)


def test_best_weight_memilih_bobot_positif_bila_citra_informatif():
    y, p_img, p_txt = _probs()
    w, scores = best_weight(y, p_img, p_txt)
    assert w > 0
    assert len(scores) == 21


def test_combine_soft_weighted_dan_stacking():
    from sklearn.linear_model import LogisticRegression
    y, p_img, p_txt = _probs()
    assert np.allclose(combine('C_soft_voting', p_img, p_txt), soft(p_img, p_txt, .5))
    assert np.allclose(combine('D_weighted_voting', p_img, p_txt, w_img=.7), soft(p_img, p_txt, .7))
    meta = LogisticRegression(max_iter=2000).fit(stack_X(p_img, p_txt), y)
    P = combine('E_stacking', p_img, p_txt, meta=meta)
    assert P.shape == p_img.shape and np.allclose(P.sum(1), 1)
    assert (P.argmax(1) == y).mean() > .9


def test_metode_tidak_dikenal_ditolak():
    _, p_img, p_txt = _probs()
    try:
        combine('X', p_img, p_txt)
    except ValueError:
        return
    raise AssertionError('seharusnya ValueError')
