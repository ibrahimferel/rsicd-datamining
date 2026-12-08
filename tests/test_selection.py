import pandas as pd

from src.selection import (aug_gain, best_aug_overall, best_variant, gap_to_runner_up, helps_all_models, pivot,
                           rank_table, split_variant)

AUGS = ['A_tanpa_aug', 'B_flip', 'C_geometri', 'D_lengkap']
# macro-F1 12 varian S1 dari run notebook tim (urutan = AUGS)
VAL = {'resnet50': [.8648, .8633, .8670, .8658],
       'efficientnet_b0': [.8764, .8706, .8683, .8741],
       'mobilenetv3_large_100': [.8900, .8827, .8825, .8872]}
TEST = {'resnet50': [.8827, .8912, .8928, .8933],
        'efficientnet_b0': [.8886, .8859, .8770, .8810],
        'mobilenetv3_large_100': [.9011, .9016, .8917, .8874]}


def _frame(tab):
    return pd.DataFrame([{'variant': f'{m}__{a}', 'f1_macro': f} for m, fs in tab.items() for a, f in zip(AUGS, fs)])


def test_split_variant():
    assert split_variant('mobilenetv3_large_100__A_tanpa_aug') == ('mobilenetv3_large_100', 'A_tanpa_aug')


def test_pemilihan_memakai_validasi_bukan_test():
    # pemenang validasi dan pemenang test BERBEDA; yang dipilih harus pemenang validasi
    assert best_variant(_frame(VAL)) == 'mobilenetv3_large_100__A_tanpa_aug'
    assert best_variant(_frame(TEST)) == 'mobilenetv3_large_100__B_flip'


def test_pemilihan_dibatasi_among():
    v = best_variant(_frame(VAL), among=['resnet50__B_flip', 'resnet50__C_geometri'])
    assert v == 'resnet50__C_geometri'


def test_tabel_peringkat_dan_selisih_peringkat_2():
    r = rank_table(_frame(VAL), _frame(TEST))
    assert r.index[0] == 'mobilenetv3_large_100__A_tanpa_aug'
    assert (r['dipilih'] == '<== dipilih').sum() == 1 and r.iloc[0]['dipilih'] == '<== dipilih'
    assert list(r['F1 validasi (dasar pemilihan)']) == sorted(r['F1 validasi (dasar pemilihan)'], reverse=True)
    assert round(gap_to_runner_up(r), 4) == 0.0028      # sama dengan keluaran notebook


def test_pivot_model_x_augmentasi():
    p = pivot(_frame(TEST))
    assert p.shape == (3, 4) and p.loc['resnet50', 'D_lengkap'] == .8933


def test_selisih_terhadap_tanpa_augmentasi():
    g = aug_gain(pivot(_frame(TEST)))
    assert list(g.columns) == ['B_flip', 'C_geometri', 'D_lengkap']
    assert round(g.loc['resnet50', 'D_lengkap'], 4) == .0106        # angka di notebook
    assert round(g.loc['mobilenetv3_large_100', 'D_lengkap'], 4) == -.0137


def test_tidak_ada_augmentasi_yang_membantu_semua_model():
    for piv in (pivot(_frame(VAL)), pivot(_frame(TEST))):
        g = aug_gain(piv)
        assert not any(helps_all_models(g, a) for a in g.columns)


def test_augmentasi_terbaik_dirata_rata_lintas_model_bukan_satu_model():
    pv = pivot(_frame(VAL))
    assert best_aug_overall(pv) == 'A_tanpa_aug'                    # rata-rata val: A .8771 > D .8757 > C .8726 > B .8722
    assert pv.loc['resnet50'].idxmax() == 'C_geometri'              # kalau hanya ResNet50 yang dilihat, hasilnya berbeda
    assert round(pv.mean()['A_tanpa_aug'], 4) == .8771
