# S2 – Freeze vs fine-tuning

**Penanggung jawab:** Anggota B

**Pertanyaan:** seberapa besar fine-tuning memperbaiki model dibanding backbone beku, dan apakah selisih antar-model di S1 hanya cerminan kualitas bobot bawaan?

Revisi: sebelumnya S2 membandingkan tiga CNN beku. Sekarang tiap CNN dibandingkan dalam tiga teknik. Latar belakangnya: ketiga backbone sama-sama pretrained ImageNet-1k, tetapi dilatih dengan resep berbeda (ResNet50 resep "a1", EfficientNet-B0 dan MobileNetV3-Large resep "ra" dengan RandAugment). Urutan model di S1 belum tentu mencerminkan arsitektur: sebagian bisa hanya karena fitur bawaan satu model kebetulan lebih cocok untuk citra satelit.

## Model dan teknik

| Model | Parameter | Ukuran bobot untuk deploy |
|---|---|---|
| ResNet50 | 23,5 juta | 94,6 MB |
| EfficientNet-B0 | 4,0 juta | 16,3 MB |
| MobileNetV3-Large | 4,2 juta | 17,1 MB |

| Teknik | Perlakuan |
|---|---|
| `freeze` | backbone beku, Logistic Regression di atas fitur (sama dengan hasil S1, dipakai ulang) |
| `parsial` | dua stage terakhir (ResNet50: `layer4`) dan head dilatih, layer awal tetap beku |
| `penuh` | seluruh layer ikut dilatih |

Kode: `src/finetune.py` (`partial_prefixes`, `set_trainable`, `finetune`, `load_finetuned`) dan bagian 6 notebook. Jumlah parameter yang dilatih diuji sama dengan angka di notebook (`tests/test_finetune.py`).

## Pengaturan yang dibuat sama

- Augmentasi `S2_AUG` = augmentasi dengan rata-rata F1 validasi tertinggi di tiga model pada S1, yaitu **A_tanpa_aug**. Tidak dipilih dari satu model.
- Split resmi dan seed 42.
- Resep fine-tuning: AdamW (lr backbone 1e-4, lr head 1e-3, weight decay 1e-4), jadwal one-cycle, 6 epoch, batch 64, mixed precision. **Model akhir = epoch terakhir**; validasi hanya dipantau tiap epoch dan tidak dipakai memilih epoch.
- Dengan `A_tanpa_aug`, praproses citra sama di semua teknik (resize 224 + normalisasi ImageNet). Bedanya teknis saja: `freeze` memakai fitur yang dihitung sekali (offline), sedangkan fine-tuning memuat citra tiap epoch.
- BatchNorm pada layer yang beku tetap dalam mode eval agar statistiknya tidak berubah.
