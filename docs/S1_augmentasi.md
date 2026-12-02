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
