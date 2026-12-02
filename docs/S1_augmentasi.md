# S1 – Variasi preprocessing citra (augmentasi)

**Penanggung jawab:** Anggota A

**Pertanyaan:** apakah augmentasi citra membantu model mengenali jenis lahan?

## Varian yang diuji

| Varian | Perlakuan pada data train |
|---|---|
| A_tanpa_aug | citra asli saja (resize 224×224 + normalisasi ImageNet) |
| B_flip | asli + 1 salinan flip horizontal/vertikal |
| C_geometri | asli + 1 salinan flip + rotasi 90°/180°/270° + random resized crop |
| D_lengkap | asli + 1 salinan C + perubahan brightness dan contrast |

Augmentasi dilakukan **offline**: fitur CNN dihitung sekali untuk citra asli dan sekali untuk salinan teraugmentasi, lalu keduanya dipakai melatih classifier (ukuran train 8.734 menjadi 17.468). Data val dan test tidak diaugmentasi.

Kode: `src/imgproc.py` (`AUG_LEVELS`, `get_transform`) dan bagian 5 notebook.

## Pengaturan yang dibuat sama

- Backbone: ResNet50 pretrained ImageNet, bobot dibekukan (feature extractor)
- Classifier: StandardScaler + Logistic Regression (C = 0,5)
- Split resmi RSICD: train 8.734 / val 1.094 / test 1.093
- Seed 42

## Hasil (data test)

Angka berasal dari satu kali run notebook di Kaggle.

| Varian | Accuracy | Macro-F1 |
|---|---|---|
| A_tanpa_aug | 0,8875 | 0,8827 |
| B_flip | 0,8966 | 0,8929 |
| C_geometri | 0,8957 | 0,8926 |
| D_lengkap | 0,9012 | 0,8982 |

Varian terbaik dipilih dari macro-F1 **validasi** (`best_variant('S1')` di notebook); pada run ini hasilnya `D_lengkap`. Tabel validasi S1 tidak dicetak di notebook (tambahkan `summary('S1', 'val')` bila ingin menampilkannya). Data test hanya dipakai untuk pelaporan.
