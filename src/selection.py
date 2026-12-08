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


def pivot(df, col='f1_macro'):
    """Tabel model x augmentasi dari hasil varian berformat 'model__aug'."""
    d = df.copy()
    d[['model', 'aug']] = d.variant.str.split('__', expand=True)
    return d.pivot(index='model', columns='aug', values=col)


def aug_gain(piv, base='A_tanpa_aug'):
    """Selisih F1 tiap augmentasi terhadap `base`, per model (baris = model)."""
    return piv.drop(columns=base).sub(piv[base], axis=0)


def helps_all_models(gain, aug):
    """True jika augmentasi `aug` menaikkan F1 pada SEMUA model (selisih > 0)."""
    return bool((gain[aug] > 0).all())


def best_aug_overall(piv_val):
    """Augmentasi dengan rata-rata F1 validasi tertinggi di semua model.

    Dipakai S2 supaya augmentasi yang dipilih tidak bias ke satu model.
    """
    return piv_val.mean().idxmax()
