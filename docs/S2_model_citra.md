# S2 – Perbandingan model citra

**Penanggung jawab:** Anggota B

**Pertanyaan:** arsitektur CNN mana yang paling cocok untuk citra satelit RSICD?

## Model yang dibandingkan

Semua model adalah CNN pretrained ImageNet dari library `timm`, dipakai sebagai feature extractor (bobot dibekukan, tanpa classifier bawaan).

| Model | Dimensi fitur | Parameter | Ukuran bobot |
|---|---|---|---|
| ResNet50 | 2048 | 23,5 juta | 102,5 MB |
| EfficientNet-B0 | 1280 | 4,0 juta | 21,4 MB |
| MobileNetV3-Large | 1280 | 4,2 juta | 22,1 MB |

Jumlah parameter dihitung tanpa lapisan classifier.

## Pengaturan yang dibuat sama

- **Tanpa augmentasi** (`A_tanpa_aug`) untuk ketiga model. Augmentasi terbaik S1 dipilih lewat ResNet50 saja, sehingga memakainya di sini berpotensi menguntungkan ResNet50.
- Classifier: StandardScaler + Logistic Regression (C = 0,5)
- Split resmi, seed 42

## Dasar pemilihan dan model final

- Model terbaik dipilih dari macro-F1 **validasi** (`best_variant('S2')`). Data test hanya untuk pelaporan, jadi urutan di tabel test boleh berbeda dari model yang dipilih.
- Setelah terpilih, model dilatih ulang dengan augmentasi terbaik dari S1 (`USE_BEST_AUG = True` di notebook) menjadi **model final** untuk S4, S5, dan aplikasi. Hasilnya dicatat terpisah sebagai skenario `S2_final`.

Kode: `src/imgmodel.py`, `src/imgproc.py`, dan bagian 6 notebook.

## Hasil (semua model tanpa augmentasi)

Angka berasal dari run notebook tim di Kaggle (GPU).

| Model | Accuracy test | Macro-F1 validasi (dasar pemilihan) | Macro-F1 test (pelaporan) | Waktu ekstraksi fitur (dtk) |
|---|---|---|---|---|
| ResNet50 | 0,8875 | 0,8648 | 0,8827 | 68 |
| EfficientNet-B0 | 0,8920 | 0,8764 | 0,8886 | 43 |
| MobileNetV3-Large | 0,9030 | 0,8900 | 0,9011 | 39 |

MobileNetV3-Large terbaik pada **validasi maupun test**, sehingga terpilih sebagai `BEST_IMG`. Waktu ekstraksi adalah jumlah untuk train, val, dan test tanpa augmentasi.

## Model final (dilatih ulang dengan augmentasi S1)

| | Macro-F1 validasi | Macro-F1 test |
|---|---|---|
| MobileNetV3-Large tanpa augmentasi (hasil S2) | 0,8900 | 0,9011 |
| MobileNetV3-Large + D_lengkap (model final) | 0,8817 | 0,8942 |
