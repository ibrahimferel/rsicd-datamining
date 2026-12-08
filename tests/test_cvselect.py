import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression

from src.cvselect import (base_cv, cv_summary, oof_outer, outer_folds, score_folds, select_by_cv, within_noise)
from src.ensemble import best_weight
from src.utils import full_proba

K, N = 3, 240
RNG = np.random.default_rng(0)
Y = np.repeat(np.arange(K), N // K)
XI = RNG.normal(size=(N, 6)) + np.eye(K)[Y] @ RNG.normal(size=(K, 6)) * 1.5       # fitur "citra"
XT = RNG.normal(size=(N, 6)) + np.eye(K)[Y] @ RNG.normal(size=(K, 6)) * 0.8       # fitur "teks" (lebih lemah)
OUTER = outer_folds(Y, 5)


def _fns(X, spy=None):
    def fit(idx):
        if spy is not None:
            spy.append(np.asarray(idx))
        return LogisticRegression(max_iter=500).fit(X[idx], Y[idx])
    return fit, lambda m, idx: full_proba(m, X[idx], K)


def test_lipatan_luar_menutup_semua_data_tepat_sekali():
    semua = np.concatenate([b for _, b in OUTER])
    assert sorted(semua) == list(range(N))
    for a, b in OUTER:
        assert not set(a) & set(b)


def test_model_dasar_tidak_pernah_melihat_lipatan_uji():
    spy = []
    fit, pred = _fns(XI, spy)
    base_cv(fit, pred, Y, OUTER, K)
    assert len(spy) == 5 * 5                                   # per lipatan luar: 1 latih penuh + 4 lipatan dalam
    for f, (a, b) in enumerate(OUTER):
        for idx in spy[f * 5:(f + 1) * 5]:
            assert not set(idx) & set(b)                       # tidak ada baris lipatan uji
            assert set(idx) <= set(a)


def test_probabilitas_out_of_fold_terisi_lengkap():
    cv = base_cv(*_fns(XI), Y, OUTER, K)
    for f, (a, b) in enumerate(OUTER):
        assert cv[f]['a'].shape == (len(a), K) and cv[f]['b'].shape == (len(b), K)
        assert np.allclose(cv[f]['a'].sum(1), 1) and np.allclose(cv[f]['b'].sum(1), 1)   # tiap baris terisi
    oof = oof_outer(cv, OUTER, N, K)
    assert np.allclose(oof.sum(1), 1)
