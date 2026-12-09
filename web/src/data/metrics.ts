/** Angka nyata dari proyek (notebook utama, README, dan hasil revisi). */
export const DATASET = {
  images: 10921,
  classes: 31,
  captions: 54605,
  split: { train: 8734, val: 1094, test: 1093 },
  minClass: { n: 240, label: "church" },
  maxClass: { n: 661, label: "playfields" },
  captionLeakOwn: 84.3,
};

export const PIPELINES = [
  { name: "Sebelum revisi", detail: "Pipeline awal proyek", f1: 0.8939, acc: 0.8966, final: false },
  { name: "Resmi", detail: "Backbone beku + voting D", f1: 0.9085, acc: 0.9113, final: false },
  { name: "Final 2a", detail: "Citra parsial + retrieval beku + voting berbobot", f1: 0.9216, acc: 0.9231, final: true },
];

export const FINAL = { f1: 0.9216, acc: 0.9231, wImg: 0.65 };

export const CAUTIONS = [
  "Bobot citra 0,65 dipilih dari data validasi, bukan dari validasi silang.",
  "Evaluasi memakai satu seed dan satu pembagian data.",
  "Pada 1.093 citra uji, 42 citra membaik dan 29 memburuk (selisih bersih 13 citra). Uji tanda memberi p sekitar 0,15, jadi selisihnya belum signifikan.",
  "Retrieval caption memakai fitur backbone beku, dan belum diuji dengan fitur parsial.",
];
