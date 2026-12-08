"""Pemilihan metode ensemble lewat CV bersarang (S5).

Struktur sama dengan bagian 9 notebook:
- lipatan luar (5): data uji tiap lipatan hanya dipakai untuk menilai metode;
- di dalam tiap lipatan luar, data latih dibagi lagi (4 lipatan dalam) untuk menghasilkan probabilitas
  out-of-fold yang dipakai mencari bobot (D) dan melatih meta-classifier (E) tanpa melihat lipatan uji.

Probabilitas out-of-fold diperlukan karena model hampir selalu terlalu yakin pada citra yang sudah
dilihatnya saat latih; bobot dan meta-classifier yang dicari dari probabilitas seperti itu akan menyesatkan.
"""
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import StratifiedKFold

from src.ensemble import best_weight, soft, stack_X
from src.utils import full_proba


def outer_folds(y, n_outer=5, seed=42):
    """Daftar (indeks latih a, indeks uji b) untuk lipatan luar."""
    return list(StratifiedKFold(n_outer, shuffle=True, random_state=seed).split(np.zeros(len(y)), y))


def base_cv(fit, pred, y, outer, k, n_inner=4, seed=42, log=None):
    """Probabilitas satu model dasar di seluruh lipatan.

    fit(idx) -> model yang dilatih pada baris `idx`; pred(model, idx) -> probabilitas (len(idx), k).
    Per lipatan luar f dikembalikan dict:
      'b': probabilitas pada lipatan uji luar (model dilatih pada seluruh a)
      'a': probabilitas out-of-fold di dalam a (dari n_inner lipatan dalam), urutan = urutan a
    """
    y = np.asarray(y)
    out = []
    for f, (a, b) in enumerate(outer):
        pb = pred(fit(a), b)
        pa = np.zeros((len(a), k))
        for ia, ib in StratifiedKFold(n_inner, shuffle=True, random_state=seed + f).split(np.zeros(len(a)), y[a]):
            pa[ib] = pred(fit(a[ia]), a[ib])
        out.append({'a': pa, 'b': pb})
        if log:
            log(f'  lipatan {f + 1}/{len(outer)} selesai')
    return out


def oof_outer(cv, outer, n, k):
    """Probabilitas out-of-fold untuk seluruh data = gabungan lipatan uji luar."""
    oof = np.zeros((n, k))
    for f, (_, b) in enumerate(outer):
        oof[b] = cv[f]['b']
    return oof


def score_folds(img_cv, txt_cv, y, outer, extra=None, grid=None):
    """Macro-F1 dan akurasi tiap metode di tiap lipatan luar.

    Bobot D dan meta-classifier E hanya memakai probabilitas out-of-fold di dalam data latih lipatan itu.
    extra: {nama: fungsi(f, a, b) -> probabilitas lipatan uji}, untuk metode tambahan seperti early fusion.
    """
    y = np.asarray(y)
    rows = []
    for f, (a, b) in enumerate(outer):
        pi_b, pt_b, pi_a, pt_a = img_cv[f]['b'], txt_cv[f]['b'], img_cv[f]['a'], txt_cv[f]['a']
        k = pi_b.shape[1]
        w, _ = best_weight(y[a], pi_a, pt_a, grid)
        meta = LogisticRegression(max_iter=5000, C=1).fit(stack_X(pi_a, pt_a), y[a])
        P = {'A_citra': pi_b, 'B_teks': pt_b, 'C_soft_voting': soft(pi_b, pt_b, .5),
             'D_weighted_voting': soft(pi_b, pt_b, w), 'E_stacking': full_proba(meta, stack_X(pi_b, pt_b), k)}
        for nama, fn in (extra or {}).items():
            P[nama] = fn(f, a, b)
        for v, p in P.items():
            yp = p.argmax(1)
            rows.append({'fold': f + 1, 'variant': v, 'f1_macro': f1_score(y[b], yp, average='macro'),
                         'accuracy': accuracy_score(y[b], yp), 'w_citra': w if v == 'D_weighted_voting' else np.nan})
    return pd.DataFrame(rows)


def cv_summary(cv, ens):
    """Rata-rata dan simpangan baku macro-F1 antar lipatan; `ens` = metode yang berhak dipilih."""
    f = cv.pivot(index='fold', columns='variant', values='f1_macro')
    best = f[ens].mean().idxmax()
    t = pd.DataFrame({'f1_cv_mean': f.mean(), 'f1_cv_std': f.std(ddof=1), 'f1_cv_min': f.min(), 'f1_cv_max': f.max()})
    t['selisih_vs_terpilih'] = t.f1_cv_mean - t.loc[best, 'f1_cv_mean']
    t['jml_fold_lebih_baik_dari_terpilih'] = (f.sub(f[best], axis=0) > 0).sum()
    t['terpilih'] = np.where(t.index == best, '<==', '')
    return t.sort_values('f1_cv_mean', ascending=False)


def select_by_cv(summary, ens):
    """Metode di `ens` dengan rata-rata macro-F1 CV tertinggi (dasar pemilihan, bukan validasi atau test)."""
    return summary.loc[ens, 'f1_cv_mean'].idxmax()


def within_noise(summary, a, b):
    """True jika selisih rata-rata CV metode a dan b lebih kecil dari simpangan baku antar-lipatan keduanya."""
    d = abs(summary.loc[a, 'f1_cv_mean'] - summary.loc[b, 'f1_cv_mean'])
    return bool(d < max(summary.loc[a, 'f1_cv_std'], summary.loc[b, 'f1_cv_std']))
