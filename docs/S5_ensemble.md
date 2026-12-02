# S5 – Ensemble learning (skenario wajib)

**Penanggung jawab:** Anggota E

**Pertanyaan:** apakah menggabungkan model citra dan model teks lebih baik daripada satu modalitas saja?

## Varian

| Varian | Cara penggabungan |
|---|---|
| A_citra | model citra final (pemenang S2 + augmentasi terbaik S1) saja (baseline) |
| B_teks | model teks dari S4 saja (baseline) |
| C_soft_voting | rata-rata probabilitas citra dan teks (0,5 : 0,5) |
| D_weighted_voting | bobot citra:teks dicari pada data **validasi** |
| E_stacking | meta-classifier Logistic Regression dari probabilitas citra dan teks, dilatih pada data **validasi** |
| F_early_fusion | fitur CNN + fitur teks (TF-IDF lalu SVD 256 dimensi) digabung, lalu satu classifier |

## Dua kondisi

1. **`S5`**: teks dari caption otomatis (retrieval). Ini kondisi nyata di aplikasi.
2. **`S5_caption_manusia`**: teks dari caption manusia. Hanya pembanding (batas atas), karena caption seperti ini tidak tersedia saat aplikasi dipakai.

Semua varian dievaluasi pada data test yang sama. Bobot dan meta-classifier hanya memakai data validasi.

## Metode yang dideploy

Metode dipilih dari macro-F1 validasi di antara C, D, dan E (F tidak termasuk kandidat deploy). Pilihan terakhir tercatat di `models/final_config.json` pada kunci `method`.

Kode: `src/ensemble.py`, `src/inference.py`, `app/app.py`, dan bagian 9 sampai 10 notebook.

## Hasil (macro-F1 dan accuracy, data test)

Angka berasal dari satu kali run notebook di Kaggle.

| Varian | Caption retrieval (kondisi nyata) | Caption manusia (batas atas) |
|---|---|---|
| A_citra | 0,8942 (acc 0,8975) | 0,8942 (acc 0,8975) |
| B_teks | 0,7836 (acc 0,7923) | 0,7752 (acc 0,7850) |
| C_soft_voting | 0,9026 (acc 0,9048) | 0,9278 (acc 0,9305) |
| D_weighted_voting | 0,9005 (acc 0,9048), bobot citra 0,55 | 0,9278 (acc 0,9305), bobot citra 0,5 |
| E_stacking | 0,8939 (acc 0,8966) | 0,9333 (acc 0,9369) |
| F_early_fusion | 0,9105 (acc 0,9131) | 0,9465 (acc 0,9469) |

Baris A_citra adalah model citra final: MobileNetV3-Large (terpilih lewat validasi di S2) yang dilatih ulang dengan augmentasi D_lengkap, macro-F1 test 0,8942.

## Interpretasi

- **Kondisi nyata (retrieval):** soft voting menaikkan macro-F1 sekitar 0,8 poin dari citra saja, weighted voting sekitar 0,6 poin, dan stacking tidak menambah apa pun (0,8939 lawan 0,8942). Early fusion naik sekitar 1,6 poin, tetapi tidak termasuk kandidat deploy.
- **Caption manusia:** keuntungan jauh lebih besar (3,4 sampai 5,2 poin). Ini hanya batas atas, karena di aplikasi teks tidak berasal dari manusia.
- Selisih antara ensemble dan citra saja pada kondisi nyata kecil. Caption retrieval dibuat dari fitur citra yang sama, sehingga teks hampir tidak membawa informasi baru di luar citra. Ini penjelasan yang paling masuk akal untuk keuntungan yang kecil, tetapi belum diuji langsung.
- Dengan 1.093 citra test, 1 poin sama dengan sekitar 11 citra. Selisih 0,6 sampai 0,8 poin belum cukup untuk menyatakan ensemble pasti lebih baik.
- Baseline A_citra memakai augmentasi yang ternyata menurunkan MobileNetV3-Large (tanpa augmentasi 0,9011, lihat [S2](S2_model_citra.md)). Terhadap angka 0,9011 itu, soft voting (0,9026) hanya unggul 0,15 poin dan weighted voting (0,9005) sedikit di bawahnya; hanya early fusion (0,9105) yang masih unggul sekitar 0,9 poin. Ini perbandingan angka saja: ensemble belum dihitung ulang dengan model citra tanpa augmentasi.

## Keterbatasan

- Satu seed dan satu split. Belum ada pengulangan atau uji signifikansi.
- Stacking dilatih pada data validasi yang kecil (1.094 citra) untuk 31 kelas, sehingga meta-classifier mudah kurang stabil.
- Teks pada kondisi nyata tidak independen dari citra (lihat S4).
- Early fusion terbaik, tetapi belum didukung pipeline deploy saat ini.
- Ensemble belum diuji dengan model citra tanpa augmentasi (lihat interpretasi di atas).
