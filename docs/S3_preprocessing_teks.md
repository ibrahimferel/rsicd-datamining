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
