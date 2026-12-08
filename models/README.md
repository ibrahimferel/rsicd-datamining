# Folder models/

Folder ini berisi hasil latih untuk aplikasi Streamlit. Isinya **tidak di-commit** (lihat `.gitignore`), karena ukurannya besar dan berubah setiap kali model dilatih ulang.

## File yang dibutuhkan

| File | Isi |
|---|---|
| `final_image_head.joblib` | StandardScaler + Logistic Regression di atas fitur CNN |
| `final_text.joblib` | model teks (TF-IDF + classifier) untuk caption retrieval |
| `final_retrieval_bank.npz` | fitur citra train (float16) dan caption-nya |
| `final_meta.joblib` | meta-classifier; hanya ada jika metode terpilih adalah stacking |
| `final_config.json` | konfigurasi **resmi**: backbone, augmentasi, level preprocessing teks, metode ensemble (dipilih lewat CV), bobot, urutan kelas, versi library |

## File tambahan: konfigurasi 2a (eksploratif)

Hanya diperlukan bila aplikasi dijalankan dengan model citra hasil fine-tuning parsial. Konfigurasi resmi tidak membutuhkannya.

| File | Isi |
|---|---|
| `final_image_parsial.pt` | bobot MobileNetV3-Large hasil fine-tuning parsial (`state_dict`, sekitar 17 MB) |
| `final_config_2a.json` | konfigurasi alternatif: model citra parsial, retrieval dari backbone beku, `D_weighted_voting` dengan bobot yang dipilih dari validasi |

Konfigurasi 2a tetap membutuhkan `final_text.joblib` dan `final_retrieval_bank.npz`. Jalankan dengan:

```
RSICD_CONFIG=final_config_2a.json streamlit run app/app.py
```

Aplikasi akan memuat **dua** MobileNetV3-Large: yang parsial untuk probabilitas citra, dan yang beku untuk mengekstrak fitur retrieval. Hasil dan batasan 2a ada di [docs/S5_ensemble.md](../docs/S5_ensemble.md).

## Asal file

File dibuat oleh dua sel terakhir notebook ("Rekap Seluruh Skenario & Simpan Model untuk Streamlit" dan sel konfigurasi 2a). Di Kaggle, lokasinya `workdir/hasil/models/`. Bobot parsial berasal dari `workdir/cache/ft_weights/`; unduh `final_image_parsial.pt` dari `hasil/models/` sebelum sesi Kaggle ditutup.

## Cara memakai

1. Unduh kelima file resmi (atau empat file bila tidak memakai stacking), plus dua file 2a bila ingin mencobanya, dari: **(isi tautan Release atau Drive di sini)**.
2. Letakkan di folder ini.
3. Jalankan `streamlit run app/app.py` dari root repo.

## Perhatian

- Versi `scikit-learn` dan `timm` saat menjalankan aplikasi sebaiknya sama dengan yang tercatat di `final_config.json`. File joblib bisa gagal dimuat atau memberi hasil berbeda pada versi lain.
- Pada pemakaian pertama, aplikasi mengunduh bobot backbone beku (puluhan sampai ratusan MB) ke folder `cache/`. Bobot parsial tidak perlu mengunduh bobot ImageNet.
