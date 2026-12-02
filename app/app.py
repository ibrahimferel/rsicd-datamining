"""Aplikasi Streamlit: unggah citra satelit, prediksi jenis lahan."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import streamlit as st
from PIL import Image

from src.inference import load_artifacts, predict, top_k

MODELS_DIR = ROOT / 'models'
CACHE_DIR = ROOT / 'cache'

st.set_page_config(page_title='Klasifikasi Jenis Lahan RSICD', layout='centered')


@st.cache_resource(show_spinner='Memuat model ...')
def get_artifacts():
    return load_artifacts(MODELS_DIR, CACHE_DIR)
