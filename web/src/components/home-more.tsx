import Image from "next/image";
import {
  Handshake, Plant, BookOpenText, GithubLogo, Warning, Scales, DiceFive, ArrowsSplit, Path, Wrench, UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { Container, SectionHeading, ButtonLink, DummyNote } from "./ui";
import { Reveal } from "./reveal";
import { TOOL_ROWS } from "@/data/tools";
import members from "@/data/members.json";
import { SITE } from "@/lib/site";

const USES = [
  {
    icon: <Plant size={22} weight="light" />, tone: "bg-accent-soft text-accent", glow: "hover:ring-accent/40",
    title: "Perencanaan Wilayah",
    text: "Memilah petak lahan dari citra sebelum survei lapangan, supaya waktu survei dipakai di tempat yang perlu.",
    cta: "Coba Produk", href: "/product",
  },
  {
    icon: <BookOpenText size={22} weight="light" />, tone: "bg-sky/10 text-sky", glow: "hover:ring-sky/40",
    title: "Bahan Belajar",
    text: "Menunjukkan bagaimana citra dan teks bisa digabung dalam satu model, lengkap dengan catatan tiap skenario.",
    cta: "Baca Catatan", href: "/blog",
  },
  {
    icon: <GithubLogo size={22} weight="light" />, tone: "bg-violet/10 text-violet", glow: "hover:ring-violet/40",
    title: "Pendataan Awal",
    text: "Memberi label sementara pada tumpukan citra yang belum berlabel. Kodenya terbuka untuk dipakai ulang.",
    cta: "Lihat Kode", href: SITE.repo,
  },
];

export function HomeUses() {
  return (
    <section className="bg-surface-2 py-24 md:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            title="Manfaat dan Penerapan"
            icon={<Handshake size={26} weight="light" />}
            lead="TerraTutur membantu memilah awal. Keputusan akhir tetap perlu pemeriksaan manusia."
          />
        </Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {USES.map((u, i) => (
            <Reveal key={u.title} delay={i * 0.08}>
              <article className={`flex h-full flex-col rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line transition-all duration-500 hover:-translate-y-1 hover:shadow-soft ${u.glow}`}>
                <span className={`flex size-10 items-center justify-center rounded-xl ${u.tone}`}>{u.icon}</span>
                <h3 className="mt-6 text-[1.35rem]">{u.title}</h3>
                <p className="mt-3 flex-1 text-[0.95rem] font-light leading-relaxed text-muted">{u.text}</p>
                <div className="mt-8">
                  <ButtonLink href={u.href} variant="outline" external={u.href.startsWith("http")}>{u.cta}</ButtonLink>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

const LIMITS = [
  {
    icon: <Scales size={30} weight="light" />,
    title: "Pemilihan Bobot Ensemble",
    text: "Bobot citra 0,65 dipilih berdasarkan data validation, bukan melalui cross-validation."
  },
  {
    icon: <DiceFive size={30} weight="light" />,
    title: "Keterbatasan Seed dan Data Split",
    text: "Pengujian konfigurasi final menggunakan satu seed dan satu data split, sehingga variasi performanya belum diketahui."
  },
  {
    icon: <ArrowsSplit size={30} weight="light" />,
    title: "Selisih Belum Signifikan",
    text: "Dari 1.093 citra test, 42 prediksi menjadi benar dan 29 menjadi salah dibandingkan ensemble sebelumnya. Sign test menghasilkan p sekitar 0,15."
  },
  {
    icon: <Path size={30} weight="light" />,
    title: "Retrieval dengan Frozen Backbone",
    text: "Retrieval caption menggunakan fitur dari frozen backbone dan belum dibandingkan dengan fitur hasil partial fine-tuning."
  },
];

export function HomeLimits() {
  return (
    <section className="py-24 md:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            title="Keterbatasan Model"
            icon={<Warning size={26} weight="light" />}
            lead="Angka yang bagus belum tentu berarti model selalu benar. Empat hal ini perlu dibaca bersama skornya."
          />
        </Reveal>
        <div className="mt-10 grid gap-3 md:grid-cols-2">
          {LIMITS.map((l, i) => (
            <Reveal key={l.title} delay={(i % 2) * 0.06}>
              <article className="flex h-full items-start justify-between gap-6 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line">
                <div>
                  <h3 className="text-lg">{l.title}</h3>
                  <p className="mt-3 text-sm font-light leading-relaxed text-muted">{l.text}</p>
                </div>
                <span className="shrink-0 text-accent">{l.icon}</span>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function HomeTools() {
  const tools = TOOL_ROWS.flat();
  const loop = [...tools, ...tools];
  return (
    <section aria-label="Alat yang dipakai" className="py-16">
      <Container>
        <p className="flex items-center gap-2 text-sm text-muted">
          <Wrench size={16} weight="light" /> Dibangun dengan
        </p>
      </Container>
      <div className="relative mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <ul className="marquee flex w-max items-center gap-14">
          {loop.map((t, i) => (
            <li key={`${t.name}-${i}`} aria-hidden={i >= tools.length} title={t.role} className="flex items-center gap-2.5 text-ink/70">
              {t.path ? (
                <svg viewBox="0 0 24 24" className="size-6 fill-current" aria-hidden>
                  <path d={t.path} />
                </svg>
              ) : (
                <span aria-hidden className="flex size-6 items-center justify-center rounded-md bg-ink/[0.06] text-[0.65rem] font-semibold">{t.name.slice(0, 2)}</span>
              )}
              <span className="text-lg font-medium">{t.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HomeTeam() {
  return (
    <section className="py-24 md:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            title="Tim di Balik TerraTutur"
            icon={<UsersThree size={26} weight="light" />}
            lead="Tim TerraTutur terdiri dari lima mahasiswa Teknik Informatika ITS dengan fokus pada machine learning dan analisis citra penginderaan jauh."
          />
        </Reveal>
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {members.members.map((m, i) => (
            <Reveal key={m.id} delay={i * 0.05}>
              <article tabIndex={0} className="group relative aspect-[3/4] overflow-hidden rounded-[var(--radius-card)] bg-ink outline-none">
                <Image src={m.photo} alt={`Foto ${m.name}`} fill sizes="(min-width:1024px) 20vw, 50vw" className="object-cover" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <p className="text-lg font-medium leading-tight">{m.name}</p>
                  <p className="text-sm text-lime">{m.role}</p>
                </div>
                <div className="absolute inset-0 flex flex-col justify-between rounded-[var(--radius-card)] bg-surface p-4 opacity-0 ring-2 ring-inset ring-lime transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <p className="text-sm leading-relaxed">{m.work}</p>
                  <div>
                    <p className="text-lg font-medium leading-tight">{m.name}</p>
                    <p className="text-sm text-muted">{m.role}</p>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        {members.dummy && (
          <div className="mt-5 max-w-2xl">
          </div>
        )}
      </Container>
    </section>
  );
}

export function HomeCta() {
  return (
    <section className="pb-8">
      <Container>
        <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-[#0f3d22]">
          <video
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          >
            <source
              src="/home/ocean-from-above.3840x2160.mp4"
              type="video/mp4"
            />
          </video>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-black/25"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-end md:p-12">
            <div>
              <h2 className="max-w-md text-3xl text-white md:text-4xl">Coba dengan citra Anda sendiri</h2>
              <p className="mt-3 max-w-md font-light text-white/85">Unggah satu citra udara berformat JPG, PNG, atau WebP. Hasilnya keluar dalam beberapa detik.</p>
            </div>
            <ButtonLink href="/product" variant="soft">Buka Halaman Produk</ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
