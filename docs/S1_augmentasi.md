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
