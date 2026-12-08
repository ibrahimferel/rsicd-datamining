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

## Hasil

Angka berasal dari satu kali run notebook di Kaggle (GPU).

| Model | Teknik | F1 validasi | F1 test | Accuracy test |
|---|---|---|---|---|
| ResNet50 | freeze | 0,8648 | 0,8827 | 0,8875 |
| ResNet50 | parsial | 0,8895 | 0,8966 | 0,9039 |
| ResNet50 | penuh | 0,8869 | 0,9015 | 0,9076 |
| EfficientNet-B0 | freeze | 0,8764 | 0,8886 | 0,8920 |
| EfficientNet-B0 | parsial | 0,8914 | 0,8948 | 0,8975 |
| EfficientNet-B0 | penuh | 0,8862 | 0,9057 | 0,9085 |
| MobileNetV3-Large | freeze | 0,8900 | 0,9011 | 0,9030 |
| MobileNetV3-Large | parsial | **0,8959** | **0,9147** | 0,9177 |
| MobileNetV3-Large | penuh | 0,8856 | 0,8916 | 0,8966 |

Teknik terbaik rata-rata di validasi (tiga model): **parsial**. Pada ketiga model, parsial juga yang tertinggi di validasi.

### Peningkatan dibanding freeze (macro-F1)

| Model | Validasi: parsial | penuh | Test: parsial | penuh |
|---|---|---|---|---|
| ResNet50 | +0,0247 | +0,0221 | +0,0139 | +0,0188 |
| EfficientNet-B0 | +0,0150 | +0,0098 | +0,0062 | +0,0171 |
| MobileNetV3-Large | +0,0059 | −0,0044 | +0,0136 | −0,0095 |

### Rentang antar-model (F1 tertinggi dikurangi terendah di tiga model)

| | freeze | parsial | penuh |
|---|---|---|---|
| Validasi | 0,0252 | 0,0064 | 0,0013 |
| Test | 0,0184 | 0,0199 | 0,0141 |

### Biaya

| Model | Teknik | Parameter dilatih (juta) | Waktu latih (dtk) | VRAM puncak (MB) | Ukuran deploy (MB) |
|---|---|---|---|---|---|
| ResNet50 | freeze | 0,064 | 49 | – | 94,6 |
| ResNet50 | parsial | 15,03 | 110 | 1.133 | 94,6 |
| ResNet50 | penuh | 23,57 | 250 | 3.320 | 94,6 |
| EfficientNet-B0 | freeze | 0,040 | 25 | – | 16,3 |
| EfficientNet-B0 | parsial | 3,20 | 81 | 961 | 16,5 |
| EfficientNet-B0 | penuh | 4,05 | 168 | 2.990 | 16,5 |
| MobileNetV3-Large | freeze | 0,030 | 21 | – | 17,1 |
| MobileNetV3-Large | parsial | 3,45 | 72 | 706 | 17,2 |
| MobileNetV3-Large | penuh | 4,24 | 108 | 1.568 | 17,2 |

Waktu `freeze` hanya melatih Logistic Regression di atas fitur yang sudah dihitung. Waktu diukur di GPU Kaggle.

## Interpretasi

- **Fine-tuning membantu ResNet50 dan EfficientNet-B0** (sekitar +0,6 sampai +2,5 poin, di validasi dan test). Untuk **MobileNetV3-Large**, yang membantu hanya fine-tuning **parsial** (+0,6 poin di validasi dan +1,4 poin di test); fine-tuning **penuh** justru menurunkan (−0,4 di validasi dan −1,0 di test).
- **Parsial paling efisien.** Waktu latihnya sekitar 1,5 sampai 2,3 kali lebih singkat dari penuh, dengan VRAM sekitar sepertiga sampai separuhnya, dan hasilnya hampir sama atau lebih baik di validasi. Total waktu latih fine-tuning sekitar 2 sampai 7 kali `freeze`.
- **Selisih antar-model di validasi menyempit** dari 2,5 poin (freeze) menjadi 0,1 poin (penuh). Ini mendukung dugaan bahwa posisi ResNet50 yang rendah di S1 sebagian besar berasal dari fitur bawaan, bukan arsitekturnya. **Di test selisihnya tidak menyempit** (1,8 poin menjadi 1,4 sampai 2,0 poin), sehingga klaim ini hanya berlaku untuk validasi.
- MobileNetV3-Large dengan fine-tuning parsial adalah model citra tunggal terbaik di seluruh eksperimen (F1 test 0,9147), dengan ukuran bobot 17,2 MB.
- 1 poin F1 pada 1.093 citra test kira-kira 11 citra, sehingga selisih di bawah 1 poin tidak boleh dibaca sebagai perbedaan nyata.

## Kenapa pipeline utama tetap memakai backbone beku

S2 diperlakukan sebagai **analisis perbandingan teknik**; hasilnya dipakai sebagai rekomendasi pengembangan. Pipeline S3 sampai S5 dan aplikasi tetap memakai backbone beku karena:

- S5 memilih metode ensemble lewat CV bersarang, yang membutuhkan prediksi out-of-fold dari model citra. Dengan fine-tuning, itu berarti puluhan kali pelatihan ulang (sekitar 25 pelatihan model citra untuk 5 lipatan luar × (1 + 4 lipatan dalam)).
- Retrieval caption dan early fusion memakai embedding citra train. Pada model yang di-fine-tune dengan label train, embedding train bisa menjadi "terlalu bersih" dibanding val dan test (dugaan, belum diuji).

Alternatif yang sudah dicoba tanpa mengubah pipeline resmi: model parsial dipakai untuk probabilitas citra, sedangkan retrieval tetap dari backbone beku. Hasil dan batasannya ada di [S5_ensemble.md](S5_ensemble.md), bagian analisis tambahan.

## Keterbatasan

- Satu seed, satu split, satu resep fine-tuning (6 epoch, satu pasang learning rate). Hasil yang berbeda hampir pasti muncul pada seed lain.
- Fine-tuning memakai `A_tanpa_aug`; efek augmentasi online pada fine-tuning belum diuji.
- Waktu dan VRAM diukur sekali di GPU Kaggle, bukan di CPU tempat aplikasi berjalan.
- Backbone berbeda dalam arsitektur **dan** resep pretraining, sehingga keduanya tidak bisa dipisahkan dari data ini.
