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

## Interpretasi

- **Stacking terburuk di CV dan di test** (CV 0,9069; F1 test 0,8765), jadi stacking tidak cocok untuk data ini. Pemilihan lewat validasi saja tidak akan menunjukkan itu dengan stabil, karena validasi hanya sekitar 35 citra per kelas.
- **D, F, dan C setara secara statistik.** Selisih D dan F hanya 0,0004, jauh di bawah simpangan baku antar-lipatan (sekitar 0,006). D dipilih karena skor CV tertinggi, paling sederhana (satu bobot), dan ringan dideploy.
- **Dengan caption retrieval, ensemble hampir tidak menambah apa pun di CV** (D 0,9238 lawan citra saja 0,9239). Di test, D unggul sekitar 0,7 poin (21 citra diperbaiki, 12 dirusak). Dugaan: teks retrieval dibuat dari fitur citra yang sama sehingga hampir tidak membawa informasi baru; ini belum diuji.
- **Dengan caption manusia, ensemble jelas bermanfaat**: early fusion CV 0,9583, sekitar 3,4 poin di atas citra saja. Manfaat multimodal bergantung pada kualitas teks, jadi memperbaiki caption otomatis adalah pengembangan berikutnya.
- **Skor CV (sekitar 0,92) lebih tinggi dari validasi dan test (sekitar 0,90).** CV dipakai untuk membandingkan metode, bukan sebagai angka absolut.
- 1 poin F1 pada 1.093 citra test kira-kira 11 citra, sehingga selisih di bawah 1 poin belum cukup untuk menyatakan satu metode pasti lebih baik.

## Analisis tambahan (eksploratif): ensemble di atas fine-tuning parsial

Pertanyaan: apakah ensemble masih menambah jika model citra diganti MobileNetV3-Large hasil fine-tuning parsial (S2)? Susunannya:

- **Probabilitas citra:** MobileNetV3-Large fine-tuning parsial (`final_image_parsial.pt`, 17,2 MB).
- **Retrieval caption:** tetap dari MobileNetV3-Large **beku** (fiturnya dipakai mencari 3 citra train terdekat), jadi aplikasi membutuhkan dua set bobot MobileNetV3-Large.
- Probabilitas teks dari model teks yang sama; digabung dengan weighted voting.

| Konfigurasi | F1 validasi | F1 test | Accuracy test |
|---|---|---|---|
| Pipeline resmi (D, backbone beku) | 0,8902 | 0,9085 | 0,9113 |
| Parsial saja (w = 1,0) | 0,8959 | 0,9147 | 0,9177 |
| **Parsial + teks retrieval (w = 0,65)** | 0,9092 | **0,9216** | **0,9231** |

| w citra | 0,50 | 0,55 | 0,60 | 0,65 | 0,70 | 0,80 | 1,00 |
|---|---|---|---|---|---|---|---|
| F1 validasi | 0,8888 | 0,8986 | 0,9065 | 0,9092 | 0,9071 | 0,9025 | 0,8959 |
| F1 test | 0,9158 | 0,9192 | 0,9199 | 0,9216 | 0,9200 | 0,9162 | 0,9147 |

Terhadap pipeline resmi, 42 citra test diperbaiki dan 29 jadi salah (selisih bersih +13 dari 1.093 citra). Untuk w antara 0,55 dan 0,95, hasilnya selalu sama atau lebih baik dari parsial saja, jadi kenaikannya bukan lonjakan satu titik. Konfigurasi disimpan di `models/final_config_2a.json`; aplikasi memakainya lewat `RSICD_CONFIG=final_config_2a.json`.

**Batasan yang harus disebut bersama hasilnya:**

- Bobot w = 0,65 dipilih dari F1 **validasi**, bukan lewat CV bersarang, sehingga tidak setara dengan pemilihan metode di atas. Kenaikan di validasi sebagian adalah efek pemilihan; angka test lebih layak dijadikan acuan.
- Selisih +13 citra dari 71 citra yang berubah (42 lawan 29) belum signifikan secara statistik: uji tanda dua sisi p sekitar 0,15 (dihitung terpisah, tidak ada di notebook).
- Satu seed dan satu split, termasuk untuk fine-tuning.
- Retrieval memakai fitur beku, bukan fitur model parsial. Mengganti ke fitur parsial belum diuji dan berisiko: embedding train dari model yang dilatih dengan label train bisa menjadi terlalu bersih.
- Karena itu 2a diperlakukan sebagai **rekomendasi pengembangan**, bukan model final. Pemeriksaan lanjutan yang disarankan: latih ulang model parsial dengan beberapa seed.

## Keterbatasan

- Satu seed dan satu split. Belum ada pengulangan atau uji signifikansi.
- Teks pada kondisi nyata tidak independen dari citra (lihat S4).
- Pemilihan lewat CV hanya menilai pipeline backbone beku. Model fine-tuning belum masuk CV bersarang.
- `src/ensemble.combine` mendukung metode C, D, dan E; early fusion (F) belum didukung pipeline aplikasi.
- CV dilakukan pada data train saja; skornya lebih tinggi dari validasi dan test dan tidak boleh dilaporkan sebagai performa.
