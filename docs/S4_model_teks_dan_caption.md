# S4 – Perbandingan model teks dan sumber caption

**Penanggung jawab:** Anggota D

## Bagian 1 – model teks

Preprocessing yang dipakai: D_masking (lihat S3).

| Varian | Model |
|---|---|
| tfidf_nb | TF-IDF + Multinomial Naive Bayes |
| tfidf_svm | TF-IDF + Linear SVM (dikalibrasi) |
| tfidf_lr | TF-IDF + Logistic Regression |
| bilstm | Embedding + BiLSTM, dilatih dari nol |
| distilbert | Fine-tuning DistilBERT (dijalankan bila ada GPU dan akses HuggingFace) |

## Bagian 2 – sumber caption

Saat aplikasi dipakai, pengguna hanya mengunggah citra, jadi teks harus dibuat otomatis.

- **Retrieval caption:** untuk tiap citra diambil caption dari 3 citra **train** yang fiturnya paling mirip (cosine similarity pada fitur CNN). Untuk citra train, dirinya sendiri dikecualikan (leave-one-out).
- **BLIP (opsional):** model image captioning pretrained dengan prompt "an aerial photograph of".

Kode: `src/textmodels.py`, `src/retrieval.py`, dan bagian 8 notebook.
