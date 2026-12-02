# Folder models/

Folder ini berisi hasil latih untuk aplikasi Streamlit. Isinya **tidak di-commit** (lihat `.gitignore`), karena ukurannya besar dan berubah setiap kali model dilatih ulang.

## File yang dibutuhkan

| File | Isi |
|---|---|
| `final_image_head.joblib` | StandardScaler + Logistic Regression di atas fitur CNN |
| `final_text.joblib` | model teks (TF-IDF + classifier) untuk caption retrieval |
| `final_retrieval_bank.npz` | fitur citra train (float16) dan caption-nya |
| `final_meta.joblib` | meta-classifier; hanya ada jika metode terpilih adalah stacking |
| `final_config.json` | backbone, augmentasi model final, level preprocessing, metode ensemble, bobot, urutan kelas, versi library |

## Asal file

File dibuat oleh sel terakhir notebook ("Rekap Seluruh Skenario & Simpan Model untuk Streamlit"). Di Kaggle, lokasinya `workdir/hasil/models/`.

## Cara memakai

1. Unduh kelima file (atau empat file bila tidak memakai stacking) dari: **(isi tautan Release atau Drive di sini)**.
2. Letakkan di folder ini.
3. Jalankan `streamlit run app/app.py` dari root repo.

## Perhatian

- Versi `scikit-learn` dan `timm` saat menjalankan aplikasi sebaiknya sama dengan yang tercatat di `final_config.json`. File joblib bisa gagal dimuat atau memberi hasil berbeda pada versi lain.
- Pada pemakaian pertama, aplikasi mengunduh bobot backbone (puluhan sampai ratusan MB) ke folder `cache/`.
