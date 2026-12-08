# S1 – Variasi preprocessing citra (augmentasi)

**Penanggung jawab:** Anggota A

**Pertanyaan:** apakah augmentasi citra membantu **semua** backbone, atau hanya sebagian?

Revisi: sebelumnya augmentasi hanya diuji pada ResNet50, sehingga kesimpulannya bias ke satu model. Sekarang setiap augmentasi diuji pada tiga backbone.

## Varian yang diuji

Empat level augmentasi dikalikan tiga backbone: **12 varian**.

| Augmentasi | Perlakuan pada data train |
|---|---|
| A_tanpa_aug | citra asli saja (resize 224×224 + normalisasi ImageNet) |
| B_flip | asli + 1 salinan flip horizontal dan vertikal (masing-masing peluang 0,5) |
| C_geometri | asli + 1 salinan: random resized crop (skala 0,75 sampai 1) + rotasi 0/90/180/270° + flip |
| D_lengkap | asli + 1 salinan C + perubahan brightness dan contrast (±0,2) |

| Backbone | Dimensi fitur | Resep pretraining ImageNet-1k |
|---|---|---|
| ResNet50 | 2048 | "a1" (ResNet strikes back) |
| EfficientNet-B0 | 1280 | "ra" (RandAugment) |
| MobileNetV3-Large | 1280 | "ra" (RandAugment) |

Augmentasi dilakukan **offline**: fitur CNN dihitung sekali untuk citra asli dan sekali untuk salinan teraugmentasi, lalu keduanya dipakai melatih classifier (ukuran train 8.734 menjadi 17.468). Data val dan test tidak diaugmentasi.

Kode: `src/imgproc.py` (`AUG_LEVELS`, `get_transform`), `src/selection.py` (pemilihan varian dan efek augmentasi), dan bagian 5 notebook.

## Pengaturan yang dibuat sama

- Backbone dibekukan (feature extractor), classifier StandardScaler + Logistic Regression (C = 0,5)
- Split resmi RSICD: train 8.734 / val 1.094 / test 1.093
- Seed 42

## Dasar pemilihan

Varian terbaik dipilih dari macro-F1 **validasi** (`best_variant('S1')`). Data test hanya untuk pelaporan. Selisih peringkat 1 dan 2 dicetak di notebook supaya selisih yang kecil tidak dibaca sebagai perbedaan nyata.

## Hasil

Angka berasal dari satu kali run notebook di Kaggle (GPU).

| Varian | Macro-F1 validasi (dasar pemilihan) | Macro-F1 test | Accuracy test |
|---|---|---|---|
| ResNet50 · A_tanpa_aug | 0,8648 | 0,8827 | 0,8875 |
| ResNet50 · B_flip | 0,8633 | 0,8912 | 0,8957 |
| ResNet50 · C_geometri | 0,8670 | 0,8928 | 0,8966 |
| ResNet50 · D_lengkap | 0,8658 | 0,8933 | 0,8975 |
| EfficientNet-B0 · A_tanpa_aug | 0,8764 | 0,8886 | 0,8920 |
| EfficientNet-B0 · B_flip | 0,8706 | 0,8859 | 0,8902 |
| EfficientNet-B0 · C_geometri | 0,8683 | 0,8770 | 0,8801 |
| EfficientNet-B0 · D_lengkap | 0,8741 | 0,8810 | 0,8829 |
| MobileNetV3-Large · A_tanpa_aug | **0,8900** | 0,9011 | 0,9030 |
| MobileNetV3-Large · B_flip | 0,8827 | 0,9016 | 0,9039 |
| MobileNetV3-Large · C_geometri | 0,8825 | 0,8917 | 0,8966 |
| MobileNetV3-Large · D_lengkap | 0,8872 | 0,8874 | 0,8902 |

Varian terpilih: **MobileNetV3-Large tanpa augmentasi** (F1 validasi 0,8900, F1 test 0,9011). Selisih dengan peringkat 2 (MobileNetV3-Large · D_lengkap, 0,8872) hanya **0,0028**.

### Selisih macro-F1 terhadap A_tanpa_aug, per model

| Model | Validasi: B | C | D | Test: B | C | D |
|---|---|---|---|---|---|---|
| ResNet50 | −0,0015 | +0,0022 | +0,0010 | +0,0085 | +0,0101 | +0,0106 |
| EfficientNet-B0 | −0,0058 | −0,0081 | −0,0023 | −0,0027 | −0,0116 | −0,0076 |
| MobileNetV3-Large | −0,0073 | −0,0075 | −0,0028 | +0,0005 | −0,0094 | −0,0137 |

### Rata-rata di tiga model

| Augmentasi | F1 validasi | F1 test |
|---|---|---|
| A_tanpa_aug | 0,8771 | 0,8908 |
| B_flip | 0,8722 | 0,8929 |
| C_geometri | 0,8726 | 0,8872 |
| D_lengkap | 0,8757 | 0,8872 |

Augmentasi dengan rata-rata F1 validasi tertinggi di tiga model adalah **A_tanpa_aug**. Inilah yang dipakai S2 (`S2_AUG`), supaya augmentasi tidak dipilih berdasarkan satu model.

### Biaya (run ini)

| | Tanpa augmentasi | Dengan augmentasi |
|---|---|---|
| Waktu total (ResNet50 / EfficientNet-B0 / MobileNetV3-Large) | 49 / 25 / 21 dtk | 82 sampai 90 / 41 sampai 50 / 35 sampai 42 dtk |
| Cache fitur ResNet50 | 89,5 MB | 161 MB |

Augmentasi menambah waktu sekitar 1,6 sampai 2 kali dan ukuran cache fitur sekitar 1,8 kali.

## Interpretasi

- **Augmentasi tidak konsisten membantu.** Hanya ResNet50 yang naik, sekitar 0,9 sampai 1,1 poin di test, tetapi di validasi hampir tidak berubah (−0,15 sampai +0,22 poin). EfficientNet-B0 turun di validasi dan di test. MobileNetV3-Large turun di validasi, dan di test hanya B_flip yang setara (+0,05 poin) sementara C dan D turun.
- Kesimpulan lama ("semua augmentasi menaikkan F1 sekitar 1 sampai 1,5 poin") hanya benar untuk ResNet50 di data test. Mengujinya pada satu backbone memberi kesan yang tidak berlaku umum.
- **Model terbaik** dari sisi akurasi, waktu, dan penyimpanan adalah MobileNetV3-Large tanpa augmentasi. Augmentasi tidak menambah apa pun pada model ini, dan menambah waktu serta cache.
- Selisih peringkat 1 dan 2 hanya 0,0028. Dengan validasi sekitar 35 citra per kelas dan test 1.093 citra (1 poin sekitar 11 citra), peringkat 1 sampai 3 belum tentu berbeda bermakna. Pilihan tetap dibuat lewat validasi, sesuai aturan, bukan lewat test.
- Dugaan (belum diuji): ResNet50 mendapat manfaat karena fitur beku resep "a1" paling jauh dari domain citra satelit, sehingga variasi tambahan membantu classifier, sedangkan dua model lain dilatih dengan RandAugment dan sudah tahan terhadap variasi seperti itu.
- Augmentasi masuk akal untuk citra satelit karena citra dari atas tidak punya arah "atas" dan "bawah" yang tetap, tetapi hasil di atas menunjukkan bahwa manfaatnya bergantung pada model.

## Keterbatasan

- Satu seed dan satu kali split. Belum ada pengulangan untuk mengukur variasi hasil.
- Hanya 1 salinan augmentasi per citra dan dilakukan offline, bukan acak di setiap epoch.
- Backbone dibekukan. Efek augmentasi pada fine-tuning belum diuji: S2 memakai `A_tanpa_aug`, yaitu augmentasi terbaik rata-rata di S1.
- Selisih beberapa persepuluh poin tidak boleh dibaca sebagai perbedaan nyata.
