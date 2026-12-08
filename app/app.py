"""Aplikasi Streamlit: unggah citra satelit, prediksi jenis lahan."""
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import streamlit as st
from PIL import Image

from src.inference import load_artifacts, predict, top_k

MODELS_DIR = ROOT / 'models'
CACHE_DIR = ROOT / 'cache'
# final_config.json = konfigurasi resmi (CV bersarang). Untuk mencoba alternatif eksploratif 2a:
#   RSICD_CONFIG=final_config_2a.json streamlit run app/app.py
CONFIG = os.environ.get('RSICD_CONFIG', 'final_config.json')

st.set_page_config(page_title='Klasifikasi Jenis Lahan RSICD', layout='centered')


@st.cache_resource(show_spinner='Memuat model ...')
def get_artifacts(config):
    return load_artifacts(MODELS_DIR, CACHE_DIR, config=config)


st.title('Klasifikasi Jenis Lahan Citra Penginderaan Jauh')
st.caption('Dataset RSICD. Prediksi menggabungkan model citra dan model teks (caption otomatis) dengan ensemble learning.')

if not (MODELS_DIR / CONFIG).exists():
    st.error(f'Model belum ditemukan ({CONFIG}). Letakkan file final_* hasil notebook di folder models/ (lihat models/README.md).')
    st.stop()

art = get_artifacts(CONFIG)
up = st.file_uploader('Unggah citra satelit (jpg atau png)', type=['jpg', 'jpeg', 'png'])

if up is not None:
    img = Image.open(up).convert('RGB')
    with st.spinner('Memprediksi ...'):
        res = predict(img, art)
    best = top_k(res['p_final'], art.classes, 3)

    left, right = st.columns(2)
    left.image(img, caption='Citra masukan', width=320)
    right.metric('Prediksi jenis lahan', best[0][0])
    right.write(f'Keyakinan: {best[0][1]:.1%}')
    if best[0][1] < .5:
        right.warning('Keyakinan rendah. Hasil ini sebaiknya tidak dipercaya begitu saja.')

    st.subheader('Tiga kelas teratas')
    st.table({'Kelas': [c for c, _ in best], 'Probabilitas': [f'{p:.1%}' for _, p in best]})

    with st.expander('Detail: asal prediksi'):
        st.write(f"Metode ensemble: **{art.cfg['method']}**")
        if art.img_net is not None:
            st.write('Model citra: MobileNetV3 fine-tuning parsial (konfigurasi 2a, eksploratif).')
        else:
            st.write('Model citra: backbone beku + Logistic Regression (konfigurasi resmi).')
        st.write(f"Model citra saja: {top_k(res['p_img'], art.classes, 1)[0][0]} "
                 f"({top_k(res['p_img'], art.classes, 1)[0][1]:.1%})")
        st.write(f"Model teks saja: {top_k(res['p_txt'], art.classes, 1)[0][0]} "
                 f"({top_k(res['p_txt'], art.classes, 1)[0][1]:.1%})")
        st.write('Caption otomatis (dipinjam dari citra train yang mirip):')
        for c in res['captions']:
            st.write(f'- {c}')
        st.caption('Caption ini berasal dari kemiripan fitur citra, jadi bukan sumber informasi yang sepenuhnya independen.')
else:
    st.info('Unggah sebuah citra untuk mulai.')
