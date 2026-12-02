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

## Interpretasi

- MobileNetV3-Large terbaik di validasi dan di test, jadi pilihan model tidak bertentangan dengan data test. Urutannya pada percobaan ini: MobileNetV3-Large, EfficientNet-B0, ResNet50.
- MobileNetV3-Large juga jauh lebih ringan: parameter sekitar 5,6 kali lebih sedikit (4,2 juta lawan 23,5 juta), bobot sekitar 4,6 kali lebih kecil, dan ekstraksi fitur lebih cepat. Untuk aplikasi Streamlit yang berjalan di CPU, ini keuntungan nyata.
- Tanpa augmentasi, ResNet50 paling rendah. Dengan augmentasi di S1 ia naik ke 0,8982, jadi ResNet50 mendapat keuntungan besar dari augmentasi.
- **Temuan penting:** melatih ulang MobileNetV3-Large dengan augmentasi D_lengkap (terbaik pada ResNet50 di S1) justru menurunkan macro-F1 sekitar 0,8 poin di validasi dan 0,7 poin di test. Augmentasi yang terbaik untuk satu model tidak otomatis cocok untuk model lain. Temuan ini mendukung keputusan membandingkan model tanpa augmentasi di S2.
- Selisih 0,7 sampai 0,8 poin kira-kira 8 sampai 9 citra pada 1.093 sampai 1.094 citra. Arahnya konsisten di dua split, tetapi besarnya kecil.

## Keputusan yang masih terbuka

Model final yang dipakai S4, S5, dan aplikasi saat ini adalah MobileNetV3-Large + D_lengkap (0,8942 di test). Skor ini lebih rendah dari versi tanpa augmentasi (0,9011) di validasi maupun test, dan menurut aturan memilih lewat validasi, versi tanpa augmentasi lebih layak. Opsi tim: setel `USE_BEST_AUG = False`, atau pilih augmentasi final lewat validasi. Mengubahnya berarti menjalankan ulang S4 bagian 2, S5, dan penyimpanan model.

## Keterbatasan

- Satu seed dan satu split, sehingga selisih kecil antar model tidak bisa dianggap signifikan.
- Backbone dibekukan. Fine-tuning belum diuji, padahal bisa mengubah urutan model.
- Waktu ekstraksi diukur di GPU Kaggle, bukan di CPU tempat aplikasi akan berjalan.
- Pada model final hanya satu jenis augmentasi (D_lengkap) yang dicoba; B_flip dan C_geometri belum diuji pada MobileNetV3-Large.
