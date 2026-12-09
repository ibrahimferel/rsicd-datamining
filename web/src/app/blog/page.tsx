import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { fmtDate, getPosts } from "@/lib/blog";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Blog",
  description: "Catatan perkembangan proyek TerraTutur, penjelasan tiap skenario, dan alur modelnya.",
};

export default function BlogPage() {
  const posts = getPosts();
  const [lead, ...others] = posts;
  return (
    <Container className="pt-32 pb-24">
      <header className="max-w-2xl">
        <h1 className="text-4xl md:text-6xl">Catatan proyek</h1>
        <p className="mt-5 text-lg text-muted">Perkembangan kerja, penjelasan tiap skenario, dan alasan di balik keputusan modelnya.</p>
      </header>

      <Link
        href={`/blog/${lead.slug}`}
        className="group mt-14 grid overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-line md:grid-cols-2"
      >
        <div className="relative aspect-[16/10] bg-surface-2 md:aspect-auto">
          <Image src={lead.cover} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-contain p-6 transition-transform duration-700 ease-heavy group-hover:scale-[1.03]" />
        </div>
        <div className="flex flex-col justify-center p-7 md:p-10">
          <p className="text-sm text-muted">{lead.tag} · {fmtDate(lead.date)}</p>
          <h2 className="mt-3 text-3xl md:text-4xl">{lead.title}</h2>
          <p className="mt-3 text-muted">{lead.summary}</p>
          <p className="mt-6 text-sm font-semibold text-accent-strong">Baca selengkapnya</p>
        </div>
      </Link>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {others.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="group overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-line">
            <div className="relative aspect-[16/9] bg-surface-2">
              <Image src={p.cover} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-contain p-5 transition-transform duration-700 ease-heavy group-hover:scale-[1.03]" />
            </div>
            <div className="p-6">
              <p className="text-sm text-muted">{p.tag} · {fmtDate(p.date)}</p>
              <h2 className="mt-2 text-2xl">{p.title}</h2>
              <p className="mt-2 text-muted">{p.summary}</p>
            </div>
          </Link>
        ))}
      </div>
    </Container>
  );
}
