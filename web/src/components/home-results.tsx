import Image from "next/image";
import { Container, SectionHeading, Note } from "./ui";
import { Reveal } from "./reveal";
import { CAUTIONS, DATASET, PIPELINES } from "@/data/metrics";
import { num } from "@/lib/format";

const fmt = (n: number) => n.toFixed(4).replace(".", ",");

export function HomeResults() {
  return (
    <section className="py-24 md:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            title="Dataset dan hasil"
            lead="Dataset RSICD berisi citra udara dengan lima caption manusia per citra."
          />
        </Reveal>

        <div className="mt-14 grid gap-5 lg:grid-cols-[1fr_1.1fr]">
          <Reveal className="rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line md:p-8">
            <h3 className="text-xl">Isi dataset</h3>
            <dl className="mt-6 grid grid-cols-2 gap-y-6">
              {[
                ["Citra", num(DATASET.images)],
                ["Jenis lahan", String(DATASET.classes)],
                ["Caption", num(DATASET.captions)],
                ["Ukuran", "224 × 224"],
                ["Latih", num(DATASET.split.train)],
                ["Validasi / uji", `${num(DATASET.split.val)} / ${num(DATASET.split.test)}`],
              ].map(([k, v]) => (
                <div key={k}>
                  <dd className="font-mono text-2xl">{v}</dd>
                  <dt className="text-sm text-muted">{k}</dt>
                </div>
              ))}
            </dl>
            <div className="relative mt-8 overflow-hidden rounded-[var(--radius-inner)] bg-bg">
              <Image
                src="/notebook/eda-distribusi-kelas.webp"
                alt="Jumlah citra per jenis lahan"
                width={1189}
                height={390}
                className="h-auto w-full"
              />
            </div>
            <p className="mt-2 text-xs text-muted">Jumlah citra per jenis lahan, dari notebook proyek.</p>
          </Reveal>

          <Reveal delay={0.1} className="rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line md:p-8">
            <h3 className="text-xl">Skor pada data uji</h3>
            <p className="mt-1 text-sm text-muted">F1 makro dan akurasi, 1.093 citra uji.</p>
            <ul className="mt-6 space-y-5">
              {PIPELINES.map((p) => (
                <li key={p.name}>
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-semibold">
                      {p.name}
                      {p.final && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs text-on-accent">Final</span>}
                    </p>
                    <p className="font-mono text-sm text-muted">
                      F1 {fmt(p.f1)} · Akurasi {fmt(p.acc)}
                    </p>
                  </div>
                  <p className="text-sm text-muted">{p.detail}</p>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-ink/[0.07]">
                    <div
                      className={`h-full rounded-full ${p.final ? "bg-accent" : "bg-ink/30"}`}
                      style={{ width: `${p.f1 * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Note title="Yang perlu diketahui">
                <ul className="list-disc space-y-1.5 pl-5">
                  {CAUTIONS.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </Note>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-5 grid items-center gap-6 rounded-[var(--radius-card)] bg-surface-2 p-6 md:grid-cols-[0.9fr_1fr] md:p-8">
          <div>
            <h3 className="text-xl">Di mana model masih keliru</h3>
            <p className="mt-3 max-w-md text-muted">
              Matriks kebingungan menunjukkan kelas yang sering tertukar, misalnya permukiman dengan kawasan komersial.
              Matriks ini milik pipeline resmi (backbone beku dengan voting D), bukan model final 2a.
            </p>
          </div>
          <Image
            src="/notebook/s5-pemilihan-ensemble-2.webp"
            alt="Matriks kebingungan pipeline resmi pada data uji"
            width={985}
            height={889}
            className="h-auto w-full rounded-[var(--radius-inner)] bg-surface"
          />
        </Reveal>
      </Container>
    </section>
  );
}
