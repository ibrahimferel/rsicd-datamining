"""Fungsi text mining RSICD: cleaning, stopword, lemmatization, dan masking nama kelas.

Salinan dari sel "3.4 Fungsi text mining" pada notebooks/rsicd-data-mining.ipynb.
Dipakai oleh notebook, tes, dan aplikasi Streamlit supaya preprocessing teks
saat pelatihan dan saat aplikasi dipakai identik.
"""
import re

from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS as STOPWORDS
