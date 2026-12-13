import Image from "next/image";
import type { ReactNode } from "react";
import { ChartBar, Images, ChatText, Target, CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { Container, SectionHeading } from "./ui";
import { Reveal } from "./reveal";
import { DATASET, PIPELINES } from "@/data/metrics";
import { num } from "@/lib/format";

const fmt = (n: number) => n.toFixed(4).replace(".", ",");

type Feature = { icon: ReactNode; title: string; text: string };

function Row({
  title,
  lead,
  features,
  media,
  reverse = false,
  extra,
}: {
  title: string;
  lead: string;
  features: Feature[];
  media: ReactNode;
  reverse?: boolean;
  extra?: ReactNode;
}) {
  return (
    <Reveal>
      <article className="grid items-center gap-8 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line transition-shadow duration-500 hover:shadow-[0_0_0_4px_rgba(31,122,66,0.06),0_24px_48px_-24px_rgba(31,122,66,0.35)] md:grid-cols-2 md:p-8">
        <div className={reverse ? "md:order-2" : ""}>
          <h3 className="text-[1.6rem]">{title}</h3>
          <p className="mt-3 max-w-md font-light leading-relaxed text-muted">{lead}</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {features.map((f) => (
              <div key={f.title}>
                <span className="text-accent">{f.icon}</span>
                <p className="mt-2 font-medium">{f.title}</p>
                <p className="mt-1.5 text-sm font-light leading-relaxed text-muted">{f.text}</p>
              </div>
            ))}
          </div>
          {extra}
        </div>
        <div className={reverse ? "md:order-1" : ""}>{media}</div>
      </article>
    </Reveal>
  );
}

export function HomeResults() {
  return (
    <section className="py-24 md:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            title="Dataset dan Hasil Evaluasi"
            icon={<ChartBar size={26} weight="light" />}
            lead="Semua angka di bawah berasal dari notebook proyek dan diukur pada data test yang tidak pernah dilihat model saat training."
          />
        </Reveal>
        <div className="mt-10 space-y-5">
          <Row
            title="Dataset RSICD"
            lead="Citra udara dari berbagai sumber peta digital, masing-masing ditemani lima kalimat deskripsi yang ditulis manusia."
            features={[
              { icon: <Images size={22} weight="light" />, title: `${num(DATASET.images)} citra`, text: `${DATASET.classes} jenis lahan, ukuran 224 × 224 piksel. Training ${num(DATASET.split.train)}, validation ${num(DATASET.split.val)}, test ${num(DATASET.split.test)}.` },
              { icon: <ChatText size={22} weight="light" />, title: `${num(DATASET.captions)} caption`, text: "Kalimat bahasa Inggris yang menjadi bahan jalur teks." },
            ]}
            media={
              <figure>
                <Image src="/notebook/eda-distribusi-kelas.webp" alt="Jumlah citra per jenis lahan" width={1189} height={390} className="h-auto w-full rounded-[var(--radius-inner)] ring-1 ring-line" />
                <figcaption className="mt-2 text-xs text-muted">Jumlah citra per jenis lahan. Kelas terkecil 240 citra, terbesar 661.</figcaption>
              </figure>
            }
          />
          <Row
            reverse
            title="Performa Model Final"
            lead="Empat konfigurasi diuji pada 1.093 citra test yang sama. Model final menggabungkan MobileNetV3 partial fine-tuning dengan retrieval caption melalui weighted voting, dan dipakai di halaman Produk."
            features={[
              { icon: <Target size={22} weight="light" />, title: "Macro-F1 0,9216", text: "Ukuran utama, karena jumlah citra antarkelas tidak seimbang." },
              { icon: <CheckCircle size={22} weight="light" />, title: "Akurasi 0,9231", text: "Sekitar 92 dari 100 citra test diberi label yang benar." },
            ]}
            extra={
              <ul className="mt-8 space-y-3 border-t border-line pt-6">
                {PIPELINES.map((p) => (
                  <li key={p.name} className="text-sm">
                    <div className="flex justify-between gap-4">
                      <span className={p.final ? "font-medium text-accent" : "text-muted"}>{p.name}</span>
                      <span className="font-mono text-xs text-muted">F1 {fmt(p.f1)}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/[0.06]">
                      <div className={`h-full rounded-full ${p.final ? "bg-accent" : "bg-ink/25"}`} style={{ width: `${((p.f1 - 0.89) / 0.035) * 100}%` }} />
                    </div>
                  </li>
                ))}
                <li className="text-xs text-muted">Macro-F1 pada data test. Batang dimulai dari 0,89 supaya selisihnya terlihat.</li>
              </ul>
            }
            media={
              <figure>
                <Image src="/notebook/s5-pemilihan-ensemble-2.webp" alt="Confusion Matrix pada data test" width={985} height={889} className="h-auto w-full rounded-[var(--radius-inner)] ring-1 ring-line" />
                <figcaption className="mt-2 text-xs text-muted">Confusion matrix weighted voting dengan frozen backbone pada data test.</figcaption>
              </figure>
            }
          />
        </div>
      </Container>
    </section>
  );
}
