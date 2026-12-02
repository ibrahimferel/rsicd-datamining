from src.textproc import MASK, TEXT_LEVELS, clean, has_class_word, preprocess

CAPS = [
    ['Many planes are parked in an airport .', 'Many planes are parked in an airport .', 'A big airport with some planes'],
    ['Some green trees are around a baseball field.', 'Green trees surround a baseball field'],
    ['A large residential area with many houses and green trees.', 'Houses are beside the road'],
    ['Two bridges cross the river', 'a river with a long bridge over it'],
    ['many buildings and a parking lot near the railway station', 'Buildings and cars in the parking lot'],
]


def test_clean_huruf_kecil_dan_hapus_simbol():
    assert clean('  Many Planes, are parked!  ') == 'many planes are parked'


def test_level_a_menggabung_semua_caption():
    out = preprocess(['a plane in the airport .', 'a plane in the airport .'], 'A_asli')
    assert out == 'a plane in the airport a plane in the airport'


def test_level_b_membuang_caption_kembar():
    out = preprocess(['a plane in the airport .', 'a plane in the airport .'], 'B_dedup')
    assert out == 'a plane in the airport'


def test_level_c_membuang_stopword_tetapi_nama_kelas_masih_ada():
    out = preprocess(['a plane in the airport'], 'C_stop_lemma')
    assert 'airport' in out.split()
    assert 'the' not in out.split() and 'in' not in out.split()


def test_level_d_masking_menutup_nama_kelas():
    out = preprocess(['many planes are parked in an airport'], 'D_masking')
    assert MASK in out.split()
    assert 'airport' not in out


def test_has_class_word_kelas_tertentu_dan_jamak():
    assert has_class_word('a big airport', 'airport')
    assert has_class_word('many airports', 'airport')
    assert not has_class_word('a big airport', 'beach')
    assert has_class_word('a big airport')
    assert not has_class_word('green trees and grass')


def test_semua_level_menghasilkan_string():
    for level in TEXT_LEVELS:
        for caps in CAPS:
            assert isinstance(preprocess(caps, level), str)


import json
import re
from pathlib import Path

import pytest

from src.textproc import KW_RE

NB = Path(__file__).resolve().parents[1] / 'notebooks' / 'rsicd-data-mining.ipynb'


def _fungsi_notebook():
    """Jalankan sel 'Fungsi text mining' dari notebook dan kembalikan namespace-nya."""
    nb = json.loads(NB.read_text(encoding='utf-8'))
    for cell in nb['cells']:
        src = ''.join(cell['source'])
        if cell['cell_type'] == 'code' and 'def preprocess(' in src:
            ns = {'re': re}
            exec(src, ns)
            return ns
    raise AssertionError('sel preprocess tidak ditemukan di notebook')


@pytest.mark.skipif(not NB.exists(), reason='notebook belum ada di repo')
@pytest.mark.parametrize('level', list(TEXT_LEVELS))
def test_preprocess_sama_dengan_notebook(level):
    ns = _fungsi_notebook()
    for caps in CAPS:
        assert preprocess(caps, level) == ns['preprocess'](caps, level)
    assert KW_RE.pattern == ns['KW_RE'].pattern
