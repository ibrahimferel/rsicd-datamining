/** Angka untuk komponen interaktif di blog. Semua diambil dari output notebook rsicd-data-mining.ipynb. */

export const MODELS = [
  { key: "resnet50", label: "ResNet50" },
  { key: "efficientnet_b0", label: "EfficientNet-B0" },
  { key: "mobilenetv3", label: "MobileNetV3" },
] as const;

export const AUGS = [
  { key: "A", label: "A · tanpa aug" },
  { key: "B", label: "B · flip" },
  { key: "C", label: "C · geometri" },
  { key: "D", label: "D · lengkap" },
] as const;

/** S1: Macro-F1 model × augmentasi. Baris = model, kolom = A, B, C, D. */
export const S1 = {
  val: [
    [0.8648, 0.8633, 0.867, 0.8658],
    [0.8764, 0.8706, 0.8683, 0.8741],
    [0.89, 0.8827, 0.8825, 0.8872],
  ],
  test: [
    [0.8827, 0.8912, 0.8928, 0.8933],
    [0.8886, 0.8859, 0.877, 0.881],
    [0.9011, 0.9016, 0.8917, 0.8874],
  ],
  chosen: [2, 0] as [number, number],
};

/** S2: Macro-F1 model × teknik, plus biaya. Kolom = freeze, parsial, penuh. */
export const S2 = {
  techniques: ["Freeze", "Parsial", "Penuh"],
  val: [
    [0.8648, 0.8895, 0.8869],
    [0.8764, 0.8914, 0.8862],
    [0.89, 0.8959, 0.8856],
  ],
  test: [
    [0.8827, 0.8966, 0.9015],
    [0.8886, 0.8948, 0.9057],
    [0.9011, 0.9147, 0.8916],
  ],
  time: [
    [49, 115, 256],
    [25, 85, 172],
    [21, 76, 112],
  ],
  vram: [
    [null, 1133, 3320],
    [null, 961, 2990],
    [null, 706, 1568],
  ] as (number | null)[][],
  chosen: [2, 1] as [number, number],
};

/** S3: tahapan praproses teks pada caption manusia (data uji). */
export const S3 = [
  {
    key: "A_asli",
    label: "A · asli",
    f1: 0.9503,
    vocab: 10041,
    tokens: 53.3,
    note: "Huruf kecil, tanda baca dibuang, lima caption digabung apa adanya.",
    example:
      "many planes are parked next to a long building in an airport many planes are parked next to a long building in an airport many planes are parked next to a long building in an airport …",
  },
  {
    key: "B_dedup",
    label: "B · dedup",
    f1: 0.9532,
    vocab: 9378,
    tokens: 22.3,
    note: "Caption kembar dalam satu citra cukup disimpan sekali.",
    example: "many planes are parked next to a long building in an airport",
  },
  {
    key: "C_stop_lemma",
    label: "C · stopword + lemma",
    f1: 0.9446,
    vocab: 7137,
    tokens: 10.8,
    note: "Kata umum seperti are dan in dibuang, kata jamak dikembalikan ke bentuk dasar.",
    example: "plane parked long building airport",
  },
  {
    key: "D_masking",
    label: "D · masking",
    f1: 0.7752,
    vocab: 5830,
    tokens: 10.8,
    note: "Nama kelas diganti masktoken, jadi model harus menebak dari kata lain.",
    example: "plane parked long building masktoken",
  },
];

/** S4 bagian 1: model teks (caption manusia, D_masking), data uji. */
export const S4_MODELS = [
  { label: "TF-IDF + NB", f1: 0.7466, time: 0.2 },
  { label: "TF-IDF + SVM", f1: 0.7727, time: 1.2 },
  { label: "TF-IDF + LR", f1: 0.7752, time: 9.9, chosen: true },
  { label: "BiLSTM", f1: 0.7184, time: 10.7 },
  { label: "DistilBERT", f1: 0.7359, time: 140 },
];

/** S4 bagian 2: sumber caption saat latih dan uji (TF-IDF + LR), data uji. */
export const S4_SOURCES = [
  { label: "manusia → manusia", f1: 0.7752, note: "Batas atas. Caption manusia tidak ada untuk citra baru." },
  { label: "manusia → retrieval", f1: 0.7744, note: "Model dilatih dengan caption asli, diuji dengan caption hasil retrieval." },
  { label: "retrieval → retrieval", f1: 0.7836, note: "Dipakai di produk. Latih dan uji sama-sama memakai caption retrieval.", chosen: true },
  { label: "manusia → BLIP", f1: 0.3011, note: "Caption BLIP terlalu umum untuk citra satelit." },
  { label: "BLIP → BLIP", f1: 0.6096, note: "Lebih baik setelah dilatih dengan caption BLIP, tapi tetap jauh di bawah retrieval." },
];

/** S5: hasil nested 5-fold CV di data latih, ditambah skor uji. */
export const S5 = {
  retrieval: [
    { key: "A_citra", label: "A · citra saja", mean: 0.9239, std: 0.0073, min: 0.9148, max: 0.9313, test: 0.9011, baseline: true },
    { key: "B_teks", label: "B · teks saja", mean: 0.8268, std: 0.0135, min: 0.8103, max: 0.8447, test: 0.7836, baseline: true },
    { key: "C_soft_voting", label: "C · soft voting", mean: 0.9218, std: 0.0081, min: 0.9084, max: 0.9297, test: 0.905 },
    { key: "D_weighted_voting", label: "D · weighted voting", mean: 0.9238, std: 0.0069, min: 0.9138, max: 0.9313, test: 0.9085, chosen: true },
    { key: "E_stacking", label: "E · stacking", mean: 0.9069, std: 0.0098, min: 0.892, max: 0.917, test: 0.8765 },
    { key: "F_early_fusion", label: "F · early fusion", mean: 0.9234, std: 0.006, min: 0.9135, max: 0.928, test: 0.9105 },
  ],
  manusia: [
    { key: "A_citra", label: "A · citra saja", mean: 0.9239, std: 0.0073, min: 0.9148, max: 0.9313, baseline: true },
    { key: "B_teks", label: "B · teks saja", mean: 0.7911, std: 0.0073, min: 0.7817, max: 0.7993, baseline: true },
    { key: "C_soft_voting", label: "C · soft voting", mean: 0.9541, std: 0.0042, min: 0.9494, max: 0.9606 },
    { key: "D_weighted_voting", label: "D · weighted voting", mean: 0.9541, std: 0.0042, min: 0.9494, max: 0.9606 },
    { key: "E_stacking", label: "E · stacking", mean: 0.9509, std: 0.0046, min: 0.9452, max: 0.9572 },
    { key: "F_early_fusion", label: "F · early fusion", mean: 0.9583, std: 0.0045, min: 0.9531, max: 0.9647, chosen: true },
  ],
};

/** Analisis bobot di atas MobileNetV3 parsial. w = bobot citra, sisanya teks. */
export const WEIGHTS = [
  [0, 0.7627, 0.7836],
  [0.05, 0.7711, 0.7941],
  [0.1, 0.778, 0.8016],
  [0.15, 0.7866, 0.8134],
  [0.2, 0.7965, 0.8311],
  [0.25, 0.8048, 0.842],
  [0.3, 0.8283, 0.8536],
  [0.35, 0.8364, 0.8582],
  [0.4, 0.8475, 0.8784],
  [0.45, 0.8671, 0.8949],
  [0.5, 0.8888, 0.9158],
  [0.55, 0.8986, 0.9192],
  [0.6, 0.9065, 0.9199],
  [0.65, 0.9092, 0.9216],
  [0.7, 0.9071, 0.92],
  [0.75, 0.9032, 0.9162],
  [0.8, 0.9025, 0.9162],
  [0.85, 0.9027, 0.9164],
  [0.9, 0.9034, 0.9154],
  [0.95, 0.9017, 0.9147],
  [1, 0.8959, 0.9147],
].map(([w, val, test]) => ({ w, val, test }));

export type Scenario = {
  code: string;
  title: string;
  track: "Jalur citra" | "Jalur teks" | "Gabungan";
  question: string;
  setup: string;
  variants: string[];
  results: { label: string; value: string; chosen?: boolean }[];
  decision: string;
  images: { src: string; alt: string }[];
  post: string;
};

/** Ringkasan tiap skenario untuk kartu geser. Semua angka dari notebook final. */
export const SCENARIOS: Scenario[] = [
  {
    code: "S1",
    title: "Augmentasi citra",
    track: "Jalur citra",
    question: "Apakah augmentasi pada citra latih meningkatkan akurasi model citra?",
    setup: "4 tingkat augmentasi × 3 backbone = 12 varian. Backbone dibekukan, fitur diklasifikasikan dengan Logistic Regression.",
    variants: ["ResNet50", "EfficientNet-B0", "MobileNetV3", "A tanpa aug", "B flip", "C geometri", "D lengkap"],
    results: [
      { label: "ResNet50, terbaik (D)", value: "0,8933" },
      { label: "EfficientNet-B0, A", value: "0,8886" },
      { label: "MobileNetV3, A", value: "0,9011", chosen: true },
      { label: "Rata-rata A pada 3 model (val)", value: "0,8771" },
    ],
    decision: "Augmentasi hanya meningkatkan ResNet50. Varian terpilih adalah MobileNetV3 tanpa augmentasi dengan F1 validasi 0,8900.",
    images: [
      { src: "/notebook/s1-hasil-augmentasi.webp", alt: "F1 uji, waktu, dan ukuran model untuk 12 varian" },
      { src: "/notebook/s1-tradeoff.webp", alt: "Trade-off F1 validasi dan waktu total setiap varian" },
      { src: "/notebook/s1-model-final.webp", alt: "Matriks kebingungan MobileNetV3 tanpa augmentasi" },
    ],
    post: "skenario-citra",
  },
  {
    code: "S2",
    title: "Teknik pelatihan backbone",
    track: "Jalur citra",
    question: "Apakah fine-tuning lebih baik daripada backbone yang dibekukan?",
    setup: "3 backbone × 3 teknik = 9 varian. Tanpa augmentasi, fine-tuning selama 6 epoch.",
    variants: ["Freeze", "Fine-tuning parsial", "Fine-tuning penuh"],
    results: [
      { label: "MobileNetV3 freeze", value: "0,9011" },
      { label: "MobileNetV3 parsial", value: "0,9147", chosen: true },
      { label: "MobileNetV3 penuh", value: "0,8916" },
      { label: "Waktu latih parsial dan penuh", value: "76 dan 112 dtk" },
    ],
    decision: "Fine-tuning parsial memperoleh skor validasi tertinggi pada ketiga backbone. MobileNetV3 parsial digunakan sebagai model citra.",
    images: [{ src: "/notebook/s2-hasil-fine-tuning.webp", alt: "F1 uji, kurva belajar, dan trade-off waktu setiap teknik" }],
    post: "skenario-citra",
  },
  {
    code: "S3",
    title: "Praproses teks",
    track: "Jalur teks",
    question: "Bagaimana caption sebaiknya dibersihkan, dan bagaimana pengaruh masking nama kelas?",
    setup: "TF-IDF unigram dan bigram dengan Logistic Regression. Satu citra diperlakukan sebagai satu dokumen.",
    variants: ["A asli", "B dedup", "C stopword + lemma", "D masking"],
    results: [
      { label: "A asli", value: "0,9503" },
      { label: "B dedup", value: "0,9532" },
      { label: "C stopword + lemma", value: "0,9446" },
      { label: "D masking", value: "0,7752", chosen: true },
    ],
    decision: "Varian D dengan masking digunakan walaupun skornya lebih rendah, agar model tidak bergantung pada nama kelas di caption.",
    images: [
      { src: "/notebook/s3-preprocessing-teks.webp", alt: "Skor dan ukuran kosakata setiap tahap praproses" },
      { src: "/notebook/wordcloud-kelas.webp", alt: "Word cloud caption untuk beberapa kelas" },
    ],
    post: "skenario-teks",
  },
  {
    code: "S4",
    title: "Model teks dan sumber caption",
    track: "Jalur teks",
    question: "Model teks apa yang digunakan, dan dari mana caption untuk citra baru diperoleh?",
    setup: "Bagian 1 membandingkan 5 model teks. Bagian 2 membandingkan caption manusia, retrieval, dan BLIP.",
    variants: ["TF-IDF + NB", "TF-IDF + SVM", "TF-IDF + LR", "BiLSTM", "DistilBERT", "Retrieval", "BLIP"],
    results: [
      { label: "TF-IDF + LR", value: "0,7752", chosen: true },
      { label: "DistilBERT", value: "0,7359" },
      { label: "Caption retrieval", value: "0,7836", chosen: true },
      { label: "Caption BLIP", value: "0,6096" },
    ],
    decision: "TF-IDF + LR dengan caption retrieval digunakan, sehingga pengguna cukup mengunggah citra tanpa menulis deskripsi.",
    images: [
      { src: "/notebook/s4-model-teks.webp", alt: "Perbandingan lima model teks" },
      { src: "/notebook/s4-retrieval-vs-manusia.webp", alt: "Perbandingan sumber caption saat latih dan uji" },
    ],
    post: "skenario-teks",
  },
  {
    code: "S5",
    title: "Ensemble citra dan teks",
    track: "Gabungan",
    question: "Metode ensemble apa yang paling tepat untuk menggabungkan model citra dan model teks?",
    setup: "Soft voting, weighted voting, stacking, dan early fusion dipilih dengan nested 5-fold CV pada data latih.",
    variants: ["Soft voting", "Weighted voting", "Stacking", "Early fusion"],
    results: [
      { label: "Weighted voting, CV", value: "0,9238", chosen: true },
      { label: "Early fusion, CV", value: "0,9234" },
      { label: "Stacking, CV", value: "0,9069" },
      { label: "Model final, data uji", value: "0,9216", chosen: true },
    ],
    decision: "Weighted voting terpilih dan diterapkan pada MobileNetV3 parsial dengan bobot citra 0,65.",
    images: [
      { src: "/notebook/s5-cv-ensemble.webp", alt: "Skor setiap lipatan CV untuk setiap metode" },
      { src: "/notebook/s5-ringkasan.webp", alt: "F1 uji setiap metode dan pencarian bobot" },
      { src: "/notebook/s5-pemilihan-ensemble.webp", alt: "Selisih F1 per kelas antara weighted voting dan model citra saja" },
    ],
    post: "pemilihan-ensemble",
  },
];
