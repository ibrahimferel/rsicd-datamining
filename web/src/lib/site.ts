export const SITE = {
  name: "TerraTutur",
  tagline: "Klasifikasi jenis lahan dari citra udara",
  description:
    "TerraTutur mengenali jenis lahan dari satu citra udara dan menampilkan deskripsi serupa dari data latih. Proyek akhir Data Mining ITS oleh Kelompok RARA.",
  repo: "https://github.com/ibrahimferel/rsicd-datamining",
  datasetRepo: "https://github.com/201528014227051/RSICD_optimal",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

export const NAV = [
  { href: "/#cara-kerja", label: "Cara Kerja" },
  { href: "/product", label: "Produk" },
  { href: "/rating", label: "Rating" },
  { href: "/blog", label: "Blog" },
];
