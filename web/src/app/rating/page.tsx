import type { Metadata } from "next";
import { ListBullets, MapTrifold, Scan, Star } from "@phosphor-icons/react/dist/ssr";
import reviews from "@/data/rating.json";
import { VideoTestimonial } from "@/components/quote";
import { Container, ButtonLink } from "@/components/ui";
import { Reveal } from "@/components/reveal";

const description =
  "Rangkuman wawancara dengan mahasiswa Perencanaan Wilayah dan Kota setelah mencoba TerraTutur dalam mengklasifikasikan jenis lahan melalui citra udara.";

export const metadata: Metadata = { title: "Rating", description };

const suggestions = [
  {
    icon: ListBullets,
    title: "Penyajian informasi",
    text: "Hasil klasifikasi yang lebih sederhana dan mudah dipahami.",
  },
  {
    icon: MapTrifold,
    title: "Visualisasi dan ekspor",
    text: "Visualisasi peta penggunaan lahan dan fitur unduh hasil analisis.",
  },
  {
    icon: Scan,
    title: "Cakupan klasifikasi",
    text: "Kategori lahan yang lebih rinci dan pemrosesan citra wilayah yang lebih luas.",
  },
];

export default function RatingPage() {
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;

  return (
    <div className="-mb-24 bg-[#F8FAF7] text-[#1F503C]">
      <Container>
        <header className="relative isolate flex flex-col gap-6 overflow-hidden pt-32 pb-10 lg:flex-row lg:items-end lg:justify-between">
          <svg
            aria-hidden="true"
            viewBox="0 0 600 420"
            className="pointer-events-none absolute top-0 right-0 -z-10 h-full w-auto text-[#1F503C]/10 [mask-image:linear-gradient(to_left,black,transparent)]"
            fill="none"
            stroke="currentColor"
          >
            {Array.from({ length: 18 }, (_, i) => (
              <path
                key={i}
                transform={`translate(430 170) scale(${0.3 + i * 0.13})`}
                vectorEffect="non-scaling-stroke"
                d="M-140 10C-145-80-50-45-15-110S160-130 135-35S55 15 42 90S-135 100-140 10Z"
              />
            ))}
          </svg>
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-6xl">Kata mereka yang mencoba</h1>
            <p className="mt-5 text-lg text-[#34423A]">{description}</p>
          </div>
          {reviews.length > 0 && (
            <div className="flex shrink-0 items-center gap-3 lg:flex-col lg:items-start lg:gap-1 lg:border-l lg:border-[#1F503C]/30 lg:px-7">
              <div className="flex items-center gap-2 font-display text-3xl font-semibold lg:text-5xl">
                <Star weight="fill" className="size-[0.8em] text-[#C88B31]" aria-hidden="true" />
                <span>{average.toFixed(1)}<span className="text-xl">/5</span></span>
              </div>
              <p className="text-sm font-medium text-[#64736A]">dari {reviews.length} narasumber</p>
            </div>
          )}
        </header>

        <section aria-label="Video wawancara mahasiswa" className="grid gap-6 lg:auto-rows-fr">
          {reviews.map((review) => (
            <Reveal key={review.id}>
              <VideoTestimonial review={review} />
            </Reveal>
          ))}
        </section>

        <section className="mt-12" aria-labelledby="masukan">
          <h2 id="masukan" className="text-2xl md:text-3xl">Masukan untuk TerraTutur</h2>
          <p className="mt-2 text-[#64736A]">Tiga usulan pengembangan dari narasumber.</p>
          <ul className="mt-6 grid gap-5 lg:grid-cols-3">
            {suggestions.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-[var(--radius-card)] bg-white p-6 inset-ring inset-ring-[#DCE8DD] shadow-[0_4px_16px_rgba(31,80,60,0.06)] transition-[translate,box-shadow] duration-[250ms] ease-out hover:shadow-[0_6px_20px_rgba(31,80,60,0.09)] motion-safe:hover:-translate-y-[2px]">
                <Icon size={32} className="rounded-md bg-[#EDF4EE] ring-4 ring-[#EDF4EE]" aria-hidden="true" />
                <h3 className="mt-4 text-xl font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-[#34423A]">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <Reveal>
          <section className="mt-12 flex flex-col items-start justify-between gap-5 rounded-[var(--radius-card)] bg-[#1F503C] p-7 text-white md:flex-row md:items-center md:p-10">
            <h2 className="text-2xl md:text-3xl">Ingin mencoba TerraTutur?</h2>
            <ButtonLink href="/product" variant="soft" className="bg-white! text-[#1F503C]! hover:bg-[#EDF4EE]! focus-visible:outline-white">
              Coba produk <span aria-hidden="true">→</span>
            </ButtonLink>
          </section>
        </Reveal>
      </Container>
      {/* Fill the global footer’s mt-24 gap with the fade instead of adding extra space. */}
      <div aria-hidden="true" className="h-24 bg-linear-to-b from-[#F8FAF7] to-white" />
    </div>
  );
}
