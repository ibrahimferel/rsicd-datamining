"""Fungsi kecil yang dipakai bersama oleh modul lain."""
import numpy as np

SEP = ' ||| '   # pemisah 5 caption dalam satu sel tabel data


def caps_of(s):
    """Pecah string caption gabungan menjadi daftar caption."""
    return [c for c in s.split(SEP) if c.strip()]


def full_proba(model, X, k):
    """predict_proba dengan kolom diperluas ke k kelas (kelas yang tidak muncul saat latih = 0)."""
    p = model.predict_proba(X)
    out = np.zeros((len(p), k))
    out[:, model.classes_] = p
    return out
