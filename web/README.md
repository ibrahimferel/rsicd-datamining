# TerraTutur (web)

Antarmuka Next.js untuk klasifikasi jenis lahan. Browser memanggil `/api/predict` di server Next.js, yang meneruskan ke API FastAPI di Modal dengan Bearer token. Token tidak pernah sampai ke browser.

## Menjalankan

```bash
cd web
npm install
cp .env.example .env.local   # isi MODAL_URL dan MODAL_TOKEN
npm run dev
```

Untuk mencoba tampilan tanpa API, isi `TERRATUTUR_MOCK=1` di `.env.local`. Respons akan bertanda `model_version: "mock"`.

## Variabel lingkungan

| Nama | Fungsi |
| --- | --- |
| `MODAL_URL` | Alamat dasar API Modal, tanpa `/predict` |
| `MODAL_TOKEN` | Bearer token, hanya di server |
| `TERRATUTUR_MOCK` | `1` untuk respons contoh |
| `RATE_LIMIT_PER_MIN` | Batas permintaan per IP per menit, bawaan 10 |
| `NEXT_PUBLIC_SITE_URL` | Alamat situs untuk metadata |

## Data contoh yang perlu diganti

- `src/data/members.json`: nama dan foto anggota
- `src/data/rating.json`: kutipan C1 dan C2, serta `formUrl`
- `src/data/demo.json`: contoh pada Home; jalankan `python scripts/make_demo.py` untuk mengisinya dengan hasil API sungguhan
- `src/lib/classes.ts`: terjemahan nama kelas, mohon diperiksa
- `content/blog/*.mdx`: tulisan blog (status Draf)

Elemen yang datanya masih contoh diberi catatan "Data contoh" di halaman.
