"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Clock, MagnifyingGlass } from "@phosphor-icons/react";
import type { PostMeta } from "@/lib/blog";
import { ScenarioCarousel } from "./interactive";

const TAG_STYLE: Record<string, string> = {
  Ringkasan: "bg-accent-soft text-accent-strong",
  Data: "bg-sky/10 text-sky",
  Skenario: "bg-violet/10 text-violet",
  Hasil: "bg-warm/10 text-warm",
};

const fmtDate = (d: string) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));

export function Tag({ tag }: { tag: string }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${TAG_STYLE[tag] ?? "bg-surface-2 text-muted"}`}>{tag}</span>;
}

function Meta({ p }: { p: PostMeta }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
      <Tag tag={p.tag} />
      <span>{fmtDate(p.date)}</span>
      <span className="inline-flex items-center gap-1">
        <Clock size={13} /> {p.minutes} menit
      </span>
    </p>
  );
}

export function BlogIndex({ posts }: { posts: PostMeta[] }) {
  const tags = ["Semua", ...Array.from(new Set(posts.map((p) => p.tag)))];
  const [tag, setTag] = useState("Semua");
  const [q, setQ] = useState("");

  const featured = posts.find((p) => p.featured) ?? posts[posts.length - 1];
  const filtering = tag !== "Semua" || q.trim() !== "";
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return posts.filter(
      (p) => (tag === "Semua" || p.tag === tag) && (!s || `${p.title} ${p.summary}`.toLowerCase().includes(s)) && (filtering || p.slug !== featured.slug),
    );
  }, [posts, tag, q, filtering, featured.slug]);

  return (
    <>
      {/* Urutan baca */}
      <section aria-labelledby="urutan" className="mt-14">
        <h2 id="urutan" className="text-sm font-medium text-muted">Urutan bacaan yang disarankan</h2>
        <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p, i) => (
            <li key={p.slug}>
              <Link
                href={`/blog/${p.slug}`}
                className="group flex h-full items-center gap-3 rounded-[var(--radius-inner)] bg-surface p-3 ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-accent/40"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-2 font-mono text-xs transition-colors group-hover:bg-accent group-hover:text-on-accent">
                  {i + 1}
                </span>
                <span className="text-sm leading-snug">{p.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Lima skenario */}
      <section aria-labelledby="skenario" className="mt-16">
        <h2 id="skenario" className="text-2xl md:text-3xl">Ringkasan Skenario Pengujian</h2>
        <p className="mt-2 max-w-2xl text-muted">
          Setiap kartu memuat tujuan, cara pengujian, hasil utama, dan keputusan dari satu skenario. Klik gambar output notebook untuk
          memperbesarnya.
        </p>
        <ScenarioCarousel />
      </section>

      {/* Filter */}
      <div className="sticky top-16 z-10 -mx-2 mt-14 flex flex-col gap-3 bg-bg/85 px-2 py-3 backdrop-blur-md md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Saring kategori" className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tag === t}
              onClick={() => setTag(t)}
              className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${tag === t ? "bg-ink text-bg" : "bg-surface-2 text-muted hover:text-ink"}`}
            >
              {t}
            </button>
          ))}
        </div>
        <label className="relative block md:w-64">
          <span className="sr-only">Cari tulisan</span>
          <MagnifyingGlass size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari tulisan"
            className="w-full rounded-full bg-surface-2 py-2 pr-4 pl-9 text-sm outline-none ring-1 ring-transparent focus:ring-accent/40"
          />
        </label>
      </div>

      {/* Tulisan utama */}
      <AnimatePresence initial={false}>
        {!filtering && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <Link
              href={`/blog/${featured.slug}`}
              className="group mt-6 grid overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-line transition-shadow duration-500 hover:shadow-[0_24px_48px_-24px_rgba(31,122,66,0.35)] md:grid-cols-[1.1fr_1fr]"
            >
              <div className="relative aspect-[16/9] bg-surface-2">
                <Image src={featured.cover} alt="" fill sizes="(min-width:768px) 55vw, 100vw" className="object-contain transition-transform duration-700 ease-heavy group-hover:scale-[1.02]" />
                <span className="absolute top-4 left-4 rounded-full bg-ink px-3 py-1 text-xs font-medium text-bg">Tulisan utama</span>
              </div>
              <div className="flex flex-col justify-center p-7 md:p-10">
                <Meta p={featured} />
                <h2 className="mt-4 text-3xl md:text-4xl">{featured.title}</h2>
                <p className="mt-3 text-muted">{featured.summary}</p>
                <p className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent-strong">
                  Baca selengkapnya <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </p>
              </div>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Daftar */}
      <motion.ul layout className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((p) => (
            <motion.li key={p.slug} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35 }}>
              <Link
                href={`/blog/${p.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-line transition duration-500 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(31,122,66,0.35)]"
              >
                <div className="relative aspect-[16/9] bg-surface-2">
                  <Image src={p.cover} alt="" fill sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw" className="object-contain transition-transform duration-700 ease-heavy group-hover:scale-[1.03]" />
                  <span className="absolute top-3 left-3 grid size-7 place-items-center rounded-full bg-white/90 font-mono text-xs shadow-soft">{p.order}</span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <Meta p={p} />
                  <h3 className="mt-3 text-xl">{p.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-muted">{p.summary}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent-strong">
                    Baca <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {list.length === 0 && (
        <div className="mt-10 rounded-[var(--radius-card)] border border-dashed border-line p-10 text-center">
          <p className="font-medium">Tulisan tidak ditemukan.</p>
          <p className="mt-1 text-sm text-muted">Gunakan kata kunci lain atau pilih kategori Semua.</p>
          <button type="button" onClick={() => { setQ(""); setTag("Semua"); }} className="mt-4 text-sm font-medium text-accent-strong hover:underline">
            Tampilkan semua tulisan
          </button>
        </div>
      )}
    </>
  );
}
