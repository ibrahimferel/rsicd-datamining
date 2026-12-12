"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useInView } from "motion/react";
import demo from "@/data/demo.json";
import { classNameEn } from "@/lib/home-classes";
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
              <span className="font-medium">{classNameEn(r.label)}</span>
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
  const typingText = "Pilih salah satu citra untuk melihat proses klasifikasi dan hasil prediksi dari kedua jalur model.";
  const [typed, setTyped] = useState("");
  const typingRef = useRef<HTMLParagraphElement>(null);
  const isInView = useInView(typingRef, { once: true });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!isInView) return;

    if (reduce) {
      setTyped(typingText);
      return;
    }

    let index = 0;

    const timer = setInterval(() => {
      index++;
      setTyped(typingText.slice(0, index));

      if (index >= typingText.length) {
        clearInterval(timer);
      }
    }, 80);

    return () => clearInterval(timer);
  }, [isInView, reduce, typingText]);
  const s = demo.samples[i];
  const r = s.result;
  const correct = r.label === s.trueLabel;

  return (
    <section className="bg-surface-2 py-24 md:py-28">
      <Container>
        <SectionHeading
          title="Lihat Satu Citra Diproses"
          icon={<PlayCircle size={26} weight="light" />}
        />

        <p
          ref={typingRef}
          className="mt-3 min-h-7 text-[1.05rem] font-medium leading-relaxed text-[#1f7a42]"
        >
          {typed}
          {!reduce && (
            <span
              aria-hidden="true"
              className="ml-1 inline-block h-[1em] w-[8px] translate-y-[2px] bg-[#1f7a42] animate-pulse"
            />
          )}
        </p>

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
              {classNameEn(x.trueLabel)}
            </button>
          ))}
        </div>

        <Bezel className="mt-6" innerClassName="p-5 md:p-8">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
            <div>
              <div className="relative aspect-square overflow-hidden rounded-[var(--radius-inner)] bg-surface-2">
                <Image src={s.image} alt={`Contoh citra ${classNameEn(s.trueLabel)}`} fill sizes="400px" className="object-cover" />
              </div>
              <p className="mt-4 text-sm text-muted">
                Label sebenarnya: <span className="font-semibold text-ink">{classNameEn(s.trueLabel)}</span>
              </p>
              <div className="mt-5 rounded-[var(--radius-inner)] bg-accent-soft p-5">
                <p className="text-sm text-accent-strong">Prediksi akhir</p>
                <p className="mt-1 font-display text-3xl font-semibold">{classNameEn(r.label)}</p>
                <p className="mt-1 text-sm text-ink/80">
                  Confidence <span className="font-mono">{pct(r.confidence)}</span>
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
                <p className="mb-3 text-sm font-medium text-muted">Retrieved Captions yang dipakai jalur teks</p>
                <ul className="space-y-2">
                  {r.captions.map((c) => (
                    <li key={c} className="rounded-xl bg-surface-2 px-4 py-2.5 font-mono text-[0.82rem] text-ink/85">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              <Bars title="3. Weighted Voting" rows={r.top_k} tone="ink" />
            </div>
          </div>
        </Bezel>

      </Container>
    </section>
  );
}
