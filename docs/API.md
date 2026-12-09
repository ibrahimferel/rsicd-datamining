# Kontrak API

Dipakai oleh frontend (Next.js) dan oleh skrip uji. Implementasinya ada di `modal_app/api.py`.

Basis URL: alamat endpoint Modal (atau `http://127.0.0.1:8000` saat dijalankan lokal).

## Autentikasi

`POST /predict` memerlukan header `Authorization: Bearer <token>`. Token disimpan sebagai Modal Secret (`rsicd-api-token`, variabel `API_TOKEN`) dan di environment variable server Next.js. Token tidak boleh ada di kode frontend yang dikirim ke browser. Saat dijalankan lokal tanpa `API_TOKEN`, autentikasi dimatikan. `GET /health` tidak memerlukan token.

## GET /health

```json
{"status": "ok", "model_version": "2a-2026-12", "method": "D_weighted_voting", "n_classes": 31, "image_model": "parsial"}
```

## POST /predict

Permintaan: `multipart/form-data` dengan satu field `file` berisi citra JPEG atau PNG (maksimal 5 MB, maksimal 25 juta piksel).

```
curl -X POST "$URL/predict" -H "Authorization: Bearer $TOKEN" -F "file=@contoh.jpg"
```

Respons 200:

```json
{
  "label": "airport",
  "confidence": 0.938,
  "top_k": [{"label": "airport", "prob": 0.938}, {"label": "square", "prob": 0.046}, {"label": "commercial", "prob": 0.006}],
  "image_model_top": [{"label": "airport", "prob": 0.97}, ...],
  "text_model_top": [{"label": "airport", "prob": 0.71}, ...],
  "captions": ["...", "...", "..."],
  "method": "D_weighted_voting",
  "w_img": 0.65,
  "model_version": "2a-2026-12",
  "latency_ms": 123.4
}
```

| Field | Arti |
|---|---|
| `label`, `confidence` | kelas dan probabilitas teratas dari hasil gabungan |
| `top_k` | tiga kelas teratas hasil gabungan (probabilitas dibulatkan 6 desimal) |
| `image_model_top` | tiga kelas teratas menurut model citra saja |
| `text_model_top` | tiga kelas teratas menurut model teks saja |
| `captions` | caption otomatis (retrieval dari citra train terdekat) yang dibaca model teks |
| `method`, `w_img` | metode ensemble dan bobot citra |
| `latency_ms` | waktu prediksi di server, tidak termasuk jaringan dan cold start |

Probabilitas bukan jaminan kebenaran: model hanya mengenal 31 kelas RSICD dan belum dikalibrasi.

## Kesalahan

Semua kesalahan berbentuk `{"detail": {"error": "<kode>", "message": "<penjelasan>"}}`.

| Status | `error` | Penyebab |
|---|---|---|
| 400 | `empty_file` | berkas kosong |
| 400 | `invalid_image` | berkas bukan citra yang valid |
| 401 | `unauthorized` | token tidak ada atau salah |
| 413 | `file_too_large` / `image_too_large` | berkas atau dimensi melebihi batas |
| 415 | `unsupported_format` | bukan JPEG atau PNG |
| 422 | (dari FastAPI) | field `file` tidak ada |
| 500 | | kesalahan di server; coba lagi, lalu periksa log Modal |

Catatan untuk frontend: permintaan pertama setelah idle bisa lama (cold start). Atur timeout klien cukup panjang (misalnya 60 detik) dan tampilkan status memuat.
