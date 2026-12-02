"""Penggabungan probabilitas model citra dan model teks (ensemble)."""
import numpy as np
from sklearn.metrics import f1_score

from src.utils import full_proba


def soft(p1, p2, w):
    """Rata-rata berbobot: w * p1 + (1 - w) * p2."""
    return w * p1 + (1 - w) * p2


def stack_X(p1, p2):
    """Fitur untuk meta-classifier stacking: log probabilitas citra dan teks digabung."""
    return np.hstack([np.log(p1 + 1e-6), np.log(p2 + 1e-6)])


def best_weight(y, p_img, p_txt, grid=None):
    """Cari bobot citra (0 sampai 1) dengan macro-F1 tertinggi pada data yang diberikan (pakai data validasi)."""
    grid = np.round(np.arange(0, 1.01, .05), 2) if grid is None else grid
    scores = [f1_score(y, soft(p_img, p_txt, w).argmax(1), average='macro') for w in grid]
    return float(grid[int(np.argmax(scores))]), scores


def combine(method, p_img, p_txt, w_img=None, meta=None):
    """Gabungkan probabilitas sesuai metode yang tercatat di final_config.json.

    method: 'C_soft_voting', 'D_weighted_voting', atau 'E_stacking' (butuh meta-classifier).
    """
    if method == 'C_soft_voting':
        return soft(p_img, p_txt, .5)
    if method == 'D_weighted_voting':
        return soft(p_img, p_txt, w_img)
    if method == 'E_stacking':
        return full_proba(meta, stack_X(p_img, p_txt), p_img.shape[1])
    raise ValueError(f'metode ensemble tidak dikenal: {method}')
