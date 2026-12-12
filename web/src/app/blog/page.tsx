import type { Metadata } from "next";
import { getPosts } from "@/lib/blog";
import { Container } from "@/components/ui";
import { BlogIndex } from "@/components/blog/blog-index";

export const metadata: Metadata = {
  title: "Blog",
  description: "Dokumentasi proyek TerraTutur mengenai dataset RSICD, lima skenario pengujian, dan hasil model final.",
};

export default function BlogPage() {
  const posts = getPosts();
  const minutes = posts.reduce((s, p) => s + p.minutes, 0);
  return (
    <Container className="pt-32 pb-24">
      <header className="grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-end">
        <div>
          <h1 className="text-4xl md:text-6xl">Project <span className="text-accent">Documentation</span></h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Kumpulan tulisan mengenai dataset RSICD, lima skenario pengujian, dan hasil model final pada proyek akhir Data Mining
            kami.
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-3">
          {[
            [String(posts.length), "tulisan"],
            ["5", "skenario uji"],
            [`±${minutes}`, "menit baca"],
          ].map(([v, l]) => (
            <div key={l} className="rounded-[var(--radius-inner)] p-4 odd:bg-accent-soft odd:text-accent-strong even:bg-sky/10 even:text-sky">
              <dt className="sr-only">{l}</dt>
              <dd className="font-display text-3xl font-medium">{v}</dd>
              <dd className="mt-1 text-xs text-ink/70">{l}</dd>
            </div>
          ))}
        </dl>
      </header>
      <BlogIndex posts={posts} />
    </Container>
  );
}
