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


IMG_CV = base_cv(*_fns(XI), Y, OUTER, K)
TXT_CV = base_cv(*_fns(XT), Y, OUTER, K)


def test_skor_per_lipatan_memuat_semua_metode():
    cv = score_folds(IMG_CV, TXT_CV, Y, OUTER)
    assert set(cv.variant) == {'A_citra', 'B_teks', 'C_soft_voting', 'D_weighted_voting', 'E_stacking'}
    assert len(cv) == 5 * 5 and set(cv.fold) == {1, 2, 3, 4, 5}
    assert cv.f1_macro.between(0, 1).all()


def test_bobot_D_dicari_hanya_dari_data_latih_lipatan_itu():
    cv = score_folds(IMG_CV, TXT_CV, Y, OUTER)
    for f, (a, b) in enumerate(OUTER):
        w_ref, _ = best_weight(Y[a], IMG_CV[f]['a'], TXT_CV[f]['a'])
        w = cv[(cv.fold == f + 1) & (cv.variant == 'D_weighted_voting')].w_citra.iloc[0]
        assert w == w_ref


def test_metode_tambahan_ikut_dinilai():
    ekstra = {'F_early_fusion': lambda f, a, b: IMG_CV[f]['b']}
    cv = score_folds(IMG_CV, TXT_CV, Y, OUTER, extra=ekstra)
    assert 'F_early_fusion' in set(cv.variant) and len(cv) == 5 * 6


def _cv(skor):
    """skor: {metode: [f1 tiap lipatan]} -> DataFrame seperti keluaran score_folds."""
    return pd.DataFrame([{'fold': i + 1, 'variant': v, 'f1_macro': s} for v, ss in skor.items() for i, s in enumerate(ss)])


def test_ringkasan_cv_dan_pemilihan():
    cv = _cv({'A_citra': [.93, .93, .93], 'C_soft_voting': [.90, .91, .92], 'D_weighted_voting': [.92, .92, .92]})
    t = cv_summary(cv, ['C_soft_voting', 'D_weighted_voting'])
    assert t.loc['D_weighted_voting', 'terpilih'] == '<=='
    assert select_by_cv(t, ['C_soft_voting', 'D_weighted_voting']) == 'D_weighted_voting'
    assert t.loc['A_citra', 'jml_fold_lebih_baik_dari_terpilih'] == 3
    assert round(t.loc['C_soft_voting', 'selisih_vs_terpilih'], 4) == -.01


def test_pemilihan_hanya_di_antara_metode_yang_berhak():
    cv = _cv({'A_citra': [.95, .95], 'D_weighted_voting': [.90, .90], 'E_stacking': [.80, .80]})
    t = cv_summary(cv, ['D_weighted_voting', 'E_stacking'])
    assert select_by_cv(t, ['D_weighted_voting', 'E_stacking']) == 'D_weighted_voting'   # A_citra bukan kandidat


def test_selisih_di_dalam_derau_antar_lipatan():
    cv = _cv({'D_weighted_voting': [.91, .93, .92], 'F_early_fusion': [.915, .925, .92]})
    t = cv_summary(cv, ['D_weighted_voting', 'F_early_fusion'])
    assert within_noise(t, 'D_weighted_voting', 'F_early_fusion')
