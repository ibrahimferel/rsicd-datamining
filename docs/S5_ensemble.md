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
