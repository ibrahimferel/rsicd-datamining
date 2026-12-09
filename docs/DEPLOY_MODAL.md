# Menjalankan dan men-deploy API model (Modal)

Urutan kerja: jalankan lokal, uji kecocokan, baru deploy ke Modal. Semua perintah dari akar repo.

## 0. Persiapan

```
source .venv/bin/activate
pip install -r requirements.txt -r requirements-api.txt
```

Folder `models/` harus berisi file model (lihat `models/README.md`): `final_config.json`, `final_config_2a.json`, `final_image_parsial.pt`, `final_text.joblib`, `final_retrieval_bank.npz`, dan `final_image_head.joblib`.

## 1. API lokal

```
RSICD_CONFIG=final_config_2a.json uvicorn modal_app.local:app --port 8000
```

Di terminal lain:

```
curl http://127.0.0.1:8000/health
curl -X POST http://127.0.0.1:8000/predict -F "file=@contoh.jpg"
```

Dokumentasi interaktif otomatis ada di http://127.0.0.1:8000/docs. Frontend bisa dikembangkan terhadap alamat ini sebelum Modal siap.

## 2. Uji kecocokan dengan notebook (penting)

Dari output Kaggle, unduh dua berkas ke folder `parity/` di repo:
- `hasil/data_split.csv`
- `hasil/S5_tambahan/proba_parsial_retrieval_D_test.npy`

Dan siapkan citra RSICD (dari Kaggle Dataset yang dipakai notebook; ekstrak `RSICD_images.zip`) ke, misalnya, `parity/images/`.

```
python scripts/parity_check.py --mode local \
  --split-csv parity/data_split.csv \
  --ref parity/proba_parsial_retrieval_D_test.npy \
  --images parity/images
```

Hasil yang diharapkan: macro-F1 sekitar 0,9216, akurasi sekitar 0,9231, label sama dengan notebook pada hampir 100% citra, selisih probabilitas kecil (orde 1e-3 atau lebih kecil). Untuk uji cepat tambahkan `--limit 100`.

Bila angkanya berbeda jauh, jangan lanjut ke Modal: periksa versi library, WordNet (lemmatizer fallback bisa mengubah teks), dan urutan kelas.

## 3. Modal

Sekali saja:

```
python3 -m modal secret create rsicd-api-token API_TOKEN=<isi-token-acak-panjang>
```

Uji sementara (URL sementara, berhenti dengan Ctrl+C; build image pertama bisa beberapa menit):

```
python3 -m modal serve modal_app/serve.py
```

Deploy tetap:

```
python3 -m modal deploy modal_app/serve.py
```

URL endpoint tercetak di akhir perintah. Uji dengan:

```
curl "$URL/health"
curl -X POST "$URL/predict" -H "Authorization: Bearer $TOKEN" -F "file=@contoh.jpg"
python scripts/parity_check.py --mode api --url "$URL" --token "$TOKEN" \
  --split-csv parity/data_split.csv --ref parity/proba_parsial_retrieval_D_test.npy --images parity/images --limit 100
```

Pengaturan yang bisa diubah di `modal_app/serve.py`:
- `scaledown_window`: berapa detik container tetap hidup setelah permintaan terakhir. Lebih lama berarti cold start lebih jarang, tetapi sumber daya saat idle ikut ditagih.
- `max_containers`: batas jumlah container (pengaman biaya).
- `cpu` dan `memory`: sesuaikan setelah mengukur pemakaian nyata.

## 4. Berikutnya: frontend Next.js

Route handler server `/api/predict` meneruskan berkas ke `POST $MODAL_URL/predict` dengan header `Authorization: Bearer $MODAL_TOKEN`. Kedua nilai itu hanya ada di environment variable server (tanpa awalan `NEXT_PUBLIC_`).
