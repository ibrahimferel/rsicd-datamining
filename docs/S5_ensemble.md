# S5 – Ensemble learning (skenario wajib)

**Penanggung jawab:** Anggota E

**Pertanyaan:** apakah menggabungkan model citra dan model teks lebih baik daripada satu modalitas saja?

Revisi: sebelumnya metode ensemble yang dideploy dipilih dari macro-F1 validasi. Validasi hanya berisi sekitar 35 citra per kelas, sehingga pemilihan itu tidak stabil. Sekarang pemilihan memakai **5-fold CV bersarang pada data train**.

## Varian

| Varian | Cara penggabungan |
|---|---|
| A_citra | model citra final (MobileNetV3-Large tanpa augmentasi, backbone beku) saja |
| B_teks | model teks dari S4 saja |
| C_soft_voting | rata-rata probabilitas citra dan teks (0,5 : 0,5) |
| D_weighted_voting | bobot citra:teks dicari dari probabilitas out-of-fold di data train |
| E_stacking | meta-classifier Logistic Regression dari probabilitas citra dan teks (out-of-fold) |
| F_early_fusion | fitur CNN + fitur teks (TF-IDF lalu SVD 256 dimensi) digabung, lalu satu classifier |

## Dua kondisi

1. **`S5`**: teks dari caption otomatis (retrieval). Ini kondisi nyata di aplikasi.
2. **`S5_caption_manusia`**: teks dari caption manusia. Hanya pembanding (batas atas), karena caption seperti ini tidak tersedia saat aplikasi dipakai.

## Cara memilih metode (CV bersarang)

- 5 lipatan luar pada data train. Lipatan uji luar hanya dipakai untuk menilai metode.
- Di dalam tiap lipatan luar, data latih dibagi lagi menjadi 4 lipatan dalam untuk menghasilkan probabilitas **out-of-fold**. Bobot D dan meta-classifier E hanya dicari dari probabilitas itu, tanpa melihat lipatan uji luar.
- Probabilitas out-of-fold diperlukan karena model hampir selalu terlalu yakin pada citra yang sudah dilihatnya saat latih; bobot atau meta-classifier yang dicari dari probabilitas seperti itu menyesatkan.
- Metode dipilih dari rata-rata macro-F1 antar-lipatan luar di antara C, D, E, dan F (`BEST_ENS`). Data validasi dan test hanya untuk pelaporan.

Kode: `src/cvselect.py` (lipatan, probabilitas out-of-fold, ringkasan CV), `src/ensemble.py`, `src/inference.py`, `app/app.py`, dan bagian 9 sampai 10 notebook. Untuk menjaga bahwa bobot dan meta-classifier tidak melihat lipatan uji, `tests/test_cvselect.py` memeriksa indeks yang dipakai setiap pelatihan.

## Hasil

Angka berasal dari satu kali run notebook di Kaggle. CV = rata-rata ± simpangan baku macro-F1 di 5 lipatan luar (data train).

### Kondisi nyata: caption retrieval

| Varian | CV (dasar pemilihan) | F1 validasi | F1 test | Accuracy test |
|---|---|---|---|---|
| A_citra | 0,9239 ± 0,0073 | 0,8900 | 0,9011 | 0,9030 |
| B_teks | 0,8268 ± 0,0135 | – | 0,7836 | 0,7923 |
| C_soft_voting | 0,9218 ± 0,0081 | 0,8859 | 0,9050 | 0,9067 |
| **D_weighted_voting (terpilih)** | **0,9238 ± 0,0069** | 0,8902 | 0,9085 | 0,9113 |
| E_stacking | 0,9069 ± 0,0098 | 0,8718 | 0,8765 | 0,8792 |
| F_early_fusion | 0,9234 ± 0,0060 | 0,8876 | 0,9105 | 0,9131 |

Bobot citra D dari seluruh data train: **0,6** (teks 0,4). Peringkat CV: D, F, C, E. Peringkat test: F, D, C, E. Selisih F1 test antara metode terpilih dan terbaik di test: 0,0020.

### Batas atas: caption manusia

| Varian | CV | F1 test | Accuracy test |
|---|---|---|---|
| A_citra | 0,9239 ± 0,0073 | 0,9011 | 0,9030 |
| B_teks | 0,7911 ± 0,0073 | 0,7752 | 0,7850 |
| C_soft_voting | 0,9541 ± 0,0042 | 0,9389 | 0,9424 |
| D_weighted_voting | 0,9541 ± 0,0042 | 0,9389 | 0,9424 |
| E_stacking | 0,9509 ± 0,0046 | 0,9240 | 0,9268 |
| F_early_fusion | **0,9583 ± 0,0045** | 0,9465 | 0,9469 |

Bobot citra D pada kondisi ini: 0,5.

### Perubahan dari D terhadap A_citra (data test, caption retrieval)

D memperbaiki **21** citra yang salah pada model citra saja dan merusak **12** citra yang tadinya benar.

## Metode yang dideploy

`D_weighted_voting` (0,6 citra : 0,4 teks), dipilih dari CV. Pilihan tercatat di `models/final_config.json` pada kunci `method`. Aplikasi mendukung metode C, D, dan E; meta-classifier hanya disimpan bila stacking terpilih. Early fusion (F) belum didukung aplikasi.

### Model final: sebelum dan sesudah revisi

| | Sebelum | Sesudah |
|---|---|---|
| Augmentasi model citra | D_lengkap | tanpa augmentasi |
| Ensemble | E_stacking | D_weighted_voting (0,6 : 0,4) |
| F1 / accuracy test | 0,8939 / 0,8966 | 0,9085 / 0,9113 |
