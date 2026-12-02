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

## Interpretasi

- Semua varian dengan augmentasi lebih baik dari A_tanpa_aug, dengan kenaikan sekitar 1 sampai 1,5 poin macro-F1. D_lengkap paling tinggi.
- Selisih antara B, C, dan D kecil (sekitar 0,5 poin). Pada 1.093 citra test, 1 poin kira-kira 11 citra, sehingga selisih sekecil itu belum cukup untuk menyatakan satu varian pasti lebih baik.
- Augmentasi masuk akal untuk citra satelit karena citra dari atas tidak punya arah "atas" dan "bawah" yang tetap, jadi flip dan rotasi tidak mengubah jenis lahan.
- Kesimpulan ini hanya berlaku untuk ResNet50. Pada S2, augmentasi D_lengkap yang sama justru menurunkan macro-F1 MobileNetV3-Large (lihat [S2_model_citra.md](S2_model_citra.md)).

## Keterbatasan

- Satu seed dan satu kali split. Belum ada pengulangan untuk mengukur variasi hasil.
- Efek augmentasi hanya diukur pada satu backbone (ResNet50), jadi tidak bisa dianggap berlaku untuk model lain.
- Hanya 1 salinan augmentasi per citra dan dilakukan offline, bukan acak di setiap epoch.
- Backbone dibekukan, sehingga efek augmentasi pada fine-tuning penuh belum diuji.
