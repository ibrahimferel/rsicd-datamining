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
