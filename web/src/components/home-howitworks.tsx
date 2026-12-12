import Image from "next/image";
import { TreeStructure } from "@phosphor-icons/react/dist/ssr";
import { Container, SectionHeading } from "./ui";
import { Reveal } from "./reveal";

const CARDS = [
  {
    title: "Jalur Citra",
    tag: "Computer Vision",
    tone: "text-accent",
    glow: "hover:ring-accent/50 hover:shadow-[0_0_0_4px_rgba(31,122,66,0.08),0_20px_40px_-20px_rgba(31,122,66,0.45)]",
    text: "MobileNetV3 dengan partial fine-tuning mengekstraksi fitur citra dan menghasilkan probabilitas untuk 31 jenis lahan.",
    img: "/photos/farmland.webp",
  },
  {
    title: "Jalur Teks",
    tag: "Natural Language Processing",
    tone: "text-sky",
    glow: "hover:ring-sky/50 hover:shadow-[0_0_0_4px_rgba(59,125,216,0.08),0_20px_40px_-20px_rgba(59,125,216,0.45)]",
    text: "Sistem mencari tiga citra paling mirip dari data training. Caption hasil retrieval kemudian diproses menggunakan TF-IDF dan Logistic Regression.",
    img: "/photos/ricefield.webp",
  },
  {
    title: "Weighted Voting",
    tag: "Ensemble",
    tone: "text-violet",
    glow: "hover:ring-violet/50 hover:shadow-[0_0_0_4px_rgba(122,92,214,0.08),0_20px_40px_-20px_rgba(122,92,214,0.45)]",
    text: "Probabilitas dari kedua jalur digabungkan dengan bobot 65% citra dan 35% teks untuk menghasilkan prediksi akhir.",
    img: "/photos/port.webp",
  },
];

export function HomeHowItWorks() {
  return (
    <section id="cara-kerja" className="scroll-mt-16 py-20">
      <Container>
        <Reveal>
          <SectionHeading
            title="Cara Kerja"
            icon={<TreeStructure size={26} weight="light" />}
            lead="Model citra dan teks menghasilkan prediksi secara terpisah, kemudian keduanya digabungkan melalui ensemble learning."
          />
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {CARDS.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              <article
                className={`group flex h-full flex-col rounded-[var(--radius-card)] bg-surface p-3 ring-1 ring-line transition-all duration-500 hover:-translate-y-1 ${c.glow}`}
              >
                <div className="flex-1 px-2 pt-2">
                  <h3 className="text-[1.25rem]">{c.title}</h3>
                  <p className={`mt-1.5 text-sm ${c.tone}`}>{c.tag}</p>
                  <p className="mt-3 text-[0.88rem] font-light leading-relaxed text-muted">{c.text}</p>
                </div>
                <div className="relative mt-5 aspect-[16/10] overflow-hidden rounded-[var(--radius-inner)]">
                  <Image src={c.img} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
