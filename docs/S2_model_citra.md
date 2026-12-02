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
