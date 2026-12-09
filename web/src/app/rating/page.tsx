import type { Metadata } from "next";
import data from "@/data/rating.json";
import { QuoteCard } from "@/components/quote";
import { Container, SectionHeading, DummyNote, ButtonLink } from "@/components/ui";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "Rating",
  description: "Penilaian dari mahasiswa PWK dan mahasiswa kampus lain yang mencoba TerraTutur.",
};

export default function RatingPage() {
  const [first, ...rest] = data.pwk;
  return (
    <Container className="pt-32 pb-24">
      <header className="max-w-2xl">
        <h1 className="text-4xl md:text-6xl">Kata mereka yang mencoba</h1>
        <p className="mt-5 text-lg text-muted">
          Ulasan dari mahasiswa Perencanaan Wilayah dan Kota, pengguna yang paling dekat dengan masalahnya, lalu dari kampus lain.
        </p>
      </header>

      {data.dummy && (
        <div className="mt-8 max-w-2xl">
          <DummyNote>Semua kutipan dan nama di halaman ini masih contoh. Ganti di src/data/rating.json setelah ulasan asli terkumpul dan penilai memberi izin.</DummyNote>
        </div>
      )}

      <section className="mt-16" aria-labelledby="pwk">
        <h2 id="pwk" className="mb-6 text-2xl">Mahasiswa PWK</h2>
        <div className="grid gap-5 md:grid-cols-3">
          <Reveal className="md:col-span-2 md:row-span-2">
            <QuoteCard q={first} large />
          </Reveal>
          {rest.map((q, i) => (
            <Reveal key={q.id} delay={(i + 1) * 0.06}>
              <QuoteCard q={q} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mt-20" aria-labelledby="lain">
        <h2 id="lain" className="mb-6 text-2xl">Mahasiswa kampus lain</h2>
        <div className="columns-1 gap-5 md:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid">
          {data.lainnya.map((q) => (
            <QuoteCard key={q.id} q={q} />
          ))}
        </div>
      </section>

      <section className="mt-20 flex flex-col items-start justify-between gap-5 rounded-[var(--radius-card)] bg-surface-2 p-8 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl">Sudah mencoba?</h2>
          <p className="mt-1 text-muted">Ceritakan pengalaman Anda, termasuk yang kurang.</p>
        </div>
        <ButtonLink href={data.formUrl || "/product"}>{data.formUrl ? "Isi formulir" : "Coba produk dulu"}</ButtonLink>
      </section>
    </Container>
  );
}
