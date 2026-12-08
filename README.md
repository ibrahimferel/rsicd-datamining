# Klasifikasi Jenis Lahan Citra Penginderaan Jauh Berbasis Multimodal (Citra + Teks) dengan Ensemble Learning pada Dataset RSICD

Final Project Data Mining, Kelompok RARA.

## Tujuan

Mengklasifikasikan jenis lahan pada citra satelit dengan menggabungkan dua sumber informasi: **citra** dan **teks** (caption), lalu membandingkan tiga kondisi: citra saja, teks saja, dan gabungan keduanya dengan ensemble learning.

Ini tugas klasifikasi, bukan image captioning. Caption RSICD dipakai sebagai modalitas teks.

## Data

[RSICD](https://github.com/201528014227051/RSICD_optimal): 10.921 citra RGB 224×224, masing-masing dengan 5 caption berbahasa Inggris. Split resmi: train 8.734, val 1.094, test 1.093. Pembagian dilakukan per citra, sehingga lima caption satu citra tidak terpisah antar split.

## Pendekatan singkat

- **Jalur citra:** CNN pretrained ImageNet sebagai feature extractor (bobot dibekukan), lalu Logistic Regression. Tiga CNN dan empat level augmentasi dibandingkan (12 varian, S1), dipilih lewat data validasi. S2 membandingkan teknik freeze, fine-tuning parsial, dan fine-tuning penuh pada ketiga CNN.
- **Jalur teks:** cleaning, stopword, lemmatization, masking nama kelas, lalu TF-IDF dengan classifier klasik (juga BiLSTM dan DistilBERT sebagai pembanding).
- **Caption otomatis:** pengguna aplikasi hanya mengunggah citra, jadi caption dibuat dengan retrieval, yaitu meminjam caption dari 3 citra train yang fiturnya paling mirip.
- **Ensemble:** soft voting, weighted voting, stacking, dan early fusion. Metode yang dideploy dipilih lewat 5-fold CV bersarang pada data train, bukan lewat data validasi saja.
- **Analisis tambahan (eksploratif):** model citra hasil fine-tuning parsial digabung dengan teks retrieval. Ini rekomendasi pengembangan, bukan model final (lihat [docs/S5_ensemble.md](docs/S5_ensemble.md)).

## Skenario dan penanggung jawab

| Skenario | Isi | Dokumen | Penanggung jawab |
|---|---|---|---|
| S1 | Variasi augmentasi citra pada tiga backbone | [docs/S1_augmentasi.md](docs/S1_augmentasi.md) | Anggota A |
| S2 | Freeze vs fine-tuning pada tiga backbone | [docs/S2_model_citra.md](docs/S2_model_citra.md) | Anggota B |
| S3 | Variasi preprocessing teks | [docs/S3_preprocessing_teks.md](docs/S3_preprocessing_teks.md) | Anggota C |
| S4 | Model teks dan sumber caption | [docs/S4_model_teks_dan_caption.md](docs/S4_model_teks_dan_caption.md) | Anggota D |
| S5 | Ensemble learning (pemilihan lewat CV bersarang) dan deploy | [docs/S5_ensemble.md](docs/S5_ensemble.md) | Anggota E |

Ganti "Anggota A" sampai "Anggota E" dengan nama dan NRP anggota kelompok.

## Struktur repo

```
.
├── notebooks/rsicd-data-mining.ipynb   # notebook utama: setup, EDA, S1-S5, analisis tambahan, simpan model
├── src/                                # kode yang dipakai bersama notebook dan aplikasi
│   ├── textproc.py                     # preprocessing teks (S3)
│   ├── imgproc.py, selection.py        # augmentasi, ekstraksi fitur, pemilihan varian (S1)
│   ├── imgmodel.py, utils.py           # classifier citra dan fungsi bersama (S2)
│   ├── finetune.py                     # fine-tuning freeze/parsial/penuh (S2)
│   ├── textmodels.py, retrieval.py     # model teks dan caption otomatis (S4)
│   ├── ensemble.py, cvselect.py        # ensemble dan pemilihan lewat CV bersarang (S5)
│   └── inference.py                    # prediksi satu citra (deploy)
├── app/app.py                          # aplikasi Streamlit
├── tests/                              # pytest
├── docs/                               # dokumen per skenario, EDA, flowchart
└── models/                             # file final_* hasil notebook (tidak di-commit)
```

## Cara menjalankan

**Notebook.** Buka `notebooks/rsicd-data-mining.ipynb` di Kaggle. Versi di repo ini membaca dataset RSICD yang di-attach sebagai Kaggle Dataset (sel "1. Download dataset" memakai `/kaggle/input`); kode unduhan dari GitHub RSICD masih ada sebagai komentar di sel yang sama untuk lingkungan lain. Notebook sudah berisi output hasil run tim. Untuk uji kode cepat, set `RSICD_SMALL=1`. Bagian fine-tuning (S2) hanya berjalan bila `RUN_FT` aktif dan GPU tersedia; bobot hasilnya disimpan di `cache/ft_weights/` sehingga run berikutnya tidak melatih ulang. Dua sel terakhir menyimpan file `final_*` ke folder `models/`.

**Tes.**

```
pip install -r requirements.txt
pytest -q
```

**Aplikasi.** Salin file `final_*` ke `models/` (lihat [models/README.md](models/README.md)), lalu:

```
streamlit run app/app.py
```

Untuk mencoba konfigurasi eksploratif (model citra parsial), tambahkan `final_image_parsial.pt` dan `final_config_2a.json` ke `models/`, lalu jalankan dengan `RSICD_CONFIG=final_config_2a.json streamlit run app/app.py`.

