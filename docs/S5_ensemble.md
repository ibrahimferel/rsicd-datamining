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
