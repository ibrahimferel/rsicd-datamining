"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import demo from "@/data/demo.json";
import { classNameId } from "@/lib/classes";
import { pct } from "@/lib/format";
import { Container, SectionHeading, DummyNote, Bezel } from "./ui";
import { PlayCircle } from "@phosphor-icons/react";

type LP = { label: string; prob: number };

function Bars({ title, rows, tone }: { title: string; rows: LP[]; tone: "accent" | "warm" | "ink" }) {
  const reduce = useReducedMotion();
  const color = tone === "accent" ? "bg-accent" : tone === "warm" ? "bg-warm" : "bg-ink";
  return (
    <div>
      <p className="mb-3 text-sm font-medium text-muted">{title}</p>
      <ul className="space-y-2.5">
        {rows.map((r) => (
          <li key={r.label}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="font-medium">{classNameId(r.label)}</span>
              <span className="font-mono text-muted">{pct(r.prob)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-ink/[0.07]">
              <motion.div
                key={`${title}-${r.label}-${r.prob}`}
                className={`h-full rounded-full ${color}`}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${Math.max(r.prob * 100, 1.5)}%` }}
                transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HomeDemo() {
  const [i, setI] = useState(0);
  const s = demo.samples[i];
  const r = s.result;
  const correct = r.label === s.trueLabel;

  return (
    <section className="bg-surface-2 py-24 md:py-28">
      <Container>
        <SectionHeading
          title="Lihat Satu Citra Diproses"
          icon={<PlayCircle size={26} weight="light" />}
          lead="Pilih contoh. Setiap jalur menilai sendiri, lalu hasil gabungannya muncul."
        />

        <div role="tablist" aria-label="Contoh citra" className="mt-10 flex flex-wrap gap-2">
          {demo.samples.map((x, idx) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={idx === i}
              onClick={() => setI(idx)}
              className={`rounded-full px-5 py-2 text-sm font-medium transition-all duration-500 ease-heavy active:scale-[0.97] ${
                idx === i ? "bg-accent text-on-accent" : "bg-surface text-ink ring-1 ring-line hover:ring-accent/40"
              }`}
            >
              {classNameId(x.trueLabel)}
            </button>
          ))}
        </div>

        <Bezel className="mt-6" innerClassName="p-5 md:p-8">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
            <div>
              <div className="relative aspect-square overflow-hidden rounded-[var(--radius-inner)] bg-surface-2">
                <Image src={s.image} alt={`Contoh citra ${classNameId(s.trueLabel)}`} fill sizes="400px" className="object-cover" />
              </div>
              <p className="mt-4 text-sm text-muted">
                Label sebenarnya: <span className="font-semibold text-ink">{classNameId(s.trueLabel)}</span>
              </p>
              <div className="mt-5 rounded-[var(--radius-inner)] bg-accent-soft p-5">
                <p className="text-sm text-accent-strong">Prediksi akhir</p>
                <p className="mt-1 font-display text-3xl font-semibold">{classNameId(r.label)}</p>
                <p className="mt-1 text-sm text-ink/80">
                  Keyakinan <span className="font-mono">{pct(r.confidence)}</span>
                  {" · "}
                  {correct ? "sesuai label" : "tidak sesuai label"}
                </p>
              </div>
            </div>

            <div className="space-y-8">
              <div className="grid gap-8 sm:grid-cols-2">
                <Bars title="1. Jalur citra" rows={r.image_model_top} tone="accent" />
                <Bars title="2. Jalur teks" rows={r.text_model_top} tone="warm" />
              </div>
              <div>
                <p className="mb-3 text-sm font-medium text-muted">Caption tetangga yang dipakai jalur teks</p>
                <ul className="space-y-2">
                  {r.captions.map((c) => (
                    <li key={c} className="rounded-xl bg-surface-2 px-4 py-2.5 font-mono text-[0.82rem] text-ink/85">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              <Bars title="3. Gabungan berbobot" rows={r.top_k} tone="ink" />
            </div>
          </div>
        </Bezel>

        {demo.dummy && (
          <div className="mt-6 max-w-2xl">
            <DummyNote>Angka pada contoh ini ilustrasi dengan bentuk yang sama seperti keluaran API. Bukan hasil model sungguhan.</DummyNote>
          </div>
        )}
      </Container>
    </section>
  );
}
