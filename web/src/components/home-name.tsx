"use client";

import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion, useInView } from "motion/react";
import { Globe, ChatCircleText, Sparkle } from "@phosphor-icons/react";
import TechText from "./tech-text/TechText";
import { Container, SectionHeading } from "./ui";
import { LogoMark } from "./brand";

type Key = "terra" | "tutur" | null;

const PARTS = {
  terra: {
    word: "Terra",
    color: "#1f7a42",
    origin: "Bahasa Latin: bumi, tanah",
    title: "Tanah yang dilihat dari atas",
    body:
      "Terra adalah jalur citra. Model membaca citra udara dan mengenali bentuk lahannya: petak sawah, atap pabrik, garis pantai. Hijau di logo mewakili lahan itu sendiri.",
    icon: <Globe size={22} weight="light" />,
  },
  tutur: {
    word: "Tutur",
    color: "#e07a3f",
    origin: "Bahasa Indonesia dan Jawa: berkata, bercerita",
    title: "Lahan yang bisa diceritakan",
    body:
      "Tutur adalah jalur teks. Model mencari citra serupa dan meminjam kalimat yang ditulis manusia tentangnya. Oranye dan ekor gelembung bicara di logo mewakili cerita itu.",
    icon: <ChatCircleText size={22} weight="light" />,
  },
} as const;

export function HomeName() {
  const [active, setActive] = useState<Key>(null);
  const reduce = useReducedMotion();
  const typingText = "Arahkan kursor ke salah satu kata.";
  const [typed, setTyped] = useState("");
  const typingRef = useRef<HTMLParagraphElement>(null);
  const isInView = useInView(typingRef, { once: true });

  useEffect(() => {
    if (!isInView) return;

    if (reduce) {
      setTyped(typingText);
      return;
    }

    let i = 0;

    const timer = setInterval(() => {
      i++;
      setTyped(typingText.slice(0, i));

      if (i >= typingText.length) {
        clearInterval(timer);
      }
    }, 100);

    return () => clearInterval(timer);
  }, [isInView, reduce, typingText]);
  const p = active ? PARTS[active] : null;

  const word = (k: "terra" | "tutur") => (
    <div
      onPointerEnter={() => setActive(k)}
      onFocus={() => setActive(k)}
      tabIndex={0}
      aria-label={`${PARTS[k].word}: ${PARTS[k].origin}`}
      className={`relative h-36 w-full max-w-[24rem] rounded-[var(--radius-card)] outline-none transition-all duration-500 md:h-48 ${
        active === k ? "bg-surface ring-1 ring-line shadow-soft" : active ? "opacity-45" : ""
      }`}
      style={{ color: PARTS[k].color }}
    >
      <TechText
        text={PARTS[k].word}
        fontWeight={700}
        fontSize={170}
        letterSpacing={-0.04}
        align="center"
        reveal="letter"
        specks={12}
        intro={reduce ? "none" : "type"}
        introDuration={1.4}
        sweep={false}
        labels={false}
      />
    </div>
  );

  return (
    <section className="py-24 md:py-28" onPointerLeave={() => setActive(null)}>
      <Container>
        <SectionHeading
          title="Tentang Nama dan Logo"
          icon={<Sparkle size={26} weight="light" />}
          lead="TerraTutur dibangun dari dua kata, sama seperti modelnya dibangun dari dua jalur."
        />

        <p
          ref={typingRef}
          className="mt-2 min-h-7 text-[1.05rem] font-medium text-[#1f7a42]"
        >
          {typed}
          {!reduce && (
            <span
              aria-hidden="true"
              className="ml-1 inline-block h-[1em] w-[8px] translate-y-[2px] bg-[#1f7a42] animate-pulse"
            />
          )}
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 md:flex-row">
          {word("terra")}
          {word("tutur")}
        </div>

        <div className="mt-4 min-h-[13rem] md:min-h-[11rem]">
          <AnimatePresence mode="wait">
            {p ? (
              <motion.article
                key={p.word}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
                className="grid gap-6 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line md:grid-cols-[auto_1fr] md:p-8"
              >
                <span className="flex size-11 items-center justify-center rounded-xl" style={{ color: p.color, background: `${p.color}14` }}>
                  {p.icon}
                </span>
                <div>
                  <p className="text-sm" style={{ color: p.color }}>{p.origin}</p>
                  <h3 className="mt-2 text-[1.5rem]">{p.title}</h3>
                  <p className="mt-3 max-w-2xl font-light leading-relaxed text-muted">{p.body}</p>
                </div>
              </motion.article>
            ) : (
              <motion.article
                key="gabungan"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
                className="grid items-center gap-6 rounded-[var(--radius-card)] bg-surface-2 p-6 md:grid-cols-[auto_1fr] md:p-8"
              >
                <LogoMark size={44} />
                <div>
                  <h3 className="text-[1.5rem]">Tanah yang bertutur</h3>
                  <p className="mt-3 max-w-2xl font-light leading-relaxed text-muted">
                    Satu citra lahan, dibaca lewat gambarnya dan diceritakan lewat kata-kata. Logo memadukan keduanya: petak lahan hijau dengan ekor gelembung bicara oranye.
                  </p>
                </div>
              </motion.article>
            )}
          </AnimatePresence>
        </div>
      </Container>
    </section>
  );
}
