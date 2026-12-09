import Image from "next/image";
import { ButtonLink } from "./ui";
import { Reveal } from "./reveal";
import { FINAL, DATASET } from "@/data/metrics";
import { num } from "@/lib/format";

const AVATARS = ["farmland", "port", "forest", "beach"];
const TILES: { key: string; cls: string }[] = [
  { key: "farmland", cls: "col-span-2 row-span-2 aspect-square" },
  { key: "port", cls: "aspect-[4/5]" },
  { key: "denseresidential", cls: "aspect-[4/5]" },
  { key: "mountain", cls: "aspect-[4/5]" },
  { key: "stadium", cls: "aspect-[4/5]" },
];

export function HomeHero() {
  return (
    <>
      <section className="relative flex min-h-[100dvh] items-center pt-28 pb-12 md:pt-32">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <Reveal>
              <div className="inline-flex items-center gap-3 rounded-full bg-surface py-1.5 pl-1.5 pr-4 ring-1 ring-line">
                <span className="flex -space-x-2" aria-hidden>
                  {AVATARS.map((k) => (
                    <Image
                      key={k}
                      src={`/classes/${k}.webp`}
                      alt=""
                      width={28}
                      height={28}
                      className="size-7 rounded-full object-cover ring-2 ring-surface"
                    />
                  ))}
                </span>
                <span className="text-sm font-medium text-ink/80">{DATASET.classes} jenis lahan dikenali</span>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="mt-7 text-5xl leading-[0.98] md:text-7xl">
                Kenali <span className="text-accent">jenis lahan</span> dari satu citra udara
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mt-6 max-w-lg text-lg text-muted">
                Unggah citra satelit. TerraTutur menebak jenis lahannya dan menunjukkan deskripsi serupa dari data latih.
              </p>
            </Reveal>
            <Reveal delay={0.24}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <ButtonLink href="/product">Coba sekarang</ButtonLink>
                <ButtonLink href="#cara-kerja" variant="ghost" arrow={false}>
                  Lihat cara kerja
                </ButtonLink>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.12} className="relative">
            <div className="grid grid-cols-4 gap-3">
              {TILES.map((t) => (
                <div key={t.key} className={`relative overflow-hidden rounded-[1.75rem] bg-surface-2 ${t.cls}`}>
                  <Image
                    src={`/classes/${t.key}.webp`}
                    alt=""
                    fill
                    sizes="(min-width:1024px) 26vw, 45vw"
                    className="object-cover"
                    priority={t.key === "farmland"}
                  />
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted">Contoh citra dari dataset RSICD, ukuran asli 224 × 224 piksel.</p>
          </Reveal>
        </div>
      </section>

      <section aria-label="Ringkasan angka" className="pb-6">
        <div className="mx-auto w-full max-w-7xl px-5 md:px-8">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-card)] bg-line ring-1 ring-line md:grid-cols-4">
            {[
              { k: "F1 makro (uji)", v: FINAL.f1.toFixed(4).replace(".", ",") },
              { k: "Akurasi (uji)", v: FINAL.acc.toFixed(4).replace(".", ",") },
              { k: "Jenis lahan", v: String(DATASET.classes) },
              { k: "Citra dataset", v: num(DATASET.images) },
            ].map((s) => (
              <div key={s.k} className="bg-surface px-6 py-7">
                <dd className="font-mono text-3xl font-medium tracking-tight text-ink md:text-4xl">{s.v}</dd>
                <dt className="mt-1 text-sm text-muted">{s.k}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
