import {
  siFastapi,
  siGithub,
  siKaggle,
  siModal,
  siNextdotjs,
  siPytorch,
  siPython,
  siScikitlearn,
  siTailwindcss,
} from "simple-icons";

type Tool = { name: string; role: string; path?: string };

export const TOOL_ROWS: Tool[][] = [
  [
    { name: "Python", role: "Bahasa utama untuk pelatihan dan inferensi.", path: siPython.path },
    { name: "PyTorch", role: "Menjalankan dan melatih MobileNetV3.", path: siPytorch.path },
    { name: "timm", role: "Menyediakan arsitektur dan bobot backbone citra." },
    { name: "scikit-learn", role: "TF-IDF, Logistic Regression, dan metrik evaluasi.", path: siScikitlearn.path },
    { name: "NLTK", role: "Lemmatization WordNet untuk teks caption." },
  ],
  [
    { name: "Kaggle", role: "Tempat pelatihan dengan GPU dan penyimpanan hasil.", path: siKaggle.path },
    { name: "FastAPI", role: "API klasifikasi dengan endpoint health dan predict.", path: siFastapi.path },
    { name: "Modal", role: "Menjalankan API model tanpa server khusus.", path: siModal.path },
  ],
  [
    { name: "Next.js", role: "Kerangka web dan proxy aman ke API.", path: siNextdotjs.path },
    { name: "Tailwind CSS", role: "Gaya antarmuka.", path: siTailwindcss.path },
    { name: "GitHub", role: "Kode, dokumentasi, dan riwayat kerja tim.", path: siGithub.path },
  ],
];
