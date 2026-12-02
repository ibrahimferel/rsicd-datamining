# S3 – Variasi preprocessing teks (tahapan text mining)

**Penanggung jawab:** Anggota C

**Pertanyaan:** bagaimana tahapan text mining memengaruhi model teks, terutama terkait kebocoran label?

## Varian yang diuji

| Varian | Perlakuan |
|---|---|
| A_asli | lowercase + hapus tanda baca, lima caption digabung apa adanya |
| B_dedup | A + hapus caption duplikat per citra |
| C_stop_lemma | B + stopword removal + lemmatization |
| D_masking | C + masking nama kelas (misal `airport` menjadi `masktoken`) |

## Pengaturan yang dibuat sama

- Satu citra menjadi satu dokumen
- TF-IDF unigram + bigram (`min_df=2`, `sublinear_tf=True`)
- Classifier: Logistic Regression (C = 10)

Kode: `src/textproc.py` (`TEXT_LEVELS`, `preprocess`) dan bagian 7 notebook.

## Hasil (data test)

Angka berasal dari satu kali run notebook di Kaggle.

| Varian | Accuracy | Macro-F1 | Ukuran vocabulary | Dokumen train memuat nama kelas |
|---|---|---|---|---|
| A_asli | 0,9515 | 0,9503 | 10.041 | 93,0% |
| B_dedup | 0,9524 | 0,9532 | 9.378 | 93,0% |
| C_stop_lemma | 0,9442 | 0,9446 | 7.137 | 93,0% |
| D_masking | 0,7850 | 0,7752 | 5.830 | 0,0% |

## Interpretasi

- Varian A sampai C berskor sekitar 0,945 sampai 0,953, dan perbedaannya kecil. Deduplikasi dan stopword/lemmatization hampir tidak mengubah skor, tetapi mengecilkan vocabulary (10.041 menjadi 7.137 kata).
- Begitu nama kelas ditutup (D), macro-F1 turun sekitar 17 poin menjadi 0,775. Skor tinggi pada A sampai C terutama berasal dari kata nama kelas di dalam caption (kebocoran label), bukan dari konteks.
- Masking membuat model teks belajar dari konteks (misal *plane*, *runway*, *terminal* untuk airport). Itu lebih mendekati kondisi aplikasi, karena caption otomatis tidak boleh bergantung pada nama kelas.

## Keputusan

Untuk S4, S5, dan aplikasi dipakai **D_masking**. Varian ini dipilih karena alasan desain (mencegah kebocoran), bukan karena skor tertinggi.

## Keterbatasan

- Masking berbasis daftar kata kunci, sehingga kata umum seperti `center`, `square`, `station`, `park`, `port`, dan `commercial` ikut ditutup walaupun kadang bukan nama kelas.
- Tiga kelas residential memakai satu kata kunci yang sama (`residential`), jadi pembeda antara dense, medium, dan sparse hanya tersisa dari kata lain seperti *dense*, *sparse*, dan *many*.
- Daftar stopword sklearn juga membuang kata yang mungkin bermakna pada citra satelit, misalnya `around`, `next`, `beside`, `between`, `many`, `several`, `few`, dan angka.
- Lemmatizer WordNet menganggap semua kata sebagai kata benda. Jika korpus WordNet tidak bisa diunduh, notebook memakai aturan sederhana. Nama lemmatizer yang dipakai dicatat di `models/final_config.json`.
- Satu seed dan satu split.
