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

/** Skor beberapa konfigurasi pada data test yang sama (notebook rsicd-data-mining.ipynb). */
export const PIPELINES = [
  { name: "MobileNetV3 frozen", detail: "Image only, tanpa teks", f1: 0.9011, acc: 0.9030, final: false },
  { name: "Weighted voting, frozen backbone", detail: "MobileNetV3 frozen + retrieval caption", f1: 0.9085, acc: 0.9113, final: false },
  { name: "MobileNetV3 partial fine-tuning", detail: "Image only, tanpa teks", f1: 0.9147, acc: 0.9177, final: false },
  { name: "Model final", detail: "Partial fine-tuning + retrieval caption, weighted voting", f1: 0.9216, acc: 0.9231, final: true },
];

export const FINAL = { f1: 0.9216, acc: 0.9231, wImg: 0.65 };

export const CAUTIONS = [
  "Bobot citra 0,65 dipilih dari data validasi, bukan dari validasi silang.",
  "Evaluasi memakai satu seed dan satu pembagian data.",
  "Pada 1.093 citra uji, 42 citra membaik dan 29 memburuk (selisih bersih 13 citra). Uji tanda memberi p sekitar 0,15, jadi selisihnya belum signifikan.",
  "Retrieval caption memakai fitur backbone beku, dan belum diuji dengan fitur parsial.",
];
