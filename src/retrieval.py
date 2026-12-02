"""Caption otomatis lewat retrieval: pinjam caption dari citra train yang fiturnya paling mirip."""
import numpy as np
from sklearn.preprocessing import normalize

from src.utils import SEP, caps_of


def l2(x):
    return normalize(x)


def load_bank(path):
    """Muat bank retrieval: (embedding float32 ter-normalisasi L2, daftar caption per citra train)."""
    z = np.load(path, allow_pickle=False)
    return l2(z['emb'].astype(np.float32)), [caps_of(s) for s in z['captions']]
