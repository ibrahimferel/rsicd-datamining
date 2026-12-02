# Ringkasan EDA

**Penanggung jawab:** Anggota C

Temuan dari bagian 3 notebook (EDA).

## Data dan label

- 10.921 citra, semuanya RGB berukuran 224×224, tanpa citra rusak atau duplikat, dan semuanya punya label.
- Notebook membaca 31 file kelas (publikasi RSICD menyebut 30). `playfields` kemungkinan duplikat dari `playground`; perlu diverifikasi.
- Split resmi per citra: train 8.734, val 1.094, test 1.093.
- Distribusi kelas tidak seimbang: paling sedikit 240 citra (church), paling banyak 661 (playfields), rasio sekitar 2,75. Proporsi kelas pada train, val, dan test mirip.

## Teks (caption)

- Total 54.605 kalimat (10.921 citra × 5 caption).
- Panjang caption rata-rata 11,5 kata (median 11, minimum 1, maksimum 35), distribusi miring ke kanan dengan puncak di sekitar 10 kata.
- Banyak caption yang kembar dalam satu citra. Jumlah caption unik per citra: 1 caption unik pada 4.853 citra (44,4%), 2 pada 1.667, 3 pada 2.182, 4 pada 1.495, dan 5 pada 724 (6,6%). Artinya sekitar 24.300 kalimat unik dari 54.605, dan lima caption tidak berarti lima sudut pandang berbeda.

## Kebocoran label

Sebanyak 84,3% citra memiliki caption yang memuat nama kelasnya sendiri. Jika tidak ditangani, model teks cukup mengenali kata itu. Penanganannya ada di S3 (masking nama kelas), lihat [S3_preprocessing_teks.md](S3_preprocessing_teks.md).

## Implikasi untuk eksperimen

- Gunakan macro-F1 selain accuracy karena kelas tidak seimbang.
- Deduplikasi caption per citra (S3 varian B) wajar dilakukan.
- Split sudah per citra, jadi tidak ada kebocoran antar split dari lima caption yang sama.
