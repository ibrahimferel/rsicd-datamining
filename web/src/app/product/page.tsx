import type { Metadata } from "next";
import { Predictor } from "@/components/predictor";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Produk",
  description: "Unggah satu citra udara dan lihat jenis lahan yang diprediksi TerraTutur.",
};

export default function ProductPage() {
  return (
    <Container className="pt-32 pb-24">
      <header className="mb-10 max-w-2xl">
        <h1 className="text-4xl md:text-5xl">Klasifikasi jenis lahan</h1>
        <p className="mt-4 text-lg text-muted">Unggah satu citra udara. Hasil dan deskripsi serupa muncul dalam beberapa detik.</p>
      </header>
      <Predictor />
    </Container>
  );
}
