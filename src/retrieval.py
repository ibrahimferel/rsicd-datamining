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


def retrieve(E, bank_emb, k=3, exclude_self=False):
    """Indeks k citra bank dengan cosine similarity tertinggi.

    exclude_self=True hanya dipakai bila E adalah bank itu sendiri (leave-one-out untuk data train).
    """
    sim = l2(E) @ bank_emb.T
    if exclude_self:
        np.fill_diagonal(sim, -1)
    return np.argsort(-sim, 1)[:, :k]


def retrieved_captions(idx, bank_caps):
    """Gabungkan caption dari citra tetangga, buang duplikat, urutan tetap."""
    return [list(dict.fromkeys(c for j in row for c in bank_caps[j])) for row in idx]


def save_bank(path, bank_emb, bank_caps):
    np.savez_compressed(path, emb=bank_emb.astype(np.float16),
                        captions=np.array([SEP.join(c) for c in bank_caps]))
