"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { createPortal } from "react-dom";
import { ArrowUp, Check, LinkSimple, MagnifyingGlassPlus, X } from "@phosphor-icons/react";
import type { Heading } from "@/lib/blog";

/** Garis tipis di atas layar yang memanjang sesuai posisi baca. */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-accent" />;
}

/** Daftar isi yang menandai bagian yang sedang dibaca. */
export function Toc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState(headings[0]?.id);

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -65% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [headings]);

  if (!headings.length) return null;
  return (
    <nav aria-label="Daftar isi">
      <p className="text-xs font-medium tracking-wide text-muted uppercase">Di tulisan ini</p>
      <ul className="mt-3 space-y-1 border-l border-line">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={active === h.id ? "location" : undefined}
              className={`-ml-px block border-l-2 py-1 pl-3 text-sm transition-colors ${
                active === h.id ? "border-accent font-medium text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Tombol salin tautan tulisan. */
export function CopyLink() {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href.split("#")[0]);
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } catch {
          /* clipboard tidak tersedia, diamkan saja */
        }
      }}
      className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm ring-1 ring-line transition hover:ring-accent/40"
    >
      {done ? <Check size={16} className="text-accent" /> : <LinkSimple size={16} />}
      {done ? "Tautan tersalin" : "Salin tautan"}
    </button>
  );
}

/** Gambar di dalam tulisan. Bisa diklik untuk dilihat lebih besar. */
export function ZoomImage({
  src,
  alt,
  className = "my-8",
  width,
  height,
}: {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span className={`block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={width ? { maxWidth: width } : undefined}
        className="group relative mx-auto block w-full cursor-zoom-in overflow-hidden rounded-[var(--radius-inner)] bg-white p-2 ring-1 ring-line transition hover:ring-accent/40"
        aria-label={`Perbesar gambar: ${alt}`}
      >
        <Image src={src} alt={alt} width={width ?? 1400} height={height ?? 900} sizes="(min-width:768px) 760px, 100vw" className="h-auto w-full transition-transform duration-700 ease-heavy group-hover:scale-[1.015]" />
        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs text-ink opacity-0 shadow-soft transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <MagnifyingGlassPlus size={14} /> Perbesar
        </span>
      </button>
      {alt && <span className="mx-auto mt-2 block text-center text-sm text-muted" style={width ? { maxWidth: width } : undefined}>{alt}</span>}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={alt}
                className="fixed inset-0 z-[60] flex cursor-zoom-out items-center justify-center bg-ink/80 p-4 backdrop-blur-sm md:p-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
              >
                <motion.div initial={{ scale: 0.96, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 10 }} className="relative max-h-full w-full max-w-6xl">
                  <Image src={src} alt={alt} width={width ?? 2000} height={height ?? 1300} sizes="100vw" className="mx-auto h-auto max-h-[85dvh] w-auto rounded-[var(--radius-inner)] bg-white object-contain" />
                  {alt && <p className="mt-3 text-center text-sm text-white/80">{alt}</p>}
                </motion.div>
                <button type="button" aria-label="Tutup" className="absolute top-4 right-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25">
                  <X size={20} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </span>
  );
}

/** Tombol kembali ke atas yang muncul setelah pembaca menggulir cukup jauh. */
export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 900);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm text-bg shadow-soft transition hover:bg-accent"
        >
          <ArrowUp size={15} /> Kembali ke atas
        </motion.button>
      )}
    </AnimatePresence>
  );
}
