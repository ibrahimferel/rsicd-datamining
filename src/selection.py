"""Pemilihan varian S1 dan ringkasan efek augmentasi.

Logika yang sama dengan sel pemilihan varian di notebook (bagian 5). Dasar pemilihan selalu
macro-F1 VALIDASI; data test hanya untuk pelaporan.
"""
import pandas as pd


def split_variant(variant):
    """'mobilenetv3_large_100__A_tanpa_aug' -> ('mobilenetv3_large_100', 'A_tanpa_aug')."""
    model, aug = variant.split('__')
    return model, aug


def best_variant(val, among=None):
    """Nama varian dengan macro-F1 validasi tertinggi.

    val: DataFrame dengan kolom 'variant' dan 'f1_macro' (hasil pada data validasi).
    among: daftar varian yang boleh dipilih (opsional).
    """
    if among is not None:
        val = val[val.variant.isin(among)]
    return val.sort_values('f1_macro', ascending=False, kind='stable').iloc[0].variant


def rank_table(val, test):
    """Peringkat varian menurut F1 validasi (dasar pemilihan), disertai F1 test (hanya pelaporan)."""
    t = pd.DataFrame({'F1 validasi (dasar pemilihan)': val.set_index('variant').f1_macro,
                      'F1 test (pelaporan)': test.set_index('variant').f1_macro})
    t = t.sort_values('F1 validasi (dasar pemilihan)', ascending=False, kind='stable')
    t['dipilih'] = ''
    t.loc[best_variant(val), 'dipilih'] = '<== dipilih'
    return t


def gap_to_runner_up(rank):
    """Selisih F1 validasi antara peringkat 1 dan 2 pada tabel dari rank_table."""
    return float(rank.iloc[0, 0] - rank.iloc[1, 0])
