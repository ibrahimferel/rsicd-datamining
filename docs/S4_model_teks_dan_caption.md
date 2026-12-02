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

## Hasil bagian 1 – model teks (data test, caption manusia)

Angka berasal dari satu kali run notebook di Kaggle.

| Model | Accuracy | Macro-F1 | Waktu latih (dtk) |
|---|---|---|---|
| TF-IDF + NB | 0,7621 | 0,7466 | 0,2 |
| TF-IDF + SVM | 0,7841 | 0,7727 | 1,1 |
| TF-IDF + LR | 0,7850 | 0,7752 | 11,3 |
| BiLSTM | 0,7319 | 0,7184 | 11,1 |
| DistilBERT | 0,7557 | 0,7359 | 123,8 |

## Hasil bagian 2 – sumber caption (TF-IDF + LR, data test)

| Latih → uji | Accuracy | Macro-F1 |
|---|---|---|
| manusia → manusia | 0,7850 | 0,7752 |
| manusia → retrieval | 0,7868 | 0,7744 |
| retrieval → retrieval | 0,7923 | 0,7836 |
| manusia → BLIP | 0,3394 | 0,3011 |
| BLIP → BLIP | 0,6276 | 0,6096 |

## Interpretasi

- Di antara model klasik, Logistic Regression dan SVM hampir sama (selisih 0,25 poin), keduanya di atas Naive Bayes. Model klasik yang terpilih dipakai di bagian 2 dan S5.
- BiLSTM dan DistilBERT justru lebih rendah dari TF-IDF + LR. Dugaan kami: teks pendek, data tidak besar, dan nama kelas sudah ditutup, sehingga model yang lebih kompleks tidak punya keuntungan. Dugaan ini belum diuji.
- Caption retrieval (0,7836) setara dengan caption manusia (0,7752), bahkan sedikit di atasnya. Ini bukan berarti retrieval menghasilkan teks yang lebih baik: caption retrieval dipinjam dari citra yang mirip secara visual dan berlabel sama, jadi ia membawa informasi dari fitur citra. Teks seperti ini tidak sepenuhnya independen dari citra.
- BLIP sangat rendah (0,30 sampai 0,61) karena model umum ini tidak menghasilkan caption bergaya RSICD.
- Retrieval dipakai di aplikasi karena itu satu-satunya sumber teks otomatis dengan performa memadai.

## Keterbatasan

- Model terbaik dipilih hanya di antara TF-IDF (NB, SVM, LR); BiLSTM dan DistilBERT hanya dibandingkan.
- Retrieval memakai fitur CNN dari model citra terpilih di S2 (MobileNetV3-Large, fitur bank dari citra tanpa augmentasi). Jika model citra berganti, bagian 2 dan S5 harus dijalankan ulang.
- Satu seed dan satu split. Selisih beberapa persepuluh poin tidak signifikan.
- Waktu latih DistilBERT tercatat dengan GPU, sedangkan model klasik di CPU, jadi tidak setara.
