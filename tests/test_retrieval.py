import numpy as np

from src.retrieval import l2, load_bank, retrieve, retrieved_captions, save_bank
from src.textmodels import predict_text_proba, tfidf_model
from src.textproc import preprocess


def _bank():
    rng = np.random.default_rng(0)
    emb = l2(rng.normal(size=(6, 16)))
    caps = [[f'caption {i} a', f'caption {i} b'] for i in range(6)]
    return emb, caps


def test_tetangga_terdekat_adalah_dirinya_sendiri():
    emb, _ = _bank()
    idx = retrieve(emb, emb, k=3)
    assert (idx[:, 0] == np.arange(6)).all()


def test_exclude_self_tidak_memilih_diri_sendiri():
    emb, _ = _bank()
    idx = retrieve(emb, emb, k=3, exclude_self=True)
    assert all(i not in row for i, row in enumerate(idx))


def test_caption_tetangga_digabung_tanpa_duplikat():
    caps = [['a', 'b'], ['b', 'c']]
    assert retrieved_captions(np.array([[0, 1]]), caps) == [['a', 'b', 'c']]


def test_simpan_dan_muat_bank(tmp_path):
    emb, caps = _bank()
    save_bank(tmp_path / 'bank.npz', emb, caps)
    emb2, caps2 = load_bank(tmp_path / 'bank.npz')
    assert caps2 == caps
    assert (retrieve(emb2, emb2, k=1)[:, 0] == np.arange(6)).all()


def test_model_tfidf_mengenali_kelas_sederhana():
    topik = {0: 'planes on the runway near the terminal', 1: 'waves and sand near the sea',
             2: 'crops in the green farm field'}
    cap_lists, y = [], []
    for c, kalimat in topik.items():
        for i in range(8):
            cap_lists.append([kalimat, f'{kalimat} number {i}'])
            y.append(c)
    X = [preprocess(caps) for caps in cap_lists]
    for clf in ['lr', 'nb']:
        model = tfidf_model(clf).fit(X, y)
        P = predict_text_proba(model, [[topik[0]], [topik[1]], [topik[2]]], k=3)
        assert P.shape == (3, 3)
        assert P.argmax(1).tolist() == [0, 1, 2]
