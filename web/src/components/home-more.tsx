import Image from "next/image";
import { Container, SectionHeading, DummyNote } from "./ui";
import { Reveal } from "./reveal";
import { TOOL_ROWS } from "@/data/tools";
import members from "@/data/members.json";

const CASES = [
  {
    title: "Perencanaan wilayah",
    text: "Memilah petak lahan dari citra sebelum survei lapangan, supaya waktu survei dipakai di tempat yang perlu.",
    img: "denseresidential",
    span: "md:col-span-3 md:row-span-2",
  },
  {
    title: "Pemantauan perubahan lahan",
    text: "Membandingkan jenis lahan pada dua waktu untuk melihat area yang berubah.",
    img: "farmland",
    span: "md:col-span-3",
  },
  {
    title: "Pendataan awal",
    text: "Memberi label sementara pada tumpukan citra yang belum diberi label.",
    img: "industrial",
    span: "md:col-span-3",
  },
];

export function HomeUseCases() {
  return (
    <section className="bg-surface-2 py-24 md:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            title="Untuk apa hasilnya dipakai"
            lead="Model ini membantu memilah awal. Keputusan akhir tetap perlu pemeriksaan manusia."
          />
        </Reveal>
        <div className="mt-14 grid gap-5 md:grid-cols-6">
          {CASES.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08} className={c.span}>
              <article className="group relative flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-ink p-7 text-white">
                <Image
                  src={`/classes/${c.img}.webp`}
                  alt=""
                  fill
                  sizes="(min-width:768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-heavy group-hover:scale-105"
                />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent" />
                <div className="relative">
                  <h3 className="text-2xl text-white">{c.title}</h3>
                  <p className="mt-2 max-w-sm text-white/80">{c.text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

const ROW_TITLES = ["Model dan data", "Pelatihan dan layanan", "Antarmuka dan kerja tim"];

export function HomeTools() {
  return (
    <section className="py-24 md:py-32">
      <Container>
        <Reveal>
          <SectionHeading title="Dibangun dengan" lead="Alat yang dipakai dari pelatihan sampai halaman ini." />
        </Reveal>
        <div className="mt-14 space-y-10">
          {TOOL_ROWS.map((row, ri) => (
            <div key={ri}>
              <p className="mb-4 text-sm font-semibold text-muted">{ROW_TITLES[ri]}</p>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {row.map((t) => (
                  <li key={t.name} className="rounded-[var(--radius-inner)] bg-surface p-5 ring-1 ring-line">
                    <div className="flex items-center gap-3">
                      {t.path ? (
                        <svg viewBox="0 0 24 24" className="size-6 shrink-0 fill-ink" aria-hidden>
                          <path d={t.path} />
                        </svg>
                      ) : (
                        <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-md bg-accent-soft text-[0.7rem] font-bold text-accent-strong">
                          {t.name.slice(0, 2)}
                        </span>
                      )}
                      <p className="font-display text-lg font-bold">{t.name}</p>
                    </div>
                    <p className="mt-2 text-sm text-muted">{t.role}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function HomeTeam() {
  return (
    <section className="bg-surface-2 py-24 md:py-32">
      <Container>
        <Reveal>
          <SectionHeading title="Kelompok RARA" lead="Lima anggota, masing-masing memegang satu skenario percobaan." />
        </Reveal>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {members.members.map((m, i) => (
            <Reveal key={m.id} delay={i * 0.06}>
              <article className="overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-line">
                <div className="relative aspect-[4/5] bg-surface-2">
                  <Image src={m.photo} alt={`Foto ${m.name}`} fill sizes="(min-width:1024px) 20vw, 50vw" className="object-cover" />
                </div>
                <div className="p-5">
                  <p className="font-display text-lg font-bold leading-tight">{m.name}</p>
                  <p className="mt-0.5 text-sm font-semibold text-accent-strong">{m.role}</p>
                  <p className="mt-2 text-sm text-muted">{m.work}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        {members.dummy && (
          <div className="mt-6 max-w-2xl">
            <DummyNote>Nama dan foto anggota masih contoh. Ganti di src/data/members.json.</DummyNote>
          </div>
        )}
      </Container>
    </section>
  );
}
