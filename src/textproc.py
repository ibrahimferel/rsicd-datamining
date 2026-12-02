"""Fungsi text mining RSICD: cleaning, stopword, lemmatization, dan masking nama kelas.

Salinan dari sel "3.4 Fungsi text mining" pada notebooks/rsicd-data-mining.ipynb.
Dipakai oleh notebook, tes, dan aplikasi Streamlit supaya preprocessing teks
saat pelatihan dan saat aplikasi dipakai identik.
"""
import re

from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS as STOPWORDS


CLASS_KEYWORDS = {
    'airport': ['airport'], 'bareland': ['bareland', 'bare land'], 'baseballfield': ['baseball'], 'beach': ['beach'],
    'bridge': ['bridge'], 'center': ['center', 'centre'], 'church': ['church'], 'commercial': ['commercial'],
    'denseresidential': ['residential'], 'mediumresidential': ['residential'], 'sparseresidential': ['residential'],
    'desert': ['desert'], 'farmland': ['farmland'], 'forest': ['forest'], 'industrial': ['industrial'],
    'meadow': ['meadow'], 'mountain': ['mountain'], 'park': ['park'], 'parking': ['parking'],
    'playfields': ['playfield'], 'playground': ['playground'], 'pond': ['pond'], 'port': ['port'],
    'railwaystation': ['railway', 'station'], 'resort': ['resort'], 'river': ['river'], 'school': ['school'],
    'square': ['square'], 'stadium': ['stadium'], 'storagetanks': ['storage', 'tank'], 'viaduct': ['viaduct']}
_kw = sorted({k for v in CLASS_KEYWORDS.values() for k in v}, key=len, reverse=True)
KW_RE = re.compile(r'\b(' + '|'.join(map(re.escape, _kw)) + r')(s|es)?\b')
MASK = 'masktoken'


try:   # lemmatizer WordNet; fallback sederhana kalau korpus tidak bisa diunduh
    import contextlib
    import io

    import nltk
    from nltk.stem import WordNetLemmatizer
    with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
        nltk.download('wordnet', quiet=True)
        nltk.download('omw-1.4', quiet=True)
    _lem = WordNetLemmatizer()
    _lem.lemmatize('tests')
    lemma = _lem.lemmatize
    LEMMA = 'WordNet'
except Exception:
    def lemma(w):
        if len(w) > 4 and w.endswith('ies'):
            return w[:-3] + 'y'
        if len(w) > 3 and w.endswith('s') and not w.endswith('ss'):
            return w[:-1]
        return w
    LEMMA = 'aturan sederhana (hapus akhiran jamak)'


def clean(s):
    """Huruf kecil, buang angka dan tanda baca, rapikan spasi."""
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z\s]', ' ', str(s).lower())).strip()


def has_class_word(text, label=None):
    """True bila teks memuat nama kelas (kelas tertentu bila label diberikan, atau kelas mana pun)."""
    t = clean(text)
    if label is None:
        return bool(KW_RE.search(t))
    return any(re.search(rf'\b{re.escape(k)}(s|es)?\b', t) for k in CLASS_KEYWORDS[label])


TEXT_LEVELS = {'A_asli': 'lowercase + hapus tanda baca, 5 caption digabung apa adanya',
               'B_dedup': 'A + hapus caption duplikat per citra',
               'C_stop_lemma': 'B + stopword removal + lemmatization',
               'D_masking': 'C + masking nama kelas'}


def preprocess(captions, level='D_masking'):
    """Ubah daftar caption satu citra menjadi satu teks sesuai level preprocessing."""
    caps = [clean(c) for c in captions if str(c).strip()]
    if level != 'A_asli':
        caps = list(dict.fromkeys(caps))
    text = ' '.join(caps)
    if level in ('C_stop_lemma', 'D_masking'):
        text = ' '.join(lemma(w) for w in text.split() if w not in STOPWORDS)
    if level == 'D_masking':
        text = KW_RE.sub(MASK, text)
    return text
