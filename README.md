# Klasifikasi Jenis Lahan Citra Penginderaan Jauh Berbasis Multimodal (Citra + Teks) dengan Ensemble Learning pada Dataset RSICD

Final Project Data Mining, Kelompok RARA.

## Tujuan

Mengklasifikasikan jenis lahan pada citra satelit dengan menggabungkan dua sumber informasi: **citra** dan **teks** (caption), lalu membandingkan tiga kondisi: citra saja, teks saja, dan gabungan keduanya dengan ensemble learning.

Ini tugas klasifikasi, bukan image captioning. Caption RSICD dipakai sebagai modalitas teks.

## Data

[RSICD](https://github.com/201528014227051/RSICD_optimal): 10.921 citra RGB 224×224, masing-masing dengan 5 caption berbahasa Inggris. Split resmi: train 8.734, val 1.094, test 1.093. Pembagian dilakukan per citra, sehingga lima caption satu citra tidak terpisah antar split.

## Pendekatan singkat

- **Jalur citra:** CNN pretrained ImageNet sebagai feature extractor (bobot dibekukan), lalu Logistic Regression. Tiga CNN dibandingkan tanpa augmentasi (dipilih lewat data validasi), lalu pemenangnya dilatih ulang dengan augmentasi terbaik dari S1 menjadi model final.
- **Jalur teks:** cleaning, stopword, lemmatization, masking nama kelas, lalu TF-IDF dengan classifier klasik (juga BiLSTM dan DistilBERT sebagai pembanding).
- **Caption otomatis:** pengguna aplikasi hanya mengunggah citra, jadi caption dibuat dengan retrieval, yaitu meminjam caption dari 3 citra train yang fiturnya paling mirip.
- **Ensemble:** soft voting, weighted voting, stacking, dan early fusion.

## Skenario dan penanggung jawab

| Skenario | Isi | Dokumen | Penanggung jawab |
|---|---|---|---|
| S1 | Variasi augmentasi citra | [docs/S1_augmentasi.md](docs/S1_augmentasi.md) | Anggota A |
| S2 | Perbandingan model citra | [docs/S2_model_citra.md](docs/S2_model_citra.md) | Anggota B |
| S3 | Variasi preprocessing teks | [docs/S3_preprocessing_teks.md](docs/S3_preprocessing_teks.md) | Anggota C |
| S4 | Model teks dan sumber caption | [docs/S4_model_teks_dan_caption.md](docs/S4_model_teks_dan_caption.md) | Anggota D |
| S5 | Ensemble learning dan deploy | [docs/S5_ensemble.md](docs/S5_ensemble.md) | Anggota E |

Ganti "Anggota A" sampai "Anggota E" dengan nama dan NRP anggota kelompok.
